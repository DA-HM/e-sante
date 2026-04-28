import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from '../services/auth.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super({
      usernameField: 'email',
      passwordField: 'password',
    });
  }

  async validate(email: string, password: string): Promise<any> {
    try {
      // Valider les identifiants sans générer de tokens
      const user = await this.authService.userService.validatePassword(email, password);
      
      if (!user) {
        throw new UnauthorizedException('Identifiants invalides');
      }

      // Retourner les informations de base pour la validation
      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        mfaEnabled: user.mfaEnabled,
        emailVerified: user.emailVerified,
        isActive: user.isActive,
        failedLoginAttempts: user.failedLoginAttempts,
        lockedUntil: user.lockedUntil,
      };
    } catch (error) {
      throw new UnauthorizedException(error.message || 'Identifiants invalides');
    }
  }
}
