import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MinLength, MaxLength, Matches } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    description: 'Mot de passe actuel',
    example: 'OldPassword123!',
    minLength: 8,
    maxLength: 128,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe actuel est requis' })
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  @MaxLength(128, { message: 'Le mot de passe ne peut pas dépasser 128 caractères' })
  currentPassword: string;

  @ApiProperty({
    description: 'Nouveau mot de passe',
    example: 'NewPassword123!',
    minLength: 14,
    maxLength: 128,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le nouveau mot de passe est requis' })
  @MinLength(14, { message: 'Le nouveau mot de passe doit contenir au moins 14 caractères' })
  @MaxLength(128, { message: 'Le nouveau mot de passe ne peut pas dépasser 128 caractères' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'Le nouveau mot de passe doit contenir au moins une lettre minuscule, une lettre majuscule, un chiffre et un caractère spécial',
  })
  newPassword: string;

  @ApiProperty({
    description: 'Confirmation du nouveau mot de passe',
    example: 'NewPassword123!',
    minLength: 14,
    maxLength: 128,
  })
  @IsString()
  @IsNotEmpty({ message: 'La confirmation du mot de passe est requise' })
  @MinLength(14, { message: 'Le mot de passe doit contenir au moins 14 caractères' })
  @MaxLength(128, { message: 'Le mot de passe ne peut pas dépasser 128 caractères' })
  confirmPassword: string;

  @ApiProperty({
    description: 'MFA code (optionnel si activé)',
    example: '123456',
    minLength: 6,
    maxLength: 6,
    required: false,
  })
  @IsString()
  @MinLength(6, { message: 'Le code MFA doit contenir 6 chiffres' })
  @MaxLength(6, { message: 'Le code MFA doit contenir 6 chiffres' })
  mfaCode?: string;
}

export class ResetPasswordDto {
  @ApiProperty({
    description: 'Token de réinitialisation',
    example: 'reset-token-123456789',
    minLength: 32,
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le token de réinitialisation est requis' })
  @MinLength(32, { message: 'Le token de réinitialisation est invalide' })
  @MaxLength(255, { message: 'Le token de réinitialisation est invalide' })
  resetToken: string;

  @ApiProperty({
    description: 'Nouveau mot de passe',
    example: 'NewPassword123!',
    minLength: 14,
    maxLength: 128,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le nouveau mot de passe est requis' })
  @MinLength(14, { message: 'Le nouveau mot de passe doit contenir au moins 14 caractères' })
  @MaxLength(128, { message: 'Le nouveau mot de passe ne peut pas dépasser 128 caractères' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'Le nouveau mot de passe doit contenir au moins une lettre minuscule, une lettre majuscule, un chiffre et un caractère spécial',
  })
  newPassword: string;

  @ApiProperty({
    description: 'Confirmation du nouveau mot de passe',
    example: 'NewPassword123!',
    minLength: 14,
    maxLength: 128,
  })
  @IsString()
  @IsNotEmpty({ message: 'La confirmation du mot de passe est requise' })
  @MinLength(14, { message: 'Le mot de passe doit contenir au moins 14 caractères' })
  @MaxLength(128, { message: 'Le mot de passe ne peut pas dépasser 128 caractères' })
  confirmPassword: string;

  @ApiProperty({
    description: 'Email de l\'utilisateur',
    example: 'user@example.com',
  })
  @IsString()
  @IsNotEmpty({ message: 'L\'email est requis' })
  email: string;
}

export class ChangePasswordResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Mot de passe changé avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Indique si le changement a réussi',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Date du changement',
    example: '2024-01-15T10:30:00Z',
  })
  changedAt: string;

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Toutes vos autres sessions ont été déconnectées'],
    required: false,
  })
  warnings?: string[];

  @ApiProperty({
    description: 'Informations sur la politique de mot de passe',
    required: false,
  })
  passwordPolicy?: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
    preventReuse: boolean;
    historyCount: number;
  };
}

