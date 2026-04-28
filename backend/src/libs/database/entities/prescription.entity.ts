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
import { IsString, IsEnum, IsOptional, IsDate, IsBoolean, IsArray, IsNumber } from 'class-validator';

import { Patient } from './patient.entity';
import { User } from './user.entity';
import { Appointment } from './appointment.entity';

/**
 * Entité représentant une prescription médicale
 * Cette entité gère toutes les informations relatives aux prescriptions de médicaments
 */
@Entity('prescriptions')
export class Prescription {
  @ApiProperty({
    description: 'ID unique de la prescription',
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

  @ManyToOne(() => Patient, patient => patient.prescriptions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @ApiProperty({
    description: 'ID du médecin prescripteur',
    example: '789e0123-e89b-12d3-a456-426614174002',
  })
  @Column({ name: 'doctor_id', type: 'uuid' })
  doctorId: string;

  @ManyToOne(() => User, user => user.prescriptions)
  @JoinColumn({ name: 'doctor_id' })
  doctor: User;

  @ApiProperty({
    description: 'ID du rendez-vous associé (optionnel)',
    required: false,
  })
  @Column({ name: 'appointment_id', type: 'uuid', nullable: true })
  appointmentId?: string;

  @ManyToOne(() => Appointment, appointment => appointment.prescriptions, { nullable: true })
  @JoinColumn({ name: 'appointment_id' })
  appointment?: Appointment;

  @ApiProperty({
    description: 'Numéro de la prescription',
    example: 'PRE-2024-001234',
    maxLength: 50,
  })
  @Column({ name: 'prescription_number', type: 'varchar', length: 50, unique: true })
  prescriptionNumber: string;

  @ApiProperty({
    description: 'Date de prescription',
    example: '2024-01-15T10:30:00Z',
  })
  @Column({ name: 'prescription_date', type: 'timestamp' })
  prescriptionDate: Date;

  @ApiProperty({
    description: 'Type de prescription',
    enum: ['MEDICATION', 'LAB_TEST', 'IMAGING', 'THERAPY', 'MEDICAL_EQUIPMENT', 'OTHER'],
    example: 'MEDICATION',
  })
  @Column({ 
    name: 'type', 
    type: 'enum', 
    enum: ['MEDICATION', 'LAB_TEST', 'IMAGING', 'THERAPY', 'MEDICAL_EQUIPMENT', 'OTHER'],
  })
  type: 'MEDICATION' | 'LAB_TEST' | 'IMAGING' | 'THERAPY' | 'MEDICAL_EQUIPMENT' | 'OTHER';

  @ApiProperty({
    description: 'Statut de la prescription',
    enum: ['DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'PARTIALLY_FILLED'],
    default: 'ACTIVE',
    example: 'ACTIVE',
  })
  @Column({ 
    name: 'status', 
    type: 'enum', 
    enum: ['DRAFT', 'ACTIVE', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'PARTIALLY_FILLED'],
    default: 'ACTIVE',
  })
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED' | 'PARTIALLY_FILLED';

  @ApiProperty({
    description: 'Diagnostic principal motivant la prescription',
    maxLength: 500,
    required: false,
  })
  @Column({ name: 'diagnosis', type: 'text', nullable: true })
  diagnosis?: string;

  @ApiProperty({
    description: 'Notes cliniques',
    maxLength: 2000,
    required: false,
  })
  @Column({ name: 'clinical_notes', type: 'text', nullable: true })
  clinicalNotes?: string;

  @ApiProperty({
    description: 'Instructions pour le patient',
    maxLength: 1000,
    required: false,
  })
  @Column({ name: 'patient_instructions', type: 'text', nullable: true })
  patientInstructions?: string;

  @ApiProperty({
    description: 'Indications spéciales',
    maxLength: 1000,
    required: false,
  })
  @Column({ name: 'special_instructions', type: 'text', nullable: true })
  specialInstructions?: string;

  @ApiProperty({
    description: 'Date de début de traitement',
    required: false,
  })
  @Column({ name: 'start_date', type: 'timestamp', nullable: true })
  startDate?: Date;

  @ApiProperty({
    description: 'Date de fin de traitement',
    required: false,
  })
  @Column({ name: 'end_date', type: 'timestamp', nullable: true })
  endDate?: Date;

  @ApiProperty({
    description: 'Durée du traitement en jours',
    required: false,
    example: 30,
  })
  @Column({ name: 'duration_days', type: 'int', nullable: true })
  durationDays?: number;

  @ApiProperty({
    description: 'Indicateur de renouvellement',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'is_renewable', 
    type: 'boolean', 
    default: false,
  })
  isRenewable: boolean;

  @ApiProperty({
    description: 'Nombre de renouvellements autorisés',
    required: false,
    example: 3,
  })
  @Column({ name: 'renewal_count', type: 'int', nullable: true })
  renewalCount?: number;

  @ApiProperty({
    description: 'Nombre de renouvellements déjà effectués',
    default: 0,
    example: 0,
  })
  @Column({ 
    name: 'renewals_used', 
    type: 'int', 
    default: 0,
  })
  renewalsUsed: number;

  @ApiProperty({
    description: 'Indicateur de prescription urgente',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'is_urgent', 
    type: 'boolean', 
    default: false,
  })
  isUrgent: boolean;

  @ApiProperty({
    description: 'Indicateur de prescription chronique',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'is_chronic', 
    type: 'boolean', 
    default: false,
  })
  isChronic: boolean;

  @ApiProperty({
    description: 'Coût total de la prescription',
    required: false,
  })
  @Column({ name: 'total_cost', type: 'decimal', precision: 10, scale: 2, nullable: true })
  totalCost?: number;

  @ApiProperty({
    description: 'Statut de paiement',
    enum: ['PENDING', 'PAID', 'PARTIALLY_PAID', 'REFUNDED', 'CANCELLED'],
    required: false,
  })
  @Column({ 
    name: 'payment_status', 
    type: 'enum', 
    enum: ['PENDING', 'PAID', 'PARTIALLY_PAID', 'REFUNDED', 'CANCELLED'],
    nullable: true,
  })
  paymentStatus?: 'PENDING' | 'PAID' | 'PARTIALLY_PAID' | 'REFUNDED' | 'CANCELLED';

  @ApiProperty({
    description: 'Date de paiement',
    required: false,
  })
  @Column({ name: 'payment_date', type: 'timestamp', nullable: true })
  paymentDate?: Date;

  @ApiProperty({
    description: 'Méthode de paiement',
    enum: ['CASH', 'CARD', 'INSURANCE', 'MOBILE_MONEY', 'OTHER'],
    required: false,
  })
  @Column({ 
    name: 'payment_method', 
    type: 'enum', 
    enum: ['CASH', 'CARD', 'INSURANCE', 'MOBILE_MONEY', 'OTHER'],
    nullable: true,
  })
  paymentMethod?: 'CASH' | 'CARD' | 'INSURANCE' | 'MOBILE_MONEY' | 'OTHER';

  @ApiProperty({
    description: 'ID de l\'assurance (si applicable)',
    required: false,
  })
  @Column({ name: 'insurance_id', type: 'varchar', length: 100, nullable: true })
  insuranceId?: string;

  @ApiProperty({
    description: 'Nom de l\'assurance',
    required: false,
    maxLength: 100,
  })
  @Column({ name: 'insurance_name', type: 'varchar', length: 100, nullable: true })
  insuranceName?: string;

  @ApiProperty({
    description: 'Indicateur de couverture par assurance',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'is_insured', 
    type: 'boolean', 
    default: false,
  })
  isInsured: boolean;

  @ApiProperty({
    description: 'Montant couvert par l\'assurance',
    required: false,
  })
  @Column({ name: 'insurance_coverage', type: 'decimal', precision: 10, scale: 2, nullable: true })
  insuranceCoverage?: number;

  @ApiProperty({
    description: 'Date de délivrance',
    required: false,
  })
  @Column({ name: 'dispensed_date', type: 'timestamp', nullable: true })
  dispensedDate?: Date;

  @ApiProperty({
    description: 'ID du pharmacien qui a délivré',
    required: false,
  })
  @Column({ name: 'dispensed_by', type: 'uuid', nullable: true })
  dispensedBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'dispensed_by' })
  dispenser?: User;

  @ApiProperty({
    description: 'Notes de délivrance',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'dispensing_notes', type: 'text', nullable: true })
  dispensingNotes?: string;

  @ApiProperty({
    description: 'Date d\'expiration de la prescription',
    required: false,
  })
  @Column({ name: 'expiry_date', type: 'timestamp', nullable: true })
  expiryDate?: Date;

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
  cancellationDate?: string;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a créé la prescription',
  })
  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator?: User;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a mis à jour la prescription',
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
    description: 'Durée réelle du traitement en jours',
    required: false,
    example: 30,
  })
  get actualDurationDays(): number | null {
    if (!this.startDate || !this.endDate) return null;
    
    const diff = this.endDate.getTime() - this.startDate.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  @ApiProperty({
    description: 'Indique si la prescription est expirée',
    example: false,
  })
  get isExpired(): boolean {
    if (!this.expiryDate) return false;
    return this.expiryDate < new Date();
  }

  @ApiProperty({
    description: 'Indique si la prescription est active',
    example: true,
  })
  get isActive(): boolean {
    const now = new Date();
    const isActiveStatus = ['ACTIVE', 'PARTIALLY_FILLED'].includes(this.status);
    const isWithinDateRange = (!this.startDate || this.startDate <= now) && 
                             (!this.endDate || this.endDate >= now);
    const isNotExpired = !this.isExpired;
    
    return isActiveStatus && isWithinDateRange && isNotExpired;
  }

  @ApiProperty({
    description: 'Nombre de renouvellements restants',
    required: false,
    example: 2,
  })
  get remainingRenewals(): number | null {
    if (!this.renewalCount) return null;
    return Math.max(0, this.renewalCount - this.renewalsUsed);
  }

  @ApiProperty({
    description: 'Statut formaté',
    required: false,
    example: 'Active',
  })
  get formattedStatus(): string {
    const statusMap = {
      'DRAFT': 'Brouillon',
      'ACTIVE': 'Active',
      'COMPLETED': 'Terminée',
      'CANCELLED': 'Annulée',
      'EXPIRED': 'Expirée',
      'PARTIALLY_FILLED': 'Partiellement délivrée',
    };
    return statusMap[this.status] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Type formaté',
    required: false,
    example: 'Médicaments',
  })
  get formattedType(): string {
    const typeMap = {
      'MEDICATION': 'Médicaments',
      'LAB_TEST': 'Analyses de laboratoire',
      'IMAGING': 'Imagerie médicale',
      'THERAPY': 'Thérapie',
      'MEDICAL_EQUIPMENT': 'Équipement médical',
      'OTHER': 'Autre',
    };
    return typeMap[this.type] || 'Inconnu';
  }

  // Méthodes utilitaires
  canBeDispensed(): boolean {
    return this.isActive && this.status !== 'COMPLETED';
  }

  canBeRenewed(): boolean {
    return this.isRenewable && 
           this.remainingRenewals > 0 && 
           this.isActive;
  }

  canBeCancelled(): boolean {
    return !['COMPLETED', 'CANCELLED'].includes(this.status);
  }

  dispense(dispensedBy: string, notes?: string): void {
    if (!this.canBeDispensed()) {
      throw new Error('Cette prescription ne peut pas être délivrée');
    }
    
    this.dispensedDate = new Date();
    this.dispensedBy = dispensedBy;
    this.dispensingNotes = notes;
    
    if (this.status === 'ACTIVE') {
      this.status = 'COMPLETED';
    } else if (this.status === 'PARTIALLY_FILLED') {
      this.status = 'COMPLETED';
    }
  }

  partiallyDispense(dispensedBy: string, notes?: string): void {
    if (!this.canBeDispensed()) {
      throw new Error('Cette prescription ne peut pas être délivrée');
    }
    
    this.dispensedDate = new Date();
    this.dispensedBy = dispensedBy;
    this.dispensingNotes = notes;
    this.status = 'PARTIALLY_FILLED';
  }

  renew(renewedBy: string): void {
    if (!this.canBeRenewed()) {
      throw new Error('Cette prescription ne peut pas être renouvelée');
    }
    
    this.renewalsUsed += 1;
    
    // Calculer nouvelle date d'expiration
    if (this.durationDays) {
      this.expiryDate = new Date();
      this.expiryDate.setDate(this.expiryDate.getDate() + this.durationDays);
    }
    
    this.updatedBy = renewedBy;
  }

  cancel(reason: string, cancelledBy: string): void {
    if (!this.canBeCancelled()) {
      throw new Error('Cette prescription ne peut pas être annulée');
    }
    
    this.status = 'CANCELLED';
    this.cancellationReason = reason;
    this.cancellationDate = new Date().toISOString();
    this.updatedBy = cancelledBy;
  }

  markAsPaid(paymentMethod: string, paymentDate?: Date): void {
    this.paymentStatus = 'PAID';
    this.paymentMethod = paymentMethod;
    this.paymentDate = paymentDate || new Date();
  }

  markAsPartiallyPaid(paymentMethod: string, amount: number, paymentDate?: Date): void {
    this.paymentStatus = 'PARTIALLY_PAID';
    this.paymentMethod = paymentMethod;
    this.paymentDate = paymentDate || new Date();
    // Logique pour gérer le paiement partiel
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

    if (!this.prescriptionNumber || this.prescriptionNumber.trim().length === 0) {
      errors.push('Le numéro de prescription est requis');
    }

    if (!this.prescriptionDate) {
      errors.push('La date de prescription est requise');
    }

    if (this.prescriptionDate && this.prescriptionDate > new Date()) {
      errors.push('La date de prescription ne peut pas être dans le futur');
    }

    if (!this.type) {
      errors.push('Le type de prescription est requis');
    }

    if (this.startDate && this.endDate && this.startDate >= this.endDate) {
      errors.push('La date de début doit être antérieure à la date de fin');
    }

    if (this.durationDays && this.durationDays < 1) {
      errors.push('La durée doit être d\'au moins 1 jour');
    }

    if (this.durationDays && this.durationDays > 365) {
      errors.push('La durée ne peut pas dépasser 365 jours');
    }

    if (this.renewalCount && this.renewalCount < 0) {
      errors.push('Le nombre de renouvellements ne peut pas être négatif');
    }

    if (this.renewalsUsed && this.renewalsUsed < 0) {
      errors.push('Le nombre de renouvellements utilisés ne peut pas être négatif');
    }

    if (this.renewalCount && this.renewalsUsed && this.renewalsUsed > this.renewalCount) {
      errors.push('Le nombre de renouvellements utilisés ne peut pas dépasser le nombre autorisé');
    }

    if (this.totalCost && this.totalCost < 0) {
      errors.push('Le coût total ne peut pas être négatif');
    }

    if (this.insuranceCoverage && this.insuranceCoverage < 0) {
      errors.push('La couverture d\'assurance ne peut pas être négative');
    }

    if (this.totalCost && this.insuranceCoverage && this.insuranceCoverage > this.totalCost) {
      errors.push('La couverture d\'assurance ne peut pas dépasser le coût total');
    }

    return errors;
  }

  // Sérialisation
  toJSON(): Partial<Prescription> {
    const { 
      creator, 
      updater, 
      doctor,
      patient,
      appointment,
      dispenser,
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
      appointment: appointment ? {
        id: appointment.id,
        scheduledDate: appointment.scheduledDate,
        status: appointment.status,
      } : null,
      dispenser: dispenser ? {
        id: dispenser.id,
        firstName: dispenser.firstName,
        lastName: dispenser.lastName,
        email: dispenser.email,
      } : null,
    };
  }

  // Méthodes de recherche statiques
  static findByPatientId(patientId: string): Promise<Prescription[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByDoctorId(doctorId: string): Promise<Prescription[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findActiveByPatientId(patientId: string): Promise<Prescription[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findExpired(): Promise<Prescription[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findPendingPayment(): Promise<Prescription[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  // Export/Import
  static toExportFormat(prescriptions: Prescription[]): any[] {
    return prescriptions.map(prescription => ({
      patientId: prescription.patientId,
      doctorId: prescription.doctorId,
      appointmentId: prescription.appointmentId,
      prescriptionNumber: prescription.prescriptionNumber,
      prescriptionDate: prescription.prescriptionDate,
      type: prescription.type,
      status: prescription.status,
      diagnosis: prescription.diagnosis,
      clinicalNotes: prescription.clinicalNotes,
      patientInstructions: prescription.patientInstructions,
      specialInstructions: prescription.specialInstructions,
      startDate: prescription.startDate,
      endDate: prescription.endDate,
      durationDays: prescription.durationDays,
      isRenewable: prescription.isRenewable,
      renewalCount: prescription.renewalCount,
      isUrgent: prescription.isUrgent,
      isChronic: prescription.isChronic,
      totalCost: prescription.totalCost,
      paymentStatus: prescription.paymentStatus,
      isInsured: prescription.isInsured,
      insuranceCoverage: prescription.insuranceCoverage,
    }));
  }

  static fromImportFormat(data: any): Prescription {
    const prescription = new Prescription();
    prescription.patientId = data.patientId;
    prescription.doctorId = data.doctorId;
    prescription.appointmentId = data.appointmentId;
    prescription.prescriptionNumber = data.prescriptionNumber;
    prescription.prescriptionDate = new Date(data.prescriptionDate);
    prescription.type = data.type;
    prescription.status = data.status || 'ACTIVE';
    prescription.diagnosis = data.diagnosis;
    prescription.clinicalNotes = data.clinicalNotes;
    prescription.patientInstructions = data.patientInstructions;
    prescription.specialInstructions = data.specialInstructions;
    prescription.startDate = data.startDate ? new Date(data.startDate) : null;
    prescription.endDate = data.endDate ? new Date(data.endDate) : null;
    prescription.durationDays = data.durationDays;
    prescription.isRenewable = data.isRenewable || false;
    prescription.renewalCount = data.renewalCount;
    prescription.isUrgent = data.isUrgent || false;
    prescription.isChronic = data.isChronic || false;
    prescription.totalCost = data.totalCost;
    prescription.paymentStatus = data.paymentStatus;
    prescription.isInsured = data.isInsured || false;
    prescription.insuranceCoverage = data.insuranceCoverage;
    return prescription;
  }
}
