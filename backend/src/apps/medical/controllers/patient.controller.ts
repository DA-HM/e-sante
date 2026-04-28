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

import { PatientService } from '../services/patient.service';
import { MedicalRecordService } from '../services/medical-record.service';
import { AllergyService } from '../services/allergy.service';
import { MedicalHistoryService } from '../services/medical-history.service';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '@e-sante/shared';

import { CreatePatientDto } from '../dto/create-patient.dto';
import { UpdatePatientDto } from '../dto/update-patient.dto';
import { SearchPatientDto } from '../dto/search-patient.dto';

@ApiTags('Patients')
@Controller('patients')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class PatientController {
  constructor(
    private readonly patientService: PatientService,
    private readonly medicalRecordService: MedicalRecordService,
    private readonly allergyService: AllergyService,
    private readonly medicalHistoryService: MedicalHistoryService,
  ) {}

  @Post()
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(5, 60) // 5 créations par minute
  @ApiOperation({ summary: 'Créer un nouveau patient' })
  @ApiResponse({ 
    status: 201, 
    description: 'Patient créé avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Patient créé avec succès' },
        patient: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
            firstName: { type: 'string', example: 'Aminata' },
            lastName: { type: 'string', example: 'Diallo' },
            email: { type: 'string', example: 'aminata.diallo@email.com' },
            phone: { type: 'string', example: '+227 20 30 40 50' },
            dateOfBirth: { type: 'string', example: '1985-03-15' },
            gender: { type: 'string', example: 'FEMALE' },
            bloodType: { type: 'string', example: 'O_POSITIVE' },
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
  @ApiResponse({ 
    status: 409, 
    description: 'Email ou numéro de téléphone déjà utilisé' 
  })
  async createPatient(
    @Body() createPatientDto: CreatePatientDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const patient = await this.patientService.create(createPatientDto, user.id);
    
    return {
      message: 'Patient créé avec succès',
      patient,
    };
  }

  @Get()
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Lister les patients avec recherche et filtrage' })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    description: 'Page actuelle',
    example: 1,
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    description: 'Nombre de patients par page',
    example: 20,
  })
  @ApiQuery({ 
    name: 'search', 
    required: false, 
    description: 'Terme de recherche',
    example: 'Diallo',
  })
  @ApiQuery({ 
    name: 'minAge', 
    required: false, 
    description: 'Âge minimum',
    example: 18,
  })
  @ApiQuery({ 
    name: 'maxAge', 
    required: false, 
    description: 'Âge maximum',
    example: 65,
  })
  @ApiQuery({ 
    name: 'gender', 
    required: false, 
    description: 'Genre',
    enum: ['MALE', 'FEMALE', 'OTHER'],
  })
  @ApiQuery({ 
    name: 'bloodType', 
    required: false, 
    description: 'Groupe sanguin',
    enum: ['A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE'],
  })
  @ApiQuery({ 
    name: 'isActive', 
    required: false, 
    description: 'Filtrer les patients actifs',
    example: true,
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Liste des patients récupérée avec succès' 
  })
  async getPatients(
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('limit', ParseIntPipe) limit: number = 20,
    @Query('search') search?: string,
    @Query('minAge', ParseIntPipe) minAge?: number,
    @Query('maxAge', ParseIntPipe) maxAge?: number,
    @Query('gender') gender?: string,
    @Query('bloodType') bloodType?: string,
    @Query('isActive') isActive?: boolean,
  ) {
    const result = await this.patientService.findAll({
      page,
      limit,
      search,
      minAge,
      maxAge,
      gender,
      bloodType,
      isActive,
    });

    return result;
  }

  @Get(':id')
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtenir les détails d\'un patient' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du patient',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Détails du patient récupérés avec succès' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Patient non trouvé' 
  })
  async getPatientById(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const patient = await this.patientService.findById(id, user.id);
    
    return {
      patient,
    };
  }

  @Put(':id')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(10, 60) // 10 mises à jour par minute
  @ApiOperation({ summary: 'Mettre à jour les informations d\'un patient' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du patient à mettre à jour',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Patient mis à jour avec succès' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Patient non trouvé' 
  })
  @ApiResponse({ 
    status: 403, 
    description: 'Accès non autorisé' 
  })
  async updatePatient(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePatientDto: UpdatePatientDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const updatedPatient = await this.patientService.update(id, updatePatientDto, user.id);
    
    return {
      message: 'Patient mis à jour avec succès',
      patient: updatedPatient,
    };
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Supprimer un patient' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du patient à supprimer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Patient supprimé avec succès' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Patient non trouvé' 
  })
  @ApiResponse({ 
    status: 403, 
    description: 'Accès non autorisé' 
  })
  async deletePatient(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    await this.patientService.remove(id, user.id);
    
    return {
      message: 'Patient supprimé avec succès',
    };
  }

  @Get(':id/medical-history')
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtenir l\'historique médical d\'un patient' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du patient',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    description: 'Nombre d\'entrées par page',
    example: 20,
  })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    description: 'Page actuelle',
    example: 1,
  })
  @ApiQuery({ 
    name: 'condition', 
    required: false, 
    description: 'Filtrer par condition médicale',
    example: 'Diabète',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Historique médical récupéré avec succès' 
  })
  async getMedicalHistory(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('limit', ParseIntPipe) limit: number = 20,
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('condition') condition?: string,
  ) {
    const result = await this.medicalHistoryService.findByPatientId(id, {
      page,
      limit,
      condition,
    });
    
    return result;
  }

  @Get(':id/allergies')
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtenir les allergies d\'un patient' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du patient',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Allergies du patient récupérées avec succès' 
  })
  async getAllergies(
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const allergies = await this.allergyService.findByPatientId(id);
    
    return {
      allergies,
      total: allergies.length,
    };
  }

  @Post(':id/allergies')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(10, 60) // 10 ajouts par minute
  @ApiOperation({ summary: 'Ajouter une allergie à un patient' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du patient',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Allergie ajoutée avec succès' 
  })
  async addAllergy(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() allergyData: {
      allergen: string;
      severity: 'MILD' | 'MODERATE' | 'SEVERE';
      reaction: string;
      notes?: string;
    },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const allergy = await this.allergyService.create({
      patientId: id,
      ...allergyData,
      createdBy: user.id,
    });
    
    return {
      message: 'Allergie ajoutée avec succès',
      allergy,
    };
  }

  @Get(':id/vital-signs')
  @Roles(UserRole.MEDICIN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtenir les signes vitaux d\'un patient' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du patient',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    description: 'Nombre d\'entrées par page',
    example: 20,
  })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    description: 'Page actuelle',
    example: 1,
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
    description: 'Signes vitaux récupérés avec succès' 
  })
  async getVitalSigns(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('limit', ParseIntPipe) limit: number = 20,
    @Query('page', ParseIntPipe) page: number = 1,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    const result = await this.medicalRecordService.getVitalSigns(id, {
      page,
      limit,
      dateFrom,
      dateTo,
    });
    
    return result;
  }

  @Get(':id/statistics')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtenir les statistiques d\'un patient' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du patient',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({ 
    name: 'period', 
    required: false, 
    description: 'Période d\'analyse',
    enum: ['1M', '3M', '6M', '1Y', 'ALL'],
    example: '1Y',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Statistiques du patient récupérées avec succès' 
  })
  async getPatientStatistics(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('period') period: string = '1Y',
  ) {
    const statistics = await this.patientService.getStatistics(id, period);
    
    return {
      patientId: id,
      period,
      statistics,
      generatedAt: new Date().toISOString(),
    };
  }

  @Post('search')
  @Roles(UserRole.MEDICIN, UserRole.PHARMACIEN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(20, 60) // 20 recherches par minute
  @ApiOperation({ summary: 'Rechercher des patients avancée' })
  @ApiResponse({ 
    status: 200, 
    description: 'Résultats de recherche récupérés avec succès' 
  })
  async searchPatients(
    @Body() searchDto: SearchPatientDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const result = await this.patientService.advancedSearch(searchDto, user.id);
    
    return result;
  }

  @Get(':id/export')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(5, 60) // 5 exports par minute
  @ApiOperation({ summary: 'Exporter les données d\'un patient' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du patient',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiQuery({ 
    name: 'format', 
    required: false, 
    description: 'Format d\'export',
    enum: ['PDF', 'EXCEL', 'CSV'],
    example: 'PDF',
  })
  @ApiQuery({ 
    name: 'include', 
    required: false, 
    description: 'Données à inclure',
    example: 'medical-history,allergies,vital-signs',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Export généré avec succès' 
  })
  async exportPatientData(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('format') format: string = 'PDF',
    @Query('include') include?: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const exportData = await this.patientService.exportData(id, {
      format,
      include: include?.split(',') || [],
      userId: user.id,
    });
    
    return {
      message: 'Export généré avec succès',
      downloadUrl: exportData.downloadUrl,
      format,
      size: exportData.size,
      expiresAt: exportData.expiresAt,
    };
  }

  @Post(':id/merge')
  @Roles(UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(2, 60) // 2 fusions par minute
  @ApiOperation({ summary: 'Fusionner deux patients' })
  @ApiParam({ 
    name: 'id', 
    description: 'ID du patient principal',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Patients fusionnés avec succès' 
  })
  async mergePatients(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() mergeData: {
      duplicatePatientId: string;
      mergeOptions: {
        keepPrimaryContact: boolean;
        mergeMedicalHistory: boolean;
        mergeAllergies: boolean;
        mergeVitalSigns: boolean;
      };
    },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const mergedPatient = await this.patientService.merge(id, mergeData.duplicatePatientId, mergeData.mergeOptions, user.id);
    
    return {
      message: 'Patients fusionnés avec succès',
      mergedPatient,
    };
  }
}
