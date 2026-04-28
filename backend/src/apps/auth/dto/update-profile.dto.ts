import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, MinLength, MaxLength, IsEmail, Matches } from 'class-validator';
import { Transform } from 'class-transformer';

export class UpdateProfileDto {
  @ApiProperty({
    description: 'Prénom de l\'utilisateur',
    example: 'Aminata',
    minLength: 2,
    maxLength: 100,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Le prénom doit contenir au moins 2 caractères' })
  @MaxLength(100, { message: 'Le prénom ne peut pas dépasser 100 caractères' })
  @Transform(({ value }) => value?.trim())
  firstName?: string;

  @ApiProperty({
    description: 'Nom de famille de l\'utilisateur',
    example: 'Diallo',
    minLength: 2,
    maxLength: 100,
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Le nom doit contenir au moins 2 caractères' })
  @MaxLength(100, { message: 'Le nom ne peut pas dépasser 100 caractères' })
  @Transform(({ value }) => value?.trim())
  lastName?: string;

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
    description: 'Adresse email de l\'utilisateur',
    example: 'user@example.com',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  @Transform(({ value }) => value?.toLowerCase().trim())
  email?: string;

  @ApiProperty({
    description: 'Date de naissance de l\'utilisateur',
    example: '1985-03-15',
    required: false,
  })
  @IsOptional()
  @IsString()
  dateOfBirth?: string;

  @ApiProperty({
    description: 'Genre de l\'utilisateur',
    example: 'MALE',
    enum: ['MALE', 'FEMALE', 'OTHER'],
    required: false,
  })
  @IsOptional()
  @IsString()
  gender?: string;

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
    description: 'Nom du contact d\'urgence',
    example: 'Moussa Diallo',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Le nom du contact d\'urgence ne peut pas dépasser 100 caractères' })
  @Transform(({ value }) => value?.trim())
  emergencyContactName?: string;

  @ApiProperty({
    description: 'Téléphone du contact d\'urgence',
    example: '+227 20 31 42 53',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^(\+227)?[0-9]{8}$/, {
    message: 'Le numéro de téléphone doit être un numéro nigérien valide',
  })
  @Transform(({ value }) => value?.trim())
  emergencyContactPhone?: string;

  @ApiProperty({
    description: 'Relation avec le contact d\'urgence',
    example: 'Père',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'La relation ne peut pas dépasser 50 caractères' })
  @Transform(({ value }) => value?.trim())
  emergencyContactRelation?: string;

  @ApiProperty({
    description: 'Profession de l\'utilisateur',
    example: 'Enseignant',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'La profession ne peut pas dépasser 100 caractères' })
  @Transform(({ value }) => value?.trim())
  profession?: string;

  @ApiProperty({
    description: 'Statut matrimonial de l\'utilisateur',
    example: 'Marié(e)',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Le statut matrimonial ne peut pas dépasser 50 caractères' })
  @Transform(({ value }) => value?.trim())
  maritalStatus?: string;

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
    description: 'URL de l\'avatar de l\'utilisateur',
    example: 'https://example.com/avatar.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'L\'URL de l\'avatar ne peut pas dépasser 500 caractères' })
  avatar?: string;

  @ApiProperty({
    description: 'URL de la photo de profil de l\'utilisateur',
    example: 'https://example.com/profile.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'L\'URL de la photo de profil ne peut pas dépasser 500 caractères' })
  profilePicture?: string;

  @ApiProperty({
    description: 'Préférences de notification de l\'utilisateur',
    example: {
      email: true,
      sms: true,
      push: false,
      appointments: true,
      prescriptions: true,
      labResults: true,
      marketing: false,
    },
    required: false,
  })
  @IsOptional()
  notificationPreferences?: {
    email?: boolean;
    sms?: boolean;
    push?: boolean;
    appointments?: boolean;
    prescriptions?: boolean;
    labResults?: boolean;
    marketing?: boolean;
    security?: boolean;
    system?: boolean;
  };

  @ApiProperty({
    description: 'Paramètres de confidentialité',
    example: {
      shareDataWithPartners: false,
      allowAnalytics: true,
      publicProfile: false,
      showContactInfo: false,
    },
    required: false,
  })
  @IsOptional()
  privacySettings?: {
    shareDataWithPartners?: boolean;
    allowAnalytics?: boolean;
    publicProfile?: boolean;
    showContactInfo?: boolean;
    allowThirdPartyApps?: boolean;
    dataRetentionPeriod?: number;
  };

  @ApiProperty({
    description: 'Préférences de l\'interface utilisateur',
    example: {
      theme: 'light',
      language: 'fr',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
      currency: 'XOF',
      units: 'metric',
    },
    required: false,
  })
  @IsOptional()
  uiPreferences?: {
    theme?: 'light' | 'dark' | 'auto';
    language?: string;
    dateFormat?: string;
    timeFormat?: '12h' | '24h';
    currency?: string;
    units?: 'metric' | 'imperial';
    fontSize?: 'small' | 'medium' | 'large';
    highContrast?: boolean;
    reduceMotion?: boolean;
  };

  @ApiProperty({
    description: 'Informations médicales de base',
    example: {
      bloodType: 'O_POSITIVE',
      allergies: ['Arachides'],
      chronicConditions: ['Hypertension'],
      medications: ['Paracétamol'],
    },
    required: false,
  })
  @IsOptional()
  medicalInfo?: {
    bloodType?: string;
    allergies?: string[];
    chronicConditions?: string[];
    medications?: string[];
    emergencyNotes?: string;
    bloodPressure?: string;
    diabetes?: boolean;
    heartCondition?: boolean;
    allergies?: Array<{
      allergen: string;
      severity: 'MILD' | 'MODERATE' | 'SEVERE';
      reaction: string;
    }>;
  };

  @ApiProperty({
    description: 'Notes additionnelles sur l\'utilisateur',
    example: 'Patient avec hypertension contrôlée',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: 'Les notes ne peuvent pas dépasser 1000 caractères' })
  @Transform(({ value }) => value?.trim())
  notes?: string;
}

export class UpdateProfileResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Profil mis à jour avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Informations de l\'utilisateur mises à jour',
  })
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string;
    avatar?: string;
    profilePicture?: string;
    preferredLanguage?: string;
    timezone?: string;
    notificationPreferences?: any;
    privacySettings?: any;
    uiPreferences?: any;
    updatedAt: string;
  };

  @ApiProperty({
    description: 'Champs mis à jour',
    example: ['firstName', 'lastName', 'phone'],
  })
  updatedFields?: string[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['L\'email nécessite une vérification'],
  })
  warnings?: string[];
}

