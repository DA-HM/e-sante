import { Injectable, NotFoundException, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Not, LessThan, MoreThan, Between } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { v4 as uuidv4 } from 'uuid';

import { Prescription } from '../../libs/database/entities/prescription.entity';
import { Patient } from '../../libs/database/entities/patient.entity';
import { User } from '../../libs/database/entities/user.entity';
import { Appointment } from '../../libs/database/entities/appointment.entity';
import { UserRole } from '@e-sante/shared';

import { CreatePrescriptionDto } from '../dto/create-prescription.dto';
import { UpdatePrescriptionDto } from '../dto/update-prescription.dto';

@Injectable()
export class PrescriptionService {
  private readonly logger = new Logger(PrescriptionService.name);

  constructor(
    @InjectRepository(Prescription)
    private prescriptionRepository: Repository<Prescription>,
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,
    private configService: ConfigService,
    @InjectQueue('medical-prescriptions') private medicalPrescriptionsQueue: Queue,
  ) {}

  async create(createPrescriptionDto: CreatePrescriptionDto, createdBy: string): Promise<Prescription> {
    try {
      this.logger.log(`Création d'une prescription pour le patient: ${createPrescriptionDto.patientId}`);

      // Vérifier si le patient existe
      const patient = await this.patientRepository.findOne({
        where: { id: createPrescriptionDto.patientId, isActive: true },
      });

      if (!patient) {
        throw new NotFoundException('Patient non trouvé');
      }

      // Vérifier si le médecin existe
      const doctor = await this.userRepository.findOne({
        where: { id: createPrescriptionDto.doctorId },
      });

      if (!doctor) {
        throw new NotFoundException('Médecin non trouvé');
      }

      // Vérifier si le médecin a le bon rôle
      if (![UserRole.MEDICIN, UserRole.SUPER_ADMIN].includes(doctor.role)) {
        throw new BadRequestException('L\'utilisateur spécifié n\'est pas un médecin');
      }

      // Vérifier si le rendez-vous existe (si spécifié)
      if (createPrescriptionDto.appointmentId) {
        const appointment = await this.appointmentRepository.findOne({
          where: { id: createPrescriptionDto.appointmentId },
        });

        if (!appointment) {
          throw new NotFoundException('Rendez-vous non trouvé');
        }

        if (appointment.patientId !== createPrescriptionDto.patientId) {
          throw new BadRequestException('Le rendez-vous n\'appartient pas à ce patient');
        }
      }

      // Générer un numéro de prescription unique
      const prescriptionNumber = await this.generatePrescriptionNumber();

      // Créer la prescription
      const prescription = this.prescriptionRepository.create({
        id: uuidv4(),
        patientId: createPrescriptionDto.patientId,
        doctorId: createPrescriptionDto.doctorId,
        appointmentId: createPrescriptionDto.appointmentId,
        prescriptionNumber,
        type: createPrescriptionDto.type,
        status: 'ACTIVE',
        prescriptionDate: createPrescriptionDto.prescriptionDate || new Date(),
        diagnosis: createPrescriptionDto.diagnosis?.trim(),
        clinicalNotes: createPrescriptionDto.clinicalNotes?.trim(),
        patientInstructions: createPrescriptionDto.patientInstructions?.trim(),
        specialInstructions: createPrescriptionDto.specialInstructions?.trim(),
        startDate: createPrescriptionDto.startDate,
        endDate: createPrescriptionDto.endDate,
        durationDays: createPrescriptionDto.durationDays,
        isRenewable: createPrescriptionDto.isRenewable || false,
        renewalCount: createPrescriptionDto.renewalCount,
        isUrgent: createPrescriptionDto.isUrgent || false,
        isChronic: createPrescriptionDto.isChronic || false,
        totalCost: createPrescriptionDto.totalCost,
        paymentStatus: createPrescriptionDto.paymentStatus || 'PENDING',
        paymentMethod: createPrescriptionDto.paymentMethod,
        insuranceId: createPrescriptionDto.insuranceId,
        insuranceName: createPrescriptionDto.insuranceName?.trim(),
        isInsured: createPrescriptionDto.isInsured || false,
        insuranceCoverage: createPrescriptionDto.insuranceCoverage,
        createdBy,
      });

      const savedPrescription = await this.prescriptionRepository.save(prescription);

      // Envoyer les notifications
      await this.sendPrescriptionNotifications(savedPrescription, 'created');

      this.logger.log(`Prescription créée avec succès: ${savedPrescription.id}`);
      return savedPrescription;
    } catch (error) {
      this.logger.error(`Erreur lors de la création de la prescription: ${error.message}`);
      throw error;
    }
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    doctorId?: string;
    patientId?: string;
    status?: string;
    type?: string;
    dateFrom?: Date;
    dateTo?: Date;
    isChronic?: boolean;
    paymentStatus?: string;
    userId?: string;
  }): Promise<{
    prescriptions: Prescription[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      this.logger.log(`Recherche des prescriptions avec filtres`);

      const {
        page = 1,
        limit = 20,
        doctorId,
        patientId,
        status,
        type,
        dateFrom,
        dateTo,
        isChronic,
        paymentStatus,
        userId,
      } = params;

      const skip = (page - 1) * limit;
      const where: any = {};

      // Appliquer les filtres
      if (doctorId) where.doctorId = doctorId;
      if (patientId) where.patientId = patientId;
      if (status) where.status = status;
      if (type) where.type = type;
      if (isChronic !== undefined) where.isChronic = isChronic;
      if (paymentStatus) where.paymentStatus = paymentStatus;

      // Filtrage par plage de dates
      if (dateFrom || dateTo) {
        where.prescriptionDate = {};
        if (dateFrom) where.prescriptionDate.gte = dateFrom;
        if (dateTo) where.prescriptionDate.lte = dateTo;
      }

      // Vérifier les permissions de l'utilisateur
      if (userId) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
          throw new NotFoundException('Utilisateur non trouvé');
        }

        // Si l'utilisateur n'est pas admin, limiter aux prescriptions accessibles
        if (![UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN].includes(user.role)) {
          if (user.role === UserRole.MEDICIN) {
            where.doctorId = userId;
          } else if (user.role === UserRole.PATIENT) {
            where.patientId = userId;
          } else if (user.role === UserRole.PHARMACIEN) {
            // Les pharmaciens peuvent voir toutes les prescriptions actives
            where.status = ['ACTIVE', 'PARTIALLY_FILLED'];
          }
        }
      }

      const [prescriptions, total] = await this.prescriptionRepository.findAndCount({
        where,
        relations: ['patient', 'doctor', 'appointment', 'dispenser'],
        order: {
          prescriptionDate: 'DESC',
          createdAt: 'DESC',
        },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        prescriptions,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des prescriptions: ${error.message}`);
      throw error;
    }
  }

  async findByUser(userId: string, userRole: UserRole, options: {
    page?: number;
    limit?: number;
    status?: string;
    active?: boolean;
  } = {}): Promise<{
    prescriptions: Prescription[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      this.logger.log(`Recherche des prescriptions pour l'utilisateur: ${userId}`);

      const {
        page = 1,
        limit = 20,
        status,
        active,
      } = options;

      const skip = (page - 1) * limit;
      const where: any = {};

      // Filtrer selon le rôle de l'utilisateur
      if (userRole === UserRole.MEDICIN) {
        where.doctorId = userId;
      } else if (userRole === UserRole.PATIENT) {
        where.patientId = userId;
      } else if (userRole === UserRole.PHARMACIEN) {
        // Les pharmaciens peuvent voir les prescriptions actives et partiellement délivrées
        where.status = ['ACTIVE', 'PARTIALLY_FILLED'];
      }

      if (status) where.status = status;

      // Filtrer les prescriptions actives
      if (active) {
        where.status = 'ACTIVE';
        const now = new Date();
        where.expiryDate = MoreThan(now);
      }

      const [prescriptions, total] = await this.prescriptionRepository.findAndCount({
        where,
        relations: ['patient', 'doctor'],
        order: {
          prescriptionDate: 'DESC',
        },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        prescriptions,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des prescriptions utilisateur: ${error.message}`);
      throw error;
    }
  }

  async getActivePrescriptions(doctorId: string, userRole: UserRole, patientId?: string): Promise<Prescription[]> {
    try {
      this.logger.log(`Recherche des prescriptions actives pour: ${doctorId}`);

      const now = new Date();
      const where: any = {
        status: 'ACTIVE',
        expiryDate: MoreThan(now),
      };

      // Filtrer selon le rôle
      if (userRole === UserRole.MEDICIN) {
        where.doctorId = doctorId;
      }

      if (patientId) {
        where.patientId = patientId;
      }

      const prescriptions = await this.prescriptionRepository.find({
        where,
        relations: ['patient', 'doctor'],
        order: {
          prescriptionDate: 'DESC',
        },
      });

      return prescriptions;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des prescriptions actives: ${error.message}`);
      throw error;
    }
  }

  async getPendingPaymentPrescriptions(doctorId: string, userRole: UserRole): Promise<Prescription[]> {
    try {
      this.logger.log(`Recherche des prescriptions en attente de paiement pour: ${doctorId}`);

      const where: any = {
        paymentStatus: 'PENDING',
        status: ['ACTIVE', 'PARTIALLY_FILLED'],
      };

      // Filtrer selon le rôle
      if (userRole === UserRole.MEDICIN) {
        where.doctorId = doctorId;
      }

      const prescriptions = await this.prescriptionRepository.find({
        where,
        relations: ['patient', 'doctor'],
        order: {
          prescriptionDate: 'DESC',
        },
      });

      return prescriptions;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des prescriptions en attente de paiement: ${error.message}`);
      throw error;
    }
  }

  async getExpiredPrescriptions(doctorId: string, userRole: UserRole, days: number = 30): Promise<Prescription[]> {
    try {
      this.logger.log(`Recherche des prescriptions expirées pour: ${doctorId}`);

      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const where: any = {
        expiryDate: LessThan(new Date()),
        status: ['ACTIVE', 'EXPIRED'],
      };

      // Filtrer selon le rôle
      if (userRole === UserRole.MEDICIN) {
        where.doctorId = doctorId;
      }

      const prescriptions = await this.prescriptionRepository.find({
        where,
        relations: ['patient', 'doctor'],
        order: {
          expiryDate: 'DESC',
        },
      });

      return prescriptions;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des prescriptions expirées: ${error.message}`);
      throw error;
    }
  }

  async findById(id: string, userId?: string, userRole?: UserRole): Promise<Prescription> {
    try {
      const prescription = await this.prescriptionRepository.findOne({
        where: { id },
        relations: ['patient', 'doctor', 'appointment', 'dispenser'],
      });

      if (!prescription) {
        throw new NotFoundException('Prescription non trouvée');
      }

      // Vérifier les permissions
      if (userId && userRole) {
        if (!this.canAccessPrescription(prescription, userId, userRole)) {
          throw new BadRequestException('Accès non autorisé à cette prescription');
        }
      }

      return prescription;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche de la prescription ${id}: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateData: UpdatePrescriptionDto, updatedBy: string): Promise<Prescription> {
    try {
      this.logger.log(`Mise à jour de la prescription: ${id}`);

      const prescription = await this.findById(id, updatedBy);

      // Vérifier si la prescription peut être modifiée
      if (!['DRAFT', 'ACTIVE'].includes(prescription.status)) {
        throw new BadRequestException('Cette prescription ne peut plus être modifiée');
      }

      // Mettre à jour les champs autorisés
      const allowedUpdates = [
        'diagnosis',
        'clinicalNotes',
        'patientInstructions',
        'specialInstructions',
        'startDate',
        'endDate',
        'durationDays',
        'isRenewable',
        'renewalCount',
        'isUrgent',
        'isChronic',
        'totalCost',
        'paymentStatus',
        'paymentMethod',
        'insuranceId',
        'insuranceName',
        'isInsured',
        'insuranceCoverage',
      ];

      const updateFields: any = {};
      
      for (const field of allowedUpdates) {
        if (updateData[field] !== undefined) {
          if (['diagnosis', 'clinicalNotes', 'patientInstructions', 'specialInstructions', 'insuranceName'].includes(field)) {
            updateFields[field] = updateData[field].trim();
          } else {
            updateFields[field] = updateData[field];
          }
        }
      }

      updateFields.updatedBy = updatedBy;
      updateFields.updatedAt = new Date();

      await this.prescriptionRepository.update(id, updateFields);

      const updatedPrescription = await this.findById(id, updatedBy);

      // Envoyer les notifications
      await this.sendPrescriptionNotifications(updatedPrescription, 'updated');

      this.logger.log(`Prescription ${id} mise à jour avec succès`);
      return updatedPrescription;
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour de la prescription ${id}: ${error.message}`);
      throw error;
    }
  }

  async dispense(id: string, dispensedBy: string, notes?: string, partial: boolean = false): Promise<Prescription> {
    try {
      this.logger.log(`Délivrance de la prescription: ${id}`);

      const prescription = await this.findById(id);

      if (!prescription.canBeDispensed()) {
        throw new BadRequestException('Cette prescription ne peut pas être délivrée');
      }

      await this.prescriptionRepository.update(id, {
        dispensedDate: new Date(),
        dispensedBy,
        dispensingNotes: notes?.trim(),
        status: partial ? 'PARTIALLY_FILLED' : 'COMPLETED',
        updatedBy: dispensedBy,
        updatedAt: new Date(),
      });

      const dispensedPrescription = await this.findById(id);

      // Envoyer les notifications
      await this.sendPrescriptionNotifications(dispensedPrescription, 'dispensed');

      this.logger.log(`Prescription ${id} délivrée avec succès`);
      return dispensedPrescription;
    } catch (error) {
      this.logger.error(`Erreur lors de la délivrance de la prescription ${id}: ${error.message}`);
      throw error;
    }
  }

  async renew(id: string, renewedBy: string, notes?: string, newDurationDays?: number): Promise<Prescription> {
    try {
      this.logger.log(`Renouvellement de la prescription: ${id}`);

      const prescription = await this.findById(id);

      if (!prescription.canBeRenewed()) {
        throw new BadRequestException('Cette prescription ne peut pas être renouvelée');
      }

      await this.prescriptionRepository.update(id, {
        renewalsUsed: prescription.renewalsUsed + 1,
        updatedBy: renewedBy,
        updatedAt: new Date(),
      });

      // Calculer nouvelle date d'expiration
      if (newDurationDays || prescription.durationDays) {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + (newDurationDays || prescription.durationDays));
        
        await this.prescriptionRepository.update(id, {
          expiryDate,
        });
      }

      const renewedPrescription = await this.findById(id);

      // Envoyer les notifications
      await this.sendPrescriptionNotifications(renewedPrescription, 'renewed');

      this.logger.log(`Prescription ${id} renouvelée avec succès`);
      return renewedPrescription;
    } catch (error) {
      this.logger.error(`Erreur lors du renouvellement de la prescription ${id}: ${error.message}`);
      throw error;
    }
  }

  async cancel(id: string, reason: string, cancelledBy: string): Promise<Prescription> {
    try {
      this.logger.log(`Annulation de la prescription: ${id}`);

      const prescription = await this.findById(id, cancelledBy);

      if (!prescription.canBeCancelled()) {
        throw new BadRequestException('Cette prescription ne peut pas être annulée');
      }

      await this.prescriptionRepository.update(id, {
        status: 'CANCELLED',
        cancellationReason: reason.trim(),
        cancellationDate: new Date(),
        updatedBy: cancelledBy,
        updatedAt: new Date(),
      });

      const cancelledPrescription = await this.findById(id, cancelledBy);

      // Envoyer les notifications
      await this.sendPrescriptionNotifications(cancelledPrescription, 'cancelled');

      this.logger.log(`Prescription ${id} annulée avec succès`);
      return cancelledPrescription;
    } catch (error) {
      this.logger.error(`Erreur lors de l'annulation de la prescription ${id}: ${error.message}`);
      throw error;
    }
  }

  async markAsPaid(id: string, paymentMethod: 'CASH' | 'CARD' | 'INSURANCE' | 'MOBILE_MONEY' | 'OTHER', amount?: number, paymentDate?: Date, paidBy?: string): Promise<Prescription> {
    try {
      this.logger.log(`Marquage de la prescription comme payée: ${id}`);

      const prescription = await this.findById(id);

      await this.prescriptionRepository.update(id, {
        paymentStatus: 'PAID',
        paymentMethod,
        paymentDate: paymentDate || new Date(),
        updatedBy: paidBy,
        updatedAt: new Date(),
      });

      const paidPrescription = await this.findById(id);

      // Envoyer les notifications
      await this.sendPrescriptionNotifications(paidPrescription, 'paid');

      this.logger.log(`Prescription ${id} marquée comme payée`);
      return paidPrescription;
    } catch (error) {
      this.logger.error(`Erreur lors du marquage de la prescription comme payée ${id}: ${error.message}`);
      throw error;
    }
  }

  async markAsPartiallyPaid(id: string, paymentMethod: 'CASH' | 'CARD' | 'INSURANCE' | 'MOBILE_MONEY' | 'OTHER', amount: number, paymentDate?: Date, paidBy?: string): Promise<Prescription> {
    try {
      this.logger.log(`Marquage de la prescription comme partiellement payée: ${id}`);

      const prescription = await this.findById(id);

      await this.prescriptionRepository.update(id, {
        paymentStatus: 'PARTIALLY_PAID',
        paymentMethod,
        paymentDate: paymentDate || new Date(),
        updatedBy: paidBy,
        updatedAt: new Date(),
      });

      const partiallyPaidPrescription = await this.findById(id);

      // Envoyer les notifications
      await this.sendPrescriptionNotifications(partiallyPaidPrescription, 'partially-paid');

      this.logger.log(`Prescription ${id} marquée comme partiellement payée`);
      return partiallyPaidPrescription;
    } catch (error) {
      this.logger.error(`Erreur lors du marquage de la prescription comme partiellement payée ${id}: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string, deletedBy: string): Promise<void> {
    try {
      this.logger.log(`Suppression de la prescription: ${id}`);

      const prescription = await this.findById(id, deletedBy);

      await this.prescriptionRepository.delete(id);

      // Envoyer les notifications
      await this.sendPrescriptionNotifications(prescription, 'deleted');

      this.logger.log(`Prescription ${id} supprimée avec succès`);
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression de la prescription ${id}: ${error.message}`);
      throw error;
    }
  }

  async getDashboardStatistics(period: string, doctorId: string, userRole: UserRole): Promise<any> {
    try {
      this.logger.log(`Génération des statistiques du tableau de bord pour: ${doctorId}`);

      const now = new Date();
      let startDate: Date;

      switch (period) {
        case 'TODAY':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'WEEK':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'MONTH':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'QUARTER':
          startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
          break;
        case 'YEAR':
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        default:
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      }

      const where: any = {
        prescriptionDate: Between(startDate, now),
      };

      // Filtrer selon le rôle
      if (userRole === UserRole.MEDICIN) {
        where.doctorId = doctorId;
      }

      const total = await this.prescriptionRepository.count({ where });
      const active = await this.prescriptionRepository.count({ 
        where: { ...where, status: 'ACTIVE' },
      });
      const completed = await this.prescriptionRepository.count({ 
        where: { ...where, status: 'COMPLETED' },
      });
      const cancelled = await this.prescriptionRepository.count({ 
        where: { ...where, status: 'CANCELLED' },
      });
      const expired = await this.prescriptionRepository.count({ 
        where: { ...where, status: 'EXPIRED' },
      });
      const paid = await this.prescriptionRepository.count({ 
        where: { ...where, paymentStatus: 'PAID' },
      });

      // Statistiques par type
      const typeStats = await this.prescriptionRepository
        .createQueryBuilder('prescription')
        .select('prescription.type', 'type')
        .addSelect('COUNT(*)', 'count')
        .where(where)
        .groupBy('prescription.type')
        .getRawMany();

      // Statistiques par statut
      const statusStats = await this.prescriptionRepository
        .createQueryBuilder('prescription')
        .select('prescription.status', 'status')
        .addSelect('COUNT(*)', 'count')
        .where(where)
        .groupBy('prescription.status')
        .getRawMany();

      return {
        period,
        total,
        active,
        completed,
        cancelled,
        expired,
        paid,
        completionRate: total > 0 ? (completed / total) * 100 : 0,
        paymentRate: total > 0 ? (paid / total) * 100 : 0,
        typeBreakdown: typeStats,
        statusBreakdown: statusStats,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la génération des statistiques: ${error.message}`);
      throw error;
    }
  }

  async getOverviewStatistics(period: string): Promise<any> {
    try {
      this.logger.log(`Génération des statistiques globales pour la période: ${period}`);

      const now = new Date();
      let startDate: Date;

      switch (period) {
        case 'TODAY':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case 'WEEK':
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case 'MONTH':
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        case 'QUARTER':
          startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
          break;
        case 'YEAR':
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        default:
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      }

      const where = {
        prescriptionDate: Between(startDate, now),
      };

      const total = await this.prescriptionRepository.count({ where });
      const active = await this.prescriptionRepository.count({ 
        where: { ...where, status: 'ACTIVE' },
      });
      const completed = await this.prescriptionRepository.count({ 
        where: { ...where, status: 'COMPLETED' },
      });
      const cancelled = await this.prescriptionRepository.count({ 
        where: { ...where, status: 'CANCELLED' },
      });
      const expired = await this.prescriptionRepository.count({ 
        where: { ...where, status: 'EXPIRED' },
      });
      const paid = await this.prescriptionRepository.count({ 
        where: { ...where, paymentStatus: 'PAID' },
      });

      return {
        period,
        total,
        active,
        completed,
        cancelled,
        expired,
        paid,
        completionRate: total > 0 ? (completed / total) * 100 : 0,
        paymentRate: total > 0 ? (paid / total) * 100 : 0,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la génération des statistiques globales: ${error.message}`);
      throw error;
    }
  }

  async exportPrescriptions(params: {
    format: string;
    doctorId?: string;
    patientId?: string;
    dateFrom?: Date;
    dateTo?: Date;
    userId: string;
  }): Promise<any> {
    try {
      this.logger.log(`Export des prescriptions au format: ${params.format}`);

      const prescriptions = await this.findAll({
        doctorId: params.doctorId,
        patientId: params.patientId,
        dateFrom: params.dateFrom,
        dateTo: params.dateTo,
        userId: params.userId,
        limit: 10000,
      });

      const exportData = Prescription.toExportFormat(prescriptions.prescriptions);

      if (params.format === 'CSV') {
        return {
          format: 'CSV',
          data: this.convertToCSV(exportData),
          filename: `prescriptions_export_${Date.now()}.csv`,
          downloadUrl: `/exports/prescriptions_export_${Date.now()}.csv`,
          size: exportData.toString().length,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        };
      }

      return {
        format: 'JSON',
        data: exportData,
        filename: `prescriptions_export_${Date.now()}.json`,
        downloadUrl: `/exports/prescriptions_export_${Date.now()}.json`,
        size: exportData.toString().length,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      };
    } catch (error) {
      this.logger.error(`Erreur lors de l'export des prescriptions: ${error.message}`);
      throw error;
    }
  }

  async importPrescriptions(params: {
    format: string;
    data: any[];
    userId: string;
    validateData?: boolean;
    updateExisting?: boolean;
  }): Promise<{
    successful: number;
    failed: number;
    updated: number;
    errors: string[];
  }> {
    try {
      this.logger.log(`Import de ${params.data.length} prescriptions`);

      let successful = 0;
      let failed = 0;
      let updated = 0;
      const errors: string[] = [];

      for (let i = 0; i < params.data.length; i++) {
        try {
          const prescriptionData = Prescription.fromImportFormat(params.data[i]);
          prescriptionData.createdBy = params.userId;

          if (params.validateData) {
            const validationErrors = prescriptionData.validate();
            if (validationErrors.length > 0) {
              failed++;
              errors.push(`Ligne ${i + 1}: ${validationErrors.join(', ')}`);
              continue;
            }
          }

          await this.create(prescriptionData, params.userId);
          successful++;
        } catch (error) {
          failed++;
          errors.push(`Ligne ${i + 1}: ${error.message}`);
        }
      }

      this.logger.log(`Import terminé: ${successful} succès, ${failed} échecs, ${updated} mises à jour`);
      return { successful, failed, updated, errors };
    } catch (error) {
      this.logger.error(`Erreur lors de l'import des prescriptions: ${error.message}`);
      throw error;
    }
  }

  // Méthodes utilitaires privées
  private async generatePrescriptionNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `PRE-${year}`;
    
    // Compter le nombre de prescriptions pour cette année
    const count = await this.prescriptionRepository.count({
      where: {
        prescriptionNumber: Like(`${prefix}%`),
      },
    });

    // Générer le numéro avec padding
    const sequence = (count + 1).toString().padStart(6, '0');
    return `${prefix}-${sequence}`;
  }

  private canAccessPrescription(prescription: Prescription, userId: string, userRole: UserRole): boolean {
    // Le patient peut accéder à ses propres prescriptions
    if (userRole === UserRole.PATIENT && prescription.patientId === userId) {
      return true;
    }

    // Le médecin peut accéder à ses prescriptions
    if (userRole === UserRole.MEDICIN && prescription.doctorId === userId) {
      return true;
    }

    // Le pharmacien peut accéder aux prescriptions actives
    if (userRole === UserRole.PHARMACIEN && prescription.isActive) {
      return true;
    }

    // Les administrateurs peuvent accéder à toutes les prescriptions
    if ([UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN].includes(userRole)) {
      return true;
    }

    return false;
  }

  private async sendPrescriptionNotifications(prescription: Prescription, action: string): Promise<void> {
    try {
      const notificationData = {
        prescriptionId: prescription.id,
        patientId: prescription.patientId,
        doctorId: prescription.doctorId,
        prescriptionNumber: prescription.prescriptionNumber,
        type: prescription.type,
        status: prescription.status,
        prescriptionDate: prescription.prescriptionDate,
        action,
        createdAt: new Date(),
      };

      await this.medicalPrescriptionsQueue.add('prescription-notification', notificationData, {
        delay: 0,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      this.logger.log(`Notification envoyée pour l'action: ${action} sur la prescription: ${prescription.id}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi de la notification: ${error.message}`);
    }
  }

  private convertToCSV(data: any[]): string {
    const headers = [
      'ID',
      'Numéro de prescription',
      'Patient ID',
      'Médecin ID',
      'Type',
      'Statut',
      'Date de prescription',
      'Diagnostic',
      'Notes cliniques',
      'Instructions patient',
      'Instructions spéciales',
      'Date de début',
      'Date de fin',
      'Durée (jours)',
      'Renouvelable',
      'Nombre de renouvellements',
      'Urgent',
      'Chronique',
      'Coût total',
      'Statut de paiement',
      'Méthode de paiement',
      'Assuré',
      'Couverture assurance',
      'Date de délivrance',
      'Délivré par',
      'Date de création',
    ];

    const csvRows = [headers.join(',')];

    for (const row of data) {
      const csvRow = [
        row.id || '',
        row.prescriptionNumber || '',
        row.patientId || '',
        row.doctorId || '',
        row.type || '',
        row.status || '',
        row.prescriptionDate || '',
        `"${row.diagnosis || ''}"`,
        `"${row.clinicalNotes || ''}"`,
        `"${row.patientInstructions || ''}"`,
        `"${row.specialInstructions || ''}"`,
        row.startDate || '',
        row.endDate || '',
        row.durationDays || '',
        row.isRenewable || false,
        row.renewalCount || 0,
        row.isUrgent || false,
        row.isChronic || false,
        row.totalCost || '',
        row.paymentStatus || '',
        row.paymentMethod || '',
        row.isInsured || false,
        row.insuranceCoverage || '',
        row.dispensedDate || '',
        row.dispensedBy || '',
        row.createdAt || '',
      ];
      csvRows.push(csvRow.join(','));
    }

    return csvRows.join('\n');
  }
}
