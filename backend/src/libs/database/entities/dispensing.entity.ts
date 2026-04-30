import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, IsDate, Min, Max, IsBoolean } from 'class-validator';

/**
 * Énumération des statuts de délivrance
 */
export enum DispensingStatus {
  PENDING = 'pending',           // En attente
  PREPARING = 'preparing',       // En préparation
  READY = 'ready',              // Prêt à délivrer
  DELIVERED = 'delivered',       // Délivré
  PARTIALLY_DELIVERED = 'partially_delivered',  // Partiellement délivré
  CANCELLED = 'cancelled',       // Annulé
  RETURNED = 'returned',         // Retourné
  EXPIRED = 'expired',           // Expiré
}

/**
 * Énumération des modes de paiement
 */
export enum PaymentMode {
  CASH = 'cash',                 // Espèces
  CARD = 'card',                 // Carte bancaire
  INSURANCE = 'insurance',       // Assurance
  FREE = 'free',                 // Gratuit
  CREDIT = 'credit',             // Crédit
}

/**
 * Énumération des niveaux d'urgence
 */
export enum UrgencyLevel {
  NORMAL = 'normal',             // Normal
  URGENT = 'urgent',             // Urgent
  VERY_URGENT = 'very_urgent',   // Très urgent
  EMERGENCY = 'emergency',       // Urgence vitale
}

/**
 * Entité Dispensing - Gestion des délivrances de médicaments
 * 
 * Cette entité gère le processus complet de délivrance des médicaments,
 * depuis la prescription jusqu'à la remise au patient, en incluant
 * la validation, le paiement et la traçabilité.
 */
@Entity('dispensings')
@Index(['prescription']) // Index pour recherche par prescription
@Index(['pharmacy']) // Index pour recherche par pharmacie
@Index(['patient']) // Index pour recherche par patient
@Index(['status']) // Index pour filtrer par statut
@Index(['dispensingDate']) // Index pour tri par date
export class Dispensing {
  @ApiProperty({
    description: 'Identifiant unique de la délivrance',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Prescription concernée',
    type: 'object',
    example: { id: 'pres-uuid', number: 'PRES-2024-001' },
  })
  @ManyToOne(() => 'Prescription', 'dispensings')
  prescription: any;

  @ApiProperty({
    description: 'Identifiant de la prescription',
    example: 'pres-uuid',
  })
  @Column()
  prescriptionId: string;

  @ApiProperty({
    description: 'Pharmacie de délivrance',
    type: 'object',
    example: { id: 'pharmacy-uuid', name: 'Pharmacie Centrale' },
  })
  @ManyToOne(() => 'Pharmacy', 'dispensings')
  pharmacy: any;

  @ApiProperty({
    description: 'Identifiant de la pharmacie',
    example: 'pharmacy-uuid',
  })
  @Column()
  pharmacyId: string;

  @ApiProperty({
    description: 'Patient concerné',
    type: 'object',
    example: { id: 'patient-uuid', name: 'Jean Dupont' },
  })
  @ManyToOne(() => 'Patient')
  patient: any;

  @ApiProperty({
    description: 'Identifiant du patient',
    example: 'patient-uuid',
  })
  @Column()
  patientId: string;

  @ApiProperty({
    description: 'Médicament délivré',
    type: 'object',
    example: { id: 'med-uuid', name: 'Doliprane 500mg' },
  })
  @ManyToOne(() => 'Medication', 'dispensings')
  medication: any;

  @ApiProperty({
    description: 'Identifiant du médicament',
    example: 'med-uuid',
  })
  @Column()
  medicationId: string;

  @ApiProperty({
    description: 'Inventaire utilisé',
    type: 'object',
  })
  @ManyToOne(() => 'Inventory', 'dispensings')
  inventory: any;

  @ApiProperty({
    description: 'Identifiant de l\'inventaire',
    example: 'inventory-uuid',
  })
  @Column()
  inventoryId: string;

  @ApiProperty({
    description: 'Quantité prescrite',
    example: 20,
  })
  @Column({ type: 'int' })
  @IsNumber()
  @Min(0)
  prescribedQuantity: number;

  @ApiProperty({
    description: 'Quantité délivrée',
    example: 20,
  })
  @Column({ type: 'int' })
  @IsNumber()
  @Min(0)
  dispensedQuantity: number;

  @ApiProperty({
    description: 'Quantité restante à délivrer',
    example: 0,
  })
  @Column({ type: 'int', default: 0 })
  @IsNumber()
  @Min(0)
  remainingQuantity: number;

