import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, Index, Unique } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsDateString, IsOptional, IsBoolean, IsInt } from 'class-validator';
import { Gender, BloodType } from '@e-sante/shared';
import { PatientAllergy } from './patient-allergy.entity';
import { MedicalHistory } from './medical-history.entity';
import { Appointment } from './appointment.entity';
import { Prescription } from './prescription.entity';
import { LabResult } from './lab-result.entity';
import { NfcCard } from './nfc-card.entity';
import { FileUpload } from './file-upload.entity';
import { AuditLog } from './audit-log.entity';

@Entity('patients')
@Index(['firstName', 'lastName'])
@Index(['dateOfBirth'])
@Index(['nfcCardId'])
export class Patient {
  @ApiProperty({
    description: 'ID unique du patient',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'ID de l\'utilisateur associé (optionnel)',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @Column({ nullable: true })
  @IsOptional()
  userId?: string;

  @ApiPropertyOptional({
    description: 'ID de la carte NFC associée (optionnel)',
    example: 'NFC-ABC123-XYZ789',
  })
  @Column({ nullable: true, unique: true, length: 50 })
  @IsOptional()
  @IsString()
  nfcCardId?: string;

  @ApiProperty({
    description: 'Prénom du patient',
    example: 'Aminata',
  })
  @Column({ length: 100 })
  @IsString()
  firstName: string;

  @ApiProperty({
    description: 'Nom de famille du patient',
    example: 'Diallo',
  })
  @Column({ length: 100 })
  @IsString()
  lastName: string;

  @ApiProperty({
    description: 'Date de naissance du patient',
    example: '1985-03-15',
  })
  @Column({ type: 'date' })
  @IsDateString()
  dateOfBirth: Date;

  @ApiProperty({
    description: 'Genre du patient',
    enum: Gender,
    example: Gender.FEMALE,
  })
  @Column({
    type: 'enum',
    enum: Gender,
  })
  @IsEnum(Gender)
  gender: Gender;

  @ApiPropertyOptional({
    description: 'Groupe sanguin du patient',
    enum: BloodType,
    example: BloodType.O_POSITIVE,
  })
  @Column({
    type: 'enum',
    enum: BloodType,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(BloodType)
  bloodType?: BloodType;

  @ApiPropertyOptional({
    description: 'Numéro de téléphone du patient',
    example: '+227 20 30 40 50',
  })
  @Column({ length: 20, nullable: true })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    description: 'Adresse email du patient',
    example: 'aminata.diallo@email.com',
  })
  @Column({ length: 255, nullable: true, unique: true })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({
    description: 'Adresse du patient',
    example: 'Niamey, Niger',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: 'Nom du contact d\'urgence',
    example: 'Moussa Diallo',
  })
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @IsString()
  emergencyContactName?: string;

  @ApiPropertyOptional({
    description: 'Téléphone du contact d\'urgence',
    example: '+227 20 31 42 53',
  })
  @Column({ length: 20, nullable: true })
  @IsOptional()
  @IsString()
  emergencyContactPhone?: string;

  @ApiPropertyOptional({
    description: 'Relation avec le contact d\'urgence',
    example: 'Père',
  })
  @Column({ length: 50, nullable: true })
  @IsOptional()
  @IsString()
  emergencyContactRelation?: string;

  @ApiPropertyOptional({
    description: 'Numéro national d\'identification',
    example: '123456789',
  })
  @Column({ length: 20, nullable: true, unique: true })
  @IsOptional()
  @IsString()
  nationalId?: string;

  @ApiPropertyOptional({
    description: 'Profession du patient',
    example: 'Enseignant',
  })
  @Column({ length: 100, nullable: true })
  @IsOptional()
  @IsString()
  profession?: string;

  @ApiPropertyOptional({
    description: 'Statut matrimonial du patient',
    example: 'Marié(e)',
  })
  @Column({ length: 50, nullable: true })
  @IsOptional()
  @IsString()
  maritalStatus?: string;

  @ApiPropertyOptional({
    description: 'Indique si le patient est actif dans le système',
    example: true,
  })
  @Column({ default: true })
  @IsBoolean()
  isActive: boolean;

  @ApiPropertyOptional({
    description: 'Notes additionnelles sur le patient',
    example: 'Patient avec hypertension contrôlée',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    description: 'Indicateur de risque du patient',
    example: 'MODERATE',
  })
  @Column({ length: 20, nullable: true })
  @IsOptional()
  @IsString()
  riskIndicator?: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

  @ApiPropertyOptional({
    description: 'Préférences de notification du patient',
    example: { email: true, sms: true, push: false },
  })
  @Column({ type: 'json', nullable: true })
  @IsOptional()
  notificationPreferences?: {
    email: boolean;
    sms: boolean;
    push: boolean;
  };

  @ApiPropertyOptional({
    description: 'Indique si le patient a consenti au traitement des données',
    example: true,
  })
  @Column({ default: false })
  @IsBoolean()
  dataProcessingConsent: boolean;

  @ApiPropertyOptional({
    description: 'Date du consentement au traitement des données',
    example: '2024-01-15T10:30:00Z',
  })
  @Column({ type: 'timestamp with time zone', nullable: true })
  @IsOptional()
  @IsDateString()
  dataProcessingConsentAt?: Date;

  @ApiProperty({
    description: 'Date de création du dossier patient',
    example: '2024-01-15T10:30:00Z',
  })
  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @ApiProperty({
    description: 'Date de dernière mise à jour du dossier patient',
    example: '2024-01-15T10:30:00Z',
  })
  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;

  // Relations
  @OneToMany(() => PatientAllergy, allergy => allergy.patient, { cascade: true })
  allergies: PatientAllergy[];

  @OneToMany(() => MedicalHistory, medicalHistory => medicalHistory.patient, { cascade: true })
  medicalHistory: MedicalHistory[];

  @OneToMany(() => Appointment, appointment => appointment.patient)
  appointments: Appointment[];

  @OneToMany(() => Prescription, prescription => prescription.patient)
  prescriptions: Prescription[];

  @OneToMany(() => LabResult, labResult => labResult.patient)
  labResults: LabResult[];

  @OneToMany(() => NfcCard, nfcCard => nfcCard.patient)
  nfcCards: NfcCard[];

  @OneToMany(() => FileUpload, fileUpload => fileUpload.patient)
  files: FileUpload[];

  @OneToMany(() => AuditLog, auditLog => auditLog.patient)
  auditLogs: AuditLog[];

  // Virtual properties
  @ApiProperty({
    description: 'Nom complet du patient',
    example: 'Aminata Diallo',
  })
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  @ApiProperty({
    description: 'Âge actuel du patient',
    example: 38,
  })
  get age(): number {
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

  @ApiProperty({
    description: 'Âge en années et mois',
    example: '38 ans 2 mois',
  })
  get ageInYearsAndMonths(): string {
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();
    
    if (today.getDate() < birthDate.getDate()) {
      months--;
    }
    
    if (months < 0) {
      years--;
      months += 12;
    }
    
    return `${years} ans${months > 0 ? ` ${months} mois` : ''}`;
  }

  @ApiProperty({
    description: 'Groupe sanguin formaté',
    example: 'O+',
  })
  get formattedBloodType(): string {
    if (!this.bloodType) return null;
    
    const bloodTypeMap = {
      'A_POSITIVE': 'A+',
      'A_NEGATIVE': 'A-',
      'B_POSITIVE': 'B+',
      'B_NEGATIVE': 'B-',
      'O_POSITIVE': 'O+',
      'O_NEGATIVE': 'O-',
      'AB_POSITIVE': 'AB+',
      'AB_NEGATIVE': 'AB-',
    };
    
    return bloodTypeMap[this.bloodType];
  }

  @ApiProperty({
    description: 'Genre formaté',
    example: 'Femme',
  })
  get formattedGender(): string {
    const genderMap = {
      'MALE': 'Homme',
      'FEMALE': 'Femme',
      'OTHER': 'Autre',
    };
    
    return genderMap[this.gender];
  }

  @ApiProperty({
    description: 'Indique si le patient est un adulte',
    example: true,
  })
  get isAdult(): boolean {
    return this.age >= 18;
  }

  @ApiProperty({
    description: 'Indique si le patient est un enfant',
    example: false,
  })
  get isChild(): boolean {
    return this.age < 18;
  }

  @ApiProperty({
    description: 'Indique si le patient est une personne âgée',
    example: false,
  })
  get isElderly(): boolean {
    return this.age >= 65;
  }

  @ApiProperty({
    description: 'Indicateur de risque formaté',
    example: 'Modéré',
  })
  get formattedRiskIndicator(): string {
    const riskMap = {
      'LOW': 'Faible',
      'MODERATE': 'Modéré',
      'HIGH': 'Élevé',
      'CRITICAL': 'Critique',
    };
    
    return this.riskIndicator ? riskMap[this.riskIndicator] : null;
  }

  // Utility methods
  hasAllergy(allergen: string): boolean {
    return this.allergies?.some(allergy => 
      allergy.allergen.toLowerCase() === allergen.toLowerCase()
    ) || false;
  }

  hasChronicCondition(condition: string): boolean {
    return this.medicalHistory?.some(history => 
      history.status === 'CHRONIC' && 
      history.condition.toLowerCase() === condition.toLowerCase()
    ) || false;
  }

  hasActivePrescription(): boolean {
    return this.prescriptions?.some(prescription => 
      prescription.isActive && prescription.expiresAt && prescription.expiresAt > new Date()
    ) || false;
  }

  getActivePrescriptions(): Prescription[] {
    return this.prescriptions?.filter(prescription => 
      prescription.isActive && prescription.expiresAt && prescription.expiresAt > new Date()
    ) || [];
  }

  getUpcomingAppointments(): Appointment[] {
    return this.appointments?.filter(appointment => 
      appointment.scheduledStart > new Date() && 
      ['SCHEDULED', 'CONFIRMED'].includes(appointment.status)
    ) || [];
  }

  getRecentLabResults(days: number = 30): LabResult[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return this.labResults?.filter(result => 
      result.performedAt && result.performedAt >= cutoffDate
    ) || [];
  }

  // Validation methods
  isValidPhoneNumber(phone: string): boolean {
    const nigerianPhoneRegex = /^(\+227)?[0-9]{8}$/;
    return nigerianPhoneRegex.test(phone);
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isValidNationalId(nationalId: string): boolean {
    return nationalId && nationalId.length >= 8 && nationalId.length <= 20;
  }

  // Privacy methods
  getPublicInfo() {
    return {
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      fullName: this.fullName,
      age: this.age,
      bloodType: this.formattedBloodType,
      gender: this.formattedGender,
      emergencyContactName: this.emergencyContactName,
      emergencyContactPhone: this.emergencyContactPhone,
      emergencyContactRelation: this.emergencyContactRelation,
    };
  }

  getMedicalInfo() {
    return {
      ...this.getPublicInfo(),
      dateOfBirth: this.dateOfBirth,
      allergies: this.allergies?.map(allergy => ({
        allergen: allergy.allergen,
        severity: allergy.severity,
        reaction: allergy.reaction,
      })) || [],
      medicalHistory: this.medicalHistory?.map(history => ({
        condition: history.condition,
        diagnosisDate: history.diagnosisDate,
        status: history.status,
        notes: history.notes,
      })) || [],
      riskIndicator: this.riskIndicator,
      formattedRiskIndicator: this.formattedRiskIndicator,
    };
  }

  toJSON() {
    const { 
      notificationPreferences,
      dataProcessingConsent,
      dataProcessingConsentAt,
      ...rest 
    } = this;
    return rest;
  }
}
