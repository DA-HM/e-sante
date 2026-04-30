import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '@e-sante/shared';
import { MedicalRecordService } from '../services/medical-record.service';
import { CreateMedicalRecordDto } from '../dto/create-medical-record.dto';
import { UpdateMedicalRecordDto } from '../dto/update-medical-record.dto';
import { SearchMedicalRecordDto } from '../dto/search-medical-record.dto';

@ApiTags('Medical Records')
@Controller('medical-records')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class MedicalRecordController {
  constructor(private readonly medicalRecordService: MedicalRecordService) {}

  @Post()
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Créer un dossier médical' })
  @ApiResponse({ status: 201, description: 'Dossier créé avec succès' })
  @ApiResponse({ status: 400, description: 'Données invalides' })
  @ApiResponse({ status: 403, description: 'Accès interdit' })
  async create(@Body() createDto: CreateMedicalRecordDto) {
    return this.medicalRecordService.create(createDto);
  }

  @Get('patient/:patientId')
  @Roles(UserRole.MEDICIN, UserRole.PATIENT, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Obtenir les dossiers d\'un patient' })
  @ApiParam({ name: 'patientId', description: 'ID du patient' })
  async findByPatient(
    @Param('patientId', ParseUUIDPipe) patientId: string,
    @Query() searchDto: SearchMedicalRecordDto,
  ) {
    return this.medicalRecordService.findByPatient(patientId, searchDto);
  }

  @Get(':id')
  @Roles(UserRole.MEDICIN, UserRole.PATIENT, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Obtenir un dossier par ID' })
  @ApiParam({ name: 'id', description: 'ID du dossier' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.medicalRecordService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.MEDICIN, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Mettre à jour un dossier' })
  @ApiParam({ name: 'id', description: 'ID du dossier' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateMedicalRecordDto,
  ) {
    return this.medicalRecordService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles(UserRole.MEDICIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Supprimer un dossier' })
  @ApiParam({ name: 'id', description: 'ID du dossier' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.medicalRecordService.remove(id);
  }
}
