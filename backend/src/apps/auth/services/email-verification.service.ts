import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';

import { UserService } from '../../libs/database/services/user.service';

@Injectable()
export class EmailVerificationService {
  private readonly logger = new Logger(EmailVerificationService.name);
  private readonly verificationCodes = new Map<string, {
    userId: string;
    email: string;
    code: string;
    expiresAt: Date;
    createdAt: Date;
    attempts: number;
  }>();

  constructor(
    private userService: UserService,
    private configService: ConfigService,
    @InjectQueue('auth-emails') private emailQueue: Queue,
  ) {}

  async sendVerificationEmail(email: string, userId: string): Promise<void> {
    try {
      // Générer un code de vérification
      const code = this.generateVerificationCode();
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24); // 24 heures

      // Stocker le code
      const verificationId = uuidv4();
      this.verificationCodes.set(verificationId, {
        userId,
        email,
        code,
        expiresAt,
        createdAt: new Date(),
        attempts: 0,
      });

      // Préparer l'email
      const emailData = {
        to: email,
        subject: 'Vérification de votre compte E-Santé Niger',
        template: 'email-verification',
        data: {
          firstName: await this.getUserFirstName(userId),
          verificationCode: code,
          expirationHours: 24,
          supportEmail: this.configService.get<string>('email.from'),
          currentYear: new Date().getFullYear(),
        },
        verificationId,
      };

      // Ajouter à la queue d'envoi
      await this.emailQueue.add('send-email', emailData, {
        delay: 0,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      this.logger.log(`Email de vérification envoyé à: ${email}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi de l'email de vérification: ${error.message}`);
      throw error;
    }
  }

  async verifyEmail(verificationId: string, code: string): Promise<boolean> {
    try {
      const verification = this.verificationCodes.get(verificationId);

      if (!verification) {
        this.logger.warn(`Tentative de vérification avec ID invalide: ${verificationId}`);
        return false;
      }

      if (verification.expiresAt < new Date()) {
        this.verificationCodes.delete(verificationId);
        this.logger.warn(`Code de vérification expiré pour: ${verification.email}`);
        return false;
      }

      if (verification.attempts >= 3) {
        this.verificationCodes.delete(verificationId);
        this.logger.warn(`Nombre maximal de tentatives atteint pour: ${verification.email}`);
        return false;
      }

      const isValid = verification.code === code;

      if (isValid) {
        // Valider l'email de l'utilisateur
        await this.userService.verifyEmail(verification.userId);
        this.verificationCodes.delete(verificationId);
        
        // Envoyer un email de confirmation
        await this.sendConfirmationEmail(verification.email, verification.userId);
        
        this.logger.log(`Email vérifié avec succès pour: ${verification.email}`);
      } else {
        verification.attempts++;
        this.verificationCodes.set(verificationId, verification);
        this.logger.warn(`Code de vérification invalide pour: ${verification.email}, tentative: ${verification.attempts}`);
      }

      return isValid;
    } catch (error) {
      this.logger.error(`Erreur lors de la vérification de l'email: ${error.message}`);
      throw error;
    }
  }

  async resendVerificationEmail(email: string): Promise<void> {
    try {
      const user = await this.userService.findByEmail(email);
      
      if (!user) {
        throw new Error('Utilisateur non trouvé');
      }

      if (user.emailVerified) {
        throw new Error('Email déjà vérifié');
      }

      // Supprimer les anciens codes de vérification
      await this.cleanupExpiredCodes();

      // Envoyer un nouveau code
      await this.sendVerificationEmail(email, user.id);
      
      this.logger.log(`Email de vérification renvoyé à: ${email}`);
    } catch (error) {
      this.logger.error(`Erreur lors du renvoi de l'email de vérification: ${error.message}`);
      throw error;
    }
  }

  async sendPasswordResetEmail(email: string): Promise<string> {
    try {
      const user = await this.userService.findByEmail(email);
      
      if (!user) {
        // Pour des raisons de sécurité, ne pas révéler si l'email existe
        this.logger.warn(`Tentative de réinitialisation pour un email inexistant: ${email}`);
        return;
      }

      // Générer un token de réinitialisation
      const resetToken = await this.userService.generatePasswordResetToken();
      
      // Préparer l'email
      const emailData = {
        to: email,
        subject: 'Réinitialisation de votre mot de passe - E-Santé Niger',
        template: 'password-reset',
        data: {
          firstName: user.firstName,
          resetToken: resetToken,
          expirationHours: 1,
          supportEmail: this.configService.get<string>('email.from'),
          currentYear: new Date().getFullYear(),
        },
      };

      // Ajouter à la queue d'envoi
      await this.emailQueue.add('send-email', emailData, {
        delay: 0,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      this.logger.log(`Email de réinitialisation envoyé à: ${email}`);
      return resetToken;
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi de l'email de réinitialisation: ${error.message}`);
      throw error;
    }
  }

  async sendWelcomeEmail(email: string, userId: string): Promise<void> {
    try {
      const emailData = {
        to: email,
        subject: 'Bienvenue sur E-Santé Niger',
        template: 'welcome',
        data: {
          firstName: await this.getUserFirstName(userId),
          loginUrl: this.configService.get<string>('app.frontendUrl'),
          supportEmail: this.configService.get<string>('email.from'),
          currentYear: new Date().getFullYear(),
        },
      };

      await this.emailQueue.add('send-email', emailData, {
        delay: 0,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      this.logger.log(`Email de bienvenue envoyé à: ${email}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi de l'email de bienvenue: ${error.message}`);
      throw error;
    }
  }

  async sendConfirmationEmail(email: string, userId: string): Promise<void> {
    try {
      const emailData = {
        to: email,
        subject: 'Email vérifié avec succès - E-Santé Niger',
        template: 'email-confirmed',
        data: {
          firstName: await this.getUserFirstName(userId),
          loginUrl: this.configService.get<string>('app.frontendUrl'),
          supportEmail: this.configService.get<string>('email.from'),
          currentYear: new Date().getFullYear(),
        },
      };

      await this.emailQueue.add('send-email', emailData, {
        delay: 0,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      this.logger.log(`Email de confirmation envoyé à: ${email}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi de l'email de confirmation: ${error.message}`);
      throw error;
    }
  }

  async sendSecurityAlert(email: string, userId: string, alertType: string, details?: any): Promise<void> {
    try {
      const emailData = {
        to: email,
        subject: `Alerte de sécurité - E-Santé Niger`,
        template: 'security-alert',
        data: {
          firstName: await this.getUserFirstName(userId),
          alertType,
          details,
          timestamp: new Date().toISOString(),
          loginUrl: this.configService.get<string>('app.frontendUrl'),
          supportEmail: this.configService.get<string>('email.from'),
          currentYear: new Date().getFullYear(),
        },
      };

      await this.emailQueue.add('send-email', emailData, {
        delay: 0,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      this.logger.log(`Alerte de sécurité envoyée à: ${email}, type: ${alertType}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi de l'alerte de sécurité: ${error.message}`);
      throw error;
    }
  }

  async sendMfaEnabledEmail(email: string, userId: string): Promise<void> {
    try {
      const emailData = {
        to: email,
        subject: 'Authentification à deux facteurs activée - E-Santé Niger',
        template: 'mfa-enabled',
        data: {
          firstName: await this.getUserFirstName(userId),
          supportEmail: this.configService.get<string>('email.from'),
          currentYear: new Date().getFullYear(),
        },
      };

      await this.emailQueue.add('send-email', emailData, {
        delay: 0,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      this.logger.log(`Email d'activation MFA envoyé à: ${email}`);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi de l'email d'activation MFA: ${error.message}`);
      throw error;
    }
  }

  async cleanupExpiredCodes(): Promise<void> {
    const now = new Date();
    let cleanedCount = 0;

    for (const [verificationId, verification] of this.verificationCodes.entries()) {
      if (verification.expiresAt < now) {
        this.verificationCodes.delete(verificationId);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      this.logger.log(`${cleanedCount} codes de vérification expirés nettoyés`);
    }
  }

  private generateVerificationCode(): string {
    const length = 6;
    const chars = '0123456789';
    let result = '';
    
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return result;
  }

  private async getUserFirstName(userId: string): Promise<string> {
    try {
      const user = await this.userService.findOne(userId);
      return user.firstName;
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération du prénom de l'utilisateur: ${error.message}`);
      return 'Utilisateur';
    }
  }

  private generateSecureToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  // Méthodes de monitoring
  getVerificationStats(): {
    totalCodes: number;
    activeCodes: number;
    expiredCodes: number;
    averageAttempts: number;
  } {
    const now = new Date();
    let activeCodes = 0;
    let expiredCodes = 0;
    let totalAttempts = 0;
    let codeCount = 0;

    for (const verification of this.verificationCodes.values()) {
      codeCount++;
      totalAttempts += verification.attempts;
      
      if (verification.expiresAt > now) {
        activeCodes++;
      } else {
        expiredCodes++;
      }
    }

    const averageAttempts = codeCount > 0 ? totalAttempts / codeCount : 0;

    return {
      totalCodes: this.verificationCodes.size,
      activeCodes,
      expiredCodes,
      averageAttempts,
    };
  }

  async getVerificationHistory(userId: string, limit: number = 10): Promise<any[]> {
    // Implémenter la récupération de l'historique des vérifications
    // Pour l'instant, retourner un tableau vide
    return [];
  }

  async blacklistEmail(email: string, reason: string): Promise<void> {
    // Implémenter la blacklist d'emails
    this.logger.log(`Email blacklisté: ${email} - Raison: ${reason}`);
  }

  async isEmailBlacklisted(email: string): Promise<boolean> {
    // Implémenter la vérification de blacklist
    // Pour l'instant, retourner false
    return false;
  }
}
