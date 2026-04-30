import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToOne, JoinColumn } from 'typeorm';
import { Patient } from './patient.entity';

export enum MedicalHistoryType {
  DIAGNOSIS = 'DIAGNOSIS',
  SURGERY = 'SURGERY',
  HOSPITALIZATION = 'HOSPITALIZATION',
  TREATMENT = 'TREATMENT',
  ALLERGY = 'ALLERGY',
  FAMILY_HISTORY = 'FAMILY_HISTORY',
  SOCIAL_HISTORY = 'SOCIAL_HISTORY',
  IMMUNIZATION = 'IMMUNIZATION',
}

@Entity('medical_history')
@Index(['patientId'])
@Index(['type'])
export class MedicalHistory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, patient => patient.id)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column({ type: 'enum', enum: MedicalHistoryType })
  type: MedicalHistoryType;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'date', nullable: true })
  date: Date;

  @Column({ type: 'varchar', length: 100, nullable: true })
  icd10Code: string;

  @Column({ type: 'text', nullable: true })
  icd10Description: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  severity: string;

  @Column({ type: 'text', nullable: true })
  treatment: string;

  @Column({ type: 'text', nullable: true })
  outcome: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  providerName: string;

  @Column({ type: 'uuid', nullable: true })
  providerId: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  facility: string;

  @Column({ type: 'boolean', default: false })
  isOngoing: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
