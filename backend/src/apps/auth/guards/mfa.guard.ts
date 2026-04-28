import { Injectable, ExecutionContext, CanActivate, HttpException, HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { MfaService } from '../services/mfa.service';

@Injectable()
export class MfaGuard implements CanActivate {
  constructor(
    private mfaService: MfaService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new HttpException('Utilisateur non authentifié', HttpStatus.UNAUTHORIZED);
    }

    // Vérifier si MFA est requis pour cette route
    const requireMfa = this.reflector.get<boolean>('requireMfa', context.getHandler());
    
    if (!requireMfa) {
      return true;
    }

    // Vérifier si l'utilisateur a MFA activé
    if (!user.mfaEnabled) {
      throw new HttpException('MFA non activé', HttpStatus.FORBIDDEN);
    }

    // Vérifier si une session MFA est en cours
    const mfaSessionId = request.headers['x-mfa-session-id'];
    
    if (!mfaSessionId) {
      throw new HttpException('Session MFA requise', HttpStatus.BAD_REQUEST);
    }

    const mfaSession = await this.mfaService.getMfaSession(mfaSessionId);
    
    if (!mfaSession || mfaSession.userId !== user.id) {
      throw new HttpException('Session MFA invalide', HttpStatus.UNAUTHORIZED);
    }

    if (mfaSession.expiresAt < new Date()) {
      throw new HttpException('Session MFA expirée', HttpStatus.UNAUTHORIZED);
    }

    // Ajouter les informations MFA à la requête
    request.mfaSession = mfaSession;

    return true;
  }
}
