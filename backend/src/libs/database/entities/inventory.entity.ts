import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsEnum, IsDate, Min, Max } from 'class-validator';

/**
 * Énumération des statuts de stock
 */
export enum StockStatus {
  IN_STOCK = 'in_stock',          // En stock
  LOW_STOCK = 'low_stock',        // Stock faible
  OUT_OF_STOCK = 'out_of_stock',  // Rupture de stock
  DISCONTINUED = 'discontinued',  // Discontinué
  EXPIRED = 'expired',            // Périmé
  RECALL = 'recall',              // Rappelé
}

/**
 * Énumération des types de mouvement de stock
 */
export enum StockMovementType {
  IN = 'in',           // Entrée (réception)
  OUT = 'out',         // Sortie (délivrance)
  ADJUSTMENT = 'adjustment',  // Ajustement (inventaire)
  TRANSFER = 'transfer',      // Transfert
  RETURN = 'return',          // Retour
  LOSS = 'loss',              // Perte
  EXPIRED = 'expired',        // Péremption
  RECALL = 'recall',          // Rappel
}

/**
 * Entité Inventory - Gestion des stocks de médicaments
 * 
 * Cette entité gère les niveaux de stock des médicaments dans chaque
 * pharmacie, en suivant les mouvements et en générant des alertes
 * lorsque les seuils critiques sont atteints.
 */
@Entity('inventory')
@Index(['pharmacy', 'medication']) // Index composite pour recherche rapide
@Index(['status']) // Index pour filtrer par statut
@Index(['expiryDate']) // Index pour les médicaments proches de péremption
export class Inventory {
  @ApiProperty({
    description: 'Identifiant unique de l\'inventaire',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Pharmacie concernée',
    type: 'object',
    example: { id: 'pharmacy-uuid', name: 'Pharmacie Centrale' },
  })
  @ManyToOne(() => 'Pharmacy', 'inventories')
  pharmacy: any;

  @ApiProperty({
    description: 'Identifiant de la pharmacie',
    example: 'pharmacy-uuid',
  })
  @Column()
  pharmacyId: string;

  @ApiProperty({
    description: 'Médicament concerné',
    type: 'object',
    example: { id: 'med-uuid', name: 'Doliprane 500mg' },
  })
  @ManyToOne(() => 'Medication', 'inventories')
  medication: any;

  @ApiProperty({
    description: 'Identifiant du médicament',
    example: 'med-uuid',
  })
  @Column()
  medicationId: string;

  @ApiProperty({
    description: 'Quantité actuelle en stock',
    example: 150,
  })
  @Column({ type: 'int', default: 0 })
  @IsNumber()
  @Min(0)
  currentStock: number;

  @ApiProperty({
    description: 'Quantité minimale de stock (seuil d\'alerte)',
    example: 20,
  })
  @Column({ type: 'int', default: 10 })
  @IsNumber()
  @Min(0)
  minStock: number;

  @ApiProperty({
    description: 'Quantité maximale de stock',
    example: 500,
  })
  @Column({ type: 'int', default: 1000 })
  @IsNumber()
  @Min(0)
  maxStock: number;

  @ApiProperty({
    description: 'Statut actuel du stock',
    enum: StockStatus,
    example: StockStatus.IN_STOCK,
  })
  @Column({
    type: 'enum',
    enum: StockStatus,
    default: StockStatus.IN_STOCK,
  })
  @IsEnum(StockStatus)
  status: StockStatus;

