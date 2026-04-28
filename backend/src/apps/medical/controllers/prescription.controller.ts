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

import { PrescriptionService } from '../services/prescription.service';
import { PatientService } from '../services/patient.service';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '@e-sante/shared';

import { CreatePrescriptionDto } from '../dto/create-prescription.dto';
import { UpdatePrescriptionDto } from '../dto/update-prescription.dto';

@ApiTags('Prescriptions')
@Controller('prescriptions')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class PrescriptionController {
  constructor(
    private readonly prescriptionService: PrescriptionService,
    private readonly patientService: PatientService,
  ) {}

  @Post()
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(10, 60) // 10 créations par minute
  @ApiOperation({ summary: 'Créer une nouvelle prescription' })
  @ApiResponse({ 
    status: 201, 
    description: 'Prescription créée avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Prescription créée avec succès' },
        prescription: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
            patientId: { type: 'string', example: '456e7890-e89b-12d3-a456-426614174001' },
            doctorId: { type: 'string', example: '789e0123-e89b-12d3-a456-426614174002' },
            prescriptionNumber: { type: 'string', example: 'PRE-2024-001234' },
            type: { type: 'string', example: 'MEDICATION' },
            status: { type: 'string', example: 'ACTIVE' },
            prescriptionDate: { type: 'string', example: '2024-01-15T10:30:00Z' },
            diagnosis: { type: 'string', example: 'Hypertension artérielle' },
            treatment: { type: 'string', example: 'Médicaments antihypertenseurs' },
            isChronic: { type: 'boolean', example: false },
            isRenewable: { type: 'boolean', example: true },
            totalCost: { type: 'number', example: 15000 },
            paymentStatus: { type: 'string', example: 'PENDING' },
            createdAt: { type: 'string', example: '2024-01-15T10:30:00Z' },
          },
        },
      },
    },
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Données invalides' 
  })
  @ApiResponse({ 
    status: 403, 
    description: 'Accès non autorisé' 
  })
  async createPrescription(
    @Body() createPrescriptionDto: CreatePrescriptionDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const prescription = await this.prescriptionService.create(createPrescriptionDto, user.id);
    
    return {
      message: 'Prescription créée avec succès',
      prescription,
    };
  }

  @Get()
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Lister les prescriptions avec filtrage' })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    description: 'Page actuelle',
    example: 1,
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    description: 'Nombre de prescriptions par page',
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
    description: 'Statut de la prescription',
    enum: ['DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'PARTIALLY_FILLED'],
  })
  @ApiQuery({ 
    name: 'type', 
    required: false, 
    description: 'Type de prescription',
    enum: ['MEDICATION', 'LAB_TEST', 'IMAGING', 'THERAPY', 'MEDICAL_EQUIPMENT', 'OTHER'],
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
    name: 'isChronic', 
    required: false, 
    description: 'Prescriptions chroniques',
    example: false,
  })
  @ApiQuery({ 
    name: 'paymentStatus', 
    required: false, 
    description: 'Statut de paiement',
    enum: ['PENDING', 'PAID', 'PARTIALLY_PAID', 'REFUNDED', 'CANCELLED'],
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Liste des prescriptions récupérée avec succès' 
  })
  async getPrescriptions(
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('limit', ParseIntPipe) limit: number = 20,
    @Query('doctorId') doctorId?: string,
    @Query('patientId') patientId?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('isChronic') isChronic?: boolean,
    @Query('paymentStatus') paymentStatus?: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const result = await this.prescriptionService.findAll({
      page,
      limit,
      doctorId,
      patientId,
      status,
      type,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
      isChronic,
      paymentStatus,
      userId: user.id,
    });

    return result;
  }

  @Get('my-prescriptions')
  @Roles(UserRole.PATIENT, UserRole.MEDICIN, UserRole.PHARMACIEN)
  @ApiOperation({ summary: 'Lister les prescriptions de l\'utilisateur connecté' })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    description: 'Page actuelle',
    example: 1,
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    description: 'Nombre de prescriptions par page',
    example: 20,
  })
  @ApiQuery({ 
    name: 'status', 
    required: false, 
    description: 'Statut de la prescription',
    enum: ['DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'PARTIALLY_FILLED'],
  })
  @ApiQuery({ 
    name: 'active', 
    required: false, 
    description: 'Prescriptions actives uniquement',
    example: true,
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Prescriptions de l\'utilisateur récupérées avec succès' 
  })
  async getMyPrescriptions(
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('limit', ParseIntPipe) limit: number = 20,
    @Query('status') status?: string,
    @Query('active') active?: boolean,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const result = await this.prescriptionService.findByUser(user.id, user.role, {
      page,
      limit,
      status,
      active,
    });

    return result;
  }

  @Get('active')
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Lister les prescriptions actives' })
  @ApiQuery({ 
    name: 'doctorId', 
    required: false, 
    description: 'ID du médecin (optionnel)',
    example: 'doctor-123456',
  })
  @ApiQuery({ 
    name: 'patientId', 
    required: false, 
    description: 'ID du patient (optionnel)',
    example: 'patient-123456',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Prescriptions actives récupérées avec succès' 
  })
  async getActivePrescriptions(
    @Query('doctorId') doctorId?: string,
    @Query('patientId') patientId?: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const prescriptions = await this.prescriptionService.getActivePrescriptions(
      doctorId || user.id,
      user.role,
      patientId,
    );

    return {
      prescriptions,
      total: prescriptions.length,
      retrievedAt: new Date().toISOString(),
    };
  }

  @Get('pending-payment')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Lister les prescriptions en attente de paiement' })
  @ApiQuery({ 
    name: 'doctorId', 
    required: false, 
    description: 'ID du médecin (optionnel)',
    example: 'doctor-123456',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Prescriptions en attente de paiement récupérées avec succès' 
  })
  async getPendingPaymentPrescriptions(
    @Query('doctorId') doctorId?: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const prescriptions = await this.prescriptionService.getPendingPaymentPrescriptions(
      doctorId || user.id,
      user.role,
    );

    return {
      prescriptions,
      total: prescriptions.length,
      retrievedAt: new Date().toISOString(),
    };
  }

  @Get('expired')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Lister les prescriptions expirées' })
  @ApiQuery({ 
    name: 'doctorId', 
    required: false, 
    description: 'ID du médecin (optionnel)',
    example: 'doctor-123456',
  })
  @ApiQuery({ 
    name: 'days', 
    required: false, 
    description: 'Nombre de jours depuis expiration',
    example: 30,
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Prescriptions expirées récupérées avec succès' 
  })
  async getExpiredPrescriptions(
    @Query('doctorId') doctorId?: string,
    @Query('days', ParseIntPipe) days: number = 30,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const prescriptions = await this.prescriptionService.getExpiredPrescriptions(
      doctorId || user.id,
      user.role,
      days,
    );

    return {
      prescriptions,
      total: prescriptions.length,
      period: `${days} jours`,
      retrievedAt: new Date().toISOString(),
    };
  }

  @Get(':id')
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtenir les détails d\'une prescription' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID de la prescription',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Détails de la prescription récupérés avec succès' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Prescription non trouvée' 
  })
  async getPrescriptionById(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const prescription = await this.prescriptionService.findById(id, user.id, user.role);
    
    return {
      prescription,
    };
  }

  @Put(':id')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(15, 60) // 15 mises à jour par minute
  @ApiOperation({ summary: 'Mettre à jour une prescription' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID de la prescription à mettre à jour',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Prescription mise à jour avec succès' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Prescription non trouvée' 
  })
  async updatePrescription(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePrescriptionDto: UpdatePrescriptionDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const updatedPrescription = await this.prescriptionService.update(
      id,
      updatePrescriptionDto,
      user.id,
    );
    
    return {
      message: 'Prescription mise à jour avec succès',
      prescription: updatedPrescription,
    };
  }

  @Post(':id/dispense')
  @Roles(UserRole.PHARMACIEN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(20, 60) // 20 délivrances par minute
  @ApiOperation({ summary: 'Délivrer une prescription' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID de la prescription à délivrer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Prescription délivrée avec succès' 
  })
  async dispensePrescription(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { 
      notes?: string;
      partial?: boolean;
    },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const prescription = await this.prescriptionService.dispense(
      id,
      user.id,
      body.notes,
      body.partial,
    );
    
    return {
      message: body.partial ? 'Prescription partiellement délivrée' : 'Prescription délivrée avec succès',
      prescription,
    };
  }

  @Post(':id/renew')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(10, 60) // 10 renouvellements par minute
  @ApiOperation({ summary: 'Renouveler une prescription' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID de la prescription à renouveler',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Prescription renouvelée avec succès' 
  })
  async renewPrescription(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { 
      notes?: string;
      newDurationDays?: number;
    },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const prescription = await this.prescriptionService.renew(
      id,
      user.id,
      body.notes,
      body.newDurationDays,
    );
    
    return {
      message: 'Prescription renouvelée avec succès',
      prescription,
    };
  }

  @Post(':id/cancel')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(5, 60) // 5 annulations par minute
  @ApiOperation({ summary: 'Annuler une prescription' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID de la prescription à annuler',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Prescription annulée avec succès' 
  })
  async cancelPrescription(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { reason: string },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const prescription = await this.prescriptionService.cancel(id, body.reason, user.id);
    
    return {
      message: 'Prescription annulée avec succès',
      prescription,
    };
  }

  @Post(':id/payment')
  @Roles(UserRole.PHARMACIEN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(15, 60) // 15 paiements par minute
  @ApiOperation({ summary: 'Marquer une prescription comme payée' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID de la prescription',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Paiement enregistré avec succès' 
  })
  async markAsPaid(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { 
      paymentMethod: 'CASH' | 'CARD' | 'INSURANCE' | 'MOBILE_MONEY' | 'OTHER';
      amount?: number;
      paymentDate?: string;
    },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const prescription = await this.prescriptionService.markAsPaid(
      id,
      body.paymentMethod,
      body.amount,
      body.paymentDate ? new Date(body.paymentDate) : undefined,
      user.id,
    );
    
    return {
      message: 'Paiement enregistré avec succès',
      prescription,
    };
  }

  @Post(':id/partial-payment')
  @Roles(UserRole.PHARMACIEN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(15, 60) // 15 paiements partiels par minute
  @ApiOperation({ summary: 'Enregistrer un paiement partiel' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID de la prescription',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Paiement partiel enregistré avec succès' 
  })
  async markAsPartiallyPaid(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { 
      paymentMethod: 'CASH' | 'CARD' | 'INSURANCE' | 'MOBILE_MONEY' | 'OTHER';
      amount: number;
      paymentDate?: string;
    },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const prescription = await this.prescriptionService.markAsPartiallyPaid(
      id,
      body.paymentMethod,
      body.amount,
      body.paymentDate ? new Date(body.paymentDate) : undefined,
      user.id,
    );
    
    return {
      message: 'Paiement partiel enregistré avec succès',
      prescription,
    };
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Supprimer une prescription' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID de la prescription à supprimer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Prescription supprimée avec succès' 
  })
  async deletePrescription(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    await this.prescriptionService.remove(id, user.id);
    
    return {
      message: 'Prescription supprimée avec succès',
    };
  }

  @Get('statistics/dashboard')
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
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
    const statistics = await this.prescriptionService.getDashboardStatistics(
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
    const statistics = await this.prescriptionService.getOverviewStatistics(period);

    return {
      period,
      statistics,
      generatedAt: new Date().toISOString(),
    };
  }

  @Get('export')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Exporter les prescriptions' })
  @ApiQuery({ 
    name: 'format', 
    required: false, 
    description: 'Format d\'export',
    enum: ['JSON', 'CSV', 'PDF'],
    example: 'JSON',
  })
  @ApiQuery({ 
    name: 'doctorId', 
    required: false, 
    description: 'ID du médecin (optionnel)',
    example: 'doctor-123456',
  })
  @ApiQuery({ 
    name: 'patientId', 
    required: false, 
    description: 'ID du patient (optionnel)',
    example: 'patient-123456',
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
  @ApiResponse({ 
    status: 200, 
    description: 'Export généré avec succès' 
  })
  async exportPrescriptions(
    @Query('format') format: string = 'JSON',
    @Query('doctorId') doctorId?: string,
    @Query('patientId') patientId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const exportData = await this.prescriptionService.exportPrescriptions({
      format,
      doctorId: doctorId || user.id,
      patientId,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
      userId: user.id,
    });

    return {
      message: 'Export généré avec succès',
      downloadUrl: exportData.downloadUrl,
      format,
      size: exportData.size,
      filename: exportData.filename,
      expiresAt: exportData.expiresAt,
    };
  }

  @Post('import')
  @Roles(UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(2, 60) // 2 imports par minute
  @ApiOperation({ summary: 'Importer des prescriptions' })
  @ApiQuery({ 
    name: 'format', 
    required: false, 
    description: 'Format d\'import',
    enum: ['JSON', 'CSV'],
    example: 'JSON',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Import traité avec succès' 
  })
  async importPrescriptions(
    @Query('format') format: string = 'JSON',
    @Body() body: { 
      data: any[];
      validateData?: boolean;
      updateExisting?: boolean;
    },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const result = await this.prescriptionService.importPrescriptions({
      format,
      data: body.data,
      userId: user.id,
      validateData: body.validateData || true,
      updateExisting: body.updateExisting || false,
    });

    return {
      message: 'Import traité avec succès',
      result,
    };
  }
}
