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
import { Appointment } from './appointment.entity';
import { Prescription } from './prescription.entity';

/**
 * Entité représentant l'historique médical d'un patient
 * Cette entité stocke toutes les conditions médicales, diagnostics et traitements
 */
@Entity('medical_history')
export class MedicalHistory {
  @ApiProperty({
    description: 'ID unique de l\'enregistrement médical',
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

  @ManyToOne(() => Patient, patient => patient.medicalHistory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @ApiProperty({
    description: 'Condition médicale ou diagnostic',
    example: 'Hypertension artérielle essentielle',
    maxLength: 200,
  })
  @Column({ name: 'condition', type: 'varchar', length: 200 })
  condition: string;

  @ApiProperty({
    description: 'Code CIM-10 (Classification Internationale des Maladies)',
    example: 'I10',
    maxLength: 10,
    required: false,
  })
  @Column({ name: 'icd10_code', type: 'varchar', length: 10, nullable: true })
  icd10Code?: string;

  @ApiProperty({
    description: 'Date du diagnostic',
    example: '2020-03-15',
  })
  @Column({ name: 'diagnosis_date', type: 'timestamp', nullable: true })
  diagnosisDate?: Date;

  @ApiProperty({
    description: 'Médecin qui a posé le diagnostic',
    maxLength: 100,
    required: false,
  })
  @Column({ name: 'diagnosed_by', type: 'varchar', length: 100, nullable: true })
  diagnosedBy?: string;

  @ApiProperty({
    description: 'ID du médecin qui a posé le diagnostic',
    required: false,
  })
  @Column({ name: 'diagnosed_by_user_id', type: 'uuid', nullable: true })
  diagnosedByUserId?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'diagnosed_by_user_id' })
  diagnosingDoctor?: User;

  @ApiProperty({
    description: 'Statut actuel de la condition',
    enum: ['ACTIVE', 'RESOLVED', 'CHRONIC', 'MANAGED', 'UNKNOWN'],
    default: 'ACTIVE',
    example: 'CHRONIC',
  })
  @Column({ 
    name: 'status', 
    type: 'enum', 
    enum: ['ACTIVE', 'RESOLVED', 'CHRONIC', 'MANAGED', 'UNKNOWN'],
    default: 'ACTIVE',
  })
  status: 'ACTIVE' | 'RESOLVED' | 'CHRONIC' | 'MANAGED' | 'UNKNOWN';

  @ApiProperty({
    description: 'Sévérité de la condition',
    enum: ['MILD', 'MODERATE', 'SEVERE', 'CRITICAL'],
    required: false,
    example: 'MODERATE',
  })
  @Column({ 
    name: 'severity', 
    type: 'enum', 
    enum: ['MILD', 'MODERATE', 'SEVERE', 'CRITICAL'],
    nullable: true,
  })
  severity?: 'MILD' | 'MODERATE' | 'SEVERE' | 'CRITICAL';

  @ApiProperty({
    description: 'Indique si c\'est une condition chronique',
    default: false,
    example: true,
  })
  @Column({ 
    name: 'is_chronic', 
    type: 'boolean', 
    default: false,
  })
  isChronic: boolean;

  @ApiProperty({
    description: 'Catégorie de la condition médicale',
    enum: ['CARDIOVASCULAR', 'RESPIRATORY', 'DIGESTIVE', 'NEUROLOGICAL', 'ENDOCRINE', 'MUSCULOSKELETAL', 'INFECTIOUS', 'CANCER', 'MENTAL_HEALTH', 'OTHER'],
    required: false,
    example: 'CARDIOVASCULAR',
  })
  @Column({ 
    name: 'category', 
    type: 'enum', 
    enum: ['CARDIOVASCULAR', 'RESPIRATORY', 'DIGESTIVE', 'NEUROLOGICAL', 'ENDOCRINE', 'MUSCULOSKELETAL', 'INFECTIOUS', 'CANCER', 'MENTAL_HEALTH', 'OTHER'],
    nullable: true,
  })
  category?: 'CARDIOVASCULAR' | 'RESPIRATORY' | 'DIGESTIVE' | 'NEUROLOGICAL' | 'ENDOCRINE' | 'MUSCULOSKELETAL' | 'INFECTIOUS' | 'CANCER' | 'MENTAL_HEALTH' | 'OTHER';

  @ApiProperty({
    description: 'Notes détaillées sur la condition',
    required: false,
    maxLength: 2000,
  })
  @Column({ name: 'notes', type: 'text', nullable: true })
  notes?: string;

  @ApiProperty({
    description: 'Traitement principal ou recommandé',
    required: false,
    maxLength: 1000,
  })
  @Column({ name: 'treatment', type: 'text', nullable: true })
  treatment?: string;

  @ApiProperty({
    description: 'Liste des médications associées',
    type: [String],
    required: false,
  })
  @Column({ 
    name: 'medications', 
    type: 'json', 
    nullable: true,
  })
  medications?: string[];

  @ApiProperty({
    description: 'Symptômes associés',
    type: [String],
    required: false,
  })
  @Column({ 
    name: 'symptoms', 
    type: 'json', 
    nullable: true,
  })
  symptoms?: string[];

  @ApiProperty({
    description: 'Facteurs de risque identifiés',
    type: [String],
    required: false,
  })
  @Column({ 
    name: 'risk_factors', 
    type: 'json', 
    nullable: true,
  })
  riskFactors?: string[];

  @ApiProperty({
    description: 'Date de début des symptômes',
    required: false,
  })
  @Column({ name: 'symptoms_start_date', type: 'timestamp', nullable: true })
  symptomsStartDate?: Date;

  @ApiProperty({
    description: 'Date de résolution (si applicable)',
    required: false,
  })
  @Column({ name: 'resolution_date', type: 'timestamp', nullable: true })
  resolutionDate?: Date;

  @ApiProperty({
    description: 'Notes sur la résolution',
    required: false,
    maxLength: 1000,
  })
  @Column({ name: 'resolution_notes', type: 'text', nullable: true })
  resolutionNotes?: string;

  @ApiProperty({
    description: 'ID du rendez-vous où le diagnostic a été posé',
    required: false,
  })
  @Column({ name: 'appointment_id', type: 'uuid', nullable: true })
  appointmentId?: string;

  @ManyToOne(() => Appointment, { nullable: true })
  @JoinColumn({ name: 'appointment_id' })
  appointment?: Appointment;

  @ApiProperty({
    description: 'ID de la prescription associée',
    required: false,
  })
  @Column({ name: 'prescription_id', type: 'uuid', nullable: true })
  prescriptionId?: string;

  @ManyToOne(() => Prescription, { nullable: true })
  @JoinColumn({ name: 'prescription_id' })
  prescription?: Prescription;

  @ApiProperty({
    description: 'Indique si la condition nécessite un suivi régulier',
    default: false,
    example: true,
  })
  @Column({ 
    name: 'requires_follow_up', 
    type: 'boolean', 
    default: false,
  })
  requiresFollowUp: boolean;

  @ApiProperty({
    description: 'Fréquence de suivi recommandée (en jours)',
    required: false,
    example: 30,
  })
  @Column({ name: 'follow_up_frequency_days', type: 'int', nullable: true })
  followUpFrequencyDays?: number;

  @ApiProperty({
    description: 'Date du prochain suivi planifié',
    required: false,
  })
  @Column({ name: 'next_follow_up_date', type: 'timestamp', nullable: true })
  nextFollowUpDate?: Date;

  @ApiProperty({
    description: 'Indique si la condition affecte les activités quotidiennes',
    enum: ['NONE', 'MILD', 'MODERATE', 'SEVERE'],
    required: false,
    example: 'MILD',
  })
  @Column({ 
    name: 'daily_impact', 
    type: 'enum', 
    enum: ['NONE', 'MILD', 'MODERATE', 'SEVERE'],
    nullable: true,
  })
  dailyImpact?: 'NONE' | 'MILD' | 'MODERATE' | 'SEVERE';

  @ApiProperty({
    description: 'Indique si la condition est d\'origine génétique',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'is_genetic', 
    type: 'boolean', 
    default: false,
  })
  isGenetic: boolean;

  @ApiProperty({
    description: 'Notes sur l\'origine génétique',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'genetic_notes', type: 'text', nullable: true })
  geneticNotes?: string;

  @ApiProperty({
    description: 'Indique si la condition est professionnelle',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'is_occupational', 
    type: 'boolean', 
    default: false,
  })
  isOccupational: boolean;

  @ApiProperty({
    description: 'Notes sur l\'origine professionnelle',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'occupational_notes', type: 'text', nullable: true })
  occupationalNotes?: string;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a créé l\'enregistrement',
  })
  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator?: User;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a mis à jour l\'enregistrement',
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

  // Propriétés virtuelles
  @ApiProperty({
    description: 'Durée de la condition en jours',
    required: false,
    example: 1460,
  })
  get durationDays(): number | null {
    const start = this.symptomsStartDate || this.diagnosisDate;
    const end = this.resolutionDate || new Date();
    
    if (!start) return null;
    
    return Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }

  @ApiProperty({
    description: 'Âge du patient au moment du diagnostic',
    required: false,
    example: 45,
  })
  get ageAtDiagnosis(): number | null {
    if (!this.diagnosisDate || !this.patient?.dateOfBirth) return null;
    
    const ageDiff = this.diagnosisDate.getTime() - this.patient.dateOfBirth.getTime();
    return Math.floor(ageDiff / (1000 * 60 * 60 * 24 * 365));
  }

  @ApiProperty({
    description: 'Statut formaté',
    required: false,
    example: 'Chronique',
  })
  get formattedStatus(): string {
    const statusMap = {
      'ACTIVE': 'Active',
      'RESOLVED': 'Résolue',
      'CHRONIC': 'Chronique',
      'MANAGED': 'Gérée',
      'UNKNOWN': 'Inconnue',
    };
    return statusMap[this.status] || 'Inconnue';
  }

  @ApiProperty({
    description: 'Sévérité formatée',
    required: false,
    example: 'Modérée',
  })
  get formattedSeverity(): string {
    if (!this.severity) return 'Non spécifiée';
    
    const severityMap = {
      'MILD': 'Légère',
      'MODERATE': 'Modérée',
      'SEVERE': 'Sévère',
      'CRITICAL': 'Critique',
    };
    return severityMap[this.severity] || 'Inconnue';
  }

  @ApiProperty({
    description: 'Catégorie formatée',
    required: false,
    example: 'Cardiovasculaire',
  })
  get formattedCategory(): string {
    if (!this.category) return 'Non spécifiée';
    
    const categoryMap = {
      'CARDIOVASCULAR': 'Cardiovasculaire',
      'RESPIRATORY': 'Respiratoire',
      'DIGESTIVE': 'Digestive',
      'NEUROLOGICAL': 'Neurologique',
      'ENDOCRINE': 'Endocrinienne',
      'MUSCULOSKELETAL': 'Musculo-squelettique',
      'INFECTIOUS': 'Infectieuse',
      'CANCER': 'Cancer',
      'MENTAL_HEALTH': 'Santé mentale',
      'OTHER': 'Autre',
    };
    return categoryMap[this.category] || 'Inconnue';
  }

  // Méthodes utilitaires
  isActive(): boolean {
    return this.status === 'ACTIVE';
  }

  isChronic(): boolean {
    return this.isChronic || this.status === 'CHRONIC';
  }

  isResolved(): boolean {
    return this.status === 'RESOLVED';
  }

  isSevere(): boolean {
    return this.severity === 'SEVERE' || this.severity === 'CRITICAL';
  }

  requiresImmediateAttention(): boolean {
    return this.severity === 'CRITICAL' || (this.isSevere() && this.requiresFollowUp);
  }

  canBeResolved(): boolean {
    return ['ACTIVE', 'MANAGED'].includes(this.status);
  }

  resolve(resolutionNotes?: string, resolvedBy?: string): void {
    if (!this.canBeResolved()) {
      throw new Error('Cette condition ne peut pas être résolue');
    }
    
    this.status = 'RESOLVED';
    this.resolutionDate = new Date();
    this.resolutionNotes = resolutionNotes;
    this.updatedBy = resolvedBy;
  }

  reactivate(reactivatedBy?: string): void {
    if (this.status !== 'RESOLVED') {
      throw new Error('Cette condition est déjà active');
    }
    
    this.status = 'ACTIVE';
    this.resolutionDate = null;
    this.resolutionNotes = null;
    this.updatedBy = reactivatedBy;
  }

  updateSeverity(newSeverity: 'MILD' | 'MODERATE' | 'SEVERE' | 'CRITICAL', updatedBy?: string): void {
    if (newSeverity === this.severity) {
      return; // Pas de changement nécessaire
    }
    
    this.severity = newSeverity;
    this.updatedBy = updatedBy;
    
    // Mettre à jour automatiquement le statut si critique
    if (newSeverity === 'CRITICAL') {
      this.requiresFollowUp = true;
    }
  }

  scheduleFollowUp(frequencyDays: number, scheduledBy?: string): void {
    this.requiresFollowUp = true;
    this.followUpFrequencyDays = frequencyDays;
    this.nextFollowUpDate = new Date();
    this.nextFollowUpDate.setDate(this.nextFollowUpDate.getDate() + frequencyDays);
    this.updatedBy = scheduledBy;
  }

  completeFollowUp(completedBy?: string): void {
    if (!this.nextFollowUpDate) {
      throw new Error('Aucun suivi planifié');
    }
    
    // Planifier le prochain suivi
    if (this.followUpFrequencyDays) {
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + this.followUpFrequencyDays);
      this.nextFollowUpDate = nextDate;
    }
    
    this.updatedBy = completedBy;
  }

  // Validation
  validate(): string[] {
    const errors: string[] = [];

    if (!this.condition || this.condition.trim().length === 0) {
      errors.push('La condition médicale est requise');
    }

    if (this.condition && this.condition.length > 200) {
      errors.push('La condition médicale ne peut pas dépasser 200 caractères');
    }

    if (this.icd10Code && !/^[A-Z]\d{2}(\.\d{1,2})?$/.test(this.icd10Code)) {
      errors.push('Le code CIM-10 n\'est pas valide');
    }

    if (this.diagnosisDate && this.diagnosisDate > new Date()) {
      errors.push('La date de diagnostic ne peut pas être dans le futur');
    }

    if (this.symptomsStartDate && this.diagnosisDate && this.symptomsStartDate > this.diagnosisDate) {
      errors.push('La date de début des symptômes ne peut être postérieure à la date de diagnostic');
    }

    if (this.resolutionDate && this.diagnosisDate && this.resolutionDate < this.diagnosisDate) {
      errors.push('La date de résolution ne peut être antérieure à la date de diagnostic');
    }

    if (this.followUpFrequencyDays && this.followUpFrequencyDays < 1) {
      errors.push('La fréquence de suivi doit être d\'au moins 1 jour');
    }

    if (this.nextFollowUpDate && this.nextFollowUpDate < new Date()) {
      errors.push('La date du prochain suivi ne peut être dans le passé');
    }

    return errors;
  }

  // Sérialisation
  toJSON(): Partial<MedicalHistory> {
    const { 
      creator, 
      updater, 
      diagnosingDoctor,
      patient,
      appointment,
      prescription,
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
      diagnosingDoctor: diagnosingDoctor ? {
        id: diagnosingDoctor.id,
        firstName: diagnosingDoctor.firstName,
        lastName: diagnosingDoctor.lastName,
        email: diagnosingDoctor.email,
      } : null,
      patient: patient ? {
        id: patient.id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        dateOfBirth: patient.dateOfBirth,
      } : null,
      appointment: appointment ? {
        id: appointment.id,
        scheduledDate: appointment.scheduledDate,
        status: appointment.status,
      } : null,
      prescription: prescription ? {
        id: prescription.id,
        prescriptionDate: prescription.prescriptionDate,
        status: prescription.status,
      } : null,
    };
  }

  // Méthodes de recherche statiques
  static findByPatientId(patientId: string): Promise<MedicalHistory[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByCategory(category: string): Promise<MedicalHistory[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findChronicByPatientId(patientId: string): Promise<MedicalHistory[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findActiveByPatientId(patientId: string): Promise<MedicalHistory[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByIcd10Code(icd10Code: string): Promise<MedicalHistory[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  // Export/Import
  static toExportFormat(history: MedicalHistory[]): any[] {
    return history.map(record => ({
      condition: record.condition,
      icd10Code: record.icd10Code,
      diagnosisDate: record.diagnosisDate,
      diagnosedBy: record.diagnosedBy,
      status: record.status,
      severity: record.severity,
      isChronic: record.isChronic,
      category: record.category,
      notes: record.notes,
      treatment: record.treatment,
      medications: record.medications,
      symptoms: record.symptoms,
      riskFactors: record.riskFactors,
      symptomsStartDate: record.symptomsStartDate,
      resolutionDate: record.resolutionDate,
      requiresFollowUp: record.requiresFollowUp,
      followUpFrequencyDays: record.followUpFrequencyDays,
      dailyImpact: record.dailyImpact,
      isGenetic: record.isGenetic,
      isOccupational: record.isOccupational,
    }));
  }

  static fromImportFormat(data: any): MedicalHistory {
    const record = new MedicalHistory();
    record.condition = data.condition;
    record.icd10Code = data.icd10Code;
    record.diagnosisDate = data.diagnosisDate ? new Date(data.diagnosisDate) : null;
    record.diagnosedBy = data.diagnosedBy;
    record.status = data.status || 'ACTIVE';
    record.severity = data.severity;
    record.isChronic = data.isChronic || false;
    record.category = data.category;
    record.notes = data.notes;
    record.treatment = data.treatment;
    record.medications = data.medications || [];
    record.symptoms = data.symptoms || [];
    record.riskFactors = data.riskFactors || [];
    record.symptomsStartDate = data.symptomsStartDate ? new Date(data.symptomsStartDate) : null;
    record.resolutionDate = data.resolutionDate ? new Date(data.resolutionDate) : null;
    record.requiresFollowUp = data.requiresFollowUp || false;
    record.followUpFrequencyDays = data.followUpFrequencyDays;
    record.dailyImpact = data.dailyImpact;
    record.isGenetic = data.isGenetic || false;
    record.isOccupational = data.isOccupational || false;
    return record;
  }
}
