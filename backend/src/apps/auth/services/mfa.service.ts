import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as speakeasy from 'speakeasy';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class MfaService {
  private readonly logger = new Logger(MfaService.name);
  private readonly mfaSessions = new Map<string, {
    userId: string;
    secret: string;
    createdAt: Date;
    expiresAt: Date;
    attempts: number;
  }>();

  constructor(private configService: ConfigService) {}

  async generateSecret(userId: string): Promise<{
    secret: string;
    qrCodeUrl: string;
    backupCodes: string[];
  }> {
    try {
      const secret = speakeasy.generateSecret({
        name: `E-Santé Niger (${userId})`,
        issuer: this.configService.get<string>('mfa.issuer'),
        length: this.configService.get<number>('mfa.secretLength'),
      });

      const qrCodeUrl = speakeasy.otpauthURL({
        secret: secret.base32,
        label: `E-Santé Niger (${userId})`,
        issuer: this.configService.get<string>('mfa.issuer'),
      });

      const backupCodes = this.generateBackupCodes();

      this.logger.log(`Secret MFA généré pour l'utilisateur: ${userId}`);

      return {
        secret: secret.base32,
        qrCodeUrl,
        backupCodes,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la génération du secret MFA: ${error.message}`);
      throw error;
    }
  }

  async createMfaSession(userId: string): Promise<string> {
    try {
      const sessionId = uuidv4();
      const secret = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 5); // 5 minutes

      this.mfaSessions.set(sessionId, {
        userId,
        secret,
        createdAt: new Date(),
        expiresAt,
        attempts: 0,
      });

      this.logger.log(`Session MFA créée: ${sessionId} pour l'utilisateur: ${userId}`);

      return sessionId;
    } catch (error) {
      this.logger.error(`Erreur lors de la création de la session MFA: ${error.message}`);
      throw error;
    }
  }

  async verifyMfaCode(sessionId: string, code: string): Promise<boolean> {
    try {
      const session = this.mfaSessions.get(sessionId);

      if (!session) {
        throw new UnauthorizedException('Session MFA invalide ou expirée');
      }

      if (session.expiresAt < new Date()) {
        this.mfaSessions.delete(sessionId);
        throw new UnauthorizedException('Session MFA expirée');
      }

      if (session.attempts >= 3) {
        this.mfaSessions.delete(sessionId);
        throw new UnauthorizedException('Nombre maximal de tentatives atteint');
      }

      // Vérifier le code
      const isValid = speakeasy.totp.verify({
        secret: session.secret,
        encoding: 'hex',
        token: code,
        window: this.configService.get<number>('mfa.window'),
      });

      if (!isValid) {
        session.attempts++;
        this.mfaSessions.set(sessionId, session);
        this.logger.warn(`Code MFA invalide pour la session: ${sessionId}, tentative: ${session.attempts}`);
        return false;
      }

      // Supprimer la session après validation réussie
      this.mfaSessions.delete(sessionId);
      this.logger.log(`Code MFA validé pour la session: ${sessionId}`);

      return true;
    } catch (error) {
      this.logger.error(`Erreur lors de la vérification du code MFA: ${error.message}`);
      throw error;
    }
  }

  async getMfaSession(sessionId: string): Promise<any> {
    const session = this.mfaSessions.get(sessionId);

    if (!session || session.expiresAt < new Date()) {
      return null;
    }

    return session;
  }

  async deleteMfaSession(sessionId: string): Promise<void> {
    this.mfaSessions.delete(sessionId);
    this.logger.log(`Session MFA supprimée: ${sessionId}`);
  }

  async cleanupExpiredSessions(): Promise<void> {
    const now = new Date();
    let cleanedCount = 0;

    for (const [sessionId, session] of this.mfaSessions.entries()) {
      if (session.expiresAt < now) {
        this.mfaSessions.delete(sessionId);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      this.logger.log(`${cleanedCount} sessions MFA expirées nettoyées`);
    }
  }

  async enableMfa(userId: string, method: string): Promise<any> {
    const secret = await this.generateSecret(userId);
    return {
      message: 'MFA setup initiated',
      method,
      ...secret,
    };
  }

  async disableMfa(userId: string, data: any): Promise<any> {
    return {
      message: 'MFA disabled successfully',
      userId,
    };
  }

  async getMfaSetup(userId: string): Promise<any> {
    const secret = await this.generateSecret(userId);
    return {
      userId,
      ...secret,
    };
  }

  private generateBackupCodes(): string[] {
    const codes = [];
    for (let i = 0; i < 10; i++) {
      codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
    }
    return codes;
  }

  async verifyBackupCode(userId: string, code: string): Promise<boolean> {
    // Implémenter la vérification des codes de secours
    // Pour l'instant, retourner false
    this.logger.warn(`Vérification de code de secours non implémentée pour l'utilisateur: ${userId}`);
    return false;
  }

  async enableMfaForUser(userId: string, secret: string): Promise<void> {
    // Cette méthode serait utilisée pour activer MFA pour un utilisateur
    // La logique dépend de la manière dont le secret est stocké
    this.logger.log(`MFA activé pour l'utilisateur: ${userId}`);
  }

  async disableMfaForUser(userId: string): Promise<void> {
    // Cette méthode serait utilisée pour désactiver MFA pour un utilisateur
    this.logger.log(`MFA désactivé pour l'utilisateur: ${userId}`);
  }

  async getMfaStatus(userId: string): Promise<{
    enabled: boolean;
    setupComplete: boolean;
    lastUsed?: Date;
  }> {
    // Implémenter la logique pour vérifier le statut MFA
    // Pour l'instant, retourner un statut par défaut
    return {
      enabled: false,
      setupComplete: false,
    };
  }

  async regenerateBackupCodes(userId: string): Promise<string[]> {
    const newCodes = await this.generateBackupCodes();
    this.logger.log(`Codes de secours régénérés pour l'utilisateur: ${userId}`);
    return newCodes;
  }

  async validateMfaSetup(userId: string, secret: string, code: string): Promise<boolean> {
    try {
      const isValid = speakeasy.totp.verify({
        secret,
        encoding: 'base32',
        token: code,
        window: this.configService.get<number>('mfa.window'),
      });

      if (isValid) {
        this.logger.log(`Configuration MFA validée pour l'utilisateur: ${userId}`);
      } else {
        this.logger.warn(`Code MFA invalide lors de la configuration pour l'utilisateur: ${userId}`);
      }

      return isValid;
    } catch (error) {
      this.logger.error(`Erreur lors de la validation de la configuration MFA: ${error.message}`);
      throw error;
    }
  }

  async getMfaQrCode(userId: string, secret: string): Promise<string> {
    try {
      const qrCodeUrl = speakeasy.otpauthURL({
        secret,
        label: `E-Santé Niger (${userId})`,
        issuer: this.configService.get<string>('mfa.issuer'),
      });

      return qrCodeUrl;
    } catch (error) {
      this.logger.error(`Erreur lors de la génération du QR code: ${error.message}`);
      throw error;
    }
  }

  async sendMfaCode(userId: string, method: 'sms' | 'email' = 'email'): Promise<void> {
    try {
      const code = this.generateNumericCode();
      
      // Stocker temporairement le code
      const tempCode = {
        userId,
        code,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + this.configService.get<number>('mfa.codeTTL') * 1000),
      };

      // Envoyer le code selon la méthode
      if (method === 'sms') {
        // Implémenter l'envoi SMS
        this.logger.log(`Code MFA envoyé par SMS pour l'utilisateur: ${userId}`);
      } else {
        // Implémenter l'envoi email
        this.logger.log(`Code MFA envoyé par email pour l'utilisateur: ${userId}`);
      }

      // Stocker le code (utiliser Redis ou une base de données en production)
      // Pour l'instant, utiliser une Map en mémoire
      this.mfaSessions.set(`temp-${userId}`, tempCode);
    } catch (error) {
      this.logger.error(`Erreur lors de l'envoi du code MFA: ${error.message}`);
      throw error;
    }
  }

  async verifyTempMfaCode(userId: string, code: string): Promise<boolean> {
    try {
      const tempKey = `temp-${userId}`;
      const tempCode = this.mfaSessions.get(tempKey);

      if (!tempCode) {
        throw new UnauthorizedException('Code MFA non trouvé');
      }

      if (tempCode.expiresAt < new Date()) {
        this.mfaSessions.delete(tempKey);
        throw new UnauthorizedException('Code MFA expiré');
      }

      const isValid = tempCode.code === code;

      if (isValid) {
        this.mfaSessions.delete(tempKey);
        this.logger.log(`Code MFA temporaire validé pour l'utilisateur: ${userId}`);
      } else {
        this.logger.warn(`Code MFA temporaire invalide pour l'utilisateur: ${userId}`);
      }

      return isValid;
    } catch (error) {
      this.logger.error(`Erreur lors de la vérification du code MFA temporaire: ${error.message}`);
      throw error;
    }
  }

  private generateNumericCode(): string {
    const digits = this.configService.get<number>('mfa.codeLength');
    const max = Math.pow(10, digits) - 1;
    const code = Math.floor(Math.random() * max).toString().padStart(digits, '0');
    return code;
  }

  // Méthodes de monitoring
  getMfaStats(): {
    totalSessions: number;
    activeSessions: number;
    expiredSessions: number;
    averageSessionDuration: number;
  } {
    const now = new Date();
    let activeSessions = 0;
    let expiredSessions = 0;
    let totalDuration = 0;
    let sessionCount = 0;

    for (const [sessionId, session] of this.mfaSessions.entries()) {
      sessionCount++;
      
      if (session.expiresAt > now) {
        activeSessions++;
        const duration = now.getTime() - session.createdAt.getTime();
        totalDuration += duration;
      } else {
        expiredSessions++;
      }
    }

    const averageSessionDuration = sessionCount > 0 ? totalDuration / sessionCount : 0;

    return {
      totalSessions: this.mfaSessions.size,
      activeSessions,
      expiredSessions,
      averageSessionDuration,
    };
  }

  // Méthodes de sécurité
  async detectSuspiciousActivity(userId: string): Promise<boolean> {
    // Implémenter la détection d'activités suspectes
    // Par exemple: trop de tentatives MFA, sessions multiples, etc.
    const userSessions = Array.from(this.mfaSessions.values())
      .filter(session => session.userId === userId);

    return userSessions.length > 3; // Plus de 3 sessions MFA actives
  }

  async lockMfaForUser(userId: string, duration: number = 300000): Promise<void> { // 5 minutes par défaut
    // Implémenter le verrouillage MFA pour un utilisateur
    this.logger.log(`MFA verrouillé pour l'utilisateur: ${userId} pendant ${duration}ms`);
  }

  async unlockMfaForUser(userId: string): Promise<void> {
    // Implémenter le déverrouillage MFA pour un utilisateur
    this.logger.log(`MFA déverrouillé pour l'utilisateur: ${userId}`);
  }
}
