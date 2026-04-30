import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

export enum MedicationCategory {
  ANTIBIOTIC = 'ANTIBIOTIC',
  ANALGESIC = 'ANALGESIC',
  ANTI_INFLAMMATORY = 'ANTI_INFLAMMATORY',
  CARDIOVASCULAR = 'CARDIOVASCULAR',
  RESPIRATORY = 'RESPIRATORY',
  GASTROINTESTINAL = 'GASTROINTESTINAL',
  ENDOCRINE = 'ENDOCRINE',
  NEUROLOGICAL = 'NEUROLOGICAL',
  PSYCHIATRIC = 'PSYCHIATRIC',
  ONCOLOGY = 'ONCOLOGY',
  VACCINE = 'VACCINE',
  VITAMIN = 'VITAMIN',
  OTHER = 'OTHER',
}

export enum DosageUnit {
  MG = 'MG',
  G = 'G',
  ML = 'ML',
  IU = 'IU',
  TABLET = 'TABLET',
  CAPSULE = 'CAPSULE',
  DROPS = 'DROPS',
  PATCH = 'PATCH',
  INHALATION = 'INHALATION',
  SUPPOSITORY = 'SUPPOSITORY',
  SYRINGE = 'SYRINGE',
}

export enum MedicationStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DISCONTINUED = 'DISCONTINUED',
}

@Entity('medications')
@Index(['name'])
@Index(['code'])
@Index(['category'])
export class Medication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  genericName: string;

  @Column({ type: 'varchar', length: 50, nullable: true, unique: true })
  code: string;

  @Column({ type: 'enum', enum: MedicationCategory, default: MedicationCategory.OTHER })
  category: MedicationCategory;

  @Column({ type: 'enum', enum: MedicationStatus, default: MedicationStatus.ACTIVE })
  status: MedicationStatus;

  @Column({ type: 'varchar', length: 100 })
  dosage: string;

  @Column({ type: 'enum', enum: DosageUnit })
  dosageUnit: DosageUnit;

  @Column({ type: 'varchar', length: 200, nullable: true })
  form: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  indications: string;

  @Column({ type: 'text', nullable: true })
  contraindications: string;

  @Column({ type: 'text', nullable: true })
  sideEffects: string;

  @Column({ type: 'text', nullable: true })
  interactions: string;

  @Column({ type: 'text', nullable: true })
  warnings: string;

  @Column({ type: 'text', nullable: true })
  storageInstructions: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  manufacturer: string;

  @Column({ type: 'boolean', default: false })
  requiresPrescription: boolean;

  @Column({ type: 'boolean', default: false })
  isControlled: boolean;

  @Column({ type: 'varchar', length: 20, nullable: true })
  controlledSchedule: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
