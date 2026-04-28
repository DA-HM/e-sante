import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength, IsEnum, IsOptional, IsDateString, Matches } from 'class-validator';
import { Transform } from 'class-transformer';
import { UserRole } from '@e-sante/shared';

export class RegisterDto {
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
    minLength: 14,
    maxLength: 128,
  })
  @IsString()
  @MinLength(14, { message: 'Le mot de passe doit contenir au moins 14 caractères' })
  @MaxLength(128, { message: 'Le mot de passe ne peut pas dépasser 128 caractères' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'Le mot de passe doit contenir au moins une lettre minuscule, une lettre majuscule, un chiffre et un caractère spécial',
  })
  password: string;

  @ApiProperty({
    description: 'Confirmation du mot de passe',
    example: 'Password123!',
  })
  @IsString()
  @MinLength(14, { message: 'Le mot de passe doit contenir au moins 14 caractères' })
  @MaxLength(128, { message: 'Le mot de passe ne peut pas dépasser 128 caractères' })
  passwordConfirm: string;

  @ApiProperty({
    description: 'Prénom de l\'utilisateur',
    example: 'Aminata',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2, { message: 'Le prénom doit contenir au moins 2 caractères' })
  @MaxLength(100, { message: 'Le prénom ne peut pas dépasser 100 caractères' })
  @Transform(({ value }) => value?.trim())
  firstName: string;

  @ApiProperty({
    description: 'Nom de famille de l\'utilisateur',
    example: 'Diallo',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2, { message: 'Le nom doit contenir au moins 2 caractères' })
  @MaxLength(100, { message: 'Le nom ne peut pas dépasser 100 caractères' })
  @Transform(({ value }) => value?.trim())
  lastName: string;

  @ApiProperty({
    description: 'Numéro de téléphone de l\'utilisateur',
    example: '+227 20 30 40 50',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^(\+227)?[0-9]{8}$/, {
    message: 'Le numéro de téléphone doit être un numéro nigérien valide',
  })
  @Transform(({ value }) => value?.trim())
  phone?: string;

  @ApiProperty({
    description: 'Date de naissance de l\'utilisateur',
    example: '1985-03-15',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({
    description: 'Genre de l\'utilisateur',
    enum: UserRole,
    example: UserRole.PATIENT,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiProperty({
    description: 'ID du centre de santé (optionnel)',
    example: 'center-123',
    required: false,
  })
  @IsOptional()
  @IsString()
  healthCenterId?: string;

  @ApiProperty({
    description: 'Adresse de l\'utilisateur',
    example: 'Niamey, Niger',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'L\'adresse ne peut pas dépasser 500 caractères' })
  @Transform(({ value }) => value?.trim())
  address?: string;

  @ApiProperty({
    description: 'Langue préférée de l\'utilisateur',
    example: 'fr',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.toLowerCase().trim())
  preferredLanguage?: string;

  @ApiProperty({
    description: 'Fuseau horaire de l\'utilisateur',
    example: 'Africa/Niamey',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  timezone?: string;

  @ApiProperty({
    description: 'Consentement au traitement des données',
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  dataProcessingConsent?: boolean;

  @ApiProperty({
    description: 'Token d\'invitation (optionnel)',
    example: 'invite-token-123',
    required: false,
  })
  @IsOptional()
  @IsString()
  invitationToken?: string;

  @ApiProperty({
    description: 'Code de vérification captcha (optionnel)',
    example: 'abc123',
    required: false,
  })
  @IsOptional()
  @IsString()
  captchaToken?: string;
}

export class RegisterResponseDto {
  @ApiProperty({
    description: 'Informations de l\'utilisateur créé',
  })
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    isActive: boolean;
    emailVerified: boolean;
  };

  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Utilisateur créé avec succès. Vérifiez votre email.',
  })
  message: string;

  @ApiProperty({
    description: 'Indique si un email de vérification a été envoyé',
    example: true,
  })
  verificationEmailSent: boolean;

  @ApiProperty({
    description: 'Email de l\'utilisateur',
    example: 'user@example.com',
  })
  email: string;

  @ApiProperty({
    description: 'ID de session pour suivre l\'inscription',
    example: 'session-123',
    required: false,
  })
  sessionId?: string;
}

export class EmailVerificationDto {
  @ApiProperty({
    description: 'Token de vérification email',
    example: 'verify-token-123',
  })
  @IsString()
  @MinLength(32, { message: 'Token invalide' })
  @MaxLength(255, { message: 'Token invalide' })
  token: string;

  @ApiProperty({
    description: 'Email de l\'utilisateur',
    example: 'user@example.com',
  })
  @IsEmail()
  email: string;
}

export class ResendVerificationDto {
  @ApiProperty({
    description: 'Email de l\'utilisateur',
    example: 'user@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Token de session (optionnel)',
    example: 'session-123',
    required: false,
  })
  @IsOptional()
  @IsString()
  sessionId?: string;
}
