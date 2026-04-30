import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { LaboratoryService } from './laboratory.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Laboratory')
@Controller('laboratory')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LaboratoryController {
  constructor(private readonly laboratoryService: LaboratoryService) {}

  @Get('tests')
  @ApiOperation({ summary: 'Liste des tests laboratoire' })
  @ApiResponse({ status: 200, description: 'Liste récupérée avec succès' })
  async getTests() {
    return this.laboratoryService.getTests();
  }

  @Post('tests')
  @ApiOperation({ summary: 'Créer un test laboratoire' })
  @ApiResponse({ status: 201, description: 'Test créé avec succès' })
  async createTest(@Body() data: any) {
    return this.laboratoryService.createTest(data);
  }

  @Get('results/:patientId')
  @ApiOperation({ summary: 'Résultats laboratoire d\'un patient' })
  @ApiResponse({ status: 200, description: 'Résultats récupérés' })
  async getPatientResults(@Param('patientId') patientId: string) {
    return this.laboratoryService.getPatientResults(patientId);
  }

  @Post('results')
  @ApiOperation({ summary: 'Saisir un résultat de test' })
  @ApiResponse({ status: 201, description: 'Résultat enregistré' })
  async createResult(@Body() data: any) {
    return this.laboratoryService.createResult(data);
  }

  @Put('results/:id/validate')
  @ApiOperation({ summary: 'Valider un résultat' })
  @ApiResponse({ status: 200, description: 'Résultat validé' })
  async validateResult(@Param('id') id: string) {
    return this.laboratoryService.validateResult(id);
  }

  @Post('results/:id/notify')
  @ApiOperation({ summary: 'Notifier patient d\'un résultat' })
  @ApiResponse({ status: 200, description: 'Notification envoyée' })
  async notifyPatient(@Param('id') id: string) {
    return this.laboratoryService.notifyPatient(id);
  }
}
