import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional, IsEnum, IsBoolean, IsDate, IsArray, ValidateNested, MinLength, MaxLength, Matches } from 'class-validator';
import { Type } from 'class-transformer';
import { Gender, BloodType } from '@e-sante/shared';

export class CreateAllergyDto {
  @ApiProperty({
    description: 'Allergène',
    example: 'Arachides',
  })
  @IsString()
  @MinLength(2, { message: 'L\'allergène doit contenir au moins 2 caractères' })
  @MaxLength(100, { message: 'L\'allergène ne peut pas dépasser 100 caractères' })
  allergen: string;

  @ApiProperty({
    description: 'Sévérité de l\'allergie',
    enum: ['MILD', 'MODERATE', 'SEVERE'],
    example: 'SEVERE',
  })
  @IsEnum(['MILD', 'MODERATE', 'SEVERE'])
  severity: 'MILD' | 'MODERATE' | 'SEVERE';

  @ApiProperty({
    description: 'Réaction allergique',
    example: 'Choc anaphylactique',
  })
  @IsString()
  @MinLength(5, { message: 'La réaction doit contenir au moins 5 caractères' })
  @MaxLength(500, { message: 'La réaction ne peut pas dépasser 500 caractères' })
  reaction: string;

  @ApiProperty({
    description: 'Notes sur l\'allergie',
    example: 'Éviter tout contact avec les arachides',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: 'Les notes ne peuvent pas dépasser 1000 caractères' })
  notes?: string;

