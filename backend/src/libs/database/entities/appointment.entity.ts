import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  ManyToOne, 
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsDate, IsBoolean, IsArray } from 'class-validator';

import { Patient } from './patient.entity';
import { User } from './user.entity';
import { MedicalHistory } from './medical-history.entity';
import { Prescription } from './prescription.entity';
import { FileUpload } from './file-upload.entity';
import { UserRole } from '@e-sante/shared';

/**
 * Entité représentant un rendez-vous médical
 * Cette entité gère toutes les informations relatives aux rendez-vous entre patients et professionnels de santé
 */
@Entity('appointments')
export class Appointment {
  @ApiProperty({
    description: 'ID unique du rendez-vous',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'ID du patient concerné',
    example: '456e7890-e89b-12d3-a456-426614174001',
  })
  @Column({ name: 'patient_id', type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, patient => patient.appointments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @ApiProperty({
    description: 'ID du professionnel de santé',
    example: '789e0123-e89b-12d3-a456-426614174002',
  })
  @Column({ name: 'doctor_id', type: 'uuid' })
  doctorId: string;

  @ManyToOne(() => User, user => user.appointments)
  @JoinColumn({ name: 'doctor_id' })
  doctor: User;

  @ApiProperty({
    description: 'Type de rendez-vous',
    enum: ['CONSULTATION', 'FOLLOW_UP', 'EMERGENCY', 'SURGERY', 'VACCINATION', 'CHECKUP', 'TELECONSULTATION'],
    example: 'CONSULTATION',
  })
  @Column({ 
    name: 'type', 
    type: 'enum', 
    enum: ['CONSULTATION', 'FOLLOW_UP', 'EMERGENCY', 'SURGERY', 'VACCINATION', 'CHECKUP', 'TELECONSULTATION'],
  })
  type: 'CONSULTATION' | 'FOLLOW_UP' | 'EMERGENCY' | 'SURGERY' | 'VACCINATION' | 'CHECKUP' | 'TELECONSULTATION';

  @ApiProperty({
    description: 'Statut du rendez-vous',
    enum: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED'],
    default: 'SCHEDULED',
    example: 'CONFIRMED',
  })
  @Column({ 
    name: 'status', 
    type: 'enum', 
    enum: ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED'],
    default: 'SCHEDULED',
  })
  status: 'SCHEDULED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW' | 'RESCHEDULED';

  @ApiProperty({
    description: 'Date et heure planifiées du rendez-vous',
    example: '2024-01-15T10:30:00Z',
  })
  @Column({ name: 'scheduled_date', type: 'timestamp' })
  scheduledDate: Date;

  @ApiProperty({
    description: 'Date et heure de début réel du rendez-vous',
    required: false,
  })
  @Column({ name: 'start_time', type: 'timestamp', nullable: true })
  startTime?: Date;

  @ApiProperty({
    description: 'Date et heure de fin réel du rendez-vous',
    required: false,
  })
  @Column({ name: 'end_time', type: 'timestamp', nullable: true })
  endTime?: Date;

  @ApiProperty({
    description: 'Durée estimée du rendez-vous (en minutes)',
    example: 30,
  })
  @Column({ name: 'duration_minutes', type: 'int', default: 30 })
  durationMinutes: number;

  @ApiProperty({
    description: 'Raison du rendez-vous',
    example: 'Consultation de routine',
    maxLength: 500,
  })
  @Column({ name: 'reason', type: 'varchar', length: 500 })
  reason: string;

  @ApiProperty({
    description: 'Notes détaillées sur le rendez-vous',
    required: false,
    maxLength: 2000,
  })
  @Column({ name: 'notes', type: 'text', nullable: true })
  notes?: string;

  @ApiProperty({
    description: 'Symptômes rapportés par le patient',
    required: false,
    maxLength: 1000,
  })
  @Column({ name: 'symptoms', type: 'text', nullable: true })
  symptoms?: string;

  @ApiProperty({
    description: 'Diagnostic posé lors du rendez-vous',
    required: false,
    maxLength: 2000,
  })
  @Column({ name: 'diagnosis', type: 'text', nullable: true })
  diagnosis?: string;

  @ApiProperty({
    description: 'Traitement prescrit',
    required: false,
    maxLength: 2000,
  })
  @Column({ name: 'treatment', type: 'text', nullable: true })
  treatment?: string;

  @ApiProperty({
    description: 'Instructions post-rendez-vous',
    required: false,
    maxLength: 1000,
  })
  @Column({ name: 'post_appointment_instructions', type: 'text', nullable: true })
  postAppointmentInstructions?: string;

  @ApiProperty({
    description: 'ID du centre de santé',
    required: false,
  })
  @Column({ name: 'health_center_id', type: 'uuid', nullable: true })
  healthCenterId?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'health_center_id' })
  healthCenter?: User;