export class ResetPasswordResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Mot de passe réinitialisé avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Indique si la réinitialisation a réussi',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Date de la réinitialisation',
    example: '2024-01-15T10:30:00Z',
  })
  resetAt: string;

  @ApiProperty({
    description: 'Informations utilisateur si succès',
    required: false,
  })
  user?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Connectez-vous avec votre nouveau mot de passe'],
    required: false,
  })
  warnings?: string[];
}

export class PasswordStrengthDto {
  @ApiProperty({
    description: 'Mot de passe à évaluer',
    example: 'MyPassword123!',
    minLength: 8,
    maxLength: 128,
  })
  @IsString()
  @IsNotEmpty({ message: 'Le mot de passe est requis' })
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  @MaxLength(128, { message: 'Le mot de passe ne peut pas dépasser 128 caractères' })
  password: string;
}

export class PasswordStrengthResponseDto {
  @ApiProperty({
    description: 'Score de force du mot de passe (0-100)',
    example: 85,
    minimum: 0,
    maximum: 100,
  })
  score: number;

  @ApiProperty({
    description: 'Force du mot de passe',
    enum: ['VERY_WEAK', 'WEAK', 'FAIR', 'GOOD', 'STRONG', 'VERY_STRONG'],
    example: 'STRONG',
  })
  strength: 'VERY_WEAK' | 'WEAK' | 'FAIR' | 'GOOD' | 'STRONG' | 'VERY_STRONG';

  @ApiProperty({
    description: 'Indique si le mot de passe est acceptable',
    example: true,
  })
  acceptable: boolean;

  @ApiProperty({
    description: 'Suggestions d\'amélioration',
    example: ['Ajouter plus de caractères spéciaux', 'Éviter les mots communs'],
    required: false,
  })
  suggestions?: string[];

  @ApiProperty({
    description: 'Avertissements sur le mot de passe',
    example: ['Contient une séquence commune'],
    required: false,
  })
  warnings?: string[];

  @ApiProperty({
    description: 'Critères de validation',
    example: {
      minLength: true,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false,
      noCommonPatterns: false,
    },
  })
  criteria: {
    minLength: boolean;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
    noCommonPatterns: boolean;
  };

  @ApiProperty({
    description: 'Temps estimé pour cracker le mot de passe',
    example: '2 years',
    required: false,
  })
  crackTime?: string;
}

export class PasswordHistoryDto {
  @ApiProperty({
    description: 'ID de l\'utilisateur',
    example: 'user-123456',
  })
  @IsString()
  @IsNotEmpty({ message: 'L\'ID utilisateur est requis' })
  userId: string;

  @ApiProperty({
    description: 'Limite de résultats',
    example: 10,
    required: false,
  })
  @IsOptional()
  limit?: number;

  @ApiProperty({
    description: 'Page',
    example: 1,
    required: false,
  })
  @IsOptional()
  page?: number;
}

export class PasswordHistoryResponseDto {
  @ApiProperty({
    description: 'Historique des changements de mot de passe',
    type: [Object],
  })
  history: Array<{
    id: string;
    changedAt: string;
    reason?: string;
    ipAddress?: string;
    userAgent?: string;
    forcedChange: boolean;
  }>;

  @ApiProperty({
    description: 'Nombre total d\'entrées',
    example: 5,
  })
  total: number;

  @ApiProperty({
    description: 'Page actuelle',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Nombre total de pages',
    example: 1,
  })
  totalPages: number;

  @ApiProperty({
    description: 'Nombre d\'entrées par page',
    example: 10,
  })
  limit: number;

  @ApiProperty({
    description: 'Date du dernier changement',
    example: '2024-01-15T10:30:00Z',
    required: false,
  })
  lastChangedAt?: string;

  @ApiProperty({
    description: 'Nombre de jours depuis le dernier changement',
    example: 30,
    required: false,
  })
  daysSinceLastChange?: number;
}
