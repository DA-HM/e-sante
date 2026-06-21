import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NFCService } from './nfc.service';
import { JwtAuthGuard } from '../apps/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../apps/auth/guards/roles.guard';
import { Roles } from '../apps/auth/decorators/roles.decorator';
import { UserRole } from '../common/enums';

@ApiTags('NFC')
@Controller('nfc')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class NFCController {
  constructor(private readonly nfcService: NFCService) {}

  @Post('cards')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Créer une nouvelle carte NFC' })
  @ApiResponse({ status: 201, description: 'Carte NFC créée avec succès' })
  async createCard(
    @Body() data: { patientId: string; pin?: string },
  ): Promise<any> {
    return this.nfcService.createCard(data.patientId, data.pin);
  }

  @Post('cards/:id/activate')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_CENTRE, UserRole.PATIENT)
  @ApiOperation({ summary: 'Activer une carte NFC' })
  @ApiResponse({ status: 200, description: 'Carte NFC activée' })
  async activateCard(
    @Param('id') cardId: string,
    @Body() data: { pin?: string },
  ): Promise<any> {
    return this.nfcService.activateCard(cardId, data.pin);
  }

  @Post('cards/:id/deactivate')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_CENTRE, UserRole.PATIENT)
  @ApiOperation({ summary: 'Désactiver une carte NFC' })
  @ApiResponse({ status: 200, description: 'Carte NFC désactivée' })
  async deactivateCard(@Param('id') cardId: string) {
    return this.nfcService.deactivateCard(cardId);
  }

  @Post('cards/:id/replace')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Remplacer une carte NFC perdue/volée' })
  @ApiResponse({ status: 200, description: 'Carte NFC remplacée' })
  async replaceCard(
    @Param('id') oldCardId: string,
    @Body() data: { reason: string },
  ): Promise<any> {
    return this.nfcService.replaceCard(oldCardId, data.reason);
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Vérifier et lire une carte NFC' })
  @ApiResponse({ status: 200, description: 'Données NFC récupérées' })
  async verifyCard(
    @Body() data: { cardId: string; pin?: string; readerId: string },
  ) {
    return this.nfcService.verifyAndReadCard(data.cardId, data.pin, data.readerId);
  }

  @Post('access/prescriptions')
  @Roles(UserRole.PHARMACIEN, UserRole.MEDICIN)
  @ApiOperation({ summary: 'Accéder aux ordonnances via NFC' })
  @ApiResponse({ status: 200, description: 'Ordonnances récupérées' })
  async getPrescriptionsByNfc(
    @Body() data: { cardId: string; pin?: string },
  ) {
    return this.nfcService.getPrescriptionsByCard(data.cardId, data.pin);
  }

  @Get('cards/patient/:patientId')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_CENTRE, UserRole.PATIENT)
  @ApiOperation({ summary: 'Obtenir les cartes NFC d\'un patient' })
  @ApiResponse({ status: 200, description: 'Cartes NFC du patient' })
  async getPatientCards(@Param('patientId') patientId: string) {
    return this.nfcService.getPatientCards(patientId);
  }

  @Get('stats')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Statistiques d\'utilisation NFC' })
  @ApiResponse({ status: 200, description: 'Statistiques NFC' })
  async getNfcStats() {
    return this.nfcService.getNfcStats();
  }
}
