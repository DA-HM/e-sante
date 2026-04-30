import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, OneToMany } from 'typeorm';
import { PatientAllergy } from './patient-allergy.entity';
import { MedicalHistory } from './medical-history.entity';

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export enum BloodType {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
}

@Entity('patients')
@Index(['email'], { unique: true })
@Index(['nin'], { unique: true, where: "\"nin\" IS NOT NULL" })
export class Patient {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'date' })
  dateOfBirth: Date;

  @Column({ type: 'enum', enum: Gender })
  gender: Gender;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @Column({ type: 'varchar', length: 20 })
  phoneNumber: string;

  @Column({ type: 'varchar', length: 50, nullable: true, unique: true })
  nin: string; // Numéro d'Identification Nationale

  @Column({ type: 'varchar', length: 255 })
  address: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  emergencyContactName: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  emergencyContactPhone: string;

  @Column({ type: 'enum', enum: BloodType, nullable: true })
  bloodType: BloodType;

  @Column({ type: 'text', nullable: true })
  allergies: string;

  @Column({ type: 'text', nullable: true })
  chronicConditions: string;

  @Column({ type: 'varchar', length: 50, nullable: true, unique: true })
  nfcCardId: string;

  @Column({ type: 'varchar', length: 32, nullable: true })
  nfcPinHash: string;

  @Column({ type: 'boolean', default: true })
  nfcEnabled: boolean;

  @Column({ type: 'timestamp', nullable: true })
  nfcActivatedAt: Date;

  @Column({ type: 'uuid', nullable: true })
  primaryPhysicianId: string;

  @Column({ type: 'uuid', nullable: true })
  userAccountId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => PatientAllergy, allergy => allergy.patient)
  allergiesDetails: PatientAllergy[];

  @OneToMany(() => MedicalHistory, history => history.patient)
  medicalHistory: MedicalHistory[];
}
