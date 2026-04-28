import { Injectable, UnauthorizedException, BadRequestException, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import * as speakeasy from 'speakeasy';
import * as crypto from 'crypto';

import { User } from '../../libs/database/entities/user.entity';
import { UserRole } from '@e-sante/shared';
import { UserService } from '../../libs/database/services/user.service';
import { TokenService } from './token.service';
import { MfaService } from './mfa.service';
import { EmailVerificationService } from './email-verification.service';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private userService: UserService,
    private tokenService: TokenService,
    private mfaService: MfaService,
    private emailVerificationService: EmailVerificationService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectQueue('auth-emails') private emailQueue: Queue,
    @InjectQueue('auth-sms') private smsQueue: Queue,
  ) {}

  async login(
    loginDto: LoginDto,
    ip?: string,
    userAgent?: string,
  ): Promise<any> {
    try {
      this.logger.log(`Tentative de connexion pour: ${loginDto.email}`);

      // Valider les identifiants
      const user = await this.userService.validatePassword(
        loginDto.email,
        loginDto.password,
      );

      if (!user) {
        this.logger.warn(`Échec de connexion pour: ${loginDto.email} - Identifiants invalides`);
        throw new UnauthorizedException('Identifiants invalides');
      }

      // Vérifier si MFA est requis
      if (user.mfaEnabled && !loginDto.mfaCode) {
        const mfaSessionId = await this.mfaService.createMfaSession(user.id);
        
        this.logger.log(`Session MFA créée pour l'utilisateur: ${user.email}`);
        
        return {
          requiresMfa: true,
          mfaSessionId,
          message: 'Code MFA requis',
        };
      }

      // Vérifier le code MFA si fourni
      if (user.mfaEnabled && loginDto.mfaCode) {
        const isValidMfa = await this.mfaService.verifyMfaCode(
          loginDto.mfaSessionId,
          loginDto.mfaCode,
        );

        if (!isValidMfa) {
          this.logger.warn(`Code MFA invalide pour l'utilisateur: ${user.email}`);
          throw new UnauthorizedException('Code MFA invalide');
        }
      }

      // Générer les tokens
      const tokens = await this.tokenService.generateTokens(user);

      // Mettre à jour la dernière connexion
      await this.userService.updateLastLogin(user.id, ip, userAgent);

      // Nettoyer les tentatives échouées
      await this.userService.resetFailedLoginAttempts(user.id);

      // Envoyer notification de connexion
      await this.sendLoginNotification(user, ip, userAgent);

      this.logger.log(`Connexion réussie pour: ${user.email}`);

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          mfaEnabled: user.mfaEnabled,
          emailVerified: user.emailVerified,
          isActive: user.isActive,
          lastLoginAt: user.lastLoginAt,
        },
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: tokens.expiresIn,
        requiresMfa: false,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la connexion: ${error.message}`);
      throw error;
    }
  }

  async register(
    registerDto: RegisterDto,
    ip?: string,
    userAgent?: string,
  ): Promise<any> {
    try {
      this.logger.log(`Tentative d'inscription pour: ${registerDto.email}`);

      // Vérifier si l'email existe déjà
      const existingUser = await this.userService.findByEmail(registerDto.email);
      if (existingUser) {
        this.logger.warn(`Email déjà utilisé: ${registerDto.email}`);
        throw new ConflictException('Un utilisateur avec cet email existe déjà');
      }

      // Créer l'utilisateur
      const user = await this.userService.create({
        ...registerDto,
        isActive: true,
        emailVerified: false,
      });

      // Envoyer l'email de vérification
      await this.emailVerificationService.sendVerificationEmail(user.email, user.id);

      // Journaliser l'inscription
      await this.logAuditEvent('USER_REGISTERED', user.id, null, {
        email: user.email,
        role: user.role,
        ip,
        userAgent,
      });

      this.logger.log(`Inscription réussie pour: ${user.email}`);

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isActive: user.isActive,
          emailVerified: user.emailVerified,
        },
        message: 'Utilisateur créé avec succès. Vérifiez votre email pour activer votre compte.',
        verificationEmailSent: true,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de l'inscription: ${error.message}`);
      throw error;
    }
  }

  async verifyMfa(
    mfaSessionId: string,
    code: string,
    ip?: string,
  ): Promise<any> {
    try {
      const mfaSession = await this.mfaService.getMfaSession(mfaSessionId);
      
      if (!mfaSession) {
        throw new UnauthorizedException('Session MFA invalide ou expirée');
      }

      const user = await this.userService.findOne(mfaSession.userId);
      
      if (!user) {
        throw new NotFoundException('Utilisateur non trouvé');
      }

      // Vérifier le code MFA
      const isValidMfa = speakeasy.totp.verify({
        secret: user.mfaSecret,
        encoding: 'base32',
        token: code,
        window: 1, // Tolérance de 1 pas de temps
      });

      if (!isValidMfa) {
        this.logger.warn(`Code MFA invalide pour l'utilisateur: ${user.email}`);
        throw new UnauthorizedException('Code MFA invalide');
      }

      // Supprimer la session MFA
      await this.mfaService.deleteMfaSession(mfaSessionId);

      // Générer les tokens
      const tokens = await this.tokenService.generateTokens(user);

      // Mettre à jour la dernière connexion
      await this.userService.updateLastLogin(user.id, ip);

      this.logger.log(`Vérification MFA réussie pour: ${user.email}`);

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          mfaEnabled: user.mfaEnabled,
          emailVerified: user.emailVerified,
          isActive: user.isActive,
        },
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: tokens.expiresIn,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la vérification MFA: ${error.message}`);
      throw error;
    }
  }

  async logout(userId: string, refreshToken?: string): Promise<void> {
    try {
      // Invalider le refresh token
      if (refreshToken) {
        await this.tokenService.revokeRefreshToken(refreshToken);
      }

      // Supprimer toutes les sessions actives pour cet utilisateur
      await this.tokenService.revokeAllUserTokens(userId);

      // Journaliser la déconnexion
      await this.logAuditEvent('USER_LOGOUT', userId, null);

      this.logger.log(`Déconnexion réussie pour l'utilisateur: ${userId}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la déconnexion: ${error.message}`);
      throw error;
    }
  }

  async logoutAll(userId: string): Promise<void> {
    try {
      // Supprimer tous les tokens de l'utilisateur
      await this.tokenService.revokeAllUserTokens(userId);

      // Journaliser la déconnexion de toutes les sessions
      await this.logAuditEvent('USER_LOGOUT_ALL', userId, null);

      this.logger.log(`Toutes les sessions déconnectées pour l'utilisateur: ${userId}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la déconnexion de toutes les sessions: ${error.message}`);
      throw error;
    }
  }

  async getUserProfile(userId: string): Promise<User> {
    try {
      const user = await this.userService.findOne(userId);
      
      // Ne pas inclure les informations sensibles
      return {
        ...user,
        password: undefined,
        mfaSecret: undefined,
        refreshToken: undefined,
        passwordResetToken: undefined,
      } as User;
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération du profil utilisateur: ${error.message}`);
      throw error;
    }
  }

  async getActiveSessions(userId: string): Promise<any[]> {
    try {
      return await this.tokenService.getActiveSessions(userId);
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération des sessions actives: ${error.message}`);
      throw error;
    }
  }

  async revokeSession(userId: string, sessionId: string): Promise<void> {
    try {
      await this.tokenService.revokeSession(userId, sessionId);
      
      // Journaliser la révocation de session
      await this.logAuditEvent('SESSION_REVOKED', userId, null, {
        sessionId,
      });

      this.logger.log(`Session révoquée: ${sessionId} pour l'utilisateur: ${userId}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la révocation de session: ${error.message}`);
      throw error;
    }
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    try {
      await this.userService.changePassword(userId, currentPassword, newPassword);
      
      // Révoquer tous les tokens sauf la session actuelle
      await this.tokenService.revokeAllUserTokensExceptCurrent(userId);

      // Journaliser le changement de mot de passe
      await this.logAuditEvent('PASSWORD_CHANGED', userId, null);

      this.logger.log(`Mot de passe changé pour l'utilisateur: ${userId}`);
    } catch (error) {
      this.logger.error(`Erreur lors du changement de mot de passe: ${error.message}`);
      throw error;
    }
  }

  async enableMfa(userId: string): Promise<any> {
    try {
      const user = await this.userService.findOne(userId);
      
      if (user.mfaEnabled) {
        throw new BadRequestException('MFA est déjà activé');
      }

      // Générer le secret MFA
      const secret = speakeasy.generateSecret({
        name: `E-Santé Niger (${user.email})`,
        issuer: 'E-Santé Niger',
        length: 32,
      });

      // Générer le QR code
      const qrCodeUrl = speakeasy.otpauthURL({
        secret: secret.base32,
        label: `E-Santé Niger (${user.email})`,
        issuer: 'E-Santé Niger',
      });

      // Sauvegarder temporairement le secret
      await this.userService.update(userId, {
        mfaSecret: secret.base32,
        mfaEnabled: false, // Sera activé après vérification
      });

      this.logger.log(`Secret MFA généré pour l'utilisateur: ${user.email}`);

      return {
        secret: secret.base32,
        qrCodeUrl,
        backupCodes: await this.generateBackupCodes(),
        instructions: 'Scannez le QR code avec votre application d\'authentification ou entrez manuellement le secret',
      };
    } catch (error) {
      this.logger.error(`Erreur lors de l\'activation MFA: ${error.message}`);
      throw error;
    }
  }

  async verifyAndEnableMfa(userId: string, code: string): Promise<void> {
    try {
      const user = await this.userService.findOne(userId);
      
      if (!user.mfaSecret) {
        throw new BadRequestException('Secret MFA non trouvé');
      }

      // Vérifier le code
      const isValid = speakeasy.totp.verify({
        secret: user.mfaSecret,
        encoding: 'base32',
        token: code,
        window: 1,
      });

      if (!isValid) {
        throw new UnauthorizedException('Code MFA invalide');
      }

      // Activer MFA
      await this.userService.enableMfa(userId, user.mfaSecret);

      // Journaliser l'activation MFA
      await this.logAuditEvent('MFA_ENABLED', userId, null);

      this.logger.log(`MFA activé pour l'utilisateur: ${user.email}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la vérification MFA: ${error.message}`);
      throw error;
    }
  }

  async disableMfa(userId: string, password: string): Promise<void> {
    try {
      const user = await this.userService.findOne(userId);
      
      // Valider le mot de passe
      const isValidPassword = await this.userService.validatePassword(
        user.email,
        password,
      );

      if (!isValidPassword) {
        throw new UnauthorizedException('Mot de passe incorrect');
      }

      // Désactiver MFA
      await this.userService.disableMfa(userId);

      // Journaliser la désactivation MFA
      await this.logAuditEvent('MFA_DISABLED', userId, null);

      this.logger.log(`MFA désactivé pour l'utilisateur: ${user.email}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la désactivation MFA: ${error.message}`);
      throw error;
    }
  }

  private async sendLoginNotification(
    user: User,
    ip?: string,
    userAgent?: string,
  ): Promise<void> {
    try {
      // Parser le user agent pour obtenir des informations sur le dispositif
      const deviceInfo = this.parseUserAgent(userAgent);

      const notificationData = {
        email: user.email,
        firstName: user.firstName,
        loginTime: new Date().toISOString(),
        ip,
        device: deviceInfo.device,
        browser: deviceInfo.browser,
        os: deviceInfo.os,
        location: await this.getLocationFromIp(ip),
      };

      // Ajouter à la queue d'emails
      await this.emailQueue.add('login-notification', notificationData, {
        delay: 0,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      });

      // Envoyer SMS si disponible
      if (user.phone) {
        await this.smsQueue.add('login-sms', {
          phone: user.phone,
          message: `E-Santé Niger: Connexion détectée depuis ${deviceInfo.device} - ${deviceInfo.browser}. Si ce n'est pas vous, veuillez contacter le support.`,
        });
      }
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi de notification de connexion: ${error.message}`);
    }
  }

  private parseUserAgent(userAgent?: string): any {
    if (!userAgent) {
      return {
        device: 'Unknown',
        browser: 'Unknown',
        os: 'Unknown',
      };
    }

    // Logique simple de parsing (utiliser une bibliothèque comme ua-parser-js en production)
    const isMobile = /Mobile|Android|iPhone|iPad/.test(userAgent);
    const isTablet = /iPad|Tablet/.test(userAgent);
    
    let device = 'Desktop';
    if (isTablet) device = 'Tablet';
    else if (isMobile) device = 'Mobile';

    let browser = 'Unknown';
    if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Safari')) browser = 'Safari';
    else if (userAgent.includes('Edge')) browser = 'Edge';

    let os = 'Unknown';
    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iOS')) os = 'iOS';

    return { device, browser, os };
  }

  private async getLocationFromIp(ip?: string): Promise<string> {
    if (!ip || ip === '127.0.0.1') {
      return 'Local';
    }

    try {
      // Utiliser un service de géolocalisation (ex: ip-api.com, ipinfo.io)
      // Pour l'instant, retourner une valeur par défaut
      return 'Niamey, Niger'; // Valeur par défaut pour le Niger
    } catch (error) {
      return 'Unknown';
    }
  }

  private async generateBackupCodes(): Promise<string[]> {
    const codes = [];
    for (let i = 0; i < 10; i++) {
      codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }
    return codes;
  }

  private async logAuditEvent(
    action: string,
    userId: string,
    patientId?: string,
    metadata?: any,
  ): Promise<void> {
    try {
      await this.emailQueue.add('audit-log', {
        action,
        userId,
        patientId,
        metadata,
        timestamp: new Date(),
        ip: metadata?.ip,
        userAgent: metadata?.userAgent,
      });
    } catch (error) {
      this.logger.error(`Erreur lors du journalisation d'audit: ${error.message}`);
    }
  }
}
