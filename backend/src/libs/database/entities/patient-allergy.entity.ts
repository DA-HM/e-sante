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
import { IsString, IsEnum, IsOptional, IsDate } from 'class-validator';

import { Patient } from './patient.entity';
import { User } from './user.entity';

@Entity('patient_allergies')
export class PatientAllergy {
  @ApiProperty({
    description: 'ID unique de l\'allergie patient',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'ID du patient',
    example: '456e7890-e89b-12d3-a456-426614174001',
  })
  @Column({ name: 'patient_id', type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, patient => patient.allergies, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @ApiProperty({
    description: 'Allergène',
    example: 'Arachides',
    maxLength: 100,
  })
  @Column({ name: 'allergen', type: 'varchar', length: 100 })
  allergen: string;

  @ApiProperty({
    description: 'Sévérité de l\'allergie',
    enum: ['MILD', 'MODERATE', 'SEVERE'],
    example: 'SEVERE',
  })
  @Column({ 
    name: 'severity', 
    type: 'enum', 
    enum: ['MILD', 'MODERATE', 'SEVERE'],
    default: 'MODERATE',
  })
  severity: 'MILD' | 'MODERATE' | 'SEVERE';

  @ApiProperty({
    description: 'Réaction allergique',
    example: 'Choc anaphylactique',
    maxLength: 500,
  })
  @Column({ name: 'reaction', type: 'text' })
  reaction: string;

  @ApiProperty({
    description: 'Notes sur l\'allergie',
    required: false,
    maxLength: 1000,
  })
  @Column({ name: 'notes', type: 'text', nullable: true })
  notes?: string;

  @ApiProperty({
    description: 'Date du diagnostic',
    required: false,
  })
  @Column({ name: 'diagnosed_at', type: 'timestamp', nullable: true })
  diagnosedAt?: Date;

  @ApiProperty({
    description: 'Médecin qui a diagnostiqué',
    required: false,
    maxLength: 100,
  })
  @Column({ name: 'diagnosed_by', type: 'varchar', length: 100, nullable: true })
  diagnosedBy?: string;

  @ApiProperty({
    description: 'Type de diagnostic',
    enum: ['CLINICAL', 'LAB_TEST', 'SKIN_TEST', 'BLOOD_TEST'],
    required: false,
    example: 'CLINICAL',
  })
  @Column({ 
    name: 'diagnosis_type', 
    type: 'enum', 
    enum: ['CLINICAL', 'LAB_TEST', 'SKIN_TEST', 'BLOOD_TEST'],
    nullable: true,
  })
  diagnosisType?: 'CLINICAL' | 'LAB_TEST' | 'SKIN_TEST' | 'BLOOD_TEST';

  @ApiProperty({
    description: 'Statut de l\'allergie',
    enum: ['ACTIVE', 'RESOLVED', 'UNKNOWN'],
    default: 'ACTIVE',
    example: 'ACTIVE',
  })
  @Column({ 
    name: 'status', 
    type: 'enum', 
    enum: ['ACTIVE', 'RESOLVED', 'UNKNOWN'],
    default: 'ACTIVE',
  })
  status: 'ACTIVE' | 'RESOLVED' | 'UNKNOWN';

  @ApiProperty({
    description: 'Date de résolution',
    required: false,
  })
  @Column({ name: 'resolved_at', type: 'timestamp', nullable: true })
  resolvedAt?: Date;

  @ApiProperty({
    description: 'Notes sur la résolution',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'resolution_notes', type: 'text', nullable: true })
  resolutionNotes?: string;

  @ApiProperty({
    description: 'Indique si c\'est une allergie sévère nécessitant une attention médicale immédiate',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'requires_epinephrine', 
    type: 'boolean', 
    default: false,
  })
  requiresEpinephrine: boolean;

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
    description: 'Âge depuis le diagnostic',
    required: false,
    example: 5,
  })
  get yearsSinceDiagnosis(): number | null {
    if (!this.diagnosedAt) return null;
    const now = new Date();
    const diff = now.getTime() - this.diagnosedAt.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365));
  }

  @ApiProperty({
    description: 'Sévérité formatée',
    required: false,
    example: 'Sévère',
  })
  get formattedSeverity(): string {
    const severityMap = {
      'MILD': 'Léger',
      'MODERATE': 'Modéré',
      'SEVERE': 'Sévère',
    };
    return severityMap[this.severity] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Statut formaté',
    required: false,
    example: 'Active',
  })
  get formattedStatus(): string {
    const statusMap = {
      'ACTIVE': 'Active',
      'RESOLVED': 'Résolue',
      'UNKNOWN': 'Inconnu',
    };
    return statusMap[this.status] || 'Inconnu';
  }

  // Méthodes utilitaires
  isActive(): boolean {
    return this.status === 'ACTIVE';
  }

  isSevere(): boolean {
    return this.severity === 'SEVERE';
  }

  requiresEmergencyAction(): boolean {
    return this.isSevere() && this.requiresEpinephrine;
  }

  canBeResolved(): boolean {
    return this.status === 'ACTIVE';
  }

  resolve(resolutionNotes?: string, resolvedBy?: string): void {
    if (!this.canBeResolved()) {
      throw new Error('Cette allergie ne peut pas être résolue');
    }
    
    this.status = 'RESOLVED';
    this.resolvedAt = new Date();
    this.resolutionNotes = resolutionNotes;
    this.updatedBy = resolvedBy;
  }

  reactivate(reactivatedBy?: string): void {
    if (this.status !== 'RESOLVED') {
      throw new Error('Cette allergie est déjà active');
    }
    
    this.status = 'ACTIVE';
    this.resolvedAt = null;
    this.resolutionNotes = null;
    this.updatedBy = reactivatedBy;
  }

  updateSeverity(newSeverity: 'MILD' | 'MODERATE' | 'SEVERE', updatedBy?: string): void {
    if (newSeverity === this.severity) {
      return; // Pas de changement nécessaire
    }
    
    this.severity = newSeverity;
    this.updatedBy = updatedBy;
    
    // Mettre à jour automatiquement si c'est sévère
    if (newSeverity === 'SEVERE') {
      this.requiresEpinephrine = true;
    }
  }

  // Validation
  validate(): string[] {
    const errors: string[] = [];

    if (!this.allergen || this.allergen.trim().length === 0) {
      errors.push('L\'allergène est requis');
    }

    if (this.allergen && this.allergen.length > 100) {
      errors.push('L\'allergène ne peut pas dépasser 100 caractères');
    }

    if (!this.reaction || this.reaction.trim().length === 0) {
      errors.push('La réaction allergique est requise');
    }

    if (this.diagnosedAt && this.diagnosedAt > new Date()) {
      errors.push('La date de diagnostic ne peut pas être dans le futur');
    }

    if (this.resolvedAt && this.diagnosedAt && this.resolvedAt < this.diagnosedAt) {
      errors.push('La date de résolution ne peut être antérieure à la date de diagnostic');
    }

    return errors;
  }

  // Sérialisation
  toJSON(): Partial<PatientAllergy> {
    const { 
      creator, 
      updater, 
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
    };
  }

  // Méthodes de recherche statiques
  static findByPatientId(patientId: string): Promise<PatientAllergy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByAllergen(allergen: string): Promise<PatientAllergy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findActiveByPatientId(patientId: string): Promise<PatientAllergy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findSevereByPatientId(patientId: string): Promise<PatientAllergy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findBySeverity(severity: 'MILD' | 'MODERATE' | 'SEVERE'): Promise<PatientAllergy[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  // Export/Import
  static toExportFormat(allergies: PatientAllergy[]): any[] {
    return allergies.map(allergy => ({
      allergen: allergy.allergen,
      severity: allergy.severity,
      reaction: allergy.reaction,
      notes: allergy.notes,
      diagnosedAt: allergy.diagnosedAt,
      diagnosedBy: allergy.diagnosedBy,
      status: allergy.status,
      resolvedAt: allergy.resolvedAt,
      requiresEpinephrine: allergy.requiresEpinephrine,
    }));
  }

  static fromImportFormat(data: any): PatientAllergy {
    const allergy = new PatientAllergy();
    allergy.allergen = data.allergen;
    allergy.severity = data.severity || 'MODERATE';
    allergy.reaction = data.reaction;
    allergy.notes = data.notes;
    allergy.diagnosedAt = data.diagnosedAt ? new Date(data.diagnosedAt) : null;
    allergy.diagnosedBy = data.diagnosedBy;
    allergy.status = data.status || 'ACTIVE';
    allergy.requiresEpinephrine = data.requiresEpinephrine || false;
    return allergy;
  }
}
