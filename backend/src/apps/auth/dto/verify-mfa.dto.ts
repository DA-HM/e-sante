import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class VerifyMfaDto {
  @ApiProperty({
    description: 'ID de session MFA',
    example: 'mfa-session-123456',
  })
  @IsString()
  @IsNotEmpty({ message: 'L\'ID de session MFA est requis' })
  mfaSessionId: string;

  @ApiProperty({
    description: 'Code MFA à 6 chiffres',
    example: '123456',
    minLength: 6,
    maxLength: 6,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le code MFA est requis' })
  @MinLength(6, { message: 'Le code MFA doit contenir 6 chiffres' })
  @MaxLength(6, { message: 'Le code MFA doit contenir 6 chiffres' })
  mfaCode: string;

  @ApiProperty({
    description: 'Token de sauvegarde (optionnel)',
    example: 'BACKUP-123456',
    required: false,
  })
  @IsString()
  @IsOptional()
  backupCode?: string;

  @ApiProperty({
    description: 'Indique si c\'est un code de secours',
    example: false,
    required: false,
  })
  @IsOptional()
  isBackupCode?: boolean;
}

export class VerifyMfaResponseDto {
  @ApiProperty({
    description: 'Indique si la vérification a réussi',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Message de résultat',
    example: 'Vérification MFA réussie',
    required: false,
  })
  message?: string;

  @ApiProperty({
    description: 'Informations utilisateur si succès',
    required: false,
  })
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    mfaEnabled: boolean;
    emailVerified: boolean;
    isActive: boolean;
  };

  @ApiProperty({
    description: 'Token d\'accès si succès',
    example: 'eyJhbGciOiJIUzI1NiIs...',
    required: false,
  })
  accessToken?: string;

  @ApiProperty({
    description: 'Token de rafraîchissement si succès',
    example: 'eyJhbGciOiJIUzI1NiIs...',
    required: false,
  })
  refreshToken?: string;

  @ApiProperty({
    description: 'Durée de validité du token en secondes',
    example: 900,
    required: false,
  })
  expiresIn?: number;

  @ApiProperty({
    description: 'Nombre de tentatives restantes',
    example: 2,
    required: false,
  })
  remainingAttempts?: number;

  @ApiProperty({
    description: 'Temps avant expiration de la session en secondes',
    example: 240,
    required: false,
  })
  sessionTimeRemaining?: number;
}

export class MfaSessionDto {
  @ApiProperty({
    description: 'ID de la session MFA',
    example: 'mfa-session-123456',
  })
  sessionId: string;

  @ApiProperty({
    description: 'ID de l\'utilisateur',
    example: 'user-123456',
  })
  userId: string;

  @ApiProperty({
    description: 'Email de l\'utilisateur',
    example: 'user@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'Date de création de la session',
    example: '2024-01-15T10:30:00Z',
  })
  createdAt: string;

  @ApiProperty({
    description: 'Date d\'expiration de la session',
    example: '2024-01-15T10:35:00Z',
  })
  expiresAt: string;

  @ApiProperty({
    description: 'Nombre de tentatives effectuées',
    example: 0,
  })
  attempts: number;

  @ApiProperty({
    description: 'Nombre maximal de tentatives autorisées',
    example: 3,
  })
  maxAttempts: number;

  @ApiProperty({
    description: 'Temps restant avant expiration en secondes',
    example: 300,
  })
  timeRemaining: number;

  @ApiProperty({
    description: 'Indique si la session est active',
    example: true,
  })
  isActive: boolean;
}

export class MfaSetupDto {
  @ApiProperty({
    description: 'Secret MFA généré',
    example: 'JBSWY3DPEHPK3PXP',
  })
  @IsString()
  @IsNotEmpty({ message: 'Le secret MFA est requis' })
  secret: string;

  @ApiProperty({
    description: 'Code de vérification pour confirmer l\'activation',
    example: '123456',
    minLength: 6,
    maxLength: 6,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le code de vérification est requis' })
  @MinLength(6, { message: 'Le code de vérification doit contenir 6 chiffres' })
  @MaxLength(6, { message: 'Le code de vérification doit contenir 6 chiffres' })
  verificationCode: string;

  @ApiProperty({
    description: 'URL du QR code',
    example: 'otpauth://totp/E-Sante%20Niger%20(user@example.com)?secret=JBSWY3DPEHPK3PXP&issuer=E-Sante%20Niger',
  })
  @IsString()
  @IsNotEmpty({ message: 'L\'URL du QR code est requise' })
  qrCodeUrl: string;

  @ApiProperty({
    description: 'Codes de secours',
    example: ['BACKUP123', 'BACKUP456', 'BACKUP789'],
    type: [String],
  })
  @IsString({ each: true })
  @IsNotEmpty({ message: 'Les codes de secours sont requis' })
  backupCodes: string[];

  @ApiProperty({
    description: 'Instructions pour configurer MFA',
    example: 'Scannez le QR code avec votre application d\'authentification...',
  })
  @IsString()
  @IsNotEmpty({ message: 'Les instructions sont requises' })
  instructions: string;
}

export class EnableMfaDto {
  @ApiProperty({
    description: 'Code MFA à 6 chiffres',
    example: '123456',
    minLength: 6,
    maxLength: 6,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le code MFA est requis' })
  @MinLength(6, { message: 'Le code MFA doit contenir 6 chiffres' })
  @MaxLength(6, { message: 'Le code MFA doit contenir 6 chiffres' })
  code: string;

  @ApiProperty({
    description: 'Mot de passe de l\'utilisateur pour confirmer',
    example: 'Password123!',
    minLength: 14,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est requis' })
  @MinLength(14, { message: 'Le mot de passe doit contenir au moins 14 caractères' })
  password: string;
}

export class DisableMfaDto {
  @ApiProperty({
    description: 'Mot de passe de l\'utilisateur pour confirmer',
    example: 'Password123!',
    minLength: 14,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est requis' })
  @MinLength(14, { message: 'Le mot de passe doit contenir au moins 14 caractères' })
  password: string;

  @ApiProperty({
    description: 'Code MFA à 6 chiffres (optionnel)',
    example: '123456',
    minLength: 6,
    maxLength: 6,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(6, { message: 'Le code MFA doit contenir 6 chiffres' })
  @MaxLength(6, { message: 'Le code MFA doit contenir 6 chiffres' })
  mfaCode?: string;

  @ApiProperty({
    description: 'Raison de la désactivation',
    example: 'Je n\'ai plus accès à mon téléphone',
    required: false,
  })
  @IsString()
  @IsOptional()
  reason?: string;
}

export class BackupCodeDto {
  @ApiProperty({
    description: 'Code de secours',
    example: 'BACKUP123',
    minLength: 8,
    maxLength: 10,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le code de secours est requis' })
  @MinLength(8, { message: 'Le code de secours doit contenir au moins 8 caractères' })
  @MaxLength(10, { message: 'Le code de secours ne peut pas dépasser 10 caractères' })
  backupCode: string;

  @ApiProperty({
    description: 'Mot de passe de l\'utilisateur pour confirmer',
    example: 'Password123!',
    minLength: 14,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est requis' })
  @MinLength(14, { message: 'Le mot de passe doit contenir au moins 14 caractères' })
  password: string;
}

export class MfaStatusDto {
  @ApiProperty({
    description: 'Indique si MFA est activé',
    example: true,
  })
  enabled: boolean;

  @ApiProperty({
    description: 'Indique si la configuration MFA est complète',
    example: true,
  })
  setupComplete: boolean;

  @ApiProperty({
    description: 'Date de la dernière utilisation MFA',
    example: '2024-01-15T10:30:00Z',
    required: false,
  })
  lastUsedAt?: string;

  @ApiProperty({
    description: 'Nombre de codes de secours restants',
    example: 8,
    required: false,
  })
  remainingBackupCodes?: number;

  @ApiProperty({
    description: 'Méthodes MFA disponibles',
    example: ['TOTP', 'SMS', 'EMAIL'],
    type: [String],
  })
  availableMethods: string[];

  @ApiProperty({
    description: 'Méthode MFA par défaut',
    example: 'TOTP',
    required: false,
  })
  defaultMethod?: string;
}
