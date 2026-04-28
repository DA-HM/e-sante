import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';

import { User } from '../../libs/database/entities/user.entity';

@Injectable()
export class TokenService {
  private readonly logger = new Logger(TokenService.name);
  private readonly refreshTokens = new Map<string, {
    userId: string;
    tokenId: string;
    expiresAt: Date;
    createdAt: Date;
    ip?: string;
    userAgent?: string;
  }>();

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async generateTokens(user: User, ip?: string, userAgent?: string): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  }> {
    try {
      const payload = {
        sub: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        mfaEnabled: user.mfaEnabled,
        emailVerified: user.emailVerified,
        isActive: user.isActive,
        iat: Math.floor(Date.now() / 1000),
      };

      // Générer l'access token
      const accessToken = this.jwtService.sign(payload, {
        expiresIn: this.configService.get<string>('jwt.expiresIn'),
        issuer: 'e-sante-niger',
        audience: 'e-sante-niger-api',
      });

      // Générer le refresh token
      const refreshToken = await this.generateRefreshToken(user.id, ip, userAgent);

      // Calculer la durée d'expiration
      const expiresIn = this.getExpirationTime(this.configService.get<string>('jwt.expiresIn'));

      this.logger.log(`Tokens générés pour l'utilisateur: ${user.email}`);

      return {
        accessToken,
        refreshToken,
        expiresIn,
      };
    } catch (error) {
      this.logger.error(`Erreur lors de la génération des tokens: ${error.message}`);
      throw error;
    }
  }

  async refreshToken(
    refreshToken: string,
    ip?: string,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  }> {
    try {
      // Vérifier le refresh token
      const tokenData = this.refreshTokens.get(refreshToken);
      
      if (!tokenData) {
        throw new UnauthorizedException('Refresh token invalide');
      }

      // Vérifier l'expiration
      if (tokenData.expiresAt < new Date()) {
        this.refreshTokens.delete(refreshToken);
        throw new UnauthorizedException('Refresh token expiré');
      }

      // Récupérer l'utilisateur
      const user = await this.userRepository.findOne({
        where: { id: tokenData.userId },
        select: ['id', 'email', 'firstName', 'lastName', 'role', 'mfaEnabled', 'emailVerified', 'isActive'],
      });

      if (!user || !user.isActive) {
        this.refreshTokens.delete(refreshToken);
        throw new UnauthorizedException('Utilisateur invalide ou désactivé');
      }

      // Générer de nouveaux tokens
      const newTokens = await this.generateTokens(user, ip);

      // Supprimer l'ancien refresh token
      this.refreshTokens.delete(refreshToken);

      this.logger.log(`Refresh token utilisé pour l'utilisateur: ${user.email}`);

      return newTokens;
    } catch (error) {
      this.logger.error(`Erreur lors du rafraîchissement du token: ${error.message}`);
      throw error;
    }
  }

  async revokeRefreshToken(refreshToken: string): Promise<void> {
    try {
      this.refreshTokens.delete(refreshToken);
      this.logger.log(`Refresh token révoqué`);
    } catch (error) {
      this.logger.error(`Erreur lors de la révocation du refresh token: ${error.message}`);
      throw error;
    }
  }

  async revokeAllUserTokens(userId: string): Promise<void> {
    try {
      // Supprimer tous les refresh tokens pour cet utilisateur
      for (const [token, data] of this.refreshTokens.entries()) {
        if (data.userId === userId) {
          this.refreshTokens.delete(token);
        }
      }

      this.logger.log(`Tous les tokens révoqués pour l'utilisateur: ${userId}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la révocation de tous les tokens: ${error.message}`);
      throw error;
    }
  }

  async revokeAllUserTokensExceptCurrent(userId: string, currentRefreshToken?: string): Promise<void> {
    try {
      // Supprimer tous les refresh tokens sauf celui actuel
      for (const [token, data] of this.refreshTokens.entries()) {
        if (data.userId === userId && token !== currentRefreshToken) {
          this.refreshTokens.delete(token);
        }
      }

      this.logger.log(`Tous les tokens sauf l'actuel révoqués pour l'utilisateur: ${userId}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la révocation des tokens: ${error.message}`);
      throw error;
    }
  }

  async revokeSession(userId: string, sessionId: string): Promise<void> {
    try {
      // Supprimer le refresh token spécifique
      for (const [token, data] of this.refreshTokens.entries()) {
        if (data.userId === userId && data.tokenId === sessionId) {
          this.refreshTokens.delete(token);
          break;
        }
      }

      this.logger.log(`Session révoquée: ${sessionId} pour l'utilisateur: ${userId}`);
    } catch (error) {
      this.logger.error(`Erreur lors de la révocation de session: ${error.message}`);
      throw error;
    }
  }

  async getActiveSessions(userId: string): Promise<any[]> {
    try {
      const sessions = [];
      
      for (const [token, data] of this.refreshTokens.entries()) {
        if (data.userId === userId && data.expiresAt > new Date()) {
          sessions.push({
            id: data.tokenId,
            createdAt: data.createdAt,
            lastActivityAt: data.createdAt,
            ipAddress: data.ip,
            userAgent: data.userAgent,
            deviceType: this.parseDeviceType(data.userAgent),
            os: this.parseOS(data.userAgent),
            browser: this.parseBrowser(data.userAgent),
            location: 'Unknown', // À implémenter avec un service de géolocalisation
            isCurrent: false,
            isActive: true,
          });
        }
      }

      return sessions;
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération des sessions actives: ${error.message}`);
      throw error;
    }
  }

  async validateToken(token: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(token, {
        issuer: 'e-sante-niger',
        audience: 'e-sante-niger-api',
      });

      return payload;
    } catch (error) {
      throw new UnauthorizedException('Token invalide ou expiré');
    }
  }

  async decodeToken(token: string): Promise<any> {
    try {
      return this.jwtService.decode(token);
    } catch (error) {
      throw new UnauthorizedException('Token invalide');
    }
  }

  async cleanupExpiredTokens(): Promise<void> {
    try {
      const now = new Date();
      let cleanedCount = 0;

      for (const [token, data] of this.refreshTokens.entries()) {
        if (data.expiresAt < now) {
          this.refreshTokens.delete(token);
          cleanedCount++;
        }
      }

      if (cleanedCount > 0) {
        this.logger.log(`${cleanedCount} tokens expirés nettoyés`);
      }
    } catch (error) {
      this.logger.error(`Erreur lors du nettoyage des tokens expirés: ${error.message}`);
    }
  }

  private async generateRefreshToken(
    userId: string,
    ip?: string,
    userAgent?: string,
  ): Promise<string> {
    const tokenId = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 jours

    const refreshToken = crypto.randomBytes(64).toString('hex');

    // Stocker le refresh token en mémoire (en production, utiliser Redis ou une base de données)
    this.refreshTokens.set(refreshToken, {
      userId,
      tokenId,
      expiresAt,
      createdAt: new Date(),
      ip,
      userAgent,
    });

    return refreshToken;
  }

  private getExpirationTime(expiresIn: string): number {
    // Parser la durée d'expiration (ex: "15m", "7d", "1h")
    const value = parseInt(expiresIn);
    const unit = expiresIn.replace(/[0-9]/g, '');

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 60 * 60;
      case 'd':
        return value * 24 * 60 * 60;
      default:
        return 15 * 60; // 15 minutes par défaut
    }
  }

  private parseDeviceType(userAgent?: string): string {
    if (!userAgent) return 'Unknown';

    if (/Mobile|Android|iPhone|iPad/.test(userAgent)) {
      return /iPad|Tablet/.test(userAgent) ? 'Tablet' : 'Mobile';
    }
    return 'Desktop';
  }

  private parseOS(userAgent?: string): string {
    if (!userAgent) return 'Unknown';

    if (userAgent.includes('Windows')) return 'Windows';
    if (userAgent.includes('Mac')) return 'macOS';
    if (userAgent.includes('Linux')) return 'Linux';
    if (userAgent.includes('Android')) return 'Android';
    if (userAgent.includes('iOS')) return 'iOS';

    return 'Unknown';
  }

  private parseBrowser(userAgent?: string): string {
    if (!userAgent) return 'Unknown';

    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    if (userAgent.includes('Opera')) return 'Opera';

    return 'Unknown';
  }

  // Méthode pour obtenir les statistiques sur les tokens
  getTokenStats(): {
    total: number;
    active: number;
    expired: number;
    byUser: { [userId: string]: number };
  } {
    const now = new Date();
    let active = 0;
    let expired = 0;
    const byUser: { [userId: string]: number } = {};

    for (const [token, data] of this.refreshTokens.entries()) {
      if (data.expiresAt > now) {
        active++;
      } else {
        expired++;
      }

      byUser[data.userId] = (byUser[data.userId] || 0) + 1;
    }

    return {
      total: this.refreshTokens.size,
      active,
      expired,
      byUser,
    };
  }

  // Méthode pour vérifier si un token est blacklisté
  isTokenBlacklisted(token: string): boolean {
    // Implémenter une blacklist de tokens (ex: pour les tokens compromis)
    // Pour l'instant, retourner false
    return false;
  }

  // Méthode pour blacklister un token
  blacklistToken(token: string, reason?: string): void {
    // Implémenter la blacklist de tokens
    this.logger.log(`Token blacklisté: ${token} - Raison: ${reason || 'Non spécifiée'}`);
  }
}
