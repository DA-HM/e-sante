import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.secret'),
      issuer: 'e-sante-niger',
      audience: 'e-sante-niger-api',
    });
  }

  async validate(payload: any) {
    const response = await this.authService.getProfile(payload.sub);
    const user = response.data;
    
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    if (!user.isActive) {
      throw new Error('Utilisateur désactivé');
    }

    // Retourner les informations de l'utilisateur pour le payload
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
    };
  }
}