  @ApiProperty({
    description: 'Salle ou lieu du rendez-vous',
    required: false,
    maxLength: 100,
  })
  @Column({ name: 'location', type: 'varchar', length: 100, nullable: true })
  location?: string;

  @ApiProperty({
    description: 'Type de consultation (spécialité)',
    required: false,
    maxLength: 100,
  })
  @Column({ name: 'consultation_type', type: 'varchar', length: 100, nullable: true })
  consultationType?: string;

  @ApiProperty({
    description: 'Indicateur de priorité',
    enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'],
    default: 'NORMAL',
    example: 'NORMAL',
  })
  @Column({ 
    name: 'priority', 
    type: 'enum', 
    enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'],
    default: 'NORMAL',
  })
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

  @ApiProperty({
    description: 'Indique si c\'est un premier rendez-vous',
    default: false,
    example: true,
  })
  @Column({ 
    name: 'is_first_visit', 
    type: 'boolean', 
    default: false,
  })
  isFirstVisit: boolean;

  @ApiProperty({
    description: 'Indique si le patient a confirmé sa présence',
    default: false,
    example: true,
  })
  @Column({ 
    name: 'patient_confirmed', 
    type: 'boolean', 
    default: false,
  })
  patientConfirmed: boolean;

  @ApiProperty({
    description: 'Date de confirmation par le patient',
    required: false,
  })
  @Column({ name: 'patient_confirmation_date', type: 'timestamp', nullable: true })
  patientConfirmationDate?: Date;

  @ApiProperty({
    description: 'Indique si c\'est une téléconsultation',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'is_teleconsultation', 
    type: 'boolean', 
    default: false,
  })
  isTeleconsultation: boolean;

  @ApiProperty({
    description: 'URL de la téléconsultation',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'teleconsultation_url', type: 'varchar', length: 500, nullable: true })
  teleconsultationUrl?: string;

  @ApiProperty({
    description: 'Notes d\'annulation',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'cancellation_reason', type: 'text', nullable: true })
  cancellationReason?: string;

  @ApiProperty({
    description: 'Date d\'annulation',
    required: false,
  })
  @Column({ name: 'cancellation_date', type: 'timestamp', nullable: true })
  cancellationDate?: Date;

  @ApiProperty({
    description: 'ID du rendez-vous original (si reschédule)',
    required: false,
  })
  @Column({ name: 'original_appointment_id', type: 'uuid', nullable: true })
  originalAppointmentId?: string;

  @ManyToOne(() => Appointment, { nullable: true })
  @JoinColumn({ name: 'original_appointment_id' })
  originalAppointment?: Appointment;

  @ApiProperty({
    description: 'ID du rendez-vous reschédule',
    required: false,
  })
  @Column({ name: 'rescheduled_to_id', type: 'uuid', nullable: true })
  rescheduledToId?: string;

  @ManyToOne(() => Appointment, { nullable: true })
  @JoinColumn({ name: 'rescheduled_to_id' })
  rescheduledTo?: Appointment;

  @ApiProperty({
    description: 'Notes sur le non-respect du rendez-vous',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'no_show_reason', type: 'text', nullable: true })
  noShowReason?: string;

  @ApiProperty({
    description: 'Indicateur de satisfaction du patient',
    enum: ['VERY_DISSATISFIED', 'DISSATISFIED', 'NEUTRAL', 'SATISFIED', 'VERY_SATISFIED'],
    required: false,
  })
  @Column({ 
    name: 'satisfaction_rating', 
    type: 'enum', 
    enum: ['VERY_DISSATISFIED', 'DISSATISFIED', 'NEUTRAL', 'SATISFIED', 'VERY_SATISFIED'],
    nullable: true,
  })
  satisfactionRating?: 'VERY_DISSATISFIED' | 'DISSATISFIED' | 'NEUTRAL' | 'SATISFIED' | 'VERY_SATISFIED';

