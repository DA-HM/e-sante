import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { UserRole } from '@e-sante/shared';
import { VitalSignsService } from '../services/vital-signs.service';
import { CreateVitalSignsDto } from '../dto/create-vital-signs.dto';
import { UpdateVitalSignsDto } from '../dto/update-vital-signs.dto';

@ApiTags('Vital Signs')
@Controller('vital-signs')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class VitalSignsController {
  constructor(private readonly vitalSignsService: VitalSignsService) {}

  @Post()
  @Roles(UserRole.MEDICIN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Enregistrer des signes vitaux' })
  @ApiResponse({ status: 201, description: 'Signes vitaux enregistrés' })
  async create(@Body() createDto: CreateVitalSignsDto) {
    return this.vitalSignsService.create(createDto);
  }

  @Get('patient/:patientId')
  @Roles(UserRole.MEDICIN, UserRole.PATIENT, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Obtenir les signes vitaux d\'un patient' })
  @ApiParam({ name: 'patientId', description: 'ID du patient' })
  async findByPatient(@Param('patientId', ParseUUIDPipe) patientId: string) {
    return this.vitalSignsService.findByPatient(patientId);
  }

  @Get('patient/:patientId/latest')
  @Roles(UserRole.MEDICIN, UserRole.PATIENT, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Obtenir les derniers signes vitaux' })
  @ApiParam({ name: 'patientId', description: 'ID du patient' })
  async findLatest(@Param('patientId', ParseUUIDPipe) patientId: string) {
    return this.vitalSignsService.findLatest(patientId);
  }

  @Get(':id')
  @Roles(UserRole.MEDICIN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Obtenir des signes vitaux par ID' })
  @ApiParam({ name: 'id', description: 'ID des signes vitaux' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.vitalSignsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.MEDICIN, UserRole.LABORANTIN, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Mettre à jour des signes vitaux' })
  @ApiParam({ name: 'id', description: 'ID des signes vitaux' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateVitalSignsDto,
  ) {
    return this.vitalSignsService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles(UserRole.MEDICIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Supprimer des signes vitaux' })
  @ApiParam({ name: 'id', description: 'ID des signes vitaux' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.vitalSignsService.remove(id);
  }
}
