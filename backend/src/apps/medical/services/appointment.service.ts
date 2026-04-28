import { Injectable, NotFoundException, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Not, LessThan, MoreThan, Between } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { v4 as uuidv4 } from 'uuid';

import { Appointment } from '../../libs/database/entities/appointment.entity';
import { Patient } from '../../libs/database/entities/patient.entity';
import { User } from '../../libs/database/entities/user.entity';
import { UserRole } from '@e-sante/shared';

import { CreateAppointmentDto } from '../dto/create-appointment.dto';
import { UpdateAppointmentDto } from '../dto/update-appointment.dto';

@Injectable()
export class AppointmentService {
  private readonly logger = new Logger(AppointmentService.name);

  constructor(
    @InjectRepository(Appointment)
    private appointmentRepository: Repository<Appointment>,
    @InjectRepository(Patient)
    private patientRepository: Repository<Patient>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
    @InjectQueue('medical-appointments') private medicalAppointmentsQueue: Queue,
  ) {}

  async create(createAppointmentDto: CreateAppointmentDto, createdBy: string): Promise<Appointment> {
    try {
      this.logger.log(`Création d'un rendez-vous pour le patient: ${createAppointmentDto.patientId}`);

      // Vérifier si le patient existe
      const patient = await this.patientRepository.findOne({
        where: { id: createAppointmentDto.patientId, isActive: true },
      });

      if (!patient) {
        throw new NotFoundException('Patient non trouvé');
      }

      // Vérifier si le médecin existe
      const doctor = await this.userRepository.findOne({
        where: { id: createAppointmentDto.doctorId },
      });

      if (!doctor) {
        throw new NotFoundException('Médecin non trouvé');
      }

      // Vérifier si le médecin a le bon rôle
      if (![UserRole.MEDICIN, UserRole.SUPER_ADMIN].includes(doctor.role)) {
        throw new BadRequestException('L\'utilisateur spécifié n\'est pas un médecin');
      }

      // Vérifier les conflits d\'horaire
      const conflict = await this.checkTimeConflict(
        createAppointmentDto.doctorId,
        createAppointmentDto.scheduledDate,
        createAppointmentDto.durationMinutes || 30,
      );

      if (conflict) {
        throw new ConflictException('Conflit d\'horaire avec un autre rendez-vous');
      }

      // Créer le rendez-vous
      const appointment = this.appointmentRepository.create({
        id: uuidv4(),
        patientId: createAppointmentDto.patientId,
        doctorId: createAppointmentDto.doctorId,
        type: createAppointmentDto.type,
        status: 'SCHEDULED',
        scheduledDate: createAppointmentDto.scheduledDate,
        durationMinutes: createAppointmentDto.durationMinutes || 30,
        reason: createAppointmentDto.reason.trim(),
        notes: createAppointmentDto.notes?.trim(),
        symptoms: createAppointmentDto.symptoms?.trim(),
        location: createAppointmentDto.location?.trim(),
        consultationType: createAppointmentDto.consultationType?.trim(),
        priority: createAppointmentDto.priority || 'NORMAL',
        isFirstVisit: createAppointmentDto.isFirstVisit || false,
        patientConfirmed: false,
        isTeleconsultation: createAppointmentDto.isTeleconsultation || false,
        teleconsultationUrl: createAppointmentDto.teleconsultationUrl?.trim(),
        cost: createAppointmentDto.cost,
        paymentStatus: createAppointmentDto.paymentInfo?.status,
        createdBy,
      });

      const savedAppointment = await this.appointmentRepository.save(appointment);

      // Envoyer les notifications
      await this.sendAppointmentNotifications(savedAppointment, 'created');

      this.logger.log(`Rendez-vous créé avec succès: ${savedAppointment.id}`);
      return savedAppointment;
    } catch (error) {
      this.logger.error(`Erreur lors de la création du rendez-vous: ${error.message}`);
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
    priority?: string;
    userId?: string;
  }): Promise<{
    appointments: Appointment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      this.logger.log(`Recherche des rendez-vous avec filtres`);

      const {
        page = 1,
        limit = 20,
        doctorId,
        patientId,
        status,
        type,
        dateFrom,
        dateTo,
        priority,
        userId,
      } = params;

      const skip = (page - 1) * limit;
      const where: any = {};

      // Appliquer les filtres
      if (doctorId) where.doctorId = doctorId;
      if (patientId) where.patientId = patientId;
      if (status) where.status = status;
      if (type) where.type = type;
      if (priority) where.priority = priority;

      // Filtrage par plage de dates
      if (dateFrom || dateTo) {
        where.scheduledDate = {};
        if (dateFrom) where.scheduledDate.gte = dateFrom;
        if (dateTo) where.scheduledDate.lte = dateTo;
      }

      // Vérifier les permissions de l'utilisateur
      if (userId) {
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
          throw new NotFoundException('Utilisateur non trouvé');
        }

        // Si l'utilisateur n'est pas admin, limiter aux rendez-vous accessibles
        if (![UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN].includes(user.role)) {
          if (user.role === UserRole.MEDICIN) {
            where.doctorId = userId;
          } else if (user.role === UserRole.PATIENT) {
            where.patientId = userId;
          }
        }
      }