  @ApiProperty({
    description: 'Commentaires de satisfaction',
    required: false,
    maxLength: 1000,
  })
  @Column({ name: 'satisfaction_comments', type: 'text', nullable: true })
  satisfactionComments?: string;

  @ApiProperty({
    description: 'Coût du rendez-vous',
    required: false,
  })
  @Column({ name: 'cost', type: 'decimal', precision: 10, scale: 2, nullable: true })
  cost?: number;

  @ApiProperty({
    description: 'Statut de paiement',
    enum: ['PENDING', 'PAID', 'REFUNDED', 'CANCELLED'],
    required: false,
  })
  @Column({ 
    name: 'payment_status', 
    type: 'enum', 
    enum: ['PENDING', 'PAID', 'REFUNDED', 'CANCELLED'],
    nullable: true,
  })
  paymentStatus?: 'PENDING' | 'PAID' | 'REFUNDED' | 'CANCELLED';

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a créé le rendez-vous',
  })
  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator?: User;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a mis à jour le rendez-vous',
  })
  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'updated_by' })
  updater?: User;

  @ApiProperty({
    description: 'Date de création',
    example: '2024-01-15T10:30:00Z',
  })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({
    description: 'Date de mise à jour',
    example: '2024-01-15T10:30:00Z',
  })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => MedicalHistory, medicalHistory => medicalHistory.appointment)
  medicalHistoryRecords: MedicalHistory[];

  @OneToMany(() => Prescription, prescription => prescription.appointment)
  prescriptions: Prescription[];

  @OneToMany(() => FileUpload, fileUpload => fileUpload.appointment)
  files: FileUpload[];

  // Propriétés virtuelles
  @ApiProperty({
    description: 'Durée réelle du rendez-vous en minutes',
    required: false,
    example: 45,
  })
  get actualDurationMinutes(): number | null {
    if (!this.startTime || !this.endTime) return null;
    
    const diff = this.endTime.getTime() - this.startTime.getTime();
    return Math.floor(diff / (1000 * 60));
  }

  @ApiProperty({
    description: 'Indique si le rendez-vous est dans le passé',
    example: false,
  })
  get isPast(): boolean {
    return this.scheduledDate < new Date();
  }

  @ApiProperty({
    description: 'Indique si le rendez-vous est aujourd\'hui',
    example: true,
  })
  get isToday(): boolean {
    const today = new Date();
    const appointmentDate = new Date(this.scheduledDate);
    
    return today.toDateString() === appointmentDate.toDateString();
  }

  @ApiProperty({
    description: 'Indique si le rendez-vous est dans les prochaines 24 heures',
    example: true,
  })
  get isWithin24Hours(): boolean {
    const now = new Date();
    const appointmentDate = new Date(this.scheduledDate);
    const diffHours = (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    return diffHours > 0 && diffHours <= 24;
  }

  @ApiProperty({
    description: 'Statut formaté',
    required: false,
    example: 'Confirmé',
  })
  get formattedStatus(): string {
    const statusMap = {
      'SCHEDULED': 'Planifié',
      'CONFIRMED': 'Confirmé',
      'IN_PROGRESS': 'En cours',
      'COMPLETED': 'Terminé',
      'CANCELLED': 'Annulé',
      'NO_SHOW': 'Non présent',
      'RESCHEDULED': 'Reschédule',
    };
    return statusMap[this.status] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Type formaté',
    required: false,
    example: 'Consultation',
  })
  get formattedType(): string {
    const typeMap = {
      'CONSULTATION': 'Consultation',
      'FOLLOW_UP': 'Suivi',
      'EMERGENCY': 'Urgence',
      'SURGERY': 'Chirurgie',
      'VACCINATION': 'Vaccination',
      'CHECKUP': 'Contrôle',
      'TELECONSULTATION': 'Téléconsultation',
    };
    return typeMap[this.type] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Priorité formatée',
    required: false,
    example: 'Normale',
  })
  get formattedPriority(): string {
    const priorityMap = {
      'LOW': 'Faible',
      'NORMAL': 'Normale',
      'HIGH': 'Élevée',
      'URGENT': 'Urgente',
    };
    return priorityMap[this.priority] || 'Inconnue';
  }

  // Méthodes utilitaires
  isConfirmed(): boolean {
    return this.status === 'CONFIRMED';
  }

  isCompleted(): boolean {
    return this.status === 'COMPLETED';
  }

  isCancelled(): boolean {
    return ['CANCELLED', 'NO_SHOW'].includes(this.status);
  }

  canBeConfirmed(): boolean {
    return this.status === 'SCHEDULED' && !this.isPast;
  }

  canBeCancelled(): boolean {
    return ['SCHEDULED', 'CONFIRMED'].includes(this.status) && !this.isPast;
  }

  canBeRescheduled(): boolean {
    return ['SCHEDULED', 'CONFIRMED'].includes(this.status);
  }

  canBeStarted(): boolean {
    return this.status === 'CONFIRMED' && this.scheduledDate <= new Date();
  }

  canBeCompleted(): boolean {
    return this.status === 'IN_PROGRESS';
  }

  confirm(confirmedBy?: string): void {
    if (!this.canBeConfirmed()) {
      throw new Error('Ce rendez-vous ne peut pas être confirmé');
    }
    
    this.status = 'CONFIRMED';
    this.updatedBy = confirmedBy;
  }

  cancel(reason: string, cancelledBy?: string): void {
    if (!this.canBeCancelled()) {
      throw new Error('Ce rendez-vous ne peut pas être annulé');
    }
    
    this.status = 'CANCELLED';
    this.cancellationReason = reason;
    this.cancellationDate = new Date();
    this.updatedBy = cancelledBy;
  }

  start(startedBy?: string): void {
    if (!this.canBeStarted()) {
      throw new Error('Ce rendez-vous ne peut pas être démarré');
    }
    
    this.status = 'IN_PROGRESS';
    this.startTime = new Date();
    this.updatedBy = startedBy;
  }

  complete(completedBy?: string): void {
    if (!this.canBeCompleted()) {
      throw new Error('Ce rendez-vous ne peut pas être terminé');
    }
    
    this.status = 'COMPLETED';
    this.endTime = new Date();
    this.updatedBy = completedBy;
  }

  markNoShow(reason: string, markedBy?: string): void {
    if (!this.isPast) {
      throw new Error('Ce rendez-vous n\'est pas encore dans le passé');
    }
    
    this.status = 'NO_SHOW';
    this.noShowReason = reason;
    this.updatedBy = markedBy;
  }

  reschedule(newDate: Date, rescheduledBy?: string): void {
    if (!this.canBeRescheduled()) {
      throw new Error('Ce rendez-vous ne peut pas être reschédule');
    }
    
    // Créer un nouveau rendez-vous avec les mêmes informations
    // La logique complète sera implémentée dans le service
    this.status = 'RESCHEDULED';
    this.updatedBy = rescheduledBy;
  }

  confirmPatient(confirmedBy?: string): void {
    this.patientConfirmed = true;
    this.patientConfirmationDate = new Date();
    this.updatedBy = confirmedBy;
  }

  rateSatisfaction(rating: 'VERY_DISSATISFIED' | 'DISSATISFIED' | 'NEUTRAL' | 'SATISFIED' | 'VERY_SATISFIED', comments?: string): void {
    if (!this.isCompleted()) {
      throw new Error('Seul un rendez-vous terminé peut être évalué');
    }
    
    this.satisfactionRating = rating;
    this.satisfactionComments = comments;
  }

  // Validation
  validate(): string[] {
    const errors: string[] = [];

    if (!this.patientId) {
      errors.push('Le patient est requis');
    }

    if (!this.doctorId) {
      errors.push('Le médecin est requis');
    }

    if (!this.type) {
      errors.push('Le type de rendez-vous est requis');
    }

    if (!this.scheduledDate) {
      errors.push('La date de rendez-vous est requise');
    }

    if (this.scheduledDate && this.scheduledDate < new Date()) {
      errors.push('La date de rendez-vous ne peut pas être dans le passé');
    }

    if (!this.reason || this.reason.trim().length === 0) {
      errors.push('La raison du rendez-vous est requise');
    }

    if (this.reason && this.reason.length > 500) {
      errors.push('La raison du rendez-vous ne peut pas dépasser 500 caractères');
    }

    if (this.durationMinutes && this.durationMinutes < 5) {
      errors.push('La durée minimale est de 5 minutes');
    }

    if (this.durationMinutes && this.durationMinutes > 480) {
      errors.push('La durée maximale est de 8 heures (480 minutes)');
    }

    if (this.startTime && this.endTime && this.startTime >= this.endTime) {
      errors.push('L\'heure de fin doit être postérieure à l\'heure de début');
    }

    if (this.cost && this.cost < 0) {
      errors.push('Le coût ne peut pas être négatif');
    }

    return errors;
  }

  // Sérialisation
  toJSON(): Partial<Appointment> {
    const { 
      creator, 
      updater, 
      doctor,
      patient,
      healthCenter,
      originalAppointment,
      rescheduledTo,
      medicalHistoryRecords,
      prescriptions,
      files,
      ...rest 
    } = this;
    
    return {
      ...rest,
      creator: creator ? {
        id: creator.id,
        firstName: creator.firstName,
        lastName: creator.lastName,
        email: creator.email,
      } : null,
      updater: updater ? {
        id: updater.id,
        firstName: updater.firstName,
        lastName: updater.lastName,
        email: updater.email,
      } : null,
      doctor: doctor ? {
        id: doctor.id,
        firstName: doctor.firstName,
        lastName: doctor.lastName,
        email: doctor.email,
        role: doctor.role,
      } : null,
      patient: patient ? {
        id: patient.id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        email: patient.email,
        phone: patient.phone,
      } : null,
      healthCenter: healthCenter ? {
        id: healthCenter.id,
        name: healthCenter.firstName + ' ' + healthCenter.lastName,
      } : null,
      originalAppointment: originalAppointment ? {
        id: originalAppointment.id,
        scheduledDate: originalAppointment.scheduledDate,
        status: originalAppointment.status,
      } : null,
      rescheduledTo: rescheduledTo ? {
        id: rescheduledTo.id,
        scheduledDate: rescheduledTo.scheduledDate,
        status: rescheduledTo.status,
      } : null,
    };
  }

  // Méthodes de recherche statiques
  static findByPatientId(patientId: string): Promise<Appointment[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByDoctorId(doctorId: string): Promise<Appointment[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByDateRange(startDate: Date, endDate: Date): Promise<Appointment[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findUpcoming(doctorId: string): Promise<Appointment[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findToday(doctorId: string): Promise<Appointment[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  // Export/Import
  static toExportFormat(appointments: Appointment[]): any[] {
    return appointments.map(appointment => ({
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      type: appointment.type,
      status: appointment.status,
      scheduledDate: appointment.scheduledDate,
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      durationMinutes: appointment.durationMinutes,
      reason: appointment.reason,
      notes: appointment.notes,
      symptoms: appointment.symptoms,
      diagnosis: appointment.diagnosis,
      treatment: appointment.treatment,
      priority: appointment.priority,
      isFirstVisit: appointment.isFirstVisit,
      patientConfirmed: appointment.patientConfirmed,
      isTeleconsultation: appointment.isTeleconsultation,
      cost: appointment.cost,
      paymentStatus: appointment.paymentStatus,
    }));
  }

  static fromImportFormat(data: any): Appointment {
    const appointment = new Appointment();
    appointment.patientId = data.patientId;
    appointment.doctorId = data.doctorId;
    appointment.type = data.type;
    appointment.status = data.status || 'SCHEDULED';
    appointment.scheduledDate = new Date(data.scheduledDate);
    appointment.startTime = data.startTime ? new Date(data.startTime) : null;
    appointment.endTime = data.endTime ? new Date(data.endTime) : null;
    appointment.durationMinutes = data.durationMinutes || 30;
    appointment.reason = data.reason;
    appointment.notes = data.notes;
    appointment.symptoms = data.symptoms;
    appointment.diagnosis = data.diagnosis;
    appointment.treatment = data.treatment;
    appointment.priority = data.priority || 'NORMAL';
    appointment.isFirstVisit = data.isFirstVisit || false;
    appointment.patientConfirmed = data.patientConfirmed || false;
    appointment.isTeleconsultation = data.isTeleconsultation || false;
    appointment.cost = data.cost;
    appointment.paymentStatus = data.paymentStatus;
    return appointment;
  }
}
