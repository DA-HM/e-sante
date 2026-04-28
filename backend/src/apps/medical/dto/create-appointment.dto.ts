import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsDate, IsBoolean, IsNumber, ValidateNested, MinLength, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';
import { UserRole } from '@e-sante/shared';

export class CreateAppointmentDto {
  @ApiProperty({
    description: 'ID du patient',
    example: '456e7890-e89b-12d3-a456-426614174001',
  })
  @IsString()
  @MinLength(36, { message: 'L\'ID du patient doit contenir 36 caractères' })
  @MaxLength(36, { message: 'L\'ID du patient doit contenir 36 caractères' })
  patientId: string;

  @ApiProperty({
    description: 'ID du médecin',
    example: '789e0123-e89b-12d3-a456-426614174002',
  })
  @IsString()
  @MinLength(36, { message: 'L\'ID du médecin doit contenir 36 caractères' })
  @MaxLength(36, { message: 'L\'ID du médecin doit contenir 36 caractères' })
  doctorId: string;

  @ApiProperty({
    description: 'Type de rendez-vous',
    enum: ['CONSULTATION', 'FOLLOW_UP', 'EMERGENCY', 'SURGERY', 'VACCINATION', 'CHECKUP', 'TELECONSULTATION'],
    example: 'CONSULTATION',
  })
  @IsEnum(['CONSULTATION', 'FOLLOW_UP', 'EMERGENCY', 'SURGERY', 'VACCINATION', 'CHECKUP', 'TELECONSULTATION'])
  type: 'CONSULTATION' | 'FOLLOW_UP' | 'EMERGENCY' | 'SURGERY' | 'VACCINATION' | 'CHECKUP' | 'TELECONSULTATION';

  @ApiProperty({
    description: 'Date et heure planifiées du rendez-vous',
    example: '2024-01-15T10:30:00Z',
  })
  @IsDate()
  scheduledDate: Date;

  @ApiProperty({
    description: 'Durée estimée du rendez-vous (en minutes)',
    example: 30,
    minimum: 5,
    maximum: 480,
  })
  @IsNumber()
  @IsOptional()
  durationMinutes?: number;

  @ApiProperty({
    description: 'Raison du rendez-vous',
    example: 'Consultation de routine',
    maxLength: 500,
  })
  @IsString()
  @MinLength(5, { message: 'La raison doit contenir au moins 5 caractères' })
  @MaxLength(500, { message: 'La raison ne peut pas dépasser 500 caractères' })
  reason: string;

