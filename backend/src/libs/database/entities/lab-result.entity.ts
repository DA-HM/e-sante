import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  ManyToOne, 
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsDate, IsNumber, IsBoolean } from 'class-validator';

import { Patient } from './patient.entity';
import { User } from './user.entity';
import { Prescription } from './prescription.entity';
import { FileUpload } from './file-upload.entity';

/**
 * Entité représentant un résultat de laboratoire
 * Cette entité gère tous les types d'examens de laboratoire
 */
@Entity('lab_results')
export class LabResult {
  @ApiProperty({
    description: 'ID unique du résultat de laboratoire',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Numéro unique du résultat',
    example: 'LAB-2024-001234',
  })
  @Column({ name: 'result_number', type: 'varchar', length: 50, unique: true })
  resultNumber: string;

  @ApiProperty({
    description: 'ID du patient',
    example: '456e7890-e89b-12d3-a456-426614174001',
  })
  @Column({ name: 'patient_id', type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @ApiProperty({
    description: 'ID du médecin prescripteur',
    example: '789e0123-e89b-12d3-a456-426614174002',
  })
  @Column({ name: 'doctor_id', type: 'uuid', nullable: true })
  doctorId?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'doctor_id' })
  doctor?: User;

  @ApiProperty({
    description: 'ID du laborantin',
    example: '345f6789-e89b-12d3-a456-426614174003',
  })
  @Column({ name: 'lab_technician_id', type: 'uuid', nullable: true })
  labTechnicianId?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'lab_technician_id' })
  labTechnician?: User;

  @ApiProperty({
    description: 'ID du laboratoire',
    example: 'lab-123456',
  })
  @Column({ name: 'laboratory_id', type: 'varchar', length: 50, nullable: true })
  laboratoryId?: string;

  @ApiProperty({
    description: 'Nom du laboratoire',
    example: 'Laboratoire Central de Niamey',
    maxLength: 200,
  })
  @Column({ name: 'laboratory_name', type: 'varchar', length: 200, nullable: true })
  laboratoryName?: string;

  @ApiProperty({
    description: 'Type d\'examen',
    enum: ['BLOOD', 'URINE', 'STOOL', 'SWAB', 'BIOPSY', 'CSF', 'SERUM', 'PLASMA', 'OTHER'],
    example: 'BLOOD',
  })
  @Column({ 
    name: 'test_type', 
    type: 'enum', 
    enum: ['BLOOD', 'URINE', 'STOOL', 'SWAB', 'BIOPSY', 'CSF', 'SERUM', 'PLASMA', 'OTHER'],
  })
  testType: 'BLOOD' | 'URINE' | 'STOOL' | 'SWAB' | 'BIOPSY' | 'CSF' | 'SERUM' | 'PLASMA' | 'OTHER';

  @ApiProperty({
    description: 'Catégorie d\'examen',
    enum: ['HEMATOLOGY', 'BIOCHEMISTRY', 'MICROBIOLOGY', 'IMMUNOLOGY', 'TOXICOLOGY', 'GENETICS', 'HISTOLOGY', 'CYTOLOGY', 'OTHER'],
    example: 'HEMATOLOGY',
  })
  @Column({ 
    name: 'category', 
    type: 'enum', 
    enum: ['HEMATOLOGY', 'BIOCHEMISTRY', 'MICROBIOLOGY', 'IMMUNOLOGY', 'TOXICOLOGY', 'GENETICS', 'HISTOLOGY', 'CYTOLOGY', 'OTHER'],
  })
  category: 'HEMATOLOGY' | 'BIOCHEMISTRY' | 'MICROBIOLOGY' | 'IMMUNOLOGY' | 'TOXICOLOGY' | 'GENETICS' | 'HISTOLOGY' | 'CYTOLOGY' | 'OTHER';

  @ApiProperty({
    description: 'Nom de l\'examen',
    example: 'Hémogramme complet',
    maxLength: 200,
  })
  @Column({ name: 'test_name', type: 'varchar', length: 200 })
  testName: string;

  @ApiProperty({
    description: 'Code de l\'examen',
    example: 'CBC',
    maxLength: 50,
  })
  @Column({ name: 'test_code', type: 'varchar', length: 50, nullable: true })
  testCode?: string;

  @ApiProperty({
    description: 'Statut du résultat',
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'REVIEWED', 'APPROVED', 'REJECTED', 'CANCELLED'],
    default: 'PENDING',
    example: 'COMPLETED',
  })
  @Column({ 
    name: 'status', 
    type: 'enum', 
    enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'REVIEWED', 'APPROVED', 'REJECTED', 'CANCELLED'],
    default: 'PENDING',
  })
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'REVIEWED' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

  @ApiProperty({
    description: 'Date de prélèvement',
    example: '2024-01-15T08:00:00Z',
  })
  @Column({ name: 'collection_date', type: 'timestamp', nullable: true })
  collectionDate?: Date;

  @ApiProperty({
    description: 'Date de réception au laboratoire',
    example: '2024-01-15T09:30:00Z',
  })
  @Column({ name: 'received_date', type: 'timestamp', nullable: true })
  receivedDate?: Date;

  @ApiProperty({
    description: 'Date de début d\'analyse',
    example: '2024-01-15T10:00:00Z',
  })
  @Column({ name: 'analysis_start_date', type: 'timestamp', nullable: true })
  analysisStartDate?: Date;

  @ApiProperty({
    description: 'Date de fin d\'analyse',
    example: '2024-01-15T14:30:00Z',
  })
  @Column({ name: 'analysis_end_date', type: 'timestamp', nullable: true })
  analysisEndDate?: Date;

  @ApiProperty({
    description: 'Date de validation',
    example: '2024-01-15T15:00:00Z',
  })
  @Column({ name: 'validated_date', type: 'timestamp', nullable: true })
  validatedDate?: Date;

  @ApiProperty({
    description: 'Date de rapport',
    example: '2024-01-15T16:00:00Z',
  })
  @Column({ name: 'report_date', type: 'timestamp', nullable: true })
  reportDate?: Date;

  @ApiProperty({
    description: 'Urgence de l\'examen',
    enum: ['ROUTINE', 'URGENT', 'STAT', 'EMERGENCY'],
    default: 'ROUTINE',
    example: 'ROUTINE',
  })
  @Column({ 
    name: 'urgency', 
    type: 'enum', 
    enum: ['ROUTINE', 'URGENT', 'STAT', 'EMERGENCY'],
    default: 'ROUTINE',
  })
  urgency: 'ROUTINE' | 'URGENT' | 'STAT' | 'EMERGENCY';

  @ApiProperty({
    description: 'Indications cliniques',
    maxLength: 1000,
  })
  @Column({ name: 'clinical_indications', type: 'text', nullable: true })
  clinicalIndications?: string;

  @ApiProperty({
    description: 'Instructions de prélèvement',
    maxLength: 500,
  })
  @Column({ name: 'collection_instructions', type: 'text', nullable: true })
  collectionInstructions?: string;

  @ApiProperty({
    description: 'Conditions de préparation',
    maxLength: 500,
  })
  @Column({ name: 'preparation_instructions', type: 'text', nullable: true })
  preparationInstructions?: string;

  @ApiProperty({
    description: 'Type d\'échantillon',
    enum: ['WHOLE_BLOOD', 'SERUM', 'PLASMA', 'URINE', 'STOOL', 'SWAB', 'TISSUE', 'CSF', 'OTHER'],
    example: 'WHOLE_BLOOD',
  })
  @Column({ 
    name: 'sample_type', 
    type: 'enum', 
    enum: ['WHOLE_BLOOD', 'SERUM', 'PLASMA', 'URINE', 'STOOL', 'SWAB', 'TISSUE', 'CSF', 'OTHER'],
    nullable: true,
  })
  sampleType?: 'WHOLE_BLOOD' | 'SERUM' | 'PLASMA' | 'URINE' | 'STOOL' | 'SWAB' | 'TISSUE' | 'CSF' | 'OTHER';

  @ApiProperty({
    description: 'Volume de l\'échantillon',
    example: 5.0,
  })
  @Column({ name: 'sample_volume', type: 'decimal', precision: 5, scale: 2, nullable: true })
  sampleVolume?: number;

  @ApiProperty({
    description: 'Unité de volume',
    example: 'mL',
    maxLength: 10,
  })
  @Column({ name: 'sample_volume_unit', type: 'varchar', length: 10, nullable: true })
  sampleVolumeUnit?: string;

  @ApiProperty({
    description: 'Contenant de l\'échantillon',
    example: 'Tube EDTA',
    maxLength: 50,
  })
  @Column({ name: 'sample_container', type: 'varchar', length: 50, nullable: true })
  sampleContainer?: string;

  @ApiProperty({
    description: 'Conditions de conservation',
    maxLength: 200,
  })
  @Column({ name: 'storage_conditions', type: 'varchar', length: 200, nullable: true })
  storageConditions?: string;

  @ApiProperty({
    description: 'Résultats de l\'examen',
    type: 'object',
  })
  @Column({ name: 'results', type: 'json', nullable: true })
  results?: any;

  @ApiProperty({
    description: 'Valeurs de référence',
    type: 'object',
  })
  @Column({ name: 'reference_values', type: 'json', nullable: true })
  referenceValues?: any;

  @ApiProperty({
    description: 'Interprétation des résultats',
    maxLength: 2000,
  })
  @Column({ name: 'interpretation', type: 'text', nullable: true })
  interpretation?: string;

  @ApiProperty({
    description: 'Conclusion',
    maxLength: 1000,
  })
  @Column({ name: 'conclusion', type: 'text', nullable: true })
  conclusion?: string;

  @ApiProperty({
    description: 'Recommandations',
    maxLength: 1000,
  })
  @Column({ name: 'recommendations', type: 'text', nullable: true })
  recommendations?: string;

  @ApiProperty({
    description: 'Commentaires techniques',
    maxLength: 1000,
  })
  @Column({ name: 'technical_comments', type: 'text', nullable: true })
  technicalComments?: string;

  @ApiProperty({
    description: 'Qualité de l\'échantillon',
    enum: ['EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'INADEQUATE'],
    example: 'GOOD',
  })
  @Column({ 
    name: 'sample_quality', 
    type: 'enum', 
    enum: ['EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'INADEQUATE'],
    nullable: true,
  })
  sampleQuality?: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR' | 'INADEQUATE';

  @ApiProperty({
    description: 'Notes sur la qualité',
    maxLength: 500,
  })
  @Column({ name: 'quality_notes', type: 'text', nullable: true })
  qualityNotes?: string;

  @ApiProperty({
    description: 'Méthodes utilisées',
    maxLength: 500,
  })
  @Column({ name: 'methods', type: 'text', nullable: true })
  methods?: string;

  @ApiProperty({
    description: 'Équipements utilisés',
    maxLength: 500,
  })
  @Column({ name: 'equipment', type: 'text', nullable: true })
  equipment?: string;

  @ApiProperty({
    description: 'Réactifs utilisés',
    maxLength: 500,
  })
  @Column({ name: 'reagents', type: 'text', nullable: true })
  reagents?: string;

  @ApiProperty({
    description: 'Indicateur de résultats anormaux',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'has_abnormal_results', 
    type: 'boolean', 
    default: false,
  })
  hasAbnormalResults: boolean;

  @ApiProperty({
    description: 'Indicateur de résultats critiques',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'has_critical_results', 
    type: 'boolean', 
    default: false,
  })
  hasCriticalResults: boolean;

  @ApiProperty({
    description: 'Résultats critiques',
    type: 'object',
  })
  @Column({ name: 'critical_results', type: 'json', nullable: true })
  criticalResults?: any;

  @ApiProperty({
    description: 'Date de notification des résultats critiques',
  })
  @Column({ name: 'critical_results_notified_date', type: 'timestamp', nullable: true })
  criticalResultsNotifiedDate?: Date;

  @ApiProperty({
    description: 'ID de la prescription associée',
  })
  @Column({ name: 'prescription_id', type: 'uuid', nullable: true })
  prescriptionId?: string;

  @ManyToOne(() => Prescription, { nullable: true })
  @JoinColumn({ name: 'prescription_id' })
  prescription?: Prescription;

  @ApiProperty({
    description: 'ID du médecin validateur',
  })
  @Column({ name: 'validated_by_id', type: 'uuid', nullable: true })
  validatedById?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'validated_by_id' })
  validatedBy?: User;

  @ApiProperty({
    description: 'ID du médecin approuvant',
  })
  @Column({ name: 'approved_by_id', type: 'uuid', nullable: true })
  approvedById?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'approved_by_id' })
  approvedBy?: User;

  @ApiProperty({
    description: 'Notes de validation',
    maxLength: 500,
  })
  @Column({ name: 'validation_notes', type: 'text', nullable: true })
  validationNotes?: string;

  @ApiProperty({
    description: 'Notes d\'approbation',
    maxLength: 500,
  })
  @Column({ name: 'approval_notes', type: 'text', nullable: true })
  approvalNotes?: string;

  @ApiProperty({
    description: 'Coût de l\'examen',
  })
  @Column({ name: 'cost', type: 'decimal', precision: 10, scale: 2, nullable: true })
  cost?: number;

  @ApiProperty({
    description: 'Statut de paiement',
    enum: ['PENDING', 'PAID', 'PARTIALLY_PAID', 'REFUNDED', 'CANCELLED'],
    default: 'PENDING',
    example: 'PENDING',
  })
  @Column({ 
    name: 'payment_status', 
    type: 'enum', 
    enum: ['PENDING', 'PAID', 'PARTIALLY_PAID', 'REFUNDED', 'CANCELLED'],
    default: 'PENDING',
  })
  paymentStatus: 'PENDING' | 'PAID' | 'PARTIALLY_PAID' | 'REFUNDED' | 'CANCELLED';

  @ApiProperty({
    description: 'Méthode de paiement',
    enum: ['CASH', 'CARD', 'INSURANCE', 'MOBILE_MONEY', 'OTHER'],
    nullable: true,
  })
  @Column({ 
    name: 'payment_method', 
    type: 'enum', 
    enum: ['CASH', 'CARD', 'INSURANCE', 'MOBILE_MONEY', 'OTHER'],
    nullable: true,
  })
  paymentMethod?: 'CASH' | 'CARD' | 'INSURANCE' | 'MOBILE_MONEY' | 'OTHER';

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a créé le résultat',
  })
  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator?: User;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a mis à jour le résultat',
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
  @OneToMany(() => FileUpload, file => file.labResult)
  files: FileUpload[];

  // Propriétés virtuelles
  @ApiProperty({
    description: 'Durée de l\'analyse (en heures)',
    required: false,
    example: 4.5,
  })
  get analysisDuration(): number | null {
    if (!this.analysisStartDate || !this.analysisEndDate) {
      return null;
    }
    const diff = this.analysisEndDate.getTime() - this.analysisStartDate.getTime();
    return diff / (1000 * 60 * 60); // Convertir en heures
  }

  @ApiProperty({
    description: 'Délai de traitement (en heures)',
    required: false,
    example: 8.0,
  })
  get turnaroundTime(): number | null {
    if (!this.receivedDate || !this.reportDate) {
      return null;
    }
    const diff = this.reportDate.getTime() - this.receivedDate.getTime();
    return diff / (1000 * 60 * 60); // Convertir en heures
  }

  @ApiProperty({
    description: 'Statut formaté',
    required: false,
    example: 'Terminé',
  })
  get formattedStatus(): string {
    const statusMap = {
      'PENDING': 'En attente',
      'IN_PROGRESS': 'En cours',
      'COMPLETED': 'Terminé',
      'REVIEWED': 'Révisé',
      'APPROVED': 'Approuvé',
      'REJECTED': 'Rejeté',
      'CANCELLED': 'Annulé',
    };
    return statusMap[this.status] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Urgence formatée',
    required: false,
    example: 'Routine',
  })
  get formattedUrgency(): string {
    const urgencyMap = {
      'ROUTINE': 'Routine',
      'URGENT': 'Urgent',
      'STAT': 'Stat',
      'EMERGENCY': 'Urgence',
    };
    return urgencyMap[this.urgency] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Qualité formatée',
    required: false,
    example: 'Bon',
  })
  get formattedSampleQuality(): string | null {
    if (!this.sampleQuality) return null;
    const qualityMap = {
      'EXCELLENT': 'Excellent',
      'GOOD': 'Bon',
      'FAIR': 'Acceptable',
      'POOR': 'Mauvais',
      'INADEQUATE': 'Inadéquat',
    };
    return qualityMap[this.sampleQuality] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Indique si le résultat est final',
    example: true,
  })
  get isFinal(): boolean {
    return ['COMPLETED', 'REVIEWED', 'APPROVED'].includes(this.status);
  }

  @ApiProperty({
    description: 'Indique si le résultat nécessite une attention immédiate',
    example: false,
  })
  get requiresImmediateAttention(): boolean {
    return this.hasCriticalResults || this.urgency === 'EMERGENCY';
  }

  @ApiProperty({
    description: 'Indique si le résultat peut être partagé avec le patient',
    example: true,
  })
  get canBeSharedWithPatient(): boolean {
    return this.status === 'APPROVED' && !this.hasCriticalResults;
  }

  @ApiProperty({
    description: 'Indique si le résultat est expiré',
    example: false,
  })
  get isExpired(): boolean {
    if (!this.reportDate) return false;
    const expiryDays = this.urgency === 'EMERGENCY' ? 1 : 30;
    const expiryDate = new Date(this.reportDate.getTime() + expiryDays * 24 * 60 * 60 * 1000);
    return new Date() > expiryDate;
  }

  // Méthodes utilitaires
  canBeUpdated(): boolean {
    return ['PENDING', 'IN_PROGRESS'].includes(this.status);
  }

  canBeValidated(): boolean {
    return this.status === 'COMPLETED';
  }

  canBeApproved(): boolean {
    return this.status === 'REVIEWED';
  }

  canBeRejected(): boolean {
    return ['COMPLETED', 'REVIEWED'].includes(this.status);
  }

  canBeCancelled(): boolean {
    return ['PENDING', 'IN_PROGRESS'].includes(this.status);
  }

  markAsStarted(technicianId: string): void {
    this.status = 'IN_PROGRESS';
    this.analysisStartDate = new Date();
    this.labTechnicianId = technicianId;
  }

  markAsCompleted(results: any, technicianId: string): void {
    this.status = 'COMPLETED';
    this.analysisEndDate = new Date();
    this.results = results;
    this.labTechnicianId = technicianId;
    
    // Vérifier les résultats anormaux
    this.checkAbnormalResults();
  }

  markAsValidated(validatedById: string, notes?: string): void {
    this.status = 'REVIEWED';
    this.validatedDate = new Date();
    this.validatedById = validatedById;
    this.validationNotes = notes;
  }

  markAsApproved(approvedById: string, notes?: string): void {
    this.status = 'APPROVED';
    this.reportDate = new Date();
    this.approvedById = approvedById;
    this.approvalNotes = notes;
  }

  markAsRejected(reason: string, rejectedById: string): void {
    this.status = 'REJECTED';
    this.approvalNotes = reason;
    this.approvedById = rejectedById;
  }

  markAsCancelled(reason: string, cancelledById: string): void {
    this.status = 'CANCELLED';
    this.approvalNotes = reason;
    this.approvedById = cancelledById;
  }

  private checkAbnormalResults(): void {
    if (!this.results || !this.referenceValues) return;

    let hasAbnormal = false;
    let hasCritical = false;
    const criticalValues: any = {};

    // Logique de vérification des valeurs anormales
    for (const [key, value] of Object.entries(this.results)) {
      const reference = this.referenceValues[key];
      if (reference && typeof value === 'number') {
        if (value < reference.min || value > reference.max) {
          hasAbnormal = true;
          
          // Vérifier si c'est critique
          if (reference.criticalMin && value <= reference.criticalMin) {
            hasCritical = true;
            criticalValues[key] = {
              value,
              type: 'LOW_CRITICAL',
              reference: reference.criticalMin,
            };
          } else if (reference.criticalMax && value >= reference.criticalMax) {
            hasCritical = true;
            criticalValues[key] = {
              value,
              type: 'HIGH_CRITICAL',
              reference: reference.criticalMax,
            };
          }
        }
      }
    }

    this.hasAbnormalResults = hasAbnormal;
    this.hasCriticalResults = hasCritical;
    this.criticalResults = hasCritical ? criticalValues : null;
  }

  // Validation
  validate(): string[] {
    const errors: string[] = [];

    if (!this.resultNumber || this.resultNumber.trim().length === 0) {
      errors.push('Le numéro de résultat est requis');
    }

    if (!this.patientId) {
      errors.push('L\'ID du patient est requis');
    }

    if (!this.testName || this.testName.trim().length === 0) {
      errors.push('Le nom de l\'examen est requis');
    }

    if (!this.testType) {
      errors.push('Le type d\'examen est requis');
    }

    if (!this.category) {
      errors.push('La catégorie d\'examen est requise');
    }

    if (this.status === 'COMPLETED' && !this.results) {
      errors.push('Les résultats sont requis pour un examen terminé');
    }

    if (this.status === 'APPROVED' && !this.reportDate) {
      errors.push('La date de rapport est requise pour un examen approuvé');
    }

    if (this.cost && this.cost < 0) {
      errors.push('Le coût ne peut pas être négatif');
    }

    return errors;
  }

  // Sérialisation
  toJSON(): Partial<LabResult> {
    const { 
      creator, 
      updater, 
      doctor,
      labTechnician,
      validatedBy,
      approvedBy,
      patient,
      prescription,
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
      } : null,
      labTechnician: labTechnician ? {
        id: labTechnician.id,
        firstName: labTechnician.firstName,
        lastName: labTechnician.lastName,
        email: labTechnician.email,
      } : null,
      validatedBy: validatedBy ? {
        id: validatedBy.id,
        firstName: validatedBy.firstName,
        lastName: validatedBy.lastName,
        email: validatedBy.email,
      } : null,
      approvedBy: approvedBy ? {
        id: approvedBy.id,
        firstName: approvedBy.firstName,
        lastName: approvedBy.lastName,
        email: approvedBy.email,
      } : null,
      patient: patient ? {
        id: patient.id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        email: patient.email,
        phone: patient.phone,
      } : null,
      prescription: prescription ? {
        id: prescription.id,
        prescriptionNumber: prescription.prescriptionNumber,
        type: prescription.type,
      } : null,
      files: files.map(file => ({
        id: file.id,
        filename: file.filename,
        originalName: file.originalName,
        fileType: file.fileType,
        createdAt: file.createdAt,
      })),
    };
  }

  // Méthodes de recherche statiques
  static findByPatientId(patientId: string): Promise<LabResult[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByDoctorId(doctorId: string): Promise<LabResult[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByStatus(status: string): Promise<LabResult[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByCategory(category: string): Promise<LabResult[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findCriticalResults(): Promise<LabResult[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findPendingResults(): Promise<LabResult[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  // Export/Import
  static toExportFormat(results: LabResult[]): any[] {
    return results.map(result => ({
      resultNumber: result.resultNumber,
      patientId: result.patientId,
      doctorId: result.doctorId,
      laboratoryName: result.laboratoryName,
      testType: result.testType,
      category: result.category,
      testName: result.testName,
      testCode: result.testCode,
      status: result.status,
      collectionDate: result.collectionDate,
      receivedDate: result.receivedDate,
      reportDate: result.reportDate,
      urgency: result.urgency,
      clinicalIndications: result.clinicalIndications,
      sampleType: result.sampleType,
      sampleQuality: result.sampleQuality,
      results: result.results,
      interpretation: result.interpretation,
      conclusion: result.conclusion,
      hasAbnormalResults: result.hasAbnormalResults,
      hasCriticalResults: result.hasCriticalResults,
      cost: result.cost,
      paymentStatus: result.paymentStatus,
      createdAt: result.createdAt,
    }));
  }

  static fromImportFormat(data: any): LabResult {
    const result = new LabResult();
    result.resultNumber = data.resultNumber;
    result.patientId = data.patientId;
    result.doctorId = data.doctorId;
    result.laboratoryName = data.laboratoryName;
    result.testType = data.testType;
    result.category = data.category;
    result.testName = data.testName;
    result.testCode = data.testCode;
    result.status = data.status || 'PENDING';
    result.collectionDate = data.collectionDate ? new Date(data.collectionDate) : null;
    result.receivedDate = data.receivedDate ? new Date(data.receivedDate) : null;
    result.reportDate = data.reportDate ? new Date(data.reportDate) : null;
    result.urgency = data.urgency || 'ROUTINE';
    result.clinicalIndications = data.clinicalIndications;
    result.sampleType = data.sampleType;
    result.sampleQuality = data.sampleQuality;
    result.results = data.results;
    result.interpretation = data.interpretation;
    result.conclusion = data.conclusion;
    result.hasAbnormalResults = data.hasAbnormalResults || false;
    result.hasCriticalResults = data.hasCriticalResults || false;
    result.cost = data.cost;
    result.paymentStatus = data.paymentStatus || 'PENDING';
    return result;
  }
}
