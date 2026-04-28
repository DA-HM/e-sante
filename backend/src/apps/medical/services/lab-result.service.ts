import { Injectable, NotFoundException, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Not, LessThan, MoreThan, Between } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { v4 as uuidv4 } from 'uuid';

import { LabResult } from '../../libs/database/entities/lab-result.entity';
import { Patient } from '../../libs/database/entities/patient.entity';
import { User } from '../../libs/database/entities/user.entity';
import { Prescription } from '../../libs/database/entities/prescription.entity';
import { UserRole } from '@e-sante/shared';

@Injectable()
export class LabResultService {
  private readonly logger = new Logger(LabResultService.name);

  constructor(
    @InjectRepository(LabResult)
    private labResultRepository: Repository<LabResult>,
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Prescription)
    private prescriptionRepository: Repository<Prescription>,
    private configService: ConfigService,
    @InjectQueue('medical-lab-results') private medicalLabResultsQueue: Queue,
  ) {}

  async create(resultData: {
    patientId: string;
    doctorId?: string;
    labTechnicianId?: string;
    laboratoryId?: string;
    laboratoryName?: string;
    testType: 'BLOOD' | 'URINE' | 'STOOL' | 'SWAB' | 'BIOPSY' | 'CSF' | 'SERUM' | 'PLASMA' | 'OTHER';
    category: 'HEMATOLOGY' | 'BIOCHEMISTRY' | 'MICROBIOLOGY' | 'IMMUNOLOGY' | 'TOXICOLOGY' | 'GENETICS' | 'HISTOLOGY' | 'CYTOLOGY' | 'OTHER';
    testName: string;
    testCode?: string;
    urgency?: 'ROUTINE' | 'URGENT' | 'STAT' | 'EMERGENCY';
    clinicalIndications?: string;
    collectionInstructions?: string;
    preparationInstructions?: string;
    sampleType?: 'WHOLE_BLOOD' | 'SERUM' | 'PLASMA' | 'URINE' | 'STOOL' | 'SWAB' | 'TISSUE' | 'CSF' | 'OTHER';
    sampleVolume?: number;
    sampleVolumeUnit?: string;
    sampleContainer?: string;
    storageConditions?: string;
    prescriptionId?: string;
    cost?: number;
    createdBy: string;
  }): Promise<LabResult> {
    try {
      this.logger.log(`Création d'un résultat de laboratoire pour le patient: ${resultData.patientId}`);

      // Vérifier si le patient existe
      const patient = await this.patientRepository.findOne({
        where: { id: resultData.patientId, isActive: true },
      });

      if (!patient) {
        throw new NotFoundException('Patient non trouvé');
      }

      // Vérifier si le médecin existe (si spécifié)
      if (resultData.doctorId) {
        const doctor = await this.userRepository.findOne({
          where: { id: resultData.doctorId },
        });

        if (!doctor) {
          throw new NotFoundException('Médecin non trouvé');
        }
      }

      // Vérifier si le laborantin existe (si spécifié)
      if (resultData.labTechnicianId) {
        const technician = await this.userRepository.findOne({
          where: { id: resultData.labTechnicianId },
        });

        if (!technician) {
          throw new NotFoundException('Laborantin non trouvé');
        }
      }

      // Vérifier si la prescription existe (si spécifiée)
      if (resultData.prescriptionId) {
        const prescription = await this.prescriptionRepository.findOne({
          where: { id: resultData.prescriptionId },
        });

        if (!prescription) {
          throw new NotFoundException('Prescription non trouvée');
        }
      }

      // Générer un numéro de résultat unique
      const resultNumber = await this.generateResultNumber();

      // Créer le résultat de laboratoire
      const labResult = this.labResultRepository.create({
        id: uuidv4(),
        resultNumber,
        patientId: resultData.patientId,
        doctorId: resultData.doctorId,
        labTechnicianId: resultData.labTechnicianId,
        laboratoryId: resultData.laboratoryId,
        laboratoryName: resultData.laboratoryName?.trim(),
        testType: resultData.testType,
        category: resultData.category,
        testName: resultData.testName.trim(),
        testCode: resultData.testCode?.trim(),
        status: 'PENDING',
        urgency: resultData.urgency || 'ROUTINE',
        clinicalIndications: resultData.clinicalIndications?.trim(),
        collectionInstructions: resultData.collectionInstructions?.trim(),
        preparationInstructions: resultData.preparationInstructions?.trim(),
        sampleType: resultData.sampleType,
        sampleVolume: resultData.sampleVolume,
        sampleVolumeUnit: resultData.sampleVolumeUnit?.trim(),
        sampleContainer: resultData.sampleContainer?.trim(),
        storageConditions: resultData.storageConditions?.trim(),
        prescriptionId: resultData.prescriptionId,
        cost: resultData.cost,
        paymentStatus: resultData.cost ? 'PENDING' : null,
        createdBy: resultData.createdBy,
      });

      const savedResult = await this.labResultRepository.save(labResult);

      // Envoyer les notifications
      await this.sendLabResultNotifications(savedResult, 'created');

      this.logger.log(`Résultat de laboratoire créé avec succès: ${savedResult.id}`);
      return savedResult;
    } catch (error) {
      this.logger.error(`Erreur lors de la création du résultat de laboratoire: ${error.message}`);
      throw error;
    }
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    doctorId?: string;
    patientId?: string;
    labTechnicianId?: string;
    status?: string;
    testType?: string;
    category?: string;
    urgency?: string;
    dateFrom?: Date;
    dateTo?: Date;
    hasAbnormalResults?: boolean;
    hasCriticalResults?: boolean;
    userId?: string;
  }): Promise<{
    results: LabResult[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      this.logger.log(`Recherche des résultats de laboratoire avec filtres`);

      const {
        page = 1,
        limit = 20,
        doctorId,
        patientId,
        labTechnicianId,
        status,
        testType,
        category,
        urgency,
        dateFrom,
        dateTo,
        hasAbnormalResults,
        hasCriticalResults,
        userId,
      } = params;

      const skip = (page - 1) * limit;
      const where: any = {};

      // Appliquer les filtres
      if (doctorId) where.doctorId = doctorId;
      if (patientId) where.patientId = patientId;
      if (labTechnicianId) where.labTechnicianId = labTechnicianId;
      if (status) where.status = status;
      if (testType) where.testType = testType;
      if (category) where.category = category;
      if (urgency) where.urgency = urgency;
      if (hasAbnormalResults !== undefined) where.hasAbnormalResults = hasAbnormalResults;
      if (hasCriticalResults !== undefined) where.hasCriticalResults = hasCriticalResults;

      // Filtrage par plage de dates
      if (dateFrom || dateTo) {
        where.createdAt = {};
        if (dateFrom) where.createdAt.gte = dateFrom;
        if (dateTo) where.createdAt.lte = dateTo;
      }

      // Vérifier les permissions de l'utilisateur
      if (userId) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
          throw new NotFoundException('Utilisateur non trouvé');
        }

        // Si l'utilisateur n'est pas admin, limiter aux résultats accessibles
        if (![UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN].includes(user.role)) {
          if (user.role === UserRole.MEDICIN) {
            where.doctorId = userId;
          } else if (user.role === UserRole.PATIENT) {
            where.patientId = userId;
            where.status = ['COMPLETED', 'REVIEWED', 'APPROVED'];
          } else if (user.role === UserRole.LABORANTIN) {
            where.labTechnicianId = userId;
          }
        }
      }

      const [results, total] = await this.labResultRepository.findAndCount({
        where,
        relations: ['patient', 'doctor', 'labTechnician', 'validatedBy', 'approvedBy', 'prescription'],
        order: {
          createdAt: 'DESC',
        },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        results,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des résultats de laboratoire: ${error.message}`);
      throw error;
    }
  }

  async findByUser(userId: string, userRole: UserRole, options: {
    page?: number;
    limit?: number;
    status?: string;
    testType?: string;
    category?: string;
  } = {}): Promise<{
    results: LabResult[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      this.logger.log(`Recherche des résultats de laboratoire pour l'utilisateur: ${userId}`);

      const {
        page = 1,
        limit = 20,
        status,
        testType,
        category,
      } = options;

      const skip = (page - 1) * limit;
      const where: any = {};

      // Filtrer selon le rôle de l'utilisateur
      if (userRole === UserRole.MEDICIN) {
        where.doctorId = userId;
      } else if (userRole === UserRole.PATIENT) {
        where.patientId = userId;
        where.status = ['COMPLETED', 'REVIEWED', 'APPROVED'];
      } else if (userRole === UserRole.LABORANTIN) {
        where.labTechnicianId = userId;
      }

      if (status) where.status = status;
      if (testType) where.testType = testType;
      if (category) where.category = category;

      const [results, total] = await this.labResultRepository.findAndCount({
        where,
        relations: ['patient', 'doctor', 'labTechnician'],
        order: {
          createdAt: 'DESC',
        },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        results,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des résultats utilisateur: ${error.message}`);
      throw error;
    }
  }

  async findById(id: string, userId?: string, userRole?: UserRole): Promise<LabResult> {
    try {
      const result = await this.labResultRepository.findOne({
        where: { id },
        relations: ['patient', 'doctor', 'labTechnician', 'validatedBy', 'approvedBy', 'prescription', 'files'],
      });

      if (!result) {
        throw new NotFoundException('Résultat de laboratoire non trouvé');
      }

      // Vérifier les permissions
      if (userId && userRole) {
        if (!this.canAccessLabResult(result, userId, userRole)) {
          throw new BadRequestException('Accès non autorisé à ce résultat de laboratoire');
        }
      }

      return result;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche du résultat de laboratoire ${id}: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateData: {
    testName?: string;
    testCode?: string;
    clinicalIndications?: string;
    collectionInstructions?: string;
    preparationInstructions?: string;
    sampleType?: string;
    sampleVolume?: number;
    sampleVolumeUnit?: string;
    sampleContainer?: string;
    storageConditions?: string;
    cost?: number;
    updatedBy: string;
  }): Promise<LabResult> {
    try {
      this.logger.log(`Mise à jour du résultat de laboratoire: ${id}`);

      const result = await this.findById(id, updateData.updatedBy);

      // Vérifier si le résultat peut être modifié
      if (!result.canBeUpdated()) {
        throw new BadRequestException('Ce résultat ne peut plus être modifié');
      }

      // Mettre à jour les champs autorisés
      const allowedUpdates = [
        'testName',
        'testCode',
        'clinicalIndications',
        'collectionInstructions',
        'preparationInstructions',
        'sampleType',
        'sampleVolume',
        'sampleVolumeUnit',
        'sampleContainer',
        'storageConditions',
        'cost',
      ];

      const updateFields: any = {};
      
      for (const field of allowedUpdates) {
        if (updateData[field] !== undefined) {
          if (['testName', 'testCode', 'clinicalIndications', 'collectionInstructions', 'preparationInstructions', 'sampleVolumeUnit', 'sampleContainer', 'storageConditions'].includes(field)) {
            updateFields[field] = updateData[field].trim();
          } else {
            updateFields[field] = updateData[field];
          }
        }
      }

      updateFields.updatedBy = updateData.updatedBy;
      updateFields.updatedAt = new Date();

      await this.labResultRepository.update(id, updateFields);

      const updatedResult = await this.findById(id, updateData.updatedBy);

      // Envoyer les notifications
      await this.sendLabResultNotifications(updatedResult, 'updated');

      this.logger.log(`Résultat de laboratoire ${id} mis à jour avec succès`);
      return updatedResult;
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour du résultat de laboratoire ${id}: ${error.message}`);
      throw error;
    }
  }

  async startAnalysis(id: string, technicianId: string): Promise<LabResult> {
    try {
      this.logger.log(`Démarrage de l'analyse: ${id}`);

      const result = await this.findById(id);

      if (!result.canBeUpdated()) {
        throw new BadRequestException('Ce résultat ne peut plus être modifié');
      }

      result.markAsStarted(technicianId);
      await this.labResultRepository.save(result);

      // Envoyer les notifications
      await this.sendLabResultNotifications(result, 'analysis-started');

      this.logger.log(`Analyse démarrée avec succès: ${id}`);
      return result;
    } catch (error) {
      this.logger.error(`Erreur lors du démarrage de l'analyse ${id}: ${error.message}`);
      throw error;
    }
  }

  async completeAnalysis(id: string, results: any, technicianId: string): Promise<LabResult> {
    try {
      this.logger.log(`Terminaison de l'analyse: ${id}`);

      const result = await this.findById(id);

      if (!result.canBeUpdated()) {
        throw new BadRequestException('Ce résultat ne peut plus être modifié');
      }

      result.markAsCompleted(results, technicianId);
      await this.labResultRepository.save(result);

      // Envoyer les notifications
      await this.sendLabResultNotifications(result, 'analysis-completed');

      this.logger.log(`Analyse terminée avec succès: ${id}`);
      return result;
    } catch (error) {
      this.logger.error(`Erreur lors de la terminaison de l'analyse ${id}: ${error.message}`);
      throw error;
    }
  }

  async validate(id: string, validatedById: string, notes?: string): Promise<LabResult> {
    try {
      this.logger.log(`Validation du résultat: ${id}`);

      const result = await this.findById(id);

      if (!result.canBeValidated()) {
        throw new BadRequestException('Ce résultat ne peut pas être validé');
      }

      result.markAsValidated(validatedById, notes);
      await this.labResultRepository.save(result);

      // Envoyer les notifications
      await this.sendLabResultNotifications(result, 'validated');

      this.logger.log(`Résultat validé avec succès: ${id}`);
      return result;
    } catch (error) {
      this.logger.error(`Erreur lors de la validation du résultat ${id}: ${error.message}`);
      throw error;
    }
  }

  async approve(id: string, approvedById: string, notes?: string): Promise<LabResult> {
    try {
      this.logger.log(`Approbation du résultat: ${id}`);

      const result = await this.findById(id);

      if (!result.canBeApproved()) {
        throw new BadRequestException('Ce résultat ne peut pas être approuvé');
      }

      result.markAsApproved(approvedById, notes);
      await this.labResultRepository.save(result);

      // Envoyer les notifications
      await this.sendLabResultNotifications(result, 'approved');

      this.logger.log(`Résultat approuvé avec succès: ${id}`);
      return result;
    } catch (error) {
      this.logger.error(`Erreur lors de l'approbation du résultat ${id}: ${error.message}`);
      throw error;
    }
  }

  async reject(id: string, reason: string, rejectedById: string): Promise<LabResult> {
    try {
      this.logger.log(`Rejet du résultat: ${id}`);

      const result = await this.findById(id);

      if (!result.canBeRejected()) {
        throw new BadRequestException('Ce résultat ne peut pas être rejeté');
      }

      result.markAsRejected(reason, rejectedById);
      await this.labResultRepository.save(result);

      // Envoyer les notifications
      await this.sendLabResultNotifications(result, 'rejected');

      this.logger.log(`Résultat rejeté avec succès: ${id}`);
      return result;
    } catch (error) {
      this.logger.error(`Erreur lors du rejet du résultat ${id}: ${error.message}`);
      throw error;
    }
  }

  async cancel(id: string, reason: string, cancelledById: string): Promise<LabResult> {
    try {
      this.logger.log(`Annulation du résultat: ${id}`);

      const result = await this.findById(id, cancelledById);

      if (!result.canBeCancelled()) {
        throw new BadRequestException('Ce résultat ne peut pas être annulé');
      }

      result.markAsCancelled(reason, cancelledById);
      await this.labResultRepository.save(result);

      // Envoyer les notifications
      await this.sendLabResultNotifications(result, 'cancelled');

      this.logger.log(`Résultat annulé avec succès: ${id}`);
      return result;
    } catch (error) {
      this.logger.error(`Erreur lors de l'annulation du résultat ${id}: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string, deletedBy: string): Promise<void> {
    try {
      this.logger.log(`Suppression du résultat: ${id}`);

      const result = await this.findById(id, deletedBy);

      await this.labResultRepository.delete(id);

      // Envoyer les notifications
      await this.sendLabResultNotifications(result, 'deleted');

      this.logger.log(`Résultat supprimé avec succès: ${id}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression du résultat ${id}: ${error.message}`);
      throw error;
    }
  }

  async getCriticalResults(): Promise<LabResult[]> {
    try {
      this.logger.log(`Recherche des résultats critiques`);

      const results = await this.labResultRepository.find({
        where: { 
          hasCriticalResults: true,
          status: ['COMPLETED', 'REVIEWED', 'APPROVED'],
        },
        relations: ['patient', 'doctor', 'labTechnician'],
        order: {
          createdAt: 'DESC',
        },
      });

      return results;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des résultats critiques: ${error.message}`);
      throw error;
    }
  }

  async getPendingResults(): Promise<LabResult[]> {
    try {
      this.logger.log(`Recherche des résultats en attente`);

      const results = await this.labResultRepository.find({
        where: { 
          status: 'PENDING',
        },
        relations: ['patient', 'doctor'],
        order: {
          createdAt: 'ASC',
        },
      });

      return results;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des résultats en attente: ${error.message}`);
      throw error;
    }
  }

  async getDashboardStatistics(period: string, userId?: string, userRole?: UserRole): Promise<any> {
    try {
      this.logger.log(`Génération des statistiques du tableau de bord`);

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
        createdAt: Between(startDate, now),
      };

      // Filtrer selon le rôle
      if (userId && userRole) {
        if (userRole === UserRole.LABORANTIN) {
          where.labTechnicianId = userId;
        } else if (userRole === UserRole.MEDICIN) {
          where.doctorId = userId;
        }
      }

      const total = await this.labResultRepository.count({ where });
      const pending = await this.labResultRepository.count({ 
        where: { ...where, status: 'PENDING' },
      });
      const inProgress = await this.labResultRepository.count({ 
        where: { ...where, status: 'IN_PROGRESS' },
      });
      const completed = await this.labResultRepository.count({ 
        where: { ...where, status: 'COMPLETED' },
      });
      const reviewed = await this.labResultRepository.count({ 
        where: { ...where, status: 'REVIEWED' },
      });
      const approved = await this.labResultRepository.count({ 
        where: { ...where, status: 'APPROVED' },
      });
      const critical = await this.labResultRepository.count({ 
        where: { ...where, hasCriticalResults: true },
      });

      // Statistiques par type
      const typeStats = await this.labResultRepository
        .createQueryBuilder('result')
        .select('result.testType', 'testType')
        .addSelect('COUNT(*)', 'count')
        .where(where)
        .groupBy('result.testType')
        .getRawMany();

      // Statistiques par catégorie
      const categoryStats = await this.labResultRepository
        .createQueryBuilder('result')
        .select('result.category', 'category')
        .addSelect('COUNT(*)', 'count')
        .where(where)
        .groupBy('result.category')
        .getRawMany();

      // Statistiques par statut
      const statusStats = await this.labResultRepository
        .createQueryBuilder('result')
        .select('result.status', 'status')
        .addSelect('COUNT(*)', 'count')
        .where(where)
        .groupBy('result.status')
        .getRawMany();

      return {
        period,
        total,
        pending,
        inProgress,
        completed,
        reviewed,
        approved,
        critical,
        completionRate: total > 0 ? ((completed + reviewed + approved) / total) * 100 : 0,
        criticalRate: total > 0 ? (critical / total) * 100 : 0,
        typeBreakdown: typeStats,
        categoryBreakdown: categoryStats,
        statusBreakdown: statusStats,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la génération des statistiques: ${error.message}`);
      throw error;
    }
  }

  // Méthodes utilitaires privées
  private async generateResultNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `LAB-${year}`;
    
    // Compter le nombre de résultats pour cette année
    const count = await this.labResultRepository.count({
      where: {
        resultNumber: Like(`${prefix}%`),
      },
    });

    // Générer le numéro avec padding
    const sequence = (count + 1).toString().padStart(6, '0');
    return `${prefix}-${sequence}`;
  }

  private canAccessLabResult(result: LabResult, userId: string, userRole: UserRole): boolean {
    // Le patient peut accéder à ses propres résultats approuvés
    if (userRole === UserRole.PATIENT && result.patientId === userId && result.status === 'APPROVED') {
      return true;
    }

    // Le médecin peut accéder à ses résultats
    if (userRole === UserRole.MEDICIN && result.doctorId === userId) {
      return true;
    }

    // Le laborantin peut accéder à ses résultats
    if (userRole === UserRole.LABORANTIN && result.labTechnicianId === userId) {
      return true;
    }

    // Les administrateurs peuvent accéder à tous les résultats
    if ([UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN].includes(userRole)) {
      return true;
    }

    return false;
  }

  private async sendLabResultNotifications(result: LabResult, action: string): Promise<void> {
    try {
      const notificationData = {
        resultId: result.id,
        resultNumber: result.resultNumber,
        patientId: result.patientId,
        doctorId: result.doctorId,
        testName: result.testName,
        testType: result.testType,
        status: result.status,
        urgency: result.urgency,
        hasCriticalResults: result.hasCriticalResults,
        action,
        createdAt: new Date(),
      };

      await this.medicalLabResultsQueue.add('lab-result-notification', notificationData, {
        delay: 0,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      this.logger.log(`Notification envoyée pour l'action: ${action} sur le résultat: ${result.id}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi de la notification: ${error.message}`);
    }
  }
}
