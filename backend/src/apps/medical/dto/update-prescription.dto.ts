import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsDate, IsBoolean, IsNumber, ValidateNested, MinLength, MaxLength, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdatePrescriptionDto {
  @ApiProperty({
    description: 'Diagnostic principal motivant la prescription',
    maxLength: 500,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(3, { message: 'Le diagnostic doit contenir au moins 3 caractères' })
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
    required: false,
    example: false,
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
    required: false,
    example: false,
  })
  @IsBoolean()
  @IsOptional()
  isUrgent?: boolean;

  @ApiProperty({
    description: 'Indicateur de prescription chronique',
    required: false,
    example: false,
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
  @Type(() => UpdatePaymentInfoDto)
  paymentInfo?: UpdatePaymentInfoDto;

  @ApiProperty({
    description: 'Médicaments prescrits',
    type: [UpdateMedicationItemDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateMedicationItemDto)
  @IsOptional()
  medications?: UpdateMedicationItemDto[];

  @ApiProperty({
    description: 'Examens prescrits',
    type: [UpdateLabTestItemDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateLabTestItemDto)
  @IsOptional()
  labTests?: UpdateLabTestItemDto[];

  @ApiProperty({
    description: 'Imagerie prescrite',
    type: [UpdateImagingItemDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateImagingItemDto)
  @IsOptional()
  imaging?: UpdateImagingItemDto[];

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

export class UpdateMedicationItemDto {
  @ApiProperty({
    description: 'Nom du médicament',
    example: 'Paracétamol 500mg',
    maxLength: 200,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(3, { message: 'Le nom du médicament doit contenir au moins 3 caractères' })
  @MaxLength(200, { message: 'Le nom du médicament ne peut pas dépasser 200 caractères' })
  name?: string;

  @ApiProperty({
    description: 'Dosage',
    example: '500mg',
    maxLength: 50,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(1, { message: 'Le dosage est requis' })
  @MaxLength(50, { message: 'Le dosage ne peut pas dépasser 50 caractères' })
  dosage?: string;

  @ApiProperty({
    description: 'Forme pharmaceutique',
    enum: ['TABLET', 'CAPSULE', 'SYRUP', 'INJECTION', 'CREAM', 'OINTMENT', 'DROPS', 'INHALER', 'PATCH', 'OTHER'],
    example: 'TABLET',
    required: false,
  })
  @IsEnum(['TABLET', 'CAPSULE', 'SYRUP', 'INJECTION', 'CREAM', 'OINTMENT', 'DROPS', 'INHALER', 'PATCH', 'OTHER'])
  @IsOptional()
  form?: 'TABLET' | 'CAPSULE' | 'SYRUP' | 'INJECTION' | 'CREAM' | 'OINTMENT' | 'DROPS' | 'INHALER' | 'PATCH' | 'OTHER';

  @ApiProperty({
    description: 'Posologie',
    example: '1 comprimé 3 fois par jour',
    maxLength: 200,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(3, { message: 'La posologie doit contenir au moins 3 caractères' })
  @MaxLength(200, { message: 'La posologie ne peut pas dépasser 200 caractères' })
  dosage?: string;

  @ApiProperty({
    description: 'Durée du traitement en jours',
    example: 7,
    minimum: 1,
    maximum: 365,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @MinLength(1, { message: 'La durée est requise' })
  @MaxLength(365, { message: 'La durée ne peut pas dépasser 365 jours' })
  duration?: number;

  @ApiProperty({
    description: 'Quantité prescrite',
    example: 21,
    minimum: 1,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  @MinLength(1, { message: 'La quantité est requise' })
  quantity?: number;

  @ApiProperty({
    description: 'Unité',
    example: 'comprimés',
    maxLength: 20,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(1, { message: 'L\'unité est requise' })
  @MaxLength(20, { message: 'L\'unité ne peut pas dépasser 20 caractères' })
  unit?: string;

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

export class UpdateLabTestItemDto {
  @ApiProperty({
    description: 'Nom de l\'examen',
    example: 'Hémogramme complet',
    maxLength: 200,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(3, { message: 'Le nom de l\'examen doit contenir au moins 3 caractères' })
  @MaxLength(200, { message: 'Le nom de l\'examen ne peut pas dépasser 200 caractères' })
  name?: string;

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
    required: false,
  })
  @IsEnum(['BLOOD', 'URINE', 'STOOL', 'SWAB', 'BIOPSY', 'IMAGING', 'OTHER'])
  @IsOptional()
  type?: 'BLOOD' | 'URINE' | 'STOOL' | 'SWAB' | 'BIOPSY' | 'IMAGING' | 'OTHER';

  @ApiProperty({
    description: 'Urgence de l\'examen',
    enum: ['ROUTINE', 'URGENT', 'STAT'],
    example: 'ROUTINE',
    required: false,
  })
  @IsEnum(['ROUTINE', 'URGENT', 'STAT'])
  @IsOptional()
  urgency?: 'ROUTINE' | 'URGENT' | 'STAT';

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

export class UpdateImagingItemDto {
  @ApiProperty({
    description: 'Type d\'imagerie',
    enum: ['XRAY', 'CT', 'MRI', 'ULTRASOUND', 'MAMMOGRAPHY', 'FLUOROSCOPY', 'NUCLEAR', 'OTHER'],
    example: 'XRAY',
    required: false,
  })
  @IsEnum(['XRAY', 'CT', 'MRI', 'ULTRASOUND', 'MAMMOGRAPHY', 'FLUOROSCOPY', 'NUCLEAR', 'OTHER'])
  @IsOptional()
  type?: 'XRAY' | 'CT' | 'MRI' | 'ULTRASOUND' | 'MAMMOGRAPHY' | 'FLUOROSCOPY' | 'NUCLEAR' | 'OTHER';

  @ApiProperty({
    description: 'Région anatomique',
    example: 'Thorax',
    maxLength: 100,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(2, { message: 'La région anatomique doit contenir au moins 2 caractères' })
  @MaxLength(100, { message: 'La région anatomique ne peut pas dépasser 100 caractères' })
  region?: string;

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
    required: false,
  })
  @IsEnum(['ROUTINE', 'URGENT', 'STAT'])
  @IsOptional()
  urgency?: 'ROUTINE' | 'URGENT' | 'STAT';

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

export class UpdatePaymentInfoDto {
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

export class UpdatePrescriptionResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Prescription mise à jour avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Informations de la prescription mise à jour',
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
    updatedAt: string;
  };

  @ApiProperty({
    description: 'Champs modifiés',
    example: ['diagnosis', 'durationDays', 'patientInstructions'],
    required: false,
  })
  updatedFields?: string[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['La modification de la durée affecte la date d\'expiration'],
    required: false,
  })
  warnings?: string[];

  @ApiProperty({
    description: 'Actions recommandées',
    example: ['Notifier le patient des changements'],
    required: false,
  })
  recommendedActions?: string[];

  @ApiProperty({
    description: 'URL d\'impression mise à jour',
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

export class BulkUpdatePrescriptionsDto {
  @ApiProperty({
    description: 'Liste des prescriptions à mettre à jour',
    type: [BulkUpdatePrescriptionItemDto],
  })
  @IsString({ each: true })
  @ValidateNested({ each: true })
  @Type(() => BulkUpdatePrescriptionItemDto)
  prescriptions: BulkUpdatePrescriptionItemDto[];

  @ApiProperty({
    description: 'Options de mise à jour en masse',
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BulkUpdateOptionsDto)
  options?: BulkUpdateOptionsDto;
}

export class BulkUpdatePrescriptionItemDto {
  @ApiProperty({
    description: 'ID de la prescription à mettre à jour',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @MinLength(36, { message: 'L\'ID de la prescription doit contenir 36 caractères' })
  @MaxLength(36, { message: 'L\'ID de la prescription doit contenir 36 caractères' })
  id: string;

  @ApiProperty({
    description: 'Données de mise à jour',
    type: UpdatePrescriptionDto,
  })
  @ValidateNested()
  @Type(() => UpdatePrescriptionDto)
  updateData: UpdatePrescriptionDto;
}

export class BulkUpdateOptionsDto {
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
    description: 'Continuer même en cas d\'erreur',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  continueOnError?: boolean;

  @ApiProperty({
    description: 'Valider les changements avant application',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  validateChanges?: boolean;
}

export class BulkUpdateResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Mise à jour en masse terminée',
  })
  message: string;

  @ApiProperty({
    description: 'Statistiques de la mise à jour',
  })
  statistics: {
    total: number;
    successful: number;
    failed: number;
    skipped: number;
    warnings: number;
  };

  @ApiProperty({
    description: 'Prescriptions mises à jour avec succès',
  })
  successfulPrescriptions: any[];

  @ApiProperty({
    description: 'Erreurs rencontrées',
    required: false,
  })
  errors?: {
    index: number;
    prescriptionId: string;
    error: string;
  }[];

  @ApiProperty({
    description: 'Prescriptions ignorées',
    required: false,
  })
  skipped?: {
    index: number;
    prescriptionId: string;
    reason: string;
  }[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Certaines prescriptions n\'ont pas pu être mises à jour'],
    required: false,
  })
  warnings?: string[];

  @ApiProperty({
    description: 'Interactions médicamenteuses détectées',
    required: false,
  })
  drugInteractions?: {
    prescriptionId: string;
    interactions: string[];
  }[];
}

export class DispensePrescriptionDto {
  @ApiProperty({
    description: 'Notes de délivrance',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les notes de délivrance ne peuvent pas dépasser 500 caractères' })
  notes?: string;

  @ApiProperty({
    description: 'Indique si la délivrance est partielle',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  partial?: boolean;

  @ApiProperty({
    description: 'Quantités délivrées (pour délivrance partielle)',
    type: [MedicationDispensedDto],
    required: false,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MedicationDispensedDto)
  @IsOptional()
  medicationsDispensed?: MedicationDispensedDto[];

  @ApiProperty({
    description: 'Notes pour le patient',
    required: false,
    maxLength: 300,
  })
  @IsString()
  @IsOptional()
  @MaxLength(300, { message: 'Les notes pour le patient ne peuvent pas dépasser 300 caractères' })
  patientNotes?: string;

  @ApiProperty({
    description: 'Instructions de stockage',
    required: false,
    maxLength: 300,
  })
  @IsString()
  @IsOptional()
  @MaxLength(300, { message: 'Les instructions de stockage ne peuvent pas dépasser 300 caractères' })
  storageInstructions?: string;

  @ApiProperty({
    description: 'Indicateur de remboursement',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  refundable?: boolean;
}

export class MedicationDispensedDto {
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
    description: 'Quantité délivrée',
    example: 21,
    minimum: 1,
  })
  @IsNumber()
  @MinLength(1, { message: 'La quantité délivrée est requise' })
  quantityDispensed: number;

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
    description: 'Numéro de lot',
    required: false,
    maxLength: 50,
  })
  @IsString()
  @IsOptional()
  @MaxLength(50, { message: 'Le numéro de lot ne peut pas dépasser 50 caractères' })
  batchNumber?: string;

  @ApiProperty({
    description: 'Date d\'expiration',
    required: false,
  })
  @IsDate()
  @IsOptional()
  expiryDate?: Date;

  @ApiProperty({
    description: 'Notes spécifiques',
    required: false,
    maxLength: 200,
  })
  @IsString()
  @IsOptional()
  @MaxLength(200, { message: 'Les notes spécifiques ne peuvent pas dépasser 200 caractères' })
  notes?: string;
}

export class RenewPrescriptionDto {
  @ApiProperty({
    description: 'Notes de renouvellement',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les notes de renouvellement ne peuvent pas dépasser 500 caractères' })
  notes?: string;

  @ApiProperty({
    description: 'Nouvelle durée en jours',
    required: false,
    example: 30,
    minimum: 1,
    maximum: 365,
  })
  @IsNumber()
  @IsOptional()
  newDurationDays?: number;

  @ApiProperty({
    description: 'Indicateur de modification du traitement',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  treatmentModified?: boolean;

  @ApiProperty({
    description: 'Modifications apportées',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les modifications ne peuvent pas dépasser 1000 caractères' })
  modifications?: string;

  @ApiProperty({
    description: 'Indicateur de consultation requise',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  consultationRequired?: boolean;

  @ApiProperty({
    description: 'Date de consultation suggérée',
    required: false,
  })
  @IsDate()
  @IsOptional()
  suggestedConsultationDate?: Date;
}

export class CancelPrescriptionDto {
  @ApiProperty({
    description: 'Raison de l\'annulation',
    example: 'Le patient a eu une réaction allergique',
    maxLength: 500,
  })
  @IsString()
  @MinLength(5, { message: 'La raison doit contenir au moins 5 caractères' })
  @MaxLength(500, { message: 'La raison ne peut pas dépasser 500 caractères' })
  reason: string;

  @ApiProperty({
    description: 'Indicateur de remboursement',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  refund?: boolean;

  @ApiProperty({
    description: 'Notes internes',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les notes internes ne peuvent pas dépasser 500 caractères' })
  internalNotes?: string;

  @ApiProperty({
    description: 'Alternative proposée',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'L\'alternative ne peut pas dépasser 500 caractères' })
  alternative?: string;
}