  @ApiProperty({
    description: 'Date d\'expiration du lot',
    example: '2024-12-31T23:59:59Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  @IsDate()
  expiryDate?: Date;

  @ApiProperty({
    description: 'Numéro de lot',
    example: 'LOT2024001',
  })
  @Column({ length: 50, nullable: true })
  @IsOptional()
  @IsString()
  batchNumber?: string;

  @ApiProperty({
    description: 'Date de fabrication',
    example: '2023-01-01T00:00:00Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  @IsDate()
  manufactureDate?: Date;

  @ApiProperty({
    description: 'Coût d\'achat unitaire',
    example: 1.50,
  })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  purchaseCost?: number;

  @ApiProperty({
    description: 'Prix de vente unitaire',
    example: 2.50,
  })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  sellingPrice?: number;

  @ApiProperty({
    description: 'Marge bénéficiaire en pourcentage',
    example: 66.67,
  })
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  profitMargin?: number;

  @ApiProperty({
    description: 'Emplacement de stockage',
    example: 'Pharmacie A - Étagère 3 - Niveau 2',
  })
  @Column({ length: 255, nullable: true })
  @IsOptional()
  @IsString()
  storageLocation?: string;

  @ApiProperty({
    description: 'Conditions de stockage spécifiques',
    example: 'Température entre 2°C et 8°C',
  })
  @Column({ length: 255, nullable: true })
  @IsOptional()
  @IsString()
  storageConditions?: string;

  @ApiProperty({
    description: 'Date du dernier inventaire',
    example: '2024-01-15T10:30:00Z',
  })
  @Column({ type: 'timestamp', nullable: true })
  @IsOptional()
  @IsDate()
  lastInventoryDate?: Date;

  @ApiProperty({
    description: 'Nombre de jours avant péremption pour alerte',
    example: 90,
  })
  @Column({ type: 'int', default: 90 })
  @IsNumber()
  @Min(0)
  expiryAlertDays: number;

  @ApiProperty({
    description: 'Quantité réservée (non disponible pour la vente)',
    example: 5,
  })
  @Column({ type: 'int', default: 0 })
  @IsNumber()
  @Min(0)
  reservedQuantity: number;

  @ApiProperty({
    description: 'Quantité en commande (en attente de réception)',
    example: 50,
  })
  @Column({ type: 'int', default: 0 })
  @IsNumber()
  @Min(0)
  orderedQuantity: number;

  @ApiProperty({
    description: 'Fréquence de rotation du stock (jours)',
    example: 30,
  })
  @Column({ type: 'int', nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stockTurnoverDays?: number;

  @ApiProperty({
    description: 'Notes internes',
    example: 'Médicament très demandé, surveiller le stock',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  notes?: string;

  // Relations
  @OneToMany(() => 'StockMovement', 'inventory')
  movements: any[];

  @OneToMany(() => 'Dispensing', 'inventory')
  dispensings: any[];

  @ApiProperty({
    description: 'Date de création',
    example: '2024-01-01T00:00:00Z',
  })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({
    description: 'Date de dernière mise à jour',
    example: '2024-01-01T00:00:00Z',
  })
  @UpdateDateColumn()
  updatedAt: Date;

  /**
   * Calcule la quantité disponible pour la vente
   * @returns Quantité disponible (stock actuel - quantité réservée)
   */
  getAvailableQuantity(): number {
    return Math.max(0, this.currentStock - this.reservedQuantity);
  }

  /**
   * Vérifie si le stock est en dessous du seuil minimum
   * @returns true si le stock est faible
   */
  isLowStock(): boolean {
    return this.currentStock <= this.minStock;
  }

  /**
   * Vérifie si le médicament est proche de péremption
   * @returns true si le médicament expire bientôt
   */
  isNearExpiry(): boolean {
    if (!this.expiryDate) return false;
    
    const today = new Date();
    const alertDate = new Date(this.expiryDate);
    alertDate.setDate(alertDate.getDate() - this.expiryAlertDays);
    
    return today >= alertDate;
  }

  /**
   * Vérifie si le médicament est périmé
   * @returns true si le médicament est périmé
   */
  isExpired(): boolean {
    if (!this.expiryDate) return false;
    return new Date() > this.expiryDate;
  }

  /**
   * Met à jour le statut du stock en fonction du niveau actuel
   */
  updateStatus(): void {
    if (this.isExpired()) {
      this.status = StockStatus.EXPIRED;
    } else if (this.currentStock === 0) {
      this.status = StockStatus.OUT_OF_STOCK;
    } else if (this.isLowStock()) {
      this.status = StockStatus.LOW_STOCK;
    } else {
      this.status = StockStatus.IN_STOCK;
    }
  }
}

/**
 * Entité StockMovement - Historique des mouvements de stock
 * 
 * Cette entité trace tous les mouvements de stock pour assurer
 * une traçabilité complète et faciliter les audits.
 */
@Entity('stock_movements')
@Index(['inventory']) // Index pour recherche par inventaire
@Index(['type']) // Index pour filtrer par type de mouvement
@Index(['createdAt']) // Index pour tri par date
export class StockMovement {
  @ApiProperty({
    description: 'Identifiant unique du mouvement',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Inventaire concerné',
    type: 'object',
  })
  @ManyToOne(() => 'Inventory', 'movements')
  inventory: any;

  @ApiProperty({
    description: 'Identifiant de l\'inventaire',
    example: 'inventory-uuid',
  })
  @Column()
  inventoryId: string;

  @ApiProperty({
    description: 'Type de mouvement',
    enum: StockMovementType,
    example: StockMovementType.OUT,
  })
  @Column({
    type: 'enum',
    enum: StockMovementType,
  })
  @IsEnum(StockMovementType)
  type: StockMovementType;

  @ApiProperty({
    description: 'Quantité mouvementée',
    example: 5,
  })
  @Column({ type: 'int' })
  @IsNumber()
  quantity: number;

  @ApiProperty({
    description: 'Stock avant le mouvement',
    example: 155,
  })
  @Column({ type: 'int' })
  @IsNumber()
  @Min(0)
  stockBefore: number;

  @ApiProperty({
    description: 'Stock après le mouvement',
    example: 150,
  })
  @Column({ type: 'int' })
  @IsNumber()
  @Min(0)
  stockAfter: number;

  @ApiProperty({
    description: 'Motif du mouvement',
    example: 'Délivrance prescription #123',
  })
  @Column({ length: 500, nullable: true })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiProperty({
    description: 'Référence externe (prescription, commande, etc.)',
    example: 'PRES-12345',
  })
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiProperty({
    description: 'Utilisateur ayant effectué le mouvement',
    type: 'object',
  })
  @ManyToOne(() => 'User')
  user: any;

  @ApiProperty({
    description: 'Identifiant de l\'utilisateur',
    example: 'user-uuid',
  })
  @Column()
  userId: string;

  @ApiProperty({
    description: 'Observations supplémentaires',
    example: 'Patient allergique, vérifier attentivement',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  observations?: string;

  @ApiProperty({
    description: 'Date du mouvement',
    example: '2024-01-01T10:30:00Z',
  })
  @CreateDateColumn()
  createdAt: Date;
}