      const [appointments, total] = await this.appointmentRepository.findAndCount({
        where,
        relations: ['patient', 'doctor', 'creator', 'updater'],
        order: {
          scheduledDate: 'ASC',
          createdAt: 'DESC',
        },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        appointments,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des rendez-vous: ${error.message}`);
      throw error;
    }
  }

  async findByUser(userId: string, userRole: UserRole, options: {
    page?: number;
    limit?: number;
    status?: string;
    upcoming?: boolean;
  } = {}): Promise<{
    appointments: Appointment[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      this.logger.log(`Recherche des rendez-vous pour l'utilisateur: ${userId}`);

      const {
        page = 1,
        limit = 20,
        status,
        upcoming,
      } = options;

      const skip = (page - 1) * limit;
      const where: any = {};

      // Filtrer selon le rôle de l'utilisateur
      if (userRole === UserRole.MEDICIN) {
        where.doctorId = userId;
      } else if (userRole === UserRole.PATIENT) {
        where.patientId = userId;
      } else if (userRole === UserRole.PHARMACIEN || userRole === UserRole.LABORANTIN) {
        // Les pharmaciens et laborantins peuvent voir tous les rendez-vous
        // mais avec certaines restrictions selon le statut
        where.status = ['CONFIRMED', 'IN_PROGRESS', 'COMPLETED'];
      }

      if (status) where.status = status;

      // Filtrer les rendez-vous à venir
      if (upcoming) {
        where.scheduledDate = MoreThan(new Date());
      }

      const [appointments, total] = await this.appointmentRepository.findAndCount({
        where,
        relations: ['patient', 'doctor'],
        order: {
          scheduledDate: 'ASC',
        },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(total / limit);

      return {
        appointments,
        total,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des rendez-vous utilisateur: ${error.message}`);
      throw error;
    }
  }

  async getTodayAppointments(doctorId: string, userRole: UserRole): Promise<Appointment[]> {
    try {
      this.logger.log(`Recherche des rendez-vous du jour pour: ${doctorId}`);

      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

      const where: any = {
        scheduledDate: Between(startOfDay, endOfDay),
      };

      // Filtrer selon le rôle
      if (userRole === UserRole.MEDICIN) {
        where.doctorId = doctorId;
      }

      const appointments = await this.appointmentRepository.find({
        where,
        relations: ['patient', 'doctor'],
        order: {
          scheduledDate: 'ASC',
        },
      });

      return appointments;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des rendez-vous du jour: ${error.message}`);
      throw error;
    }
  }

  async getUpcomingAppointments(doctorId: string, userRole: UserRole, days: number = 7): Promise<Appointment[]> {
    try {
      this.logger.log(`Recherche des rendez-vous à venir pour: ${doctorId}`);

      const now = new Date();
      const endDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

      const where: any = {
        scheduledDate: Between(now, endDate),
        status: ['SCHEDULED', 'CONFIRMED'],
      };

      // Filtrer selon le rôle
      if (userRole === UserRole.MEDICIN) {
        where.doctorId = doctorId;
      }

      const appointments = await this.appointmentRepository.find({
        where,
        relations: ['patient', 'doctor'],
        order: {
          scheduledDate: 'ASC',
        },
      });

      return appointments;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche des rendez-vous à venir: ${error.message}`);
      throw error;
    }
  }

  async checkAvailability(doctorId: string, date: Date, duration: number = 30): Promise<{
    available: boolean;
    conflicts?: {
      startTime: Date;
      endTime: Date;
      reason: string;
    }[];
    suggestions?: {
      startTime: Date;
      endTime: Date;
    }[];
  }> {
    try {
      this.logger.log(`Vérification de disponibilité pour le médecin: ${doctorId}`);

      const dayStart = new Date(date);
      dayStart.setHours(8, 0, 0, 0); // 8:00 AM

      const dayEnd = new Date(date);
      dayEnd.setHours(18, 0, 0, 0); // 6:00 PM

      const requestedStart = new Date(date);
      const requestedEnd = new Date(date.getTime() + duration * 60 * 1000);

      // Vérifier si le créneau est dans les heures de travail
      if (requestedStart < dayStart || requestedEnd > dayEnd) {
        return {
          available: false,
          conflicts: [{
            startTime: requestedStart,
            endTime: requestedEnd,
            reason: 'Hors des heures de travail (8:00 - 18:00)',
          }],
        };
      }

      // Rechercher les rendez-vous existants pour ce médecin ce jour-là
      const existingAppointments = await this.appointmentRepository.find({
        where: {
          doctorId,
          scheduledDate: Between(dayStart, dayEnd),
          status: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'],
        },
        order: {
          scheduledDate: 'ASC',
        },
      });

      const conflicts = [];
      for (const appointment of existingAppointments) {
        const appointmentStart = appointment.scheduledDate;
        const appointmentEnd = new Date(
          appointmentStart.getTime() + appointment.durationMinutes * 60 * 1000
        );

        // Vérifier le chevauchement
        if (
          (requestedStart < appointmentEnd && requestedEnd > appointmentStart)
        ) {
          conflicts.push({
            startTime: appointmentStart,
            endTime: appointmentEnd,
            reason: `Rendez-vous existant: ${appointment.reason}`,
          });
        }
      }

      const available = conflicts.length === 0;

      // Générer des suggestions si non disponible
      let suggestions = [];
      if (!available) {
        suggestions = this.generateTimeSuggestions(
          existingAppointments,
          duration,
          dayStart,
          dayEnd,
        );
      }

      return {
        available,
        conflicts,
        suggestions,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la vérification de disponibilité: ${error.message}`);
      throw error;
    }
  }

  async findById(id: string, userId?: string, userRole?: UserRole): Promise<Appointment> {
    try {
      const appointment = await this.appointmentRepository.findOne({
        where: { id },
        relations: ['patient', 'doctor', 'creator', 'updater'],
      });

      if (!appointment) {
        throw new NotFoundException('Rendez-vous non trouvé');
      }

      // Vérifier les permissions
      if (userId && userRole) {
        if (!this.canAccessAppointment(appointment, userId, userRole)) {
          throw new BadRequestException('Accès non autorisé à ce rendez-vous');
        }
      }

      return appointment;
    } catch (error) {
      this.logger.error(`Erreur lors de la recherche du rendez-vous ${id}: ${error.message}`);
      throw error;
    }
  }

  async update(id: string, updateData: UpdateAppointmentDto, updatedBy: string): Promise<Appointment> {
    try {
      this.logger.log(`Mise à jour du rendez-vous: ${id}`);

      const appointment = await this.findById(id, updatedBy);

      // Vérifier si le rendez-vous peut être modifié
      if (!['SCHEDULED', 'CONFIRMED'].includes(appointment.status)) {
        throw new BadRequestException('Ce rendez-vous ne peut plus être modifié');
      }

      // Mettre à jour les champs autorisés
      const allowedUpdates = [
        'scheduledDate',
        'durationMinutes',
        'reason',
        'notes',
        'symptoms',
        'location',
        'consultationType',
        'priority',
        'isTeleconsultation',
        'teleconsultationUrl',
        'cost',
      ];

      const updateFields: any = {};
      
      for (const field of allowedUpdates) {
        if (updateData[field] !== undefined) {
          if (['reason', 'notes', 'symptoms', 'location', 'consultationType', 'teleconsultationUrl'].includes(field)) {
            updateFields[field] = updateData[field].trim();
          } else {
            updateFields[field] = updateData[field];
          }
        }
      }

      // Vérifier les conflits d\'horaire si la date change
      if (updateData.scheduledDate && updateData.scheduledDate !== appointment.scheduledDate) {
        const conflict = await this.checkTimeConflict(
          appointment.doctorId,
          updateData.scheduledDate,
          updateData.durationMinutes || appointment.durationMinutes,
          id, // Exclure le rendez-vous actuel
        );

        if (conflict) {
          throw new ConflictException('Conflit d\'horaire avec un autre rendez-vous');
        }
      }

      updateFields.updatedBy = updatedBy;
      updateFields.updatedAt = new Date();

      await this.appointmentRepository.update(id, updateFields);

      const updatedAppointment = await this.findById(id, updatedBy);

      // Envoyer les notifications
      await this.sendAppointmentNotifications(updatedAppointment, 'updated');

      this.logger.log(`Rendez-vous ${id} mis à jour avec succès`);
      return updatedAppointment;
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour du rendez-vous ${id}: ${error.message}`);
      throw error;
    }
  }

  async confirm(id: string, confirmedBy: string): Promise<Appointment> {
    try {
      this.logger.log(`Confirmation du rendez-vous: ${id}`);

      const appointment = await this.findById(id, confirmedBy);

      if (!appointment.canBeConfirmed()) {
        throw new BadRequestException('Ce rendez-vous ne peut pas être confirmé');
      }

      await this.appointmentRepository.update(id, {
        status: 'CONFIRMED',
        updatedBy: confirmedBy,
        updatedAt: new Date(),
      });

      const confirmedAppointment = await this.findById(id, confirmedBy);

      // Envoyer les notifications
      await this.sendAppointmentNotifications(confirmedAppointment, 'confirmed');

      this.logger.log(`Rendez-vous ${id} confirmé avec succès`);
      return confirmedAppointment;
    } catch (error) {
      this.logger.error(`Erreur lors de la confirmation du rendez-vous ${id}: ${error.message}`);
      throw error;
    }
  }

  async cancel(id: string, reason: string, cancelledBy: string): Promise<Appointment> {
    try {
      this.logger.log(`Annulation du rendez-vous: ${id}`);

      const appointment = await this.findById(id, cancelledBy);

      if (!appointment.canBeCancelled()) {
        throw new BadRequestException('Ce rendez-vous ne peut pas être annulé');
      }

      await this.appointmentRepository.update(id, {
        status: 'CANCELLED',
        cancellationReason: reason.trim(),
        cancellationDate: new Date(),
        updatedBy: cancelledBy,
        updatedAt: new Date(),
      });

      const cancelledAppointment = await this.findById(id, cancelledBy);

      // Envoyer les notifications
      await this.sendAppointmentNotifications(cancelledAppointment, 'cancelled');

      this.logger.log(`Rendez-vous ${id} annulé avec succès`);
      return cancelledAppointment;
    } catch (error) {
      this.logger.error(`Erreur lors de l'annulation du rendez-vous ${id}: ${error.message}`);
      throw error;
    }
  }

  async reschedule(id: string, newDate: Date, reason?: string, rescheduledBy?: string): Promise<Appointment> {
    try {
      this.logger.log(`Report du rendez-vous: ${id}`);

      const appointment = await this.findById(id, rescheduledBy);

      if (!appointment.canBeRescheduled()) {
        throw new BadRequestException('Ce rendez-vous ne peut pas être reporté');
      }

      // Vérifier les conflits d\'horaire pour la nouvelle date
      const conflict = await this.checkTimeConflict(
        appointment.doctorId,
        newDate,
        appointment.durationMinutes,
        id, // Exclure le rendez-vous actuel
      );

      if (conflict) {
        throw new ConflictException('Conflit d\'horaire avec un autre rendez-vous');
      }

      // Créer un nouveau rendez-vous avec les mêmes informations
      const newAppointment = this.appointmentRepository.create({
        id: uuidv4(),
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        type: appointment.type,
        status: 'SCHEDULED',
        scheduledDate: newDate,
        durationMinutes: appointment.durationMinutes,
        reason: appointment.reason,
        notes: appointment.notes,
        symptoms: appointment.symptoms,
        location: appointment.location,
        consultationType: appointment.consultationType,
        priority: appointment.priority,
        isFirstVisit: appointment.isFirstVisit,
        patientConfirmed: false,
        isTeleconsultation: appointment.isTeleconsultation,
        teleconsultationUrl: appointment.teleconsultationUrl,
        cost: appointment.cost,
        paymentStatus: appointment.paymentStatus,
        originalAppointmentId: appointment.id,
        createdBy: rescheduledBy,
      });

      const savedNewAppointment = await this.appointmentRepository.save(newAppointment);

      // Mettre à jour l'ancien rendez-vous
      await this.appointmentRepository.update(id, {
        status: 'RESCHEDULED',
        rescheduledToId: savedNewAppointment.id,
        updatedBy: rescheduledBy,
        updatedAt: new Date(),
      });

      // Envoyer les notifications
      await this.sendAppointmentNotifications(savedNewAppointment, 'rescheduled');

      this.logger.log(`Rendez-vous reporté avec succès: ${id} -> ${savedNewAppointment.id}`);
      return savedNewAppointment;
    } catch (error) {
      this.logger.error(`Erreur lors du report du rendez-vous ${id}: ${error.message}`);
      throw error;
    }
  }

  async start(id: string, startedBy: string): Promise<Appointment> {
    try {
      this.logger.log(`Démarrage du rendez-vous: ${id}`);

      const appointment = await this.findById(id, startedBy);

      if (!appointment.canBeStarted()) {
        throw new BadRequestException('Ce rendez-vous ne peut pas être démarré');
      }

      await this.appointmentRepository.update(id, {
        status: 'IN_PROGRESS',
        startTime: new Date(),
        updatedBy: startedBy,
        updatedAt: new Date(),
      });

      const startedAppointment = await this.findById(id, startedBy);

      // Envoyer les notifications
      await this.sendAppointmentNotifications(startedAppointment, 'started');

      this.logger.log(`Rendez-vous ${id} démarré avec succès`);
      return startedAppointment;
    } catch (error) {
      this.logger.error(`Erreur lors du démarrage du rendez-vous ${id}: ${error.message}`);
      throw error;
    }
  }

  async complete(id: string, completionData: {
    diagnosis?: string;
    treatment?: string;
    notes?: string;
    postAppointmentInstructions?: string;
  }, completedBy: string): Promise<Appointment> {
    try {
      this.logger.log(`Terminaison du rendez-vous: ${id}`);

      const appointment = await this.findById(id, completedBy);

      if (!appointment.canBeCompleted()) {
        throw new BadRequestException('Ce rendez-vous ne peut pas être terminé');
      }

      await this.appointmentRepository.update(id, {
        status: 'COMPLETED',
        endTime: new Date(),
        diagnosis: completionData.diagnosis?.trim(),
        treatment: completionData.treatment?.trim(),
        notes: completionData.notes?.trim(),
        postAppointmentInstructions: completionData.postAppointmentInstructions?.trim(),
        updatedBy: completedBy,
        updatedAt: new Date(),
      });

      const completedAppointment = await this.findById(id, completedBy);

      // Envoyer les notifications
      await this.sendAppointmentNotifications(completedAppointment, 'completed');

      this.logger.log(`Rendez-vous ${id} terminé avec succès`);
      return completedAppointment;
    } catch (error) {
      this.logger.error(`Erreur lors de la terminaison du rendez-vous ${id}: ${error.message}`);
      throw error;
    }
  }

  async markNoShow(id: string, reason: string, markedBy: string): Promise<Appointment> {
    try {
      this.logger.log(`Marquage du rendez-vous comme non présenté: ${id}`);

      const appointment = await this.findById(id, markedBy);

      if (!appointment.isPast) {
        throw new BadRequestException('Ce rendez-vous n\'est pas encore dans le passé');
      }

      await this.appointmentRepository.update(id, {
        status: 'NO_SHOW',
        noShowReason: reason.trim(),
        updatedBy: markedBy,
        updatedAt: new Date(),
      });

      const noShowAppointment = await this.findById(id, markedBy);

      // Envoyer les notifications
      await this.sendAppointmentNotifications(noShowAppointment, 'no-show');

      this.logger.log(`Rendez-vous ${id} marqué comme non présenté`);
      return noShowAppointment;
    } catch (error) {
      this.logger.error(`Erreur lors du marquage du rendez-vous ${id}: ${error.message}`);
      throw error;
    }
  }

  async confirmPatientPresence(id: string, userId: string): Promise<Appointment> {
    try {
      this.logger.log(`Confirmation de présence du patient pour le rendez-vous: ${id}`);

      const appointment = await this.findById(id);

      if (appointment.patientConfirmed) {
        throw new BadRequestException('La présence du patient est déjà confirmée');
      }

      await this.appointmentRepository.update(id, {
        patientConfirmed: true,
        patientConfirmationDate: new Date(),
        updatedBy: userId,
        updatedAt: new Date(),
      });

      const confirmedAppointment = await this.findById(id);

      // Envoyer les notifications
      await this.sendAppointmentNotifications(confirmedAppointment, 'patient-confirmed');

      this.logger.log(`Présence du patient confirmée pour le rendez-vous ${id}`);
      return confirmedAppointment;
    } catch (error) {
      this.logger.error(`Erreur lors de la confirmation de présence: ${error.message}`);
      throw error;
    }
  }

  async rateSatisfaction(id: string, rating: string, comments?: string, ratedBy?: string): Promise<Appointment> {
    try {
      this.logger.log(`Évaluation du rendez-vous: ${id}`);

      const appointment = await this.findById(id);

      if (!appointment.isCompleted()) {
        throw new BadRequestException('Seul un rendez-vous terminé peut être évalué');
      }

      await this.appointmentRepository.update(id, {
        satisfactionRating: rating as any,
        satisfactionComments: comments?.trim(),
        updatedBy: ratedBy,
        updatedAt: new Date(),
      });

      const ratedAppointment = await this.findById(id);

      this.logger.log(`Rendez-vous ${id} évalué avec succès`);
      return ratedAppointment;
    } catch (error) {
      this.logger.error(`Erreur lors de l'évaluation du rendez-vous ${id}: ${error.message}`);
      throw error;
    }
  }

  async remove(id: string, deletedBy: string): Promise<void> {
    try {
      this.logger.log(`Suppression du rendez-vous: ${id}`);

      const appointment = await this.findById(id, deletedBy);

      await this.appointmentRepository.delete(id);

      // Envoyer les notifications
      await this.sendAppointmentNotifications(appointment, 'deleted');

      this.logger.log(`Rendez-vous ${id} supprimé avec succès`);
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression du rendez-vous ${id}: ${error.message}`);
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
        scheduledDate: Between(startDate, now),
      };

      // Filtrer selon le rôle
      if (userRole === UserRole.MEDICIN) {
        where.doctorId = doctorId;
      }

      const total = await this.appointmentRepository.count({ where });
      const completed = await this.appointmentRepository.count({ 
        where: { ...where, status: 'COMPLETED' },
      });
      const cancelled = await this.appointmentRepository.count({ 
        where: { ...where, status: 'CANCELLED' },
      });
      const noShows = await this.appointmentRepository.count({ 
        where: { ...where, status: 'NO_SHOW' },
      });

      // Statistiques par type
      const typeStats = await this.appointmentRepository
        .createQueryBuilder('appointment')
        .select('appointment.type', 'type')
        .addSelect('COUNT(*)', 'count')
        .where(where)
        .groupBy('appointment.type')
        .getRawMany();

      // Statistiques par statut
      const statusStats = await this.appointmentRepository
        .createQueryBuilder('appointment')
        .select('appointment.status', 'status')
        .addSelect('COUNT(*)', 'count')
        .where(where)
        .groupBy('appointment.status')
        .getRawMany();

      return {
        period,
        total,
        completed,
        cancelled,
        noShows,
        completionRate: total > 0 ? (completed / total) * 100 : 0,
        cancellationRate: total > 0 ? (cancelled / total) * 100 : 0,
        noShowRate: total > 0 ? (noShows / total) * 100 : 0,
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
        scheduledDate: Between(startDate, now),
      };

      const total = await this.appointmentRepository.count({ where });
      const completed = await this.appointmentRepository.count({ 
        where: { ...where, status: 'COMPLETED' },
      });
      const cancelled = await this.appointmentRepository.count({ 
        where: { ...where, status: 'CANCELLED' },
      });
      const noShows = await this.appointmentRepository.count({ 
        where: { ...where, status: 'NO_SHOW' },
      });

      return {
        period,
        total,
        completed,
        cancelled,
        noShows,
        completionRate: total > 0 ? (completed / total) * 100 : 0,
        cancellationRate: total > 0 ? (cancelled / total) * 100 : 0,
        noShowRate: total > 0 ? (noShows / total) * 100 : 0,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la génération des statistiques globales: ${error.message}`);
      throw error;
    }
  }