export class ProfilePictureDto {
  @ApiProperty({
    description: 'Fichier image du profil',
    type: 'string',
    format: 'binary',
  })
  file: any;

  @ApiProperty({
    description: 'Type de fichier',
    example: 'image/jpeg',
  })
  @IsString()
  @IsOptional()
  mimeType?: string;

  @ApiProperty({
    description: 'Taille du fichier en octets',
    example: 1024000,
  })
  @IsOptional()
  size?: number;
}

export class ProfilePictureResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Photo de profil mise à jour avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'URL de la photo de profil',
    example: 'https://example.com/profile-updated.jpg',
  })
  profilePictureUrl: string;

  @ApiProperty({
    description: 'URL de l\'avatar généré',
    example: 'https://example.com/avatar-updated.jpg',
  })
  avatarUrl: string;

  @ApiProperty({
    description: 'Informations sur le fichier',
    example: {
      filename: 'profile.jpg',
      size: 1024000,
      mimeType: 'image/jpeg',
      uploadedAt: '2024-01-15T10:30:00Z',
    },
  })
  fileInfo?: {
    filename: string;
    size: number;
    mimeType: string;
    uploadedAt: string;
    url: string;
  };

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['L\'ancienne photo a été archivée'],
  })
  warnings?: string[];
}
