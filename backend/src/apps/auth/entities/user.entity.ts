import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';

export enum UserRole {
  PATIENT = 'patient',
  DOCTOR = 'doctor', 
  PHARMACIST = 'pharmacist',
  LAB_TECHNICIAN = 'lab_technician',
  ADMIN = 'admin',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude()
  password: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.PATIENT,
  })
  role: UserRole;

  @Column({ nullable: true })
  specialization?: string;

  @Column({ default: false })
  isActive: boolean;

  @Column({ nullable: true })
  @Exclude()
  refreshToken?: string;

  @Column({ nullable: true })
  @Exclude()
  passwordResetToken?: string;

  @Column({ nullable: true, type: 'timestamp' })
  @Exclude()
  passwordResetExpires?: Date;

  @Column({ nullable: true })
  @Exclude()
  emailVerificationToken?: string;

  @Column({ nullable: true, type: 'timestamp' })
  emailVerifiedAt?: Date;

  @Column({ nullable: true, type: 'timestamp' })
  lastLoginAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  avatar?: string;

  @Column({ nullable: true })
  dateOfBirth?: Date;

  @Column({ nullable: true })
  gender?: 'male' | 'female' | 'other';

  @Column({ nullable: true })
  bloodType?: string;

  @Column('simple-array', { nullable: true })
  allergies?: string[];

  @Column('simple-array', { nullable: true })
  chronicDiseases?: string[];

  @Column({ type: 'json', nullable: true })
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };

  @Column({ default: false })
  isEmailVerified: boolean;

  @Column({ default: false })
  isPhoneVerified: boolean;

  @Column({ nullable: true })
  @Exclude()
  twoFactorSecret?: string;

  @Column({ default: false })
  isTwoFactorEnabled: boolean;

  @Column({ nullable: true })
  lastPasswordChange?: Date;

  @Column({ default: 0 })
  failedLoginAttempts: number;

  @Column({ nullable: true, type: 'timestamp' })
  lockedUntil?: Date;

  @Column({ default: true })
  receiveEmailNotifications: boolean;

  @Column({ default: true })
  receiveSmsNotifications: boolean;

  @Column({ nullable: true })
  timezone?: string;

  @Column({ nullable: true })
  language?: string;

  @Column({ nullable: true })
  address?: string;

  @Column({ nullable: true })
  city?: string;

  @Column({ nullable: true })
  country?: string;

  @Column({ nullable: true })
  postalCode?: string;

  @Column({ nullable: true })
  profession?: string;

  @Column({ nullable: true })
  workplace?: string;

  @Column({ nullable: true })
  licenseNumber?: string;

  @Column({ nullable: true, type: 'timestamp' })
  licenseExpiryDate?: Date;

  @Column({ nullable: true })
  specializations?: string[];

  @Column({ nullable: true })
  education?: string;

  @Column({ nullable: true })
  experience?: string;

  @Column({ nullable: true })
  bio?: string;

  @Column({ nullable: true })
  website?: string;

  @Column({ nullable: true })
  linkedin?: string;

  @Column({ nullable: true })
  twitter?: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column({ nullable: true })
  verificationDocument?: string;

  @Column({ nullable: true, type: 'timestamp' })
  verifiedAt?: Date;

  @Column({ nullable: true })
  notes?: string;

  @Column({ nullable: true })
  preferences?: {
    theme: 'light' | 'dark' | 'auto';
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      sms: boolean;
      push: boolean;
    };
  };

  @Column({ nullable: true })
  metadata?: Record<string, any>;

  @Column({ default: false })
  isDeleted: boolean;

  @Column({ nullable: true, type: 'timestamp' })
  deletedAt?: Date;

  @Column({ nullable: true })
  deletedBy?: string;

  @Column({ nullable: true, type: 'timestamp' })
  archivedAt?: Date;

  @Column({ default: false })
  isArchived: boolean;
}
