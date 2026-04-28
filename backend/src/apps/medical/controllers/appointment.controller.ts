import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  Req, 
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { Request } from 'express';
import { Throttle } from '@nestjs/throttler';

import { AppointmentService } from '../services/appointment.service';
import { PatientService } from '../services/patient.service';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '@e-sante/shared';

import { CreateAppointmentDto } from '../dto/create-appointment.dto';
import { UpdateAppointmentDto } from '../dto/update-appointment.dto';

@ApiTags('Rendez-vous')
@Controller('appointments')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AppointmentController {
  constructor(
    private readonly appointmentService: AppointmentService,
    private readonly patientService: PatientService,
  ) {}

  @Post()
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(10, 60) // 10 créations par minute
  @ApiOperation({ summary: 'Créer un nouveau rendez-vous' })
  @ApiResponse({ 
    status: 201, 
    description: 'Rendez-vous créé avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Rendez-vous créé avec succès' },
        appointment: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
            patientId: { type: 'string', example: '456e7890-e89b-12d3-a456-426614174001' },
            doctorId: { type: 'string', example: '789e0123-e89b-12d3-a456-426614174002' },
            type: { type: 'string', example: 'CONSULTATION' },
            status: { type: 'string', example: 'SCHEDULED' },
            scheduledDate: { type: 'string', example: '2024-01-15T10:30:00Z' },
            durationMinutes: { type: 'number', example: 30 },
            reason: { type: 'string', example: 'Consultation de routine' },
            priority: { type: 'string', example: 'NORMAL' },
            isFirstVisit: { type: 'boolean', example: false },
            patientConfirmed: { type: 'boolean', example: false },
            createdAt: { type: 'string', example: '2024-01-15T10:30:00Z' },
          },
        },
      },
    },
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Données invalides ou conflit d\'horaire' 
  })
  @ApiResponse({ 
    status: 403, 
    description: 'Accès non autorisé' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Conflit d\'horaire avec un autre rendez-vous' 
  })
  async createAppointment(
    @Body() createAppointmentDto: CreateAppointmentDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointment = await this.appointmentService.create(createAppointmentDto, user.id);
    
    return {
      message: 'Rendez-vous créé avec succès',
      appointment,
    };
  }

  @Get()
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Lister les rendez-vous avec filtrage' })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    description: 'Page actuelle',
    example: 1,
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    description: 'Nombre de rendez-vous par page',
    example: 20,
  })
  @ApiQuery({ 
    name: 'doctorId', 
    required: false, 
    description: 'ID du médecin',
    example: 'doctor-123456',
  })
  @ApiQuery({ 
    name: 'patientId', 
    required: false, 
    description: 'ID du patient',
    example: 'patient-123456',
  })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    description: 'Statut du rendez-vous',
    enum: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED'],
  })
  @ApiQuery({ 
    name: 'type', 
    required: false, 
    description: 'Type de rendez-vous',
    enum: ['CONSULTATION', 'FOLLOW_UP', 'EMERGENCY', 'SURGERY', 'VACCINATION', 'CHECKUP', 'TELECONSULTATION'],
  })
  @ApiQuery({ 
    name: 'dateFrom', 
    required: false, 
    description: 'Date de début (YYYY-MM-DD)',
    example: '2024-01-01',
  })
  @ApiQuery({ 
    name: 'dateTo', 
    required: false, 
    description: 'Date de fin (YYYY-MM-DD)',
    example: '2024-01-31',
  })
  @ApiQuery({ 
    name: 'priority', 
    required: false, 
    description: 'Priorité',
    enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'],
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Liste des rendez-vous récupérée avec succès' 
  })
  async getAppointments(
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('limit', ParseIntPipe) limit: number = 20,
    @Query('doctorId') doctorId?: string,
    @Query('patientId') patientId?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('priority') priority?: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const result = await this.appointmentService.findAll({
      page,
      limit,
      doctorId,
      patientId,
      status,
      type,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
      priority,
      userId: user.id,
    });

    return result;
  }

  @Get('my-appointments')
  @Roles(UserRole.PATIENT, UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN)
  @ApiOperation({ summary: 'Lister les rendez-vous de l\'utilisateur connecté' })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    description: 'Page actuelle',
    example: 1,
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    description: 'Nombre de rendez-vous par page',
    example: 20,
  })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    description: 'Statut du rendez-vous',
    enum: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED'],
  })
  @ApiQuery({ 
    name: 'upcoming', 
    required: false, 
    description: 'Afficher uniquement les rendez-vous à venir',
    example: true,
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous de l\'utilisateur récupérés avec succès' 
  })
  async getMyAppointments(
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('limit', ParseIntPipe) limit: number = 20,
    @Query('status') status?: string,
    @Query('upcoming') upcoming?: boolean,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const result = await this.appointmentService.findByUser(user.id, user.role, {
      page,
      limit,
      status,
      upcoming,
    });

    return result;
  }

  @Get('today')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Lister les rendez-vous du jour' })
  @ApiQuery({ 
    name: 'doctorId', 
    required: false, 
    description: 'ID du médecin (optionnel)',
    example: 'doctor-123456',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous du jour récupérés avec succès' 
  })
  async getTodayAppointments(
    @Query('doctorId') doctorId?: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointments = await this.appointmentService.getTodayAppointments(
      doctorId || user.id,
      user.role,
    );

    return {
      appointments,
      total: appointments.length,
      date: new Date().toISOString().split('T')[0],
    };
  }

  @Get('upcoming')
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Lister les rendez-vous à venir' })
  @ApiQuery({ 
    name: 'doctorId', 
    required: false, 
    description: 'ID du médecin (optionnel)',
    example: 'doctor-123456',
  })
  @ApiQuery({ 
    name: 'days', 
    required: false, 
    description: 'Nombre de jours à venir',
    example: 7,
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous à venir récupérés avec succès' 
  })
  async getUpcomingAppointments(
    @Query('doctorId') doctorId?: string,
    @Query('days', ParseIntPipe) days: number = 7,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointments = await this.appointmentService.getUpcomingAppointments(
      doctorId || user.id,
      user.role,
      days,
    );

    return {
      appointments,
      total: appointments.length,
      period: `${days} jours`,
      from: new Date().toISOString(),
      to: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  @Get('availability')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Vérifier la disponibilité pour un créneau horaire' })
  @ApiQuery({ 
    name: 'doctorId', 
    required: true, 
    description: 'ID du médecin',
    example: 'doctor-123456',
  })
  @ApiQuery({ 
    name: 'date', 
    required: true, 
    description: 'Date (YYYY-MM-DD)',
    example: '2024-01-15',
  })
  @ApiQuery({ 
    name: 'duration', 
    required: false, 
    description: 'Durée en minutes',
    example: 30,
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Disponibilités récupérées avec succès' 
  })
  async checkAvailability(
    @Query('doctorId') doctorId: string,
    @Query('date') date: string,
    @Query('duration', ParseIntPipe) duration: number = 30,
  ) {
    const availability = await this.appointmentService.checkAvailability(
      doctorId,
      new Date(date),
      duration,
    );

    return {
      doctorId,
      date,
      duration,
      availability,
    };
  }

  @Get(':id')
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtenir les détails d\'un rendez-vous' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Détails du rendez-vous récupérés avec succès' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Rendez-vous non trouvé' 
  })
  async getAppointmentById(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointment = await this.appointmentService.findById(id, user.id, user.role);
    
    return {
      appointment,
    };
  }

  @Put(':id')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(15, 60) // 15 mises à jour par minute
  @ApiOperation({ summary: 'Mettre à jour un rendez-vous' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous à mettre à jour',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous mis à jour avec succès' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Rendez-vous non trouvé' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Conflit d\'horaire' 
  })
  async updateAppointment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAppointmentDto: UpdateAppointmentDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const updatedAppointment = await this.appointmentService.update(
      id,
      updateAppointmentDto,
      user.id,
    );
    
    return {
      message: 'Rendez-vous mis à jour avec succès',
      appointment: updatedAppointment,
    };
  }

  @Post(':id/confirm')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(10, 60) // 10 confirmations par minute
  @ApiOperation({ summary: 'Confirmer un rendez-vous' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous à confirmer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous confirmé avec succès' 
  })
  async confirmAppointment(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointment = await this.appointmentService.confirm(id, user.id);
    
    return {
      message: 'Rendez-vous confirmé avec succès',
      appointment,
    };
  }

  @Post(':id/cancel')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(5, 60) // 5 annulations par minute
  @ApiOperation({ summary: 'Annuler un rendez-vous' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous à annuler',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous annulé avec succès' 
  })
  async cancelAppointment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason: string },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointment = await this.appointmentService.cancel(id, body.reason, user.id);
    
    return {
      message: 'Rendez-vous annulé avec succès',
      appointment,
    };
  }

  @Post(':id/reschedule')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(5, 60) // 5 reports par minute
  @ApiOperation({ summary: 'Reporter un rendez-vous' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous à reporter',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous reporté avec succès' 
  })
  async rescheduleAppointment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { newDate: string; reason?: string },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointment = await this.appointmentService.reschedule(
      id,
      new Date(body.newDate),
      body.reason,
      user.id,
    );
    
    return {
      message: 'Rendez-vous reporté avec succès',
      appointment,
    };
  }

  @Post(':id/start')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(20, 60) // 20 démarrages par minute
  @ApiOperation({ summary: 'Démarrer un rendez-vous' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous à démarrer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous démarré avec succès' 
  })
  async startAppointment(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointment = await this.appointmentService.start(id, user.id);
    
    return {
      message: 'Rendez-vous démarré avec succès',
      appointment,
    };
  }

  @Post(':id/complete')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(20, 60) // 20 complétions par minute
  @ApiOperation({ summary: 'Terminer un rendez-vous' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous à terminer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous terminé avec succès' 
  })
  async completeAppointment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { 
      diagnosis?: string;
      treatment?: string;
      notes?: string;
      postAppointmentInstructions?: string;
    },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointment = await this.appointmentService.complete(
      id,
      {
        diagnosis: body.diagnosis,
        treatment: body.treatment,
        notes: body.notes,
        postAppointmentInstructions: body.postAppointmentInstructions,
      },
      user.id,
    );
    
    return {
      message: 'Rendez-vous terminé avec succès',
      appointment,
    };
  }

  @Post(':id/no-show')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(5, 60) // 5 marquages par minute
  @ApiOperation({ summary: 'Marquer un rendez-vous comme non présenté' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous à marquer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous marqué comme non présenté' 
  })
  async markNoShow(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason: string },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointment = await this.appointmentService.markNoShow(id, body.reason, user.id);
    
    return {
      message: 'Rendez-vous marqué comme non présenté',
      appointment,
    };
  }

  @Post(':id/confirm-patient')
  @Roles(UserRole.PATIENT)
  @Throttle(5, 60) // 5 confirmations par minute
  @ApiOperation({ summary: 'Confirmer la présence du patient' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous à confirmer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Présence confirmée avec succès' 
  })
  async confirmPatientPresence(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointment = await this.appointmentService.confirmPatientPresence(id, user.id);
    
    return {
      message: 'Présence confirmée avec succès',
      appointment,
    };
  }

  @Post(':id/rate')
  @Roles(UserRole.PATIENT)
  @Throttle(3, 60) // 3 évaluations par minute
  @ApiOperation({ summary: 'Évaluer un rendez-vous terminé' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous à évaluer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous évalué avec succès' 
  })
  async rateAppointment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { 
      rating: 'VERY_DISSATISFIED' | 'DISSATISFIED' | 'NEUTRAL' | 'SATISFIED' | 'VERY_SATISFIED';
      comments?: string;
    },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const appointment = await this.appointmentService.rateSatisfaction(
      id,
      body.rating,
      body.comments,
      user.id,
    );
    
    return {
      message: 'Rendez-vous évalué avec succès',
      appointment,
    };
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Supprimer un rendez-vous' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du rendez-vous à supprimer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rendez-vous supprimé avec succès' 
  })
  async deleteAppointment(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    await this.appointmentService.remove(id, user.id);
    
    return {
      message: 'Rendez-vous supprimé avec succès',
    };
  }

  @Get('statistics/dashboard')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtenir les statistiques du tableau de bord' })
  @ApiQuery({ 
    name: 'period', 
    required: false, 
    description: 'Période d\'analyse',
    enum: ['TODAY', 'WEEK', 'MONTH', 'QUARTER', 'YEAR'],
    example: 'MONTH',
  })
  @ApiQuery({ 
    name: 'doctorId', 
    required: false, 
    description: 'ID du médecin (optionnel)',
    example: 'doctor-123456',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Statistiques récupérées avec succès' 
  })
  async getDashboardStatistics(
    @Query('period') period: string = 'MONTH',
    @Query('doctorId') doctorId?: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const statistics = await this.appointmentService.getDashboardStatistics(
      period,
      doctorId || user.id,
      user.role,
    );

    return {
      period,
      doctorId: doctorId || user.id,
      statistics,
      generatedAt: new Date().toISOString(),
    };
  }

  @Get('statistics/overview')
  @Roles(UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtenir les statistiques globales' })
  @ApiQuery({ 
    name: 'period', 
    required: false, 
    description: 'Période d\'analyse',
    enum: ['TODAY', 'WEEK', 'MONTH', 'QUARTER', 'YEAR'],
    example: 'MONTH',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Statistiques globales récupérées avec succès' 
  })
  async getOverviewStatistics(
    @Query('period') period: string = 'MONTH',
  ) {
    const statistics = await this.appointmentService.getOverviewStatistics(period);

    return {
      period,
      statistics,
      generatedAt: new Date().toISOString(),
    };
  }
}