  @ApiProperty({
    description: 'Statut de la délivrance',
    enum: DispensingStatus,
    example: DispensingStatus.DELIVERED,
  })
  @Column({
    type: 'enum',
    enum: DispensingStatus,
    default: DispensingStatus.PENDING,
  })
  @IsEnum(DispensingStatus)
  status: DispensingStatus;

  @ApiProperty({
    description: 'Date de délivrance prévue',
    example: '2024-01-15T10:30:00Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  @IsDate()
  scheduledDate?: Date;

  @ApiProperty({
    description: 'Date effective de délivrance',
    example: '2024-01-15T14:30:00Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  @IsDate()
  dispensingDate?: Date;

  @ApiProperty({
    description: 'Pharmacien ayant délivré',
    type: 'object',
    example: { id: 'pharmacist-uuid', name: 'Dr. Martin' },
  })
  @ManyToOne(() => 'User')
  pharmacist: any;

  @ApiProperty({
    description: 'Identifiant du pharmacien',
    example: 'pharmacist-uuid',
  })
  @Column({ nullable: true })
  pharmacistId?: string;

  @ApiProperty({
    description: 'Mode de paiement',
    enum: PaymentMode,
    example: PaymentMode.CASH,
  })
  @Column({
    type: 'enum',
    enum: PaymentMode,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(PaymentMode)
  paymentMode?: PaymentMode;

  @ApiProperty({
    description: 'Montant total de la délivrance',
    example: 25.50,
  })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  totalAmount?: number;

  @ApiProperty({
    description: 'Montant payé par le patient',
    example: 8.93,
  })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  patientAmount?: number;

  @ApiProperty({
    description: 'Montant pris en charge par l\'assurance',
    example: 16.57,
  })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  insuranceAmount?: number;

  @ApiProperty({
    description: 'Statut du paiement',
    example: true,
  })
  @Column({ type: 'boolean', default: false })
  @IsBoolean()
  isPaid: boolean;

  @ApiProperty({
    description: 'Date du paiement',
    example: '2024-01-15T14:35:00Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  @IsDate()
  paymentDate?: Date;

  @ApiProperty({
    description: 'Mode de paiement de l\'assurance',
    example: 'CNAM',
  })
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @IsString()
  insurancePaymentMode?: string;

  @ApiProperty({
    description: 'Numéro d\'autorisation d\'assurance',
    example: 'AUTH-123456',
  })
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @IsString()
  insuranceAuthorizationNumber?: string;

  @ApiProperty({
    description: 'Niveau d\'urgence',
    enum: UrgencyLevel,
    example: UrgencyLevel.NORMAL,
  })
  @Column({
    type: 'enum',
    enum: UrgencyLevel,
    default: UrgencyLevel.NORMAL,
  })
  @IsEnum(UrgencyLevel)
  urgencyLevel: UrgencyLevel;

  @ApiProperty({
    description: 'Instructions de prise',
    example: '1 comprimé le matin et 1 le soir pendant 10 jours',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  dosageInstructions?: string;

  @ApiProperty({
    description: 'Conseils au patient',
    example: 'Prendre avec un verre d\'eau, ne pas conduire',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  patientAdvice?: string;

  @ApiProperty({
    description: 'Mises en garde spécifiques',
    example: 'Ne pas associer avec de l\'alcool',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  warnings?: string;

  @ApiProperty({
    description: 'Interactions détectées',
    example: 'Risque d\'interaction avec les anticoagulants',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  detectedInteractions?: string;

  @ApiProperty({
    description: 'Validation pharmaceutique',
    example: true,
  })
  @Column({ type: 'boolean', default: false })
  @IsBoolean()
  isPharmacistValidated: boolean;

  @ApiProperty({
    description: 'Date de validation pharmaceutique',
    example: '2024-01-15T14:25:00Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  @IsDate()
  pharmacistValidationDate?: Date;

  @ApiProperty({
    description: 'Commentaires de validation',
    example: 'Dosage adapté, pas de contre-indications détectées',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  validationComments?: string;

  @ApiProperty({
    description: 'Délivrance via NFC',
    example: false,
  })
  @Column({ type: 'boolean', default: false })
  @IsBoolean()
  isNFCDispensing: boolean;

  @ApiProperty({
    description: 'Identifiant de la carte NFC utilisée',
    example: 'NFC-1234567890',
  })
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @IsString()
  nfcCardId?: string;

  @ApiProperty({
    description: 'Conformité de la délivrance',
    example: true,
  })
  @Column({ type: 'boolean', default: true })
  @IsBoolean()
  isCompliant: boolean;

  @ApiProperty({
    description: 'Motif de non-conformité',
    example: 'Quantité supérieure à la prescription',
  })
  @Column({ length: 500, nullable: true })
  @IsOptional()
  @IsString()
  nonComplianceReason?: string;

  @ApiProperty({
    description: 'Signature électronique du pharmacien',
    example: 'base64-encoded-signature',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  pharmacistSignature?: string;

  @ApiProperty({
    description: 'Notes internes',
    example: 'Patient régulier, bien informé du traitement',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  internalNotes?: string;

  // Relations
  @OneToMany(() => 'DispensingItem', 'dispensing')
  items: any[];

  @ApiProperty({
    description: 'Date de création',
    example: '2024-01-15T10:00:00Z',
  })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({
    description: 'Date de dernière mise à jour',
    example: '2024-01-15T14:30:00Z',
  })
  @UpdateDateColumn()
  updatedAt: Date;

  /**
   * Calcule le montant restant à payer
   * @returns Montant restant dû
   */
  getRemainingAmount(): number {
    if (!this.totalAmount || this.isPaid) return 0;
    const paidAmount = (this.patientAmount || 0) + (this.insuranceAmount || 0);
    return Math.max(0, this.totalAmount - paidAmount);
  }

  /**
   * Vérifie si la délivrance est complète
   * @returns true si tout a été délivré
   */
  isFullyDelivered(): boolean {
    return this.remainingQuantity === 0;
  }

  /**
   * Vérifie si la délivrance est en retard
   * @returns true si la date de délivrance est dépassée
   */
  isOverdue(): boolean {
    if (!this.scheduledDate) return false;
    return new Date() > this.scheduledDate && this.status !== DispensingStatus.DELIVERED;
  }

  /**
   * Calcule le taux de conformité
   * @returns Pourcentage de conformité
   */
  getComplianceRate(): number {
    if (!this.prescribedQuantity) return 0;
    const deliveredPercentage = (this.dispensedQuantity / this.prescribedQuantity) * 100;
    return Math.min(100, deliveredPercentage);
  }
}

/**
 * Entité DispensingItem - Détails des items de délivrance
 * 
 * Cette entité gère les lignes individuelles d'une délivrance,
 * permettant une traçabilité fine de chaque médicament.
 */
@Entity('dispensing_items')
@Index(['dispensing']) // Index pour recherche par délivrance
export class DispensingItem {
  @ApiProperty({
    description: 'Identifiant unique de l\'item de délivrance',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Délivrance parente',
    type: 'object',
  })
  @ManyToOne(() => 'Dispensing', 'items')
  dispensing: any;

  @ApiProperty({
    description: 'Identifiant de la délivrance',
    example: 'dispensing-uuid',
  })
  @Column()
  dispensingId: string;

  @ApiProperty({
    description: 'Médicament concerné',
    type: 'object',
  })
  @ManyToOne(() => 'Medication')
  medication: any;

  @ApiProperty({
    description: 'Identifiant du médicament',
    example: 'med-uuid',
  })
  @Column()
  medicationId: string;

  @ApiProperty({
    description: 'Quantité de cet item',
    example: 10,
  })
  @Column({ type: 'int' })
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiProperty({
    description: 'Prix unitaire',
    example: 1.25,
  })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @ApiProperty({
    description: 'Montant total de l\'item',
    example: 12.50,
  })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  @IsNumber()
  @Min(0)
  totalAmount: number;

  @ApiProperty({
    description: 'Numéro de lot',
    example: 'LOT2024001',
  })
  @Column({ length: 50, nullable: true })
  @IsOptional()
  @IsString()
  batchNumber?: string;

  @ApiProperty({
    description: 'Date d\'expiration',
    example: '2024-12-31T23:59:59Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  @IsDate()
  expiryDate?: Date;

  @ApiProperty({
    description: 'Instructions spécifiques à cet item',
    example: 'Prendre avant les repas',
  })
  @Column({ length: 500, nullable: true })
  @IsOptional()
  @IsString()
  specificInstructions?: string;

  @ApiProperty({
    description: 'Date de création',
    example: '2024-01-15T10:00:00Z',
  })
  @CreateDateColumn()
  createdAt: Date;
}
