import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Medication } from './medication.entity';
import { Pharmacy } from './pharmacy.entity';

export enum StockStatus {
  IN_STOCK = 'IN_STOCK',
  LOW_STOCK = 'LOW_STOCK',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
  EXPIRED = 'EXPIRED',
  DISCONTINUED = 'DISCONTINUED',
}

export enum StockMovementType {
  INCOMING = 'INCOMING',
  OUTGOING = 'OUTGOING',
  ADJUSTMENT = 'ADJUSTMENT',
  RETURN = 'RETURN',
  EXPIRED = 'EXPIRED',
  TRANSFER = 'TRANSFER',
}

@Entity('inventory')
@Index(['pharmacyId', 'medicationId'], { unique: true })
export class Inventory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  pharmacyId: string;

  @ManyToOne(() => Pharmacy)
  @JoinColumn({ name: 'pharmacyId' })
  pharmacy: Pharmacy;

  @Column({ type: 'uuid' })
  medicationId: string;

  @ManyToOne(() => Medication)
  @JoinColumn({ name: 'medicationId' })
  medication: Medication;

  @Column({ type: 'int', default: 0 })
  quantity: number;

  @Column({ type: 'int', default: 0 })
  reservedQuantity: number;

  @Column({ type: 'int', default: 0 })
  availableQuantity: number;

  @Column({ type: 'enum', enum: StockStatus, default: StockStatus.IN_STOCK })
  status: StockStatus;

  @Column({ type: 'int', default: 10 })
  minStockLevel: number;

  @Column({ type: 'int', default: 100 })
  maxStockLevel: number;

  @Column({ type: 'int', default: 50 })
  reorderPoint: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  batchNumber: string;

  @Column({ type: 'date', nullable: true })
  expiryDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  unitCost: number;

  @Column({ type: 'varchar', length: 200, nullable: true })
  supplier: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  storageLocation: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'timestamp', nullable: true })
  lastStockCheckAt: Date;

  @Column({ type: 'uuid', nullable: true })
  lastStockCheckById: string;

  @Column({ type: 'boolean', default: false })
  lowStockAlertSent: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('stock_movements')
@Index(['pharmacyId'])
@Index(['medicationId'])
@Index(['createdAt'])
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  pharmacyId: string;

  @Column({ type: 'uuid' })
  medicationId: string;

  @Column({ type: 'enum', enum: StockMovementType })
  type: StockMovementType;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'int' })
  previousQuantity: number;

  @Column({ type: 'int' })
  newQuantity: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  batchNumber: string;

  @Column({ type: 'date', nullable: true })
  expiryDate: Date;

  @Column({ type: 'text', nullable: true })
  reason: string;

  @Column({ type: 'uuid', nullable: true })
  referenceId: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  referenceType: string;

  @Column({ type: 'uuid' })
  performedById: string;

  @CreateDateColumn()
  createdAt: Date;
}
