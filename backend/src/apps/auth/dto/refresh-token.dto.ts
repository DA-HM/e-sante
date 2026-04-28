import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength, IsOptional } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({
    description: 'Token de rafraîchissement',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0aSI6MTYxNjIzOTAyMiwiZXhwIjoxNjE2Mjc0MjIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
  })
  @IsString()
  @IsNotEmpty({ message: 'Le refresh token est requis' })
  @MinLength(32, { message: 'Le refresh token doit contenir au moins 32 caractères' })
  @MaxLength(512, { message: 'Le refresh token ne peut pas dépasser 512 caractères' })
  refreshToken: string;

  @ApiProperty({
    description: 'ID de la session à rafraîchir (optionnel)',
    example: 'session-123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({
    description: 'Indicateur de type de dispositif (optionnel)',
    example: 'web',
    required: false,
  })
  @IsOptional()
  @IsString()
  deviceType?: string;

  @ApiProperty({
    description: 'Version de l\'application (optionnel)',
    example: '1.0.0',
    required: false,
  })
  @IsOptional()
  @IsString()
  appVersion?: string;

  @ApiProperty({
    description: 'User Agent du navigateur (optionnel)',
    example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    required: false,
  })
  @IsOptional()
  @IsString()
  userAgent?: string;
}

export class RefreshTokenResponseDto {
  @ApiProperty({
    description: 'Nouvel access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0aSI6MTYxNjIzOTAyMiwiZXhwIjoxNjE2Mjc0MjIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
  })
  accessToken: string;

  @ApiProperty({
    description: 'Nouveau refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0aSI6MTYxNjIzOTAyMiwiZXhwIjoxNjE2Mjc0MjIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
  })
  refreshToken: string;

  @ApiProperty({
    description: 'Durée de validité du token en secondes',
    example: 900,
  })
  expiresIn: number;

  @ApiProperty({
    description: 'Type de token',
    example: 'Bearer',
  })
  tokenType: string;

  @ApiProperty({
    description: 'Date d\'expiration du token',
    example: '2024-01-15T10:30:00Z',
  })
  expiresAt: string;

  @ApiProperty({
    description: 'Informations sur la session',
    required: false,
  })
  sessionInfo?: {
    id: string;
    createdAt: string;
    lastActivityAt: string;
    ipAddress: string;
    deviceType: string;
    location?: string;
  };

  @ApiProperty({
    description: 'Message d\'information',
    example: 'Token rafraîchi avec succès',
    required: false,
  })
  message?: string;

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Votre session expirera bientôt'],
    required: false,
  })
  warnings?: string[];
}

export class RevokeTokenDto {
  @ApiProperty({
    description: 'Token à révoquer',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString()
  @IsNotEmpty({ message: 'Le token à révoquer est requis' })
  @MinLength(32, { message: 'Le token doit contenir au moins 32 caractères' })
  token: string;

  @ApiProperty({
    description: 'Raison de la révocation',
    example: 'Déconnexion manuelle',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(255, { message: 'La raison ne peut pas dépasser 255 caractères' })
  reason?: string;

  @ApiProperty({
    description: 'Indique si toutes les sessions doivent être révoquées',
    example: false,
    required: false,
  })
  @IsOptional()
  revokeAll?: boolean;

  @ApiProperty({
    description: 'ID de la session spécifique à révoquer (optionnel)',
    example: 'session-123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  sessionId?: string;
}

export class RevokeTokenResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Token révoqué avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Nombre de sessions révoquées',
    example: 1,
  })
  revokedCount: number;

  @ApiProperty({
    description: 'ID de la session révoquée',
    example: 'session-123456',
    required: false,
  })
  revokedSessionId?: string;

  @ApiProperty({
    description: 'Liste des sessions révoquées',
    example: ['session-123456', 'session-789012'],
    required: false,
  })
  revokedSessions?: string[];

  @ApiProperty({
    description: 'Date de la révocation',
    example: '2024-01-15T10:30:00Z',
  })
  revokedAt: string;
}

export class TokenValidationDto {
  @ApiProperty({
    description: 'Token à valider',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString()
  @IsNotEmpty({ message: 'Le token est requis' })
  @MinLength(32, { message: 'Le token doit contenir au moins 32 caractères' })
  token: string;

  @ApiProperty({
    description: 'Type de token à valider',
    example: 'access',
    required: false,
  })
  @IsOptional()
  @IsString()
  tokenType?: 'access' | 'refresh' | 'verification';

  @ApiProperty({
    description: 'ID de l\'utilisateur (optionnel)',
    example: 'user-123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  userId?: string;
}

export class TokenValidationResponseDto {
  @ApiProperty({
    description: 'Indique si le token est valide',
    example: true,
  })
  valid: boolean;

  @ApiProperty({
    description: 'Type de token',
    example: 'access',
  })
  tokenType: string;

  @ApiProperty({
    description: 'Informations de l\'utilisateur si valide',
    example: {
      id: 'user-123456',
      email: 'user@example.com',
      role: 'PATIENT',
    },
    required: false,
  })
  user?: {
    id: string;
    email: string;
    role: string;
    firstName?: string;
    lastName?: string;
  };

  @ApiProperty({
    description: 'Date d\'expiration du token',
    example: '2024-01-15T10:30:00Z',
    required: false,
  })
  expiresAt?: string;

  @ApiProperty({
    description: 'Temps restant avant expiration en secondes',
    example: 300,
    required: false,
  })
  timeRemaining?: number;

  @ApiProperty({
    description: 'Raison de l\'invalidité si invalide',
    example: 'Token expiré',
    required: false,
  })
  reason?: string;

  @ApiProperty({
    description: 'Code d\'erreur',
    example: 'TOKEN_EXPIRED',
    required: false,
  })
  errorCode?: string;
}