  @ApiProperty({
    description: 'Notes détaillées sur le rendez-vous',
    required: false,
    maxLength: 2000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(2000, { message: 'Les notes ne peuvent pas dépasser 2000 caractères' })
  notes?: string;

  @ApiProperty({
    description: 'Symptômes rapportés par le patient',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les symptômes ne peuvent pas dépasser 1000 caractères' })
  symptoms?: string;

  @ApiProperty({
    description: 'ID du centre de santé',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(36, { message: 'L\'ID du centre doit contenir 36 caractères' })
  @MaxLength(36, { message: 'L\'ID du centre doit contenir 36 caractères' })
  healthCenterId?: string;

  @ApiProperty({
    description: 'Salle ou lieu du rendez-vous',
    required: false,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'Le lieu ne peut pas dépasser 100 caractères' })
  location?: string;

  @ApiProperty({
    description: 'Type de consultation (spécialité)',
    required: false,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'Le type de consultation ne peut pas dépasser 100 caractères' })
  consultationType?: string;

  @ApiProperty({
    description: 'Indicateur de priorité',
    enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'],
    example: 'NORMAL',
    required: false,
  })
  @IsEnum(['LOW', 'NORMAL', 'HIGH', 'URGENT'])
  @IsOptional()
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

  @ApiProperty({
    description: 'Indique si c\'est un premier rendez-vous',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isFirstVisit?: boolean;

  @ApiProperty({
    description: 'Indique si c\'est une téléconsultation',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  isTeleconsultation?: boolean;

  @ApiProperty({
    description: 'URL de la téléconsultation',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'L\'URL ne peut pas dépasser 500 caractères' })
  teleconsultationUrl?: string;

  @ApiProperty({
    description: 'Coût du rendez-vous',
    required: false,
    minimum: 0,
  })
  @IsNumber()
  @IsOptional()
  cost?: number;

  @ApiProperty({
    description: 'Informations de paiement',
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PaymentInfoDto)
  paymentInfo?: PaymentInfoDto;

  @ApiProperty({
    description: 'Instructions pré-rendez-vous',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les instructions ne peuvent pas dépasser 1000 caractères' })
  preAppointmentInstructions?: string;

  @ApiProperty({
    description: 'Documents requis',
    type: [String],
    required: false,
  })
  @IsString({ each: true })
  @IsOptional()
  requiredDocuments?: string[];

  @ApiProperty({
    description: 'Notes pour le patient',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Les notes pour le patient ne peuvent pas dépasser 500 caractères' })
  patientNotes?: string;

  @ApiProperty({
    description: 'Notes internes pour l\'équipe médicale',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les notes internes ne peuvent pas dépasser 1000 caractères' })
  internalNotes?: string;

  @ApiProperty({
    description: 'ID du rendez-vous original (pour reschédule)',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(36, { message: 'L\'ID du rendez-vous original doit contenir 36 caractères' })
  @MaxLength(36, { message: 'L\'ID du rendez-vous original doit contenir 36 caractères' })
  originalAppointmentId?: string;

  @ApiProperty({
    description: 'Raison du reschédule',
    required: false,
    maxLength: 500,
  })
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'La raison du reschédule ne peut pas dépasser 500 caractères' })
  rescheduleReason?: string;
}

export class PaymentInfoDto {
  @ApiProperty({
    description: 'Statut de paiement',
    enum: ['PENDING', 'PAID', 'REFUNDED', 'CANCELLED'],
    example: 'PENDING',
  })
  @IsEnum(['PENDING', 'PAID', 'REFUNDED', 'CANCELLED'])
  @IsOptional()
  status?: 'PENDING' | 'PAID' | 'REFUNDED' | 'CANCELLED';

  @ApiProperty({
    description: 'Méthode de paiement',
    enum: ['CASH', 'CARD', 'INSURANCE', 'MOBILE_MONEY', 'OTHER'],
    example: 'INSURANCE',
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

export class CreateAppointmentResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Rendez-vous créé avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Informations du rendez-vous créé',
  })
  appointment: {
    id: string;
    patientId: string;
    doctorId: string;
    type: string;
    status: string;
    scheduledDate: string;
    durationMinutes: number;
    reason: string;
    notes?: string;
    symptoms?: string;
    location?: string;
    consultationType?: string;
    priority: string;
    isFirstVisit: boolean;
    patientConfirmed: boolean;
    isTeleconsultation: boolean;
    teleconsultationUrl?: string;
    cost?: number;
    paymentStatus?: string;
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
    role: UserRole;
    specialization?: string;
  };

  @ApiProperty({
    description: 'Actions recommandées',
    example: ['Envoyer un rappel au patient', 'Préparer la salle de consultation'],
    required: false,
  })
  recommendedActions?: string[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Le rendez-vous chevauche un autre créneau'],
    required: false,
  })
  warnings?: string[];

  @ApiProperty({
    description: 'URL du calendrier',
    example: 'https://calendar.google.com/event/123456',
    required: false,
  })
  calendarUrl?: string;

  @ApiProperty({
    description: 'ID de la notification envoyée',
    example: 'notif-123456',
    required: false,
  })
  notificationId?: string;
}

export class BulkCreateAppointmentsDto {
  @ApiProperty({
    description: 'Liste des rendez-vous à créer',
    type: [CreateAppointmentDto],
  })
  @IsString({ each: true })
  @ValidateNested({ each: true })
  @Type(() => CreateAppointmentDto)
  appointments: CreateAppointmentDto[];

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
    description: 'Ignorer les conflits d\'horaire',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  ignoreConflicts?: boolean;

  @ApiProperty({
    description: 'Envoyer des notifications',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  sendNotifications?: boolean;

  @ApiProperty({
    description: 'Créer automatiquement des rappels',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  createReminders?: boolean;

  @ApiProperty({
    description: 'Valider la disponibilité avant création',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  validateAvailability?: boolean;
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
    conflicts: number;
  };

  @ApiProperty({
    description: 'Rendez-vous créés avec succès',
  })
  successfulAppointments: any[];

  @ApiProperty({
    description: 'Erreurs rencontrées',
    required: false,
  })
  errors?: {
    index: number;
    error: string;
    appointment: CreateAppointmentDto;
  }[];

  @ApiProperty({
    description: 'Conflits détectés',
    required: false,
  })
  conflicts?: {
    index: number;
    conflict: string;
    appointment: CreateAppointmentDto;
  }[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Certains rendez-vous ont été ignorés'],
    required: false,
  })
  warnings?: string[];
}

export class RecurringAppointmentDto {
  @ApiProperty({
    description: 'Informations du rendez-vous de base',
  })
  @ValidateNested()
  @Type(() => CreateAppointmentDto)
  baseAppointment: CreateAppointmentDto;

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
    example: 'WEEKLY',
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
    maximum: 100,
  })
  @IsNumber()
  @IsOptional()
  occurrences?: number;

  @ApiProperty({
    description: 'Jours de la semaine (pour récurrence hebdomadaire)',
    type: [Number],
    required: false,
    example: [1, 3, 5], // Lundi, Mercredi, Vendredi
  })
  @IsNumber({ each: true })
  @IsOptional()
  daysOfWeek?: number[];

  @ApiProperty({
    description: 'Jour du mois (pour récurrence mensuelle)',
    required: false,
    minimum: 1,
    maximum: 31,
  })
  @IsNumber()
  @IsOptional()
  dayOfMonth?: number;

  @ApiProperty({
    description: 'Mois de l\'année (pour récurrence annuelle)',
    required: false,
    minimum: 1,
    maximum: 12,
  })
  @IsNumber()
  @IsOptional()
  monthOfYear?: number;

  @ApiProperty({
    description: 'Exceptions de récurrence (dates à exclure)',
    type: [Date],
    required: false,
  })
  @IsDate({ each: true })
  @IsOptional()
  exceptions?: Date[];
}

export class CreateRecurringAppointmentResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Rendez-vous récurrents créés avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Informations de la série de rendez-vous',
  })
  series: {
    id: string;
    baseAppointment: any;
    recurrence: RecurrencePatternDto;
    totalOccurrences: number;
    createdOccurrences: number;
    nextOccurrence?: string;
    lastOccurrence?: string;
  };

  @ApiProperty({
    description: 'Rendez-vous créés',
  })
  appointments: any[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Certains créneaux étaient indisponibles'],
    required: false,
  })
  warnings?: string[];

  @ApiProperty({
    description: 'Dates exclues',
    required: false,
  })
  excludedDates?: string[];
}
