import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, ManyToMany, JoinTable } from 'typeorm';
import { Medication } from './medication.entity';

export enum InteractionSeverity {
  MINOR = 'MINOR',
  MODERATE = 'MODERATE',
  MAJOR = 'MAJOR',
  CONTRAINDICATED = 'CONTRAINDICATED',
}

export enum InteractionType {
  DRUG_DRUG = 'DRUG_DRUG',
  DRUG_FOOD = 'DRUG_FOOD',
  DRUG_DISEASE = 'DRUG_DISEASE',
  DRUG_ALCOHOL = 'DRUG_ALCOHOL',
}

@Entity('drug_interactions')
@Index(['medication1Id'])
@Index(['medication2Id'])
export class DrugInteraction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  medication1Id: string;

  @Column({ type: 'uuid' })
  medication2Id: string;

  @Column({ type: 'enum', enum: InteractionType, default: InteractionType.DRUG_DRUG })
  type: InteractionType;

  @Column({ type: 'enum', enum: InteractionSeverity })
  severity: InteractionSeverity;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  mechanism: string;

  @Column({ type: 'text', nullable: true })
  clinicalEffects: string;

  @Column({ type: 'text', nullable: true })
  management: string;

  @Column({ type: 'text', nullable: true })
  alternativeMedications: string;

  @Column({ type: 'text', nullable: true })
  references: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
