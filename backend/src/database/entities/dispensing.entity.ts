import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Patient } from './patient.entity';
import { Prescription } from './prescription.entity';
import { Medication } from './medication.entity';
import { Pharmacy } from './pharmacy.entity';

export enum DispensingStatus {
  PENDING = 'PENDING',
  PREPARING = 'PREPARING',
  READY = 'READY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export enum DispensingMethod {
  NFC = 'NFC',
  ID_CARD = 'ID_CARD',
  PRESCRIPTION_CODE = 'PRESCRIPTION_CODE',
  MANUAL = 'MANUAL',
}

@Entity('dispensings')
@Index(['pharmacyId'])
@Index(['patientId'])
@Index(['prescriptionId'])
@Index(['status'])
export class Dispensing {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  pharmacyId: string;

  @ManyToOne(() => Pharmacy)
  @JoinColumn({ name: 'pharmacyId' })
  pharmacy: Pharmacy;

  @Column({ type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column({ type: 'uuid', nullable: true })
  prescriptionId: string;

  @ManyToOne(() => Prescription)
  @JoinColumn({ name: 'prescriptionId' })
  prescription: Prescription;

  @Column({ type: 'enum', enum: DispensingStatus, default: DispensingStatus.PENDING })
  status: DispensingStatus;

  @Column({ type: 'enum', enum: DispensingMethod })
  method: DispensingMethod;

  @Column({ type: 'varchar', length: 100, nullable: true })
  nfcCardId: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  prescriptionCode: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'timestamp', nullable: true })
  preparedAt: Date;

  @Column({ type: 'uuid', nullable: true })
  preparedById: string;

  @Column({ type: 'timestamp', nullable: true })
  deliveredAt: Date;

  @Column({ type: 'uuid', nullable: true })
  deliveredById: string;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt: Date;

  @Column({ type: 'uuid', nullable: true })
  cancelledById: string;

  @Column({ type: 'text', nullable: true })
  cancellationReason: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('dispensing_items')
@Index(['dispensingId'])
export class DispensingItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  dispensingId: string;

  @ManyToOne(() => Dispensing)
  @JoinColumn({ name: 'dispensingId' })
  dispensing: Dispensing;

  @Column({ type: 'uuid' })
  medicationId: string;

  @ManyToOne(() => Medication)
  @JoinColumn({ name: 'medicationId' })
  medication: Medication;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  dosage: string;

  @Column({ type: 'text', nullable: true })
  instructions: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  batchNumber: string;

  @Column({ type: 'date', nullable: true })
  expiryDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  unitPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  totalPrice: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
