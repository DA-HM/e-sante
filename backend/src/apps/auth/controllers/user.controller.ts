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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { Request } from 'express';
import { Throttle } from '@nestjs/throttler';

import { UserService } from '../../libs/database/services/user.service';
import { AuthService } from '../services/auth.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { UserRole } from '@e-sante/shared';

import { UpdateProfileDto } from '../dto/update-profile.dto';
import { ChangePasswordDto } from '../dto/change-password.dto';
import { EnableMfaDto } from '../dto/enable-mfa.dto';
import { VerifyMfaDto } from '../dto/verify-mfa.dto';

@ApiTags('Utilisateurs')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly authService: AuthService,
  ) {}

  @Get('profile')
  @ApiOperation({ summary: 'Obtenir le profil utilisateur' })
  @ApiResponse({ 
    status: 200, 
    description: 'Profil utilisateur récupéré avec succès' 
  })
  async getProfile(@Req() req: Request) {
    const user = req.user as any;
    return {
      user: await this.authService.getUserProfile(user.id),
    };
  }

  @Put('profile')
  @Throttle(5, 60) // 5 mises à jour par minute
  @ApiOperation({ summary: 'Mettre à jour le profil utilisateur' })
  @ApiResponse({ 
    status: 200, 
    description: 'Profil utilisateur mis à jour avec succès' 
  })
  async updateProfile(
    @Body() updateProfileDto: UpdateProfileDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    const updatedUser = await this.userService.updateUserProfile(
      user.id,
      updateProfileDto,
    );

    return {
      message: 'Profil mis à jour avec succès',
      user: updatedUser,
    };
  }

  @Post('change-password')
  @Throttle(3, 60) // 3 tentatives par minute
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Changer le mot de passe' })
  @ApiResponse({ 
    status: 200, 
    description: 'Mot de passe changé avec succès' 
  })
  async changePassword(
    @Body() changePasswordDto: ChangePasswordDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    await this.authService.changePassword(
      user.id,
      changePasswordDto.currentPassword,
      changePasswordDto.newPassword,
    );

    return {
      message: 'Mot de passe changé avec succès',
    };
  }

  @Post('enable-mfa')
  @Throttle(3, 60) // 3 tentatives par minute
  @ApiOperation({ summary: 'Activer l\'authentification à deux facteurs' })
  @ApiResponse({ 
    status: 200, 
    description: 'Configuration MFA générée avec succès' 
  })
  async enableMfa(@Req() req: Request) {
    const user = req.user as any;
    const mfaSetup = await this.authService.enableMfa(user.id);

    return {
      message: 'Configuration MFA générée',
      ...mfaSetup,
    };
  }

  @Post('verify-mfa-setup')
  @Throttle(3, 60) // 3 tentatives par minute
  @ApiOperation({ summary: 'Vérifier et activer MFA' })
  @ApiResponse({ 
    status: 200, 
    description: 'MFA activé avec succès' 
  })
  async verifyAndEnableMfa(
    @Body() verifyMfaDto: VerifyMfaDto,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    await this.authService.verifyAndEnableMfa(
      user.id,
      verifyMfaDto.mfaCode,
    );

    return {
      message: 'MFA activé avec succès',
      mfaEnabled: true,
    };
  }

  @Post('disable-mfa')
  @Throttle(3, 60) // 3 tentatives par minute
  @ApiOperation({ summary: 'Désactiver l\'authentification à deux facteurs' })
  @ApiResponse({ 
    status: 200, 
    description: 'MFA désactivé avec succès' 
  })
  async disableMfa(
    @Body() body: { password: string },
    @Req() req: Request,
  ) {
    const user = req.user as any;
    await this.authService.disableMfa(user.id, body.password);

    return {
      message: 'MFA désactivé avec succès',
      mfaEnabled: false,
    };
  }

  @Get('mfa-status')
  @ApiOperation({ summary: 'Obtenir le statut MFA' })
  @ApiResponse({ 
    status: 200, 
    description: 'Statut MFA récupéré avec succès' 
  })
  async getMfaStatus(@Req() req: Request) {
    const user = req.user as any;
    const status = await this.authService.getMfaStatus(user.id);

    return {
      mfaStatus: status,
    };
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Lister les sessions actives' })
  @ApiResponse({ 
    status: 200, 
    description: 'Sessions actives récupérées avec succès' 
  })
  async getSessions(@Req() req: Request) {
    const user = req.user as any;
    const sessions = await this.authService.getActiveSessions(user.id);

    return {
      sessions,
      total: sessions.length,
    };
  }

  @Delete('sessions/:sessionId')
  @ApiOperation({ summary: 'Révoquer une session spécifique' })
  @ApiParam({ 
    name: 'sessionId', 
    description: 'ID de la session à révoquer',
    example: 'session-123456',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Session révoquée avec succès' 
  })
  async revokeSession(
    @Param('sessionId') sessionId: string,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    await this.authService.revokeSession(user.id, sessionId);

    return {
      message: 'Session révoquée avec succès',
    };
  }

  @Delete('sessions')
  @ApiOperation({ summary: 'Révoquer toutes les sessions' })
  @ApiResponse({ 
    status: 200, 
    description: 'Toutes les sessions révoquées avec succès' 
  })
  async revokeAllSessions(@Req() req: Request) {
    const user = req.user as any;
    await this.authService.logoutAll(user.id);

    return {
      message: 'Toutes les sessions ont été révoquées',
    };
  }

  @Get('activity')
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    description: 'Nombre d\'entrées à retourner',
    example: 20,
  })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    description: 'Page actuelle',
    example: 1,
  })
  @ApiOperation({ summary: 'Obtenir l\'historique d\'activité' })
  @ApiResponse({ 
    status: 200, 
    description: 'Historique d\'activité récupéré avec succès' 
  })
  async getActivity(
    @Req() req: Request,
    @Query('limit') limit: number = 20,
    @Query('page') page: number = 1,
  ) {
    const user = req.user as any;
    // Implémenter la récupération de l'historique d'activité
    return {
      message: 'Fonctionnalité à implémenter',
      userId: user.id,
      limit,
      page,
    };
  }

  @Get('preferences')
  @ApiOperation({ summary: 'Obtenir les préférences utilisateur' })
  @ApiResponse({ 
    status: 200, 
    description: 'Préférences utilisateur récupérées avec succès' 
  })
  async getPreferences(@Req() req: Request) {
    const user = req.user as any;
    // Implémenter la récupération des préférences
    return {
      message: 'Fonctionnalité à implémenter',
      userId: user.id,
    };
  }

  @Put('preferences')
  @Throttle(5, 60) // 5 mises à jour par minute
  @ApiOperation({ summary: 'Mettre à jour les préférences utilisateur' })
  @ApiResponse({ 
    status: 200, 
    description: 'Préférences utilisateur mises à jour avec succès' 
  })
  async updatePreferences(
    @Body() preferences: any,
    @Req() req: Request,
  ) {
    const user = req.user as any;
    // Implémenter la mise à jour des préférences
    return {
      message: 'Fonctionnalité à implémenter',
      userId: user.id,
      preferences,
    };
  }

  @Get('stats')
  @Roles(UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtenir les statistiques utilisateurs (Admin)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Statistiques utilisateurs récupérées avec succès' 
  })
  async getUserStats() {
    const stats = await this.userService.getUserStats();
    return {
      stats,
    };
  }

  @Get()
  @Roles(UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    description: 'Page actuelle',
    example: 1,
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    description: 'Nombre d\'utilisateurs par page',
    example: 20,
  })
  @ApiQuery({ 
    name: 'search', 
    required: false, 
    description: 'Terme de recherche',
    example: 'John',
  })
  @ApiQuery({ 
    name: 'role', 
    required: false, 
    description: 'Filtrer par rôle',
    enum: UserRole,
  })
  @ApiOperation({ summary: 'Lister les utilisateurs (Admin)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Liste des utilisateurs récupérée avec succès' 
  })
  async getUsers(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('search') search?: string,
    @Query('role') role?: UserRole,
  ) {
    const result = await this.userService.findAll(page, limit, search, role);
    return result;
  }

  @Get(':id')
  @Roles(UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @ApiParam({ 
    name: 'id', 
    description: 'ID de l\'utilisateur',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiOperation({ summary: 'Obtenir un utilisateur par ID (Admin)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Utilisateur récupéré avec succès' 
  })
  async getUserById(@Param('id', ParseUUIDPipe) id: string) {
    const user = await this.userService.findOne(id);
    return {
      user,
    };
  }

  @Put(':id')
  @Roles(UserRole.ADMIN_CENTRE, UserRole.SUPER_ADMIN)
  @Throttle(5, 60) // 5 mises à jour par minute
  @ApiParam({ 
    name: 'id', 
    description: 'ID de l\'utilisateur à mettre à jour',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiOperation({ summary: 'Mettre à jour un utilisateur (Admin)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Utilisateur mis à jour avec succès' 
  })
  async updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateData: any,
  ) {
    const updatedUser = await this.userService.update(id, updateData);
    return {
      message: 'Utilisateur mis à jour avec succès',
      user: updatedUser,
    };
  }

  @Delete(':id')
  @Roles(UserRole.SUPER_ADMIN)
  @ApiParam({ 
    name: 'id', 
    description: 'ID de l\'utilisateur à supprimer',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiOperation({ summary: 'Supprimer un utilisateur (Admin)' })
  @ApiResponse({ 
    status: 200, 
    description: 'Utilisateur supprimé avec succès' 
  })
  async deleteUser(@Param('id', ParseUUIDPipe) id: string) {
    await this.userService.remove(id);
    return {
      message: 'Utilisateur supprimé avec succès',
    };
  }
}