  @ApiProperty({
    description: 'Date du diagnostic',
    example: '2020-05-15',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  diagnosedAt?: string;

  @ApiProperty({
    description: 'Médecin qui a diagnostiqué',
    example: 'Dr. Moussa Diallo',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'Le nom du médecin ne peut pas dépasser 100 caractères' })
  diagnosedBy?: string;
}

export class CreateMedicalHistoryDto {
  @ApiProperty({
    description: 'Condition médicale',
    example: 'Hypertension artérielle',
  })
  @IsString()
  @MinLength(3, { message: 'La condition doit contenir au moins 3 caractères' })
  @MaxLength(200, { message: 'La condition ne peut pas dépasser 200 caractères' })
  condition: string;

  @ApiProperty({
    description: 'Date du diagnostic',
    example: '2020-03-15',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  diagnosisDate?: string;

  @ApiProperty({
    description: 'Statut de la condition',
    enum: ['ACTIVE', 'RESOLVED', 'CHRONIC', 'MANAGED'],
    example: 'CHRONIC',
    required: false,
  })
  @IsOptional()
  @IsEnum(['ACTIVE', 'RESOLVED', 'CHRONIC', 'MANAGED'])
  status?: 'ACTIVE' | 'RESOLVED' | 'CHRONIC' | 'MANAGED';

  @ApiProperty({
    description: 'Notes sur la condition',
    example: 'Hypertension contrôlée par médicaments',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1000, { message: 'Les notes ne peuvent pas dépasser 1000 caractères' })
  notes?: string;

  @ApiProperty({
    description: 'Traitement en cours',
    example: 'Médicaments antihypertenseurs',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Le traitement ne peut pas dépasser 500 caractères' })
  treatment?: string;

  @ApiProperty({
    description: 'Médications associées',
    example: ['Lisinopril', 'Hydrochlorothiazide'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  medications?: string[];

  @ApiProperty({
    description: 'Sévérité de la condition',
    enum: ['MILD', 'MODERATE', 'SEVERE', 'CRITICAL'],
    example: 'MODERATE',
    required: false,
  })
  @IsOptional()
  @IsEnum(['MILD', 'MODERATE', 'SEVERE', 'CRITICAL'])
  severity?: 'MILD' | 'MODERATE' | 'SEVERE' | 'CRITICAL';

  @ApiProperty({
    description: 'Indique si c\'est une condition chronique',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  chronic?: boolean;
}

export class CreatePatientDto {
  @ApiProperty({
    description: 'Prénom du patient',
    example: 'Aminata',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2, { message: 'Le prénom doit contenir au moins 2 caractères' })
  @MaxLength(100, { message: 'Le prénom ne peut pas dépasser 100 caractères' })
  firstName: string;

  @ApiProperty({
    description: 'Nom de famille du patient',
    example: 'Diallo',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2, { message: 'Le nom doit contenir au moins 2 caractères' })
  @MaxLength(100, { message: 'Le nom ne peut pas dépasser 100 caractères' })
  lastName: string;

  @ApiProperty({
    description: 'Email du patient',
    example: 'aminata.diallo@email.com',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({
    description: 'Numéro de téléphone du patient',
    example: '+227 20 30 40 50',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^(\+227)?[0-9]{8}$/, {
    message: 'Le numéro de téléphone doit être un numéro nigérien valide',
  })
  phone?: string;

  @ApiProperty({
    description: 'Date de naissance du patient',
    example: '1985-03-15',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({
    description: 'Genre du patient',
    enum: Gender,
    example: 'FEMALE',
    required: false,
  })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({
    description: 'Groupe sanguin',
    enum: BloodType,
    example: 'O_POSITIVE',
    required: false,
  })
  @IsOptional()
  @IsEnum(BloodType)
  bloodType?: BloodType;

  @ApiProperty({
    description: 'Numéro d\'identification nationale',
    example: 'NE123456789',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(8, { message: 'Le numéro d\'identification doit contenir au moins 8 caractères' })
  @MaxLength(20, { message: 'Le numéro d\'identification ne peut pas dépasser 20 caractères' })
  @Matches(/^[A-Z]{2}[0-9]{6,18}$/, {
    message: 'Le numéro d\'identification n\'est pas valide',
  })
  nationalId?: string;

  @ApiProperty({
    description: 'Adresse du patient',
    example: 'Niamey, Niger',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'L\'adresse ne peut pas dépasser 500 caractères' })
  address?: string;

  @ApiProperty({
    description: 'Nom du contact d\'urgence',
    example: 'Moussa Diallo',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'Le nom du contact d\'urgence doit contenir au moins 2 caractères' })
  @MaxLength(100, { message: 'Le nom du contact d\'urgence ne peut pas dépasser 100 caractères' })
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
  emergencyContactPhone?: string;

  @ApiProperty({
    description: 'Relation avec le contact d\'urgence',
    example: 'Père',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'La relation ne peut pas dépasser 50 caractères' })
  emergencyContactRelation?: string;

  @ApiProperty({
    description: 'Profession du patient',
    example: 'Enseignant',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100, { message: 'La profession ne peut pas dépasser 100 caractères' })
  profession?: string;

  @ApiProperty({
    description: 'Statut matrimonial',
    example: 'Marié(e)',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Le statut matrimonial ne peut pas dépasser 50 caractères' })
  maritalStatus?: string;

  @ApiProperty({
    description: 'Allergies du patient',
    type: [CreateAllergyDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAllergyDto)
  allergies?: CreateAllergyDto[];

  @ApiProperty({
    description: 'Historique médical du patient',
    type: [CreateMedicalHistoryDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMedicalHistoryDto)
  medicalHistory?: CreateMedicalHistoryDto[];

  @ApiProperty({
    description: 'Notes médicales générales',
    example: 'Patient avec hypertension contrôlée',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000, { message: 'Les notes ne peuvent pas dépasser 2000 caractères' })
  medicalNotes?: string;

  @ApiProperty({
    description: 'Indicateur de risque',
    example: 'MODERATE',
    enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['LOW', 'MODERATE', 'HIGH', 'CRITICAL'])
  riskIndicator?: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

  @ApiProperty({
    description: 'ID de l\'utilisateur associé (pour auto-inscription)',
    example: 'user-123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({
    description: 'ID du centre de santé',
    example: 'center-123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  healthCenterId?: string;

  @ApiProperty({
    description: 'Consentement au traitement des données',
    example: true,
  })
  @IsBoolean()
  dataProcessingConsent: boolean;

  @ApiProperty({
    description: 'Préférences de notification',
    example: {
      email: true,
      sms: true,
      push: false,
      appointments: true,
      prescriptions: true,
      labResults: true,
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
    description: 'Informations d\'assurance',
    example: {
      provider: 'CNAM',
      policyNumber: 'POL123456',
      coverageType: 'BASIC',
      expiryDate: '2024-12-31',
    },
    required: false,
  })
  @IsOptional()
  insuranceInfo?: {
    provider?: string;
    policyNumber?: string;
    coverageType?: string;
    expiryDate?: string;
    contactInfo?: string;
  };

  @ApiProperty({
    description: 'Médecin traitant principal',
    example: {
      name: 'Dr. Moussa Diallo',
      specialty: 'Médecine générale',
      phone: '+227 20 31 42 53',
      email: 'dr.diallo@hospital.com',
    },
    required: false,
  })
  @IsOptional()
  primaryCarePhysician?: {
    name?: string;
    specialty?: string;
    phone?: string;
    email?: string;
    clinic?: string;
  };
}

export class CreatePatientResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Patient créé avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Informations du patient créé',
  })
  patient: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
    bloodType?: string;
    nationalId?: string;
    address?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    emergencyContactRelation?: string;
    profession?: string;
    maritalStatus?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    dataProcessingConsent?: boolean;
    dataProcessingConsentAt?: string;
    allergies?: CreateAllergyDto[];
    medicalHistory?: CreateMedicalHistoryDto[];
    riskIndicator?: string;
    medicalNotes?: string;
    notificationPreferences?: any;
    privacySettings?: any;
    insuranceInfo?: any;
    primaryCarePhysician?: any;
  };

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Vérifier les informations de contact'],
    required: false,
  })
  warnings?: string[];

  @ApiProperty({
    description: 'Actions recommandées',
    example: ['Planifier un premier rendez-vous'],
    required: false,
  })
  recommendedActions?: string[];

  @ApiProperty({
    description: 'ID du dossier médical généré',
    example: 'MED-2024-001234',
    required: false,
  })
  medicalRecordId?: string;

  @ApiProperty({
    description: 'URL du profil patient créé',
    example: 'https://app.e-sante.ne/patients/123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  patientProfileUrl?: string;
}
