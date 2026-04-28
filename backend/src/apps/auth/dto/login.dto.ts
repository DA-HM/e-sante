import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class LoginDto {
  @ApiProperty({
    description: 'Adresse email de l\'utilisateur',
    example: 'user@example.com',
  })
  @IsEmail()
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @ApiProperty({
    description: 'Mot de passe de l\'utilisateur',
    example: 'Password123!',
    minLength: 8,
    maxLength: 128,
  })
  @IsString()
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  @MaxLength(128, { message: 'Le mot de passe ne peut pas dépasser 128 caractères' })
  password: string;

  @ApiProperty({
    description: 'Code MFA (optionnel si activé)',
    example: '123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'Le code MFA doit contenir 6 caractères' })
  @MaxLength(6, { message: 'Le code MFA doit contenir 6 caractères' })
  mfaCode?: string;

  @ApiProperty({
    description: 'Token de session MFA (optionnel)',
    example: 'mfa-session-123',
    required: false,
  })
  @IsOptional()
  @IsString()
  mfaSessionId?: string;

  @ApiProperty({
    description: 'Indique si l\'utilisateur souhaite rester connecté',
    example: false,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  rememberMe?: boolean;

  @ApiProperty({
    description: 'Code de vérification captcha (optionnel)',
    example: 'abc123',
    required: false,
  })
  @IsOptional()
  @IsString()
  captchaToken?: string;

  @ApiProperty({
    description: 'Informations sur le navigateur/client',
    example: 'Mozilla/5.0...',
    required: false,
  })
  @IsOptional()
  @IsString()
  userAgent?: string;
}

export class LoginResponseDto {
  @ApiProperty({
    description: 'Informations de l\'utilisateur',
  })
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    mfaEnabled: boolean;
    emailVerified: boolean;
    isActive: boolean;
    lastLoginAt?: string;
  };

  @ApiProperty({
    description: 'Token d\'accès JWT',
    example: 'eyJhbGciOiJIUzI1NiIs...',
  })
  accessToken: string;

  @ApiProperty({
    description: 'Token de rafraîchissement',
    example: 'eyJhbGciOiJIUzI1NiIs...',
    required: false,
  })
  refreshToken?: string;

  @ApiProperty({
    description: 'Durée de validité du token en secondes',
    example: 900,
  })
  expiresIn: number;

  @ApiProperty({
    description: 'Indique si une vérification MFA est requise',
    example: false,
  })
  requiresMfa: boolean;

  @ApiProperty({
    description: 'ID de session MFA (si MFA requis)',
    example: 'mfa-session-123',
    required: false,
  })
  mfaSessionId?: string;

  @ApiProperty({
    description: 'Message d\'information',
    example: 'Connexion réussie',
    required: false,
  })
  message?: string;
}

export class RefreshTokenDto {
  @ApiProperty({
    description: 'Token de rafraîchissement',
    example: 'eyJhbGciOiJIUzI1NiIs...',
  })
  @IsString()
  refreshToken: string;
}

export class LogoutDto {
  @ApiProperty({
    description: 'Raison de la déconnexion',
    example: 'Déconnexion manuelle',
    required: false,
  })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({
    description: 'Indique si toutes les sessions doivent être déconnectées',
    example: false,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  logoutAll?: boolean;
}

export class SessionInfoDto {
  @ApiProperty({
    description: 'ID de la session',
    example: 'session-123',
  })
  id: string;

  @ApiProperty({
    description: 'Date de création de la session',
    example: '2024-01-15T10:30:00Z',
  })
  createdAt: string;

  @ApiProperty({
    description: 'Date de dernière activité',
    example: '2024-01-15T11:30:00Z',
  })
  lastActivityAt: string;

  @ApiProperty({
    description: 'Adresse IP de la session',
    example: '192.168.1.1',
  })
  ipAddress: string;

  @ApiProperty({
    description: 'User Agent du navigateur',
    example: 'Mozilla/5.0...',
  })
  userAgent: string;

  @ApiProperty({
    description: 'Type de dispositif',
    example: 'desktop',
  })
  deviceType: string;

  @ApiProperty({
    description: 'Système d\'exploitation',
    example: 'Windows',
  })
  os: string;

  @ApiProperty({
    description: 'Navigateur',
    example: 'Chrome',
  })
  browser: string;

  @ApiProperty({
    description: 'Localisation',
    example: 'Niamey, Niger',
  })
  location?: string;

  @ApiProperty({
    description: 'Indique si c\'est la session actuelle',
    example: true,
  })
  isCurrent: boolean;

  @ApiProperty({
    description: 'Indique si la session est active',
    example: true,
  })
  isActive: boolean;
}

export class SessionListDto {
  @ApiProperty({
    description: 'Liste des sessions actives',
    type: [SessionInfoDto],
  })
  sessions: SessionInfoDto[];

  @ApiProperty({
    description: 'Nombre total de sessions',
    example: 3,
  })
  total: number;

  @ApiProperty({
    description: 'Nombre de sessions actives',
    example: 2,
  })
  active: number;
}
