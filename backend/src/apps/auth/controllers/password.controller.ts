import { 
  Controller, 
  Post, 
  Body, 
  Query, 
  UseGuards, 
  Req, 
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { Public } from '../decorators/public.decorator';

import { AuthService } from '../services/auth.service';
import { EmailVerificationService } from '../services/email-verification.service';

import { ChangePasswordDto } from '../dto/change-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { ResendVerificationDto } from '../dto/register.dto';
import { EmailVerificationDto } from '../dto/register.dto';

@ApiTags('Gestion du mot de passe')
@Controller('password')
export class PasswordController {
  constructor(
    private readonly authService: AuthService,
    private readonly emailVerificationService: EmailVerificationService,
  ) {}

  @Post('change')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle(3, 60) // 3 tentatives par minute
  @ApiOperation({ summary: 'Changer le mot de passe utilisateur' })
  @ApiResponse({ 
    status: 200, 
    description: 'Mot de passe changé avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Mot de passe changé avec succès' },
        success: { type: 'boolean', example: true },
        changedAt: { type: 'string', example: '2024-01-15T10:30:00Z' },
        warnings: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Données invalides ou mot de passe actuel incorrect' 
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Non autorisé' 
  })
  @ApiResponse({ 
    status: 429, 
    description: 'Trop de tentatives' 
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
      success: true,
      changedAt: new Date().toISOString(),
      warnings: [
        'Pour des raisons de sécurité, toutes vos autres sessions ont été déconnectées',
        'Assurez-vous d\'utiliser un mot de passe unique et sécurisé',
      ],
    };
  }

  @Post('reset')
  @Public()
  @Throttle(3, 300) // 3 tentatives par 5 minutes
  @ApiOperation({ summary: 'Demander une réinitialisation de mot de passe' })
  @ApiResponse({ 
    status: 200, 
    description: 'Email de réinitialisation envoyé',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Email de réinitialisation envoyé avec succès' },
        email: { type: 'string', example: 'user@example.com' },
        resetToken: { type: 'string', example: 'reset-token-123456' },
        expiresIn: { type: 'number', example: 3600 },
      },
    },
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Email invalide' 
  })
  @ApiResponse({ 
    status: 429, 
    description: 'Trop de tentatives' 
  })
  async requestPasswordReset(
    @Body() body: { email: string },
  ) {
    const resetToken = await this.emailVerificationService.sendPasswordResetEmail(body.email);

    return {
      message: 'Si cet email existe dans notre système, un email de réinitialisation a été envoyé',
      email: body.email,
      resetToken: resetToken,
      expiresIn: 3600, // 1 heure en secondes
      instructions: [
        'Vérifiez votre boîte de réception',
        'Le lien de réinitialisation expirera dans 1 heure',
        'Si vous ne recevez pas l\'email, vérifiez vos spams',
      ],
    };
  }

  @Post('reset/confirm')
  @Public()
  @Throttle(5, 60) // 5 tentatives par minute
  @ApiOperation({ summary: 'Confirmer la réinitialisation de mot de passe' })
  @ApiResponse({ 
    status: 200, 
    description: 'Mot de passe réinitialisé avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Mot de passe réinitialisé avec succès' },
        success: { type: 'boolean', example: true },
        resetAt: { type: 'string', example: '2024-01-15T10:30:00Z' },
        user: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
          },
        },
        warnings: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Token invalide ou expiré' 
  })
  @ApiResponse({ 
    status: 429, 
    description: 'Trop de tentatives' 
  })
  async confirmPasswordReset(
    @Body() resetPasswordDto: ResetPasswordDto,
  ) {
    await this.authService.resetPassword(
      resetPasswordDto.resetToken,
      resetPasswordDto.newPassword,
    );

    // Récupérer les informations utilisateur pour la réponse
    const user = await this.authService.userService.findByEmail(resetPasswordDto.email);

    return {
      message: 'Mot de passe réinitialisé avec succès',
      success: true,
      resetAt: new Date().toISOString(),
      user: user ? {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      } : null,
      warnings: [
        'Connectez-vous avec votre nouveau mot de passe',
        'Conservez votre mot de passe dans un endroit sécurisé',
        'Changez régulièrement votre mot de passe',
      ],
    };
  }

  @Post('verify-token')
  @Public()
  @Throttle(10, 60) // 10 tentatives par minute
  @ApiOperation({ summary: 'Vérifier la validité d\'un token de réinitialisation' })
  @ApiResponse({ 
    status: 200, 
    description: 'Statut du token',
    schema: {
      type: 'object',
      properties: {
        valid: { type: 'boolean', example: true },
        email: { type: 'string', example: 'user@example.com' },
        expiresAt: { type: 'string', example: '2024-01-15T11:30:00Z' },
        timeRemaining: { type: 'number', example: 1800 },
      },
    },
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Token invalide' 
  })
  async verifyResetToken(
    @Body() body: { resetToken: string },
  ) {
    const user = await this.authService.userService.validatePasswordResetToken(body.resetToken);

    if (!user) {
      return {
        valid: false,
        message: 'Token invalide ou expiré',
      };
    }

    return {
      valid: true,
      email: user.email,
      expiresAt: user.passwordResetTokenExpiresAt?.toISOString(),
      timeRemaining: user.passwordResetTokenExpiresAt 
        ? Math.max(0, Math.floor((user.passwordResetTokenExpiresAt.getTime() - Date.now()) / 1000))
        : 0,
    };
  }

  @Post('strength')
  @Public()
  @Throttle(20, 60) // 20 vérifications par minute
  @ApiOperation({ summary: 'Vérifier la force d\'un mot de passe' })
  @ApiResponse({ 
    status: 200, 
    description: 'Force du mot de passe évaluée',
    schema: {
      type: 'object',
      properties: {
        score: { type: 'number', example: 85, minimum: 0, maximum: 100 },
        strength: { 
          type: 'string', 
          enum: ['VERY_WEAK', 'WEAK', 'FAIR', 'GOOD', 'STRONG', 'VERY_STRONG'],
          example: 'STRONG' 
        },
        acceptable: { type: 'boolean', example: true },
        suggestions: { 
          type: 'array', 
          items: { type: 'string' },
          example: ['Ajouter plus de caractères spéciaux'] 
        },
        warnings: { 
          type: 'array', 
          items: { type: 'string' },
          example: ['Contient une séquence commune'] 
        },
        criteria: {
          type: 'object',
          properties: {
            minLength: { type: 'boolean', example: true },
            requireUppercase: { type: 'boolean', example: true },
            requireLowercase: { type: 'boolean', example: true },
            requireNumbers: { type: 'boolean', example: true },
            requireSpecialChars: { type: 'boolean', example: false },
            noCommonPatterns: { type: 'boolean', example: true },
          },
        },
        crackTime: { type: 'string', example: '2 years' },
      },
    },
  })
  async checkPasswordStrength(
    @Body() body: { password: string },
  ) {
    const strength = await this.authService.evaluatePasswordStrength(body.password);

    return strength;
  }

  @Post('verify-email')
  @Public()
  @Throttle(10, 60) // 10 tentatives par minute
  @ApiOperation({ summary: 'Vérifier l\'adresse email' })
  @ApiResponse({ 
    status: 200, 
    description: 'Email vérifié avec succès',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Email vérifié avec succès' },
        success: { type: 'boolean', example: true },
        verifiedAt: { type: 'string', example: '2024-01-15T10:30:00Z' },
      },
    },
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Token invalide ou expiré' 
  })
  async verifyEmail(
    @Body() verificationDto: EmailVerificationDto,
  ) {
    const success = await this.emailVerificationService.verifyEmail(
      verificationDto.token,
      verificationDto.code,
    );

    return {
      message: success ? 'Email vérifié avec succès' : 'Code de vérification invalide',
      success,
      verifiedAt: success ? new Date().toISOString() : null,
    };
  }

  @Post('resend-verification')
  @Public()
  @Throttle(3, 300) // 3 tentatives par 5 minutes
  @ApiOperation({ summary: 'Renvoyer l\'email de vérification' })
  @ApiResponse({ 
    status: 200, 
    description: 'Email de vérification renvoyé',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Email de vérification renvoyé avec succès' },
        email: { type: 'string', example: 'user@example.com' },
        sentAt: { type: 'string', example: '2024-01-15T10:30:00Z' },
        expiresAt: { type: 'string', example: '2024-01-16T10:30:00Z' },
      },
    },
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Email invalide ou déjà vérifié' 
  })
  @ApiResponse({ 
    status: 429, 
    description: 'Trop de tentatives' 
  })
  async resendVerificationEmail(
    @Body() resendDto: ResendVerificationDto,
  ) {
    await this.emailVerificationService.resendVerificationEmail(resendDto.email);

    return {
      message: 'Email de vérification renvoyé avec succès',
      email: resendDto.email,
      sentAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 heures
      instructions: [
        'Vérifiez votre boîte de réception',
        'Le code de vérification expirera dans 24 heures',
        'Si vous ne recevez pas l\'email, vérifiez vos spams',
      ],
    };
  }

  @Post('history')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtenir l\'historique des mots de passe' })
  @ApiResponse({ 
    status: 200, 
    description: 'Historique des mots de passe récupéré',
    schema: {
      type: 'object',
      properties: {
        history: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              changedAt: { type: 'string' },
              reason: { type: 'string' },
              ipAddress: { type: 'string' },
              userAgent: { type: 'string' },
              forcedChange: { type: 'boolean' },
            },
          },
        },
        total: { type: 'number', example: 5 },
        page: { type: 'number', example: 1 },
        totalPages: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
        lastChangedAt: { type: 'string' },
        daysSinceLastChange: { type: 'number' },
      },
    },
  })
  async getPasswordHistory(
    @Req() req: Request,
    @Body() body: { limit?: number; page?: number },
  ) {
    const user = req.user as any;
    
    // Implémenter la récupération de l'historique des mots de passe
    return {
      message: 'Fonctionnalité à implémenter',
      userId: user.id,
      limit: body.limit || 10,
      page: body.page || 1,
    };
  }
}
