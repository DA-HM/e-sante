import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Patient } from './patient.entity';

export enum LabResultStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  VERIFIED = 'VERIFIED',
  CANCELLED = 'CANCELLED',
}

export enum TestCategory {
  BLOOD = 'BLOOD',
  URINE = 'URINE',
  IMAGING = 'IMAGING',
  MICROBIOLOGY = 'MICROBIOLOGY',
  PATHOLOGY = 'PATHOLOGY',
  GENETIC = 'GENETIC',
  OTHER = 'OTHER',
}

@Entity('lab_results')
@Index(['patientId'])
@Index(['status'])
@Index(['requestedAt'])
export class LabResult {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, patient => patient.id)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column({ type: 'uuid' })
  requestedById: string;

  @Column({ type: 'uuid', nullable: true })
  performedById: string;

  @Column({ type: 'varchar', length: 200 })
  testName: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  testCode: string;

  @Column({ type: 'enum', enum: TestCategory, default: TestCategory.OTHER })
  category: TestCategory;

  @Column({ type: 'enum', enum: LabResultStatus, default: LabResultStatus.PENDING })
  status: LabResultStatus;

  @Column({ type: 'text', nullable: true })
  result: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  resultValue: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  referenceRange: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  unit: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  interpretation: string;

  @Column({ type: 'text', nullable: true })
  comments: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  attachmentUrl: string;

  @Column({ type: 'boolean', default: false })
  isAbnormal: boolean;

  @Column({ type: 'boolean', default: false })
  isCritical: boolean;

  @Column({ type: 'timestamp' })
  requestedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  verifiedAt: Date;

  @Column({ type: 'uuid', nullable: true })
  verifiedById: string;

  @Column({ type: 'boolean', default: false })
  patientNotified: boolean;

  @Column({ type: 'timestamp', nullable: true })
  patientNotifiedAt: Date;

  @Column({ type: 'boolean', default: false })
  doctorNotified: boolean;

  @Column({ type: 'timestamp', nullable: true })
  doctorNotifiedAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
