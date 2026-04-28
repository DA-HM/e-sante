import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsDate, IsBoolean, IsNumber, ValidateNested, MinLength, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateAppointmentDto {
  @ApiProperty({
    description: 'Date et heure planifiées du rendez-vous',
    example: '2024-01-15T10:30:00Z',
    required: false,
  })
  @IsDate()
  @IsOptional()
  scheduledDate?: Date;

  @ApiProperty({
    description: 'Durée estimée du rendez-vous (en minutes)',
    example: 30,
    minimum: 5,
    maximum: 480,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  durationMinutes?: number;

  @ApiProperty({
    description: 'Raison du rendez-vous',
    example: 'Consultation de suivi',
    maxLength: 500,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(5, { message: 'La raison doit contenir au moins 5 caractères' })
  @MaxLength(500, { message: 'La raison ne peut pas dépasser 500 caractères' })
  reason?: string;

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
    description: 'Indicateur de priorité',
    enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'],
    example: 'NORMAL',
    required: false,
  })
  @IsEnum(['LOW', 'NORMAL', 'HIGH', 'URGENT'])
  @IsOptional()
  priority?: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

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
  @Type(() => UpdatePaymentInfoDto)
  paymentInfo?: UpdatePaymentInfoDto;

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
}

export class UpdatePaymentInfoDto {
  @ApiProperty({
    description: 'Statut de paiement',
    enum: ['PENDING', 'PAID', 'REFUNDED', 'CANCELLED'],
    example: 'PENDING',
    required: false,
  })
  @IsEnum(['PENDING', 'PAID', 'REFUNDED', 'CANCELLED'])
  @IsOptional()
  status?: 'PENDING' | 'PAID' | 'REFUNDED' | 'CANCELLED';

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

export class UpdateAppointmentResponseDto {
  @ApiProperty({
    description: 'Message de confirmation',
    example: 'Rendez-vous mis à jour avec succès',
  })
  message: string;

  @ApiProperty({
    description: 'Informations du rendez-vous mis à jour',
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
    updatedAt: string;
  };

  @ApiProperty({
    description: 'Champs modifiés',
    example: ['scheduledDate', 'durationMinutes', 'notes'],
    required: false,
  })
  updatedFields?: string[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Le changement d\'horaire affecte d\'autres rendez-vous'],
    required: false,
  })
  warnings?: string[];

  @ApiProperty({
    description: 'Actions recommandées',
    example: ['Notifier le patient du changement'],
    required: false,
  })
  recommendedActions?: string[];

  @ApiProperty({
    description: 'URL du calendrier mis à jour',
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

export class BulkUpdateAppointmentsDto {
  @ApiProperty({
    description: 'Liste des rendez-vous à mettre à jour',
    type: [BulkUpdateAppointmentItemDto],
  })
  @IsString({ each: true })
  @ValidateNested({ each: true })
  @Type(() => BulkUpdateAppointmentItemDto)
  appointments: BulkUpdateAppointmentItemDto[];

  @ApiProperty({
    description: 'Options de mise à jour en masse',
    required: false,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BulkUpdateOptionsDto)
  options?: BulkUpdateOptionsDto;
}

export class BulkUpdateAppointmentItemDto {
  @ApiProperty({
    description: 'ID du rendez-vous à mettre à jour',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString()
  @MinLength(36, { message: 'L\'ID du rendez-vous doit contenir 36 caractères' })
  @MaxLength(36, { message: 'L\'ID du rendez-vous doit contenir 36 caractères' })
  id: string;

  @ApiProperty({
    description: 'Données de mise à jour',
    type: UpdateAppointmentDto,
  })
  @ValidateNested()
  @Type(() => UpdateAppointmentDto)
  updateData: UpdateAppointmentDto;
}

export class BulkUpdateOptionsDto {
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
    description: 'Valider la disponibilité avant mise à jour',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  validateAvailability?: boolean;

  @ApiProperty({
    description: 'Continuer même en cas d\'erreur',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  continueOnError?: boolean;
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
  };

  @ApiProperty({
    description: 'Rendez-vous mis à jour avec succès',
  })
  successfulAppointments: any[];

  @ApiProperty({
    description: 'Erreurs rencontrées',
    required: false,
  })
  errors?: {
    index: number;
    appointmentId: string;
    error: string;
  }[];

  @ApiProperty({
    description: 'Rendez-vous ignorés',
    required: false,
  })
  skipped?: {
    index: number;
    appointmentId: string;
    reason: string;
  }[];

  @ApiProperty({
    description: 'Avertissements éventuels',
    example: ['Certains rendez-vous n\'ont pas pu être mis à jour'],
    required: false,
  })
  warnings?: string[];
}

export class CancelAppointmentDto {
  @ApiProperty({
    description: 'Raison de l\'annulation',
    example: 'Le patient a demandé de reporter le rendez-vous',
    maxLength: 500,
  })
  @IsString()
  @MinLength(5, { message: 'La raison doit contenir au moins 5 caractères' })
  @MaxLength(500, { message: 'La raison ne peut pas dépasser 500 caractères' })
  reason: string;

  @ApiProperty({
    description: 'Indique si le patient doit être notifié',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  notifyPatient?: boolean;

  @ApiProperty({
    description: 'Notes internes sur l\'annulation',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les notes ne peuvent pas dépasser 1000 caractères' })
  internalNotes?: string;

  @ApiProperty({
    description: 'Indique si un remboursement est nécessaire',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  requiresRefund?: boolean;

  @ApiProperty({
    description: 'Montant du remboursement',
    required: false,
    minimum: 0,
  })
  @IsNumber()
  @IsOptional()
  refundAmount?: number;
}

export class RescheduleAppointmentDto {
  @ApiProperty({
    description: 'Nouvelle date et heure du rendez-vous',
    example: '2024-01-16T14:30:00Z',
  })
  @IsDate()
  newDate: Date;

  @ApiProperty({
    description: 'Raison du report',
    example: 'Le patient n\'est pas disponible à l\'heure initiale',
    maxLength: 500,
    required: false,
  })
  @IsString()
  @IsOptional()
  @MinLength(5, { message: 'La raison doit contenir au moins 5 caractères' })
  @MaxLength(500, { message: 'La raison ne peut pas dépasser 500 caractères' })
  reason?: string;

  @ApiProperty({
    description: 'Indique si le patient doit être notifié',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  notifyPatient?: boolean;

  @ApiProperty({
    description: 'Notes internes sur le report',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les notes ne peuvent pas dépasser 1000 caractères' })
  internalNotes?: string;

  @ApiProperty({
    description: 'Indique si des frais de report s\'appliquent',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  rescheduleFee?: boolean;

  @ApiProperty({
    description: 'Montant des frais de report',
    required: false,
    minimum: 0,
  })
  @IsNumber()
  @IsOptional()
  rescheduleFeeAmount?: number;
}

export class CompleteAppointmentDto {
  @ApiProperty({
    description: 'Diagnostic posé lors du rendez-vous',
    required: false,
    maxLength: 2000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(2000, { message: 'Le diagnostic ne peut pas dépasser 2000 caractères' })
  diagnosis?: string;

  @ApiProperty({
    description: 'Traitement prescrit',
    required: false,
    maxLength: 2000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(2000, { message: 'Le traitement ne peut pas dépasser 2000 caractères' })
  treatment?: string;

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
    description: 'Instructions post-rendez-vous',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les instructions ne peuvent pas dépasser 1000 caractères' })
  postAppointmentInstructions?: string;

  @ApiProperty({
    description: 'Indique si un suivi est nécessaire',
    example: false,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  requiresFollowUp?: boolean;

  @ApiProperty({
    description: 'Date suggérée pour le prochain rendez-vous',
    required: false,
  })
  @IsDate()
  @IsOptional()
  nextAppointmentDate?: Date;

  @ApiProperty({
    description: 'Médications prescrites',
    type: [String],
    required: false,
  })
  @IsString({ each: true })
  @IsOptional()
  medications?: string[];

  @ApiProperty({
    description: 'Examens recommandés',
    type: [String],
    required: false,
  })
  @IsString({ each: true })
  @IsOptional()
  recommendedTests?: string[];

  @ApiProperty({
    description: 'Statut de santé du patient',
    enum: ['EXCELLENT', 'GOOD', 'FAIR', 'POOR'],
    required: false,
  })
  @IsEnum(['EXCELLENT', 'GOOD', 'FAIR', 'POOR'])
  @IsOptional()
  healthStatus?: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';

  @ApiProperty({
    description: 'Indicateur de risque',
    enum: ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'],
    required: false,
  })
  @IsEnum(['LOW', 'MODERATE', 'HIGH', 'CRITICAL'])
  @IsOptional()
  riskIndicator?: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
}

export class RateAppointmentDto {
  @ApiProperty({
    description: 'Note de satisfaction',
    enum: ['VERY_DISSATISFIED', 'DISSATISFIED', 'NEUTRAL', 'SATISFIED', 'VERY_SATISFIED'],
    example: 'SATISFIED',
  })
  @IsEnum(['VERY_DISSATISFIED', 'DISSATISFIED', 'NEUTRAL', 'SATISFIED', 'VERY_SATISFIED'])
  rating: 'VERY_DISSATISFIED' | 'DISSATISFIED' | 'NEUTRAL' | 'SATISFIED' | 'VERY_SATISFIED';

  @ApiProperty({
    description: 'Commentaires sur le rendez-vous',
    required: false,
    maxLength: 1000,
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000, { message: 'Les commentaires ne peuvent pas dépasser 1000 caractères' })
  comments?: string;

  @ApiProperty({
    description: 'Évaluation de la ponctualité',
    enum: ['VERY_POOR', 'POOR', 'AVERAGE', 'GOOD', 'EXCELLENT'],
    required: false,
  })
  @IsEnum(['VERY_POOR', 'POOR', 'AVERAGE', 'GOOD', 'EXCELLENT'])
  @IsOptional()
  punctualityRating?: 'VERY_POOR' | 'POOR' | 'AVERAGE' | 'GOOD' | 'EXCELLENT';

  @ApiProperty({
    description: 'Évaluation de la qualité du service',
    enum: ['VERY_POOR', 'POOR', 'AVERAGE', 'GOOD', 'EXCELLENT'],
    required: false,
  })
  @IsEnum(['VERY_POOR', 'POOR', 'AVERAGE', 'GOOD', 'EXCELLENT'])
  @IsOptional()
  serviceQualityRating?: 'VERY_POOR' | 'POOR' | 'AVERAGE' | 'GOOD' | 'EXCELLENT';

  @ApiProperty({
    description: 'Évaluation de la communication',
    enum: ['VERY_POOR', 'POOR', 'AVERAGE', 'GOOD', 'EXCELLENT'],
    required: false,
  })
  @IsEnum(['VERY_POOR', 'POOR', 'AVERAGE', 'GOOD', 'EXCELLENT'])
  @IsOptional()
  communicationRating?: 'VERY_POOR' | 'POOR' | 'AVERAGE' | 'GOOD' | 'EXCELLENT';

  @ApiProperty({
    description: 'Recommanderait le service',
    example: true,
    required: false,
  })
  @IsBoolean()
  @IsOptional()
  wouldRecommend?: boolean;
}
