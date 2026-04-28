import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../services/auth.service';

@Injectable()
export class GoogleStrategy extends PassportStrategy(GoogleStrategy, 'google') {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      clientID: configService.get<string>('google.clientId'),
      clientSecret: configService.get<string>('google.clientSecret'),
      callbackURL: configService.get<string>('google.callbackURL'),
      scope: ['email', 'profile'],
    });
  }

  async validate(accessToken: string, refreshToken: string, profile: any): Promise<any> {
    try {
      // Vérifier si l'utilisateur existe déjà
      let user = await this.authService.userService.findByEmail(profile.emails[0].value);
      
      if (!user) {
        // Créer un nouvel utilisateur avec Google
        user = await this.authService.create({
          email: profile.emails[0].value,
          firstName: profile.name.givenName,
          lastName: profile.name.familyName,
          password: '', // Sera généré aléatoirement
          role: 'PATIENT', // Rôle par défaut
          isActive: true,
          emailVerified: true, // Google vérifie l'email
        });
      }

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        mfaEnabled: user.mfaEnabled,
        emailVerified: user.emailVerified,
        isActive: user.isActive,
        provider: 'google',
        providerId: profile.id,
      };
    } catch (error) {
      throw new Error(`Erreur lors de l'authentification Google: ${error.message}`);
    }
  }
}