  // Méthodes utilitaires privées
  private async checkTimeConflict(
    doctorId: string, 
    requestedDate: Date, 
    duration: number, 
    excludeId?: string
  ): Promise<boolean> {
    const requestedStart = new Date(requestedDate);
    const requestedEnd = new Date(requestedDate.getTime() + duration * 60 * 1000);

    const where: any = {
      doctorId,
      status: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS'],
      scheduledDate: LessThan(requestedEnd),
    };

    if (excludeId) {
      where.id = Not(excludeId);
    }

    const existingAppointments = await this.appointmentRepository.find({
      where,
      order: {
        scheduledDate: 'ASC',
      },
    });

    for (const appointment of existingAppointments) {
      const appointmentEnd = new Date(
        appointment.scheduledDate.getTime() + appointment.durationMinutes * 60 * 1000
      );

      if (requestedStart < appointmentEnd && requestedEnd > appointment.scheduledDate) {
        return true; // Conflit détecté
      }
    }

    return false; // Pas de conflit
  }

  private generateTimeSuggestions(
    existingAppointments: Appointment[],
    duration: number,
    dayStart: Date,
    dayEnd: Date,
  ): Array<{ startTime: Date; endTime: Date }> {
    const suggestions = [];
    const sortedAppointments = existingAppointments.sort((a, b) => 
      a.scheduledDate.getTime() - b.scheduledDate.getTime()
    );

    let currentTime = new Date(dayStart);

    for (const appointment of sortedAppointments) {
      const appointmentEnd = new Date(
        appointment.scheduledDate.getTime() + appointment.durationMinutes * 60 * 1000
      );

      // Vérifier s'il y a un créneau avant ce rendez-vous
      if (currentTime.getTime() + duration * 60 * 1000 <= appointment.scheduledDate.getTime()) {
        suggestions.push({
          startTime: new Date(currentTime),
          endTime: new Date(currentTime.getTime() + duration * 60 * 1000),
        });
      }

      // Mettre à jour le temps actuel après le rendez-vous
      currentTime = new Date(Math.max(currentTime.getTime(), appointmentEnd.getTime()));
    }

    // Vérifier s'il y a un créneau après le dernier rendez-vous
    if (currentTime.getTime() + duration * 60 * 1000 <= dayEnd.getTime()) {
      suggestions.push({
        startTime: new Date(currentTime),
        endTime: new Date(currentTime.getTime() + duration * 60 * 1000),
      });
    }

    return suggestions.slice(0, 5); // Limiter à 5 suggestions
  }

  private canAccessAppointment(appointment: Appointment, userId: string, userRole: UserRole): boolean {
    // Le patient peut accéder à ses propres rendez-vous
    if (userRole === UserRole.PATIENT && appointment.patientId === userId) {
      return true;
    }

    // Le médecin peut accéder à ses rendez-vous
    if (userRole === UserRole.MEDICIN && appointment.doctorId === userId) {
      return true;
    }

    // Les administrateurs peuvent accéder à tous les rendez-vous
    if ([UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN].includes(userRole)) {
      return true;
    }

    return false;
  }

  private async sendAppointmentNotifications(appointment: Appointment, action: string): Promise<void> {
    try {
      const notificationData = {
        appointmentId: appointment.id,
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        type: appointment.type,
        status: appointment.status,
        scheduledDate: appointment.scheduledDate,
        reason: appointment.reason,
        action,
        createdAt: new Date(),
      };

      await this.medicalAppointmentsQueue.add('appointment-notification', notificationData, {
        delay: 0,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      this.logger.log(`Notification envoyée pour l'action: ${action} sur le rendez-vous: ${appointment.id}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi de la notification: ${error.message}`);
    }
  }
}
