import { 
  Controller, 
  Post, 
  Body, 
  UseGuards, 
  Req, 
  Res, 
  HttpStatus,
  HttpCode,
  Get,
  Param,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Request, Response } from 'express';
import { Throttle } from '@nestjs/throttler';

import { AuthService } from '../services/auth.service';
import { TokenService } from '../services/token.service';
import { LocalAuthGuard } from '../guards/local-auth.guard';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { MfaGuard } from '../guards/mfa.guard';
import { Public } from '../decorators/public.decorator';

import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { VerifyMfaDto } from '../dto/verify-mfa.dto';

@ApiTags('Authentification')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly tokenService: TokenService,
  ) {}

  @Post('login')
  @Public()
  @UseGuards(LocalAuthGuard)
  @Throttle(5, 60) // 5 tentatives par minute
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Connexion utilisateur' })
  @ApiResponse({ 
    status: 200, 
    description: 'Connexion réussie',
    schema: {
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            role: { type: 'string' },
            mfaEnabled: { type: 'boolean' },
          },
        },
        accessToken: { type: 'string' },
        refreshToken: { type: 'string' },
        expiresIn: { type: 'number' },
        requiresMfa: { type: 'boolean' },
      },
    },
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Identifiants invalides' 
  })
  @ApiResponse({ 
    status: 429, 
    description: 'Trop de tentatives de connexion' 
  })
  async login(
    @Body() loginDto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(
      loginDto,
      req.ip,
      req.get('User-Agent'),
    );

    // Set refresh token in HTTP-only cookie
    if (result.refreshToken) {
      res.cookie('refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
        path: '/',
      });
    }

    return {
      user: result.user,
      accessToken: result.accessToken,
      expiresIn: result.expiresIn,
      requiresMfa: result.requiresMfa,
      mfaSessionId: result.mfaSessionId,
    };
  }

  @Post('register')
  @Public()
  @Throttle(3, 60) // 3 inscriptions par minute
  @ApiOperation({ summary: 'Inscription nouvel utilisateur' })
  @ApiResponse({ 
    status: 201, 
    description: 'Utilisateur créé avec succès',
    schema: {
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            role: { type: 'string' },
          },
        },
        message: { type: 'string' },
        verificationEmailSent: { type: 'boolean' },
      },
    },
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Données invalides' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Email déjà utilisé' 
  })
  async register(
    @Body() registerDto: RegisterDto,
    @Req() req: Request,
  ) {
    const result = await this.authService.register(
      registerDto,
      req.ip,
      req.get('User-Agent'),
    );

    return {
      user: result.user,
      message: 'Utilisateur créé avec succès. Vérifiez votre email pour activer votre compte.',
      verificationEmailSent: true,
      email: result.user.email,
    };
  }

  @Post('verify-mfa')
  @Public()
  @Throttle(10, 60) // 10 tentatives par minute
  @ApiOperation({ summary: 'Vérification du code MFA' })
  @ApiResponse({ 
    status: 200, 
    description: 'MFA vérifié avec succès',
    schema: {
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            role: { type: 'string' },
          },
        },
        accessToken: { type: 'string' },
        refreshToken: { type: 'string' },
        expiresIn: { type: 'number' },
      },
    },
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Code MFA invalide' 
  })
  async verifyMfa(
    @Body() verifyMfaDto: VerifyMfaDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.verifyMfa(
      verifyMfaDto.mfaSessionId,
      verifyMfaDto.code,
      req.ip,
    );

    // Set refresh token in HTTP-only cookie
    if (result.refreshToken) {
      res.cookie('refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
        path: '/',
      });
    }

    return {
      user: result.user,
      accessToken: result.accessToken,
      expiresIn: result.expiresIn,
    };
  }

  @Post('refresh')
  @Public()
  @Throttle(10, 60) // 10 tentatives par minute
  @ApiOperation({ summary: 'Rafraîchir le token d\'accès' })
  @ApiResponse({ 
    status: 200, 
    description: 'Token rafraîchi avec succès',
    schema: {
      type: 'object',
      properties: {
        accessToken: { type: 'string' },
        refreshToken: { type: 'string' },
        expiresIn: { type: 'number' },
      },
    },
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Refresh token invalide ou expiré' 
  })
  async refresh(
    @Body() refreshTokenDto: RefreshTokenDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    // Get refresh token from body or cookie
    const refreshToken = refreshTokenDto?.refreshToken || 
      req.cookies?.refresh_token;

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token requis');
    }

    const result = await this.tokenService.refreshToken(
      refreshToken,
      req.ip,
    );

    // Set new refresh token in HTTP-only cookie
    if (result.refreshToken) {
      res.cookie('refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
        path: '/',
      });
    }

    return {
      accessToken: result.accessToken,
      expiresIn: result.expiresIn,
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Déconnexion utilisateur' })
  @ApiResponse({ 
    status: 200, 
    description: 'Déconnexion réussie' 
  })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = req.user as any;
    const refreshToken = req.cookies?.refresh_token;

    await this.authService.logout(user.id, refreshToken);

    // Clear refresh token cookie
    res.clearCookie('refresh_token', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    return {
      message: 'Déconnexion réussie',
    };
  }

  @Post('logout-all')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Déconnexion de toutes les sessions' })
  @ApiResponse({ 
    status: 200, 
    description: 'Toutes les sessions déconnectées' 
  })
  async logoutAll(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = req.user as any;

    await this.authService.logoutAll(user.id);

    // Clear refresh token cookie
    res.clearCookie('refresh_token', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    return {
      message: 'Toutes les sessions ont été déconnectées',
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtenir les informations de l\'utilisateur courant' })
  @ApiResponse({ 
    status: 200, 
    description: 'Informations utilisateur récupérées avec succès' 
  })
  async getProfile(@Req() req: Request) {
    const user = req.user as any;
    
    return {
      user: await this.authService.getUserProfile(user.id),
    };
  }

  @Post('check-token')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Vérifier la validité du token' })
  @ApiResponse({ 
    status: 200, 
    description: 'Token valide' 
  })
  async checkToken(@Req() req: Request) {
    const user = req.user as any;
    
    return {
      valid: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lister les sessions actives' })
  @ApiResponse({ 
    status: 200, 
    description: 'Liste des sessions actives' 
  })
  async getSessions(@Req() req: Request) {
    const user = req.user as any;
    
    return {
      sessions: await this.authService.getActiveSessions(user.id),
    };
  }

  @Post('revoke-session/:sessionId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Révoquer une session spécifique' })
  @ApiResponse({ 
    status: 200, 
    description: 'Session révoquée avec succès' 
  })
  async revokeSession(
    @Req() req: Request,
    @Param('sessionId') sessionId: string,
  ) {
    const user = req.user as any;
    
    await this.authService.revokeSession(user.id, sessionId);
    
    return {
      message: 'Session révoquée avec succès',
    };
  }
}
