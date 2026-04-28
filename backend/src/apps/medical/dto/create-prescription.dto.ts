import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsDate, IsBoolean, IsNumber, ValidateNested, MinLength, MaxLength, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePrescriptionDto {
  @ApiProperty({
    description: 'ID du patient',
    example: '456e7890-e89b-12d3-a456-426614174001',
  })
  @IsString()
  @MinLength(36, { message: 'L\'ID du patient doit contenir 36 caractères' })
  @MaxLength(36, { message: 'L\'ID du patient doit contenir 36 caractères' })
  patientId: string;

  @ApiProperty({
    description: 'ID du médecin prescripteur',
    example: '789e0123-e89b-12d3-a456-426614174002',
  })
  @IsString()
  @MinLength(36, { message: 'L\'ID du médecin doit contenir 36 caractères' })
  @MaxLength(36, { message: 'L\'ID du médecin doit contenir 36 caractères' })
  doctorId: string;

  @ApiProperty({
    description: 'ID du rendez-vous associé (optionnel)',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(36, { message: 'L\'ID du rendez-vous doit contenir 36 caractères' })
  @MaxLength(36, { message: 'L\'ID du rendez-vous doit contenir 36 caractères' })
  appointmentId?: string;

  @ApiProperty({
    description: 'Type de prescription',
    enum: ['MEDICATION', 'LAB_TEST', 'IMAGING', 'THERAPY', 'MEDICAL_EQUIPMENT', 'OTHER'],
    example: 'MEDICATION',
  })
  @IsEnum(['MEDICATION', 'LAB_TEST', 'IMAGING', 'THERAPY', 'MEDICAL_EQUIPMENT', 'OTHER'])
  type: 'MEDICATION' | 'LAB_TEST' | 'IMAGING' | 'THERAPY' | 'MEDICAL_EQUIPMENT' | 'OTHER';

  @ApiProperty({
    description: 'Date de prescription',
    example: '2024-01-15T10:30:00Z',
    required: false,
  })
  @IsDate()
  @IsOptional()
  prescriptionDate?: Date;

  @ApiProperty({
    description: 'Diagnostic principal motivant la prescription',
    maxLength: 500,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Le diagnostic ne peut pas dépasser 500 caractères' })
  diagnosis?: string;

  @ApiProperty({
    description: 'Notes cliniques',
    required: false,
    maxLength: 2000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(2000, { message: 'Les notes cliniques ne peuvent pas dépasser 2000 caractères' })
  clinicalNotes?: string;

  @ApiProperty({
    description: 'Instructions pour le patient',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les instructions ne peuvent pas dépasser 1000 caractères' })
  patientInstructions?: string;

  @ApiProperty({
    description: 'Indications spéciales',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les indications spéciales ne peuvent pas dépasser 1000 caractères' })
  specialInstructions?: string;

  @ApiProperty({
    description: 'Date de début de traitement',
    required: false,
  })
  @IsDate()
  @IsOptional()
  startDate?: Date;

  @ApiProperty({
    description: 'Date de fin de traitement',
    required: false,
  })
  @IsDate()
  @IsOptional()
  endDate?: Date;

  @ApiProperty({
    description: 'Durée du traitement en jours',
    required: false,
    example: 30,
    minimum: 1,
    maximum: 365,
  })
  @IsNumber()
  @IsOptional()
  durationDays?: number;

  @ApiProperty({
    description: 'Indicateur de renouvellement',
    default: false,
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isRenewable?: boolean;

  @ApiProperty({
    description: 'Nombre de renouvellements autorisés',
    required: false,
    example: 3,
    minimum: 0,
    maximum: 10,
  })
  @IsNumber()
  @IsOptional()
  renewalCount?: number;

  @ApiProperty({
    description: 'Indicateur de prescription urgente',
    default: false,
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isUrgent?: boolean;

  @ApiProperty({
    description: 'Indicateur de prescription chronique',
    default: false,
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isChronic?: boolean;

  @ApiProperty({
    description: 'Coût total de la prescription',
    required: false,
    minimum: 0,
  })
  @IsNumber()
  @IsOptional()
  totalCost?: number;

  @ApiProperty({
    description: 'Informations de paiement',
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PaymentInfoDto)
  paymentInfo?: PaymentInfoDto;

  @ApiProperty({
    description: 'Médicaments prescrits',
    type: [MedicationItemDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MedicationItemDto)
  @IsOptional()
  medications?: MedicationItemDto[];

  @ApiProperty({
    description: 'Examens prescrits',
    type: [LabTestItemDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LabTestItemDto)
  @IsOptional()
  labTests?: LabTestItemDto[];

  @ApiProperty({
    description: 'Imagerie prescrite',
    type: [ImagingItemDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ImagingItemDto)
  @IsOptional()
  imaging?: ImagingItemDto[];

  @ApiProperty({
    description: 'Notes pour le pharmacien',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les notes pour le pharmacien ne peuvent pas dépasser 500 caractères' })
  pharmacistNotes?: string;

  @ApiProperty({
    description: 'Indications de suivi',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les indications de suivi ne peuvent pas dépasser 500 caractères' })
  followUpInstructions?: string;

  @ApiProperty({
    description: 'Contre-indications',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les contre-indications ne peuvent pas dépasser 1000 caractères' })
  contraindications?: string;

  @ApiProperty({
    description: 'Effets secondaires attendus',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les effets secondaires ne peuvent pas dépasser 1000 caractères' })
  expectedSideEffects?: string;

  @ApiProperty({
    description: 'Précautions particulières',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les précautions ne peuvent pas dépasser 1000 caractères' })
  precautions?: string;
}

export class MedicationItemDto {
  @ApiProperty({
    description: 'Nom du médicament',
    example: 'Paracétamol 500mg',
    maxLength: 200,
  })
  @IsString()
  @MinLength(3, { message: 'Le nom du médicament doit contenir au moins 3 caractères' })
  @MaxLength(200, { message: 'Le nom du médicament ne peut pas dépasser 200 caractères' })
  name: string;

  @ApiProperty({
    description: 'Dosage',
    example: '500mg',
    maxLength: 50,
  })
  @IsString()
  @MinLength(1, { message: 'Le dosage est requis' })
  @MaxLength(50, { message: 'Le dosage ne peut pas dépasser 50 caractères' })
  dosage: string;

  @ApiProperty({
    description: 'Forme pharmaceutique',
    enum: ['TABLET', 'CAPSULE', 'SYRUP', 'INJECTION', 'CREAM', 'OINTMENT', 'DROPS', 'INHALER', 'PATCH', 'OTHER'],
    example: 'TABLET',
  })
  @IsEnum(['TABLET', 'CAPSULE', 'SYRUP', 'INJECTION', 'CREAM', 'OINTMENT', 'DROPS', 'INHALER', 'PATCH', 'OTHER'])
  form: 'TABLET' | 'CAPSULE' | 'SYRUP' | 'INJECTION' | 'CREAM' | 'OINTMENT' | 'DROPS' | 'INHALER' | 'PATCH' | 'OTHER';

  @ApiProperty({
    description: 'Posologie',
    example: '1 comprimé 3 fois par jour',
    maxLength: 200,
  })
  @IsString()
  @MinLength(3, { message: 'La posologie doit contenir au moins 3 caractères' })
  @MaxLength(200, { message: 'La posologie ne peut pas dépasser 200 caractères' })
  dosage: string;

  @ApiProperty({
    description: 'Durée du traitement en jours',
    example: 7,
    minimum: 1,
    maximum: 365,
  })
  @IsNumber()
  @MinLength(1, { message: 'La durée est requise' })
  @MaxLength(365, { message: 'La durée ne peut pas dépasser 365 jours' })
  duration: number;

  @ApiProperty({
    description: 'Quantité prescrite',
    example: 21,
    minimum: 1,
  })
  @IsNumber()
  @MinLength(1, { message: 'La quantité est requise' })
  quantity: number;

  @ApiProperty({
    description: 'Unité',
    example: 'comprimés',
    maxLength: 20,
  })
  @IsString()
  @MinLength(1, { message: 'L\'unité est requise' })
  @MaxLength(20, { message: 'L\'unité ne peut pas dépasser 20 caractères' })
  unit: string;

  @ApiProperty({
    description: 'Instructions de prise',
    example: 'Prendre avec les repas',
    maxLength: 200,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(200, { message: 'Les instructions de prise ne peuvent pas dépasser 200 caractères' })
  instructions?: string;

  @ApiProperty({
    description: 'Substance active',
    example: 'Paracétamol',
    maxLength: 100,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'La substance active ne peut pas dépasser 100 caractères' })
  activeIngredient?: string;

  @ApiProperty({
    description: 'Code ATC',
    example: 'N02BE01',
    maxLength: 10,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(10, { message: 'Le code ATC ne peut pas dépasser 10 caractères' })
  atcCode?: string;

  @ApiProperty({
    description: 'Indications spécifiques',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les indications ne peuvent pas dépasser 500 caractères' })
  indications?: string;

  @ApiProperty({
    description: 'Contre-indications spécifiques',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les contre-indications ne peuvent pas dépasser 500 caractères' })
  contraindications?: string;
}

export class LabTestItemDto {
  @ApiProperty({
    description: 'Nom de l\'examen',
    example: 'Hémogramme complet',
    maxLength: 200,
  })
  @IsString()
  @MinLength(3, { message: 'Le nom de l\'examen doit contenir au moins 3 caractères' })
  @MaxLength(200, { message: 'Le nom de l\'examen ne peut pas dépasser 200 caractères' })
  name: string;

  @ApiProperty({
    description: 'Code de l\'examen',
    example: 'CBC',
    maxLength: 20,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(20, { message: 'Le code de l\'examen ne peut pas dépasser 20 caractères' })
  code?: string;

  @ApiProperty({
    description: 'Type d\'examen',
    enum: ['BLOOD', 'URINE', 'STOOL', 'SWAB', 'BIOPSY', 'IMAGING', 'OTHER'],
    example: 'BLOOD',
  })
  @IsEnum(['BLOOD', 'URINE', 'STOOL', 'SWAB', 'BIOPSY', 'IMAGING', 'OTHER'])
  type: 'BLOOD' | 'URINE' | 'STOOL' | 'SWAB' | 'BIOPSY' | 'IMAGING' | 'OTHER';

  @ApiProperty({
    description: 'Urgence de l\'examen',
    enum: ['ROUTINE', 'URGENT', 'STAT'],
    example: 'ROUTINE',
  })
  @IsEnum(['ROUTINE', 'URGENT', 'STAT'])
  urgency: 'ROUTINE' | 'URGENT' | 'STAT';

  @ApiProperty({
    description: 'Instructions de prélèvement',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les instructions de prélèvement ne peuvent pas dépasser 500 caractères' })
  collectionInstructions?: string;

  @ApiProperty({
    description: 'Conditions de préparation',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les conditions de préparation ne peuvent pas dépasser 500 caractères' })
  preparationInstructions?: string;

  @ApiProperty({
    description: 'Laboratoire de destination',
    required: false,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'Le nom du laboratoire ne peut pas dépasser 100 caractères' })
  laboratory?: string;

  @ApiProperty({
    description: 'Indications cliniques',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les indications cliniques ne peuvent pas dépasser 1000 caractères' })
  clinicalIndications?: string;
}

export class ImagingItemDto {
  @ApiProperty({
    description: 'Type d\'imagerie',
    enum: ['XRAY', 'CT', 'MRI', 'ULTRASOUND', 'MAMMOGRAPHY', 'FLUOROSCOPY', 'NUCLEAR', 'OTHER'],
    example: 'XRAY',
  })
  @IsEnum(['XRAY', 'CT', 'MRI', 'ULTRASOUND', 'MAMMOGRAPHY', 'FLUOROSCOPY', 'NUCLEAR', 'OTHER'])
  type: 'XRAY' | 'CT' | 'MRI' | 'ULTRASOUND' | 'MAMMOGRAPHY' | 'FLUOROSCOPY' | 'NUCLEAR' | 'OTHER';

  @ApiProperty({
    description: 'Région anatomique',
    example: 'Thorax',
    maxLength: 100,
  })
  @IsString()
  @MinLength(2, { message: 'La région anatomique doit contenir au moins 2 caractères' })
  @MaxLength(100, { message: 'La région anatomique ne peut pas dépasser 100 caractères' })
  region: string;

  @ApiProperty({
    description: 'Vue ou projection',
    example: 'Face et profil',
    maxLength: 50,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50, { message: 'La vue ne peut pas dépasser 50 caractères' })
  view?: string;

  @ApiProperty({
    description: 'Urgence de l\'examen',
    enum: ['ROUTINE', 'URGENT', 'STAT'],
    example: 'ROUTINE',
  })
  @IsEnum(['ROUTINE', 'URGENT', 'STAT'])
  urgency: 'ROUTINE' | 'URGENT' | 'STAT';

  @ApiProperty({
    description: 'Indications cliniques',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les indications cliniques ne peuvent pas dépasser 1000 caractères' })
  clinicalIndications?: string;

  @ApiProperty({
    description: 'Instructions de préparation',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les instructions de préparation ne peuvent pas dépasser 500 caractères' })
  preparationInstructions?: string;

  @ApiProperty({
    description: 'Contre-indications',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les contre-indications ne peuvent pas dépasser 500 caractères' })
  contraindications?: string;

  @ApiProperty({
    description: 'Radiologue de destination',
    required: false,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'Le nom du radiologue ne peut pas dépasser 100 caractères' })
  radiologist?: string;
}

export class PaymentInfoDto {
  @ApiProperty({
    description: 'Statut de paiement',
    enum: ['PENDING', 'PAID', 'PARTIALLY_PAID', 'REFUNDED', 'CANCELLED'],
    example: 'PENDING',
    required: false,
  })
  @IsEnum(['PENDING', 'PAID', 'PARTIALLY_PAID', 'REFUNDED', 'CANCELLED'])
  @IsOptional()
  status?: 'PENDING' | 'PAID' | 'PARTIALLY_PAID' | 'REFUNDED' | 'CANCELLED';

  @ApiProperty({
    description: 'Méthode de paiement',
    enum: ['CASH', 'CARD', 'INSURANCE', 'MOBILE_MONEY', 'OTHER'],
    example: 'INSURANCE',
    required: false,
  })
  @IsEnum(['CASH', 'CARD', 'INSURANCE', 'MOBILE_MONEY', 'OTHER'])
  @IsOptional()
  method?: 'CASH' | 'CARD' | 'INSURANCE' | 'MOBILE_MONEY' | 'OTHER';

  @ApiProperty({
    description: 'ID de l\'assurance',
    required: false,
  })
  @IsString()
  @IsOptional()
  insuranceId?: string;

  @ApiProperty({
    description: 'Nom de l\'assurance',
    required: false,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'Le nom de l\'assurance ne peut pas dépasser 100 caractères' })
  insuranceName?: string;

  @ApiProperty({
    description: 'Montant couvert par l\'assurance',
    required: false,
    minimum: 0,
  })
  @IsNumber()
  @IsOptional()
  insuranceCoverage?: number;
}

export class CreatePrescriptionResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Prescription créée avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Informations de la prescription créée',
  })
  prescription: {
    id: string;
    patientId: string;
    doctorId: string;
    appointmentId?: string;
    prescriptionNumber: string;
    type: string;
    status: string;
    prescriptionDate: string;
    diagnosis?: string;
    clinicalNotes?: string;
    patientInstructions?: string;
    specialInstructions?: string;
    startDate?: string;
    endDate?: string;
    durationDays?: number;
    isRenewable: boolean;
    renewalCount?: number;
    isUrgent: boolean;
    isChronic: boolean;
    totalCost?: number;
    paymentStatus?: string;
    paymentMethod?: string;
    isInsured: boolean;
    insuranceCoverage?: number;
    createdAt: string;
    updatedAt: string;
  };

  @ApiProperty({
    description: 'Informations du patient',
    required: false,
  })
  patient?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
  };

  @ApiProperty({
    description: 'Informations du médecin',
    required: false,
  })
  doctor?: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
    role: string;
    specialization?: string;
  };

  @ApiProperty({
    description: 'Médicaments prescrits',
    required: false,
  })
  medications?: MedicationItemDto[];

  @ApiProperty({
    description: 'Examens prescrits',
    required: false,
  })
  labTests?: LabTestItemDto[];

  @ApiProperty({
    description: 'Imagerie prescrite',
    required: false,
  })
  imaging?: ImagingItemDto[];

  @ApiProperty({
    description: 'Actions recommandées',
    example: ['Notifier le patient', 'Préparer les médicaments'],
    required: false,
  })
  recommendedActions?: string[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Certains médicaments nécessitent une surveillance particulière'],
    required: false,
  })
  warnings?: string[];

  @ApiProperty({
    description: 'URL d\'impression de la prescription',
    example: 'https://app.e-sante.ne/prescriptions/123e4567-e89b-12d3-a456-426614174000/print',
    required: false,
  })
  printUrl?: string;

  @ApiProperty({
    description: 'ID de la notification envoyée',
    example: 'notif-123456',
    required: false,
  })
  notificationId?: string;
}

export class BulkCreatePrescriptionsDto {
  @ApiProperty({
    description: 'Liste des prescriptions à créer',
    type: [CreatePrescriptionDto],
  })
  @IsString({ each: true })
  @ValidateNested({ each: true })
  @Type(() => CreatePrescriptionDto)
  prescriptions: CreatePrescriptionDto[];

  @ApiProperty({
    description: 'Options de création en masse',
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BulkCreateOptionsDto)
  options?: BulkCreateOptionsDto;
}

export class BulkCreateOptionsDto {
  @ApiProperty({
    description: 'Valider les interactions médicamenteuses',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  validateDrugInteractions?: boolean;

  @ApiProperty({
    description: 'Envoyer des notifications',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  sendNotifications?: boolean;

  @ApiProperty({
    description: 'Générer automatiquement les numéros de prescription',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  generatePrescriptionNumbers?: boolean;

  @ApiProperty({
    description: 'Continuer même en cas d\'erreur',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  continueOnError?: boolean;
}

export class BulkCreateResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Création en masse terminée',
  })
  message: string;

  @ApiProperty({
    description: 'Statistiques de la création',
  })
  statistics: {
    total: number;
    successful: number;
    failed: number;
    warnings: number;
  };

  @ApiProperty({
    description: 'Prescriptions créées avec succès',
  })
  successfulPrescriptions: any[];

  @ApiProperty({
    description: 'Erreurs rencontrées',
    required: false,
  })
  errors?: {
    index: number;
    error: string;
    prescription: CreatePrescriptionDto;
  }[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    required: false,
  })
  warnings?: {
    index: number;
    warning: string;
    prescription: CreatePrescriptionDto;
  }[];

  @ApiProperty({
    description: 'Interactions médicamenteuses détectées',
    required: false,
  })
  drugInteractions?: {
    prescriptionId: string;
    interactions: string[];
  }[];
}

export class RecurringPrescriptionDto {
  @ApiProperty({
    description: 'Informations de la prescription de base',
  })
  @ValidateNested()
  @Type(() => CreatePrescriptionDto)
  basePrescription: CreatePrescriptionDto;

  @ApiProperty({
    description: 'Configuration de récurrence',
  })
  @ValidateNested()
  @Type(() => RecurrencePatternDto)
  recurrence: RecurrencePatternDto;
}

export class RecurrencePatternDto {
  @ApiProperty({
    description: 'Type de récurrence',
    enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'],
    example: 'MONTHLY',
  })
  @IsEnum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'])
  type: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

  @ApiProperty({
    description: 'Intervalle de récurrence',
    example: 1,
    minimum: 1,
    maximum: 365,
  })
  @IsNumber()
  interval: number;

  @ApiProperty({
    description: 'Date de fin de récurrence',
    required: false,
  })
  @IsDate()
  @IsOptional()
  endDate?: Date;

  @ApiProperty({
    description: 'Nombre d\'occurrences',
    required: false,
    minimum: 1,
    maximum: 12,
  })
  @IsNumber()
  @IsOptional()
  occurrences?: number;

  @ApiProperty({
    description: 'Jours de la semaine (pour récurrence hebdomadaire)',
    type: [Number],
    required: false,
    example: [1, 15], // 1er et 15 du mois
  })
  @IsNumber({ each: true })
  @IsOptional()
  daysOfMonth?: number[];

  @ApiProperty({
    description: 'Mois de l\'année (pour récurrence annuelle)',
    required: false,
    minimum: 1,
    maximum: 12,
  })
  @IsNumber()
  @IsOptional()
  monthOfYear?: number;
}

export class CreateRecurringPrescriptionResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Prescriptions récurrentes créées avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Informations de la série de prescriptions',
  })
  series: {
    id: string;
    basePrescription: any;
    recurrence: RecurrencePatternDto;
    totalOccurrences: number;
    createdOccurrences: number;
    nextOccurrence?: string;
    lastOccurrence?: string;
  };

  @ApiProperty({
    description: 'Prescriptions créées',
  })
  prescriptions: any[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Certaines occurrences tombent sur des jours fériés'],
    required: false,
  })
  warnings?: string[];

  @ApiProperty({
    description: 'Dates exclues',
    required: false,
  })
  excludedDates?: string[];
}
