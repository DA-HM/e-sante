import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn, Index, Unique } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, IsEnum, IsOptional, IsDateString, IsBoolean } from 'class-validator';
import { UserRole } from '@e-sante/shared';
import { HealthCenter } from './health-center.entity';
import { Patient } from './patient.entity';
import { AuditLog } from './audit-log.entity';
import { NfcCard } from './nfc-card.entity';
import { Notification } from './notification.entity';
import { Appointment } from './appointment.entity';
import { Prescription } from './prescription.entity';

@Entity('users')
@Index(['email'])
@Index(['phone'])
export class User {
  @ApiProperty({
    description: 'ID unique de l\'utilisateur',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Adresse email de l\'utilisateur',
    example: 'user@example.com',
  })
  @Column({ unique: true, length: 255 })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Mot de passe hashé de l\'utilisateur',
    example: '$2b$12$hashedPassword...',
  })
  @Column({ length: 255, select: false })
  password: string;

  @ApiProperty({
    description: 'Prénom de l\'utilisateur',
    example: 'Aminata',
  })
  @Column({ length: 100 })
  @IsString()
  firstName: string;

  @ApiProperty({
    description: 'Nom de famille de l\'utilisateur',
    example: 'Diallo',
  })
  @Column({ length: 100 })
  @IsString()
  lastName: string;

  @ApiPropertyOptional({
    description: 'Numéro de téléphone de l\'utilisateur',
    example: '+227 20 30 40 50',
  })
  @Column({ length: 20, nullable: true })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    description: 'Rôle de l\'utilisateur dans le système',
    enum: UserRole,
    example: UserRole.MEDICIN,
  })
  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.PATIENT,
  })
  @IsEnum(UserRole)
  role: UserRole;

  @ApiProperty({
    description: 'Indique si l\'utilisateur est actif',
    example: true,
  })
  @Column({ default: true })
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({
    description: 'Indique si l\'email de l\'utilisateur a été vérifié',
    example: true,
  })
  @Column({ default: false })
  @IsBoolean()
  emailVerified: boolean;

  @ApiProperty({
    description: 'Indique si l\'authentification à deux facteurs est activée',
    example: false,
  })
  @Column({ default: false })
  @IsBoolean()
  mfaEnabled: boolean;

  @ApiPropertyOptional({
    description: 'Secret pour l\'authentification à deux facteurs',
    example: 'JBSWY3DPEHPK3PXP',
  })
  @Column({ length: 32, nullable: true, select: false })
  @IsOptional()
  @IsString()
  mfaSecret?: string;

  @ApiPropertyOptional({
    description: 'URL de l\'avatar de l\'utilisateur',
    example: 'https://example.com/avatar.jpg',
  })
  @Column({ length: 500, nullable: true })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional({
    description: 'URL de la photo de profil de l\'utilisateur',
    example: 'https://example.com/profile.jpg',
  })
  @Column({ length: 500, nullable: true })
  @IsOptional()
  @IsString()
  profilePicture?: string;

  @ApiPropertyOptional({
    description: 'Langue préférée de l\'utilisateur',
    example: 'fr',
  })
  @Column({ length: 10, default: 'fr' })
  @IsOptional()
  @IsString()
  preferredLanguage?: string;

  @ApiPropertyOptional({
    description: 'Fuseau horaire de l\'utilisateur',
    example: 'Africa/Niamey',
  })
  @Column({ length: 50, default: 'Africa/Niamey' })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiPropertyOptional({
    description: 'Date de dernière connexion de l\'utilisateur',
    example: '2024-01-15T10:30:00Z',
  })
  @Column({ type: 'timestamp with time zone', nullable: true })
  @IsOptional()
  @IsDateString()
  lastLoginAt?: Date;

  @ApiPropertyOptional({
    description: 'Adresse IP de la dernière connexion',
    example: '192.168.1.1',
  })
  @Column({ length: 45, nullable: true })
  @IsOptional()
  @IsString()
  lastLoginIp?: string;

  @ApiPropertyOptional({
    description: 'User Agent de la dernière connexion',
    example: 'Mozilla/5.0...',
  })
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  @IsString()
  lastLoginUserAgent?: string;

  @ApiPropertyOptional({
    description: 'Nombre de tentatives de connexion échouées',
    example: 0,
  })
  @Column({ default: 0 })
  @IsOptional()
  failedLoginAttempts?: number;

  @ApiPropertyOptional({
    description: 'Date de verrouillage du compte après tentatives échouées',
    example: '2024-01-15T10:30:00Z',
  })
  @Column({ type: 'timestamp with time zone', nullable: true })
  @IsOptional()
  @IsDateString()
  lockedUntil?: Date;

  @ApiPropertyOptional({
    description: 'Token de rafraîchissement',
    example: 'eyJhbGciOiJIUzI1NiIs...',
  })
  @Column({ length: 500, nullable: true, select: false })
  @IsOptional()
  @IsString()
  refreshToken?: string;

  @ApiPropertyOptional({
    description: 'Date d\'expiration du token de rafraîchissement',
    example: '2024-01-22T10:30:00Z',
  })
  @Column({ type: 'timestamp with time zone', nullable: true })
  @IsOptional()
  @IsDateString()
  refreshTokenExpiresAt?: Date;

  @ApiPropertyOptional({
    description: 'Token de réinitialisation de mot de passe',
    example: 'abc123def456',
  })
  @Column({ length: 255, nullable: true, select: false })
  @IsOptional()
  @IsString()
  passwordResetToken?: string;

  @ApiPropertyOptional({
    description: 'Date d\'expiration du token de réinitialisation',
    example: '2024-01-16T10:30:00Z',
  })
  @Column({ type: 'timestamp with time zone', nullable: true })
  @IsOptional()
  @IsDateString()
  passwordResetTokenExpiresAt?: Date;

  @ApiPropertyOptional({
    description: 'Date de vérification de l\'email',
    example: '2024-01-15T10:30:00Z',
  })
  @Column({ type: 'timestamp with time zone', nullable: true })
  @IsOptional()
  @IsDateString()
  emailVerifiedAt?: Date;

  @ApiProperty({
    description: 'Date de création du compte',
    example: '2024-01-15T10:30:00Z',
  })
  @CreateDateColumn({ type: 'timestamp with time zone' })
  createdAt: Date;

  @ApiProperty({
    description: 'Date de dernière mise à jour du compte',
    example: '2024-01-15T10:30:00Z',
  })
  @UpdateDateColumn({ type: 'timestamp with time zone' })
  updatedAt: Date;

  // Relations
  @ManyToOne(() => HealthCenter, { nullable: true })
  @JoinColumn({ name: 'healthCenterId' })
  healthCenter?: HealthCenter;

  @OneToMany(() => Patient, patient => patient.user)
  patients: Patient[];

  @OneToMany(() => Appointment, appointment => appointment.practitioner)
  appointments: Appointment[];

  @OneToMany(() => Prescription, prescription => prescription.practitioner)
  prescriptions: Prescription[];

  @OneToMany(() => AuditLog, auditLog => auditLog.user)
  auditLogs: AuditLog[];

  @OneToMany(() => NfcCard, nfcCard => nfcCard.user)
  nfcCards: NfcCard[];

  @OneToMany(() => Notification, notification => notification.user)
  notifications: Notification[];

  // Virtual properties
  @ApiProperty({
    description: 'Nom complet de l\'utilisateur',
    example: 'Aminata Diallo',
  })
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  @ApiProperty({
    description: 'Indique si le compte est verrouillé',
    example: false,
  })
  get isLocked(): boolean {
    return this.lockedUntil ? this.lockedUntil > new Date() : false;
  }

  @ApiProperty({
    description: 'Indique si le mot de passe doit être changé',
    example: false,
  })
  get mustChangePassword(): boolean {
    // Logique pour déterminer si le mot de passe doit être changé
    // Par exemple: si le mot de passe n'a pas été changé depuis 90 jours
    return false;
  }

  @ApiProperty({
    description: 'Indique si le compte est complet et actif',
    example: true,
  })
  get isFullyActive(): boolean {
    return this.isActive && this.emailVerified;
  }

  @ApiProperty({
    description: 'Nombre de jours depuis la dernière connexion',
    example: 5,
  })
  get daysSinceLastLogin(): number {
    if (!this.lastLoginAt) return -1;
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - this.lastLoginAt.getTime());
    return Math.ceil(diffTime / (1000 * 3600 * 24));
  }

  // Méthodes utilitaires
  hasPermission(permission: string): boolean {
    // Logique de vérification des permissions basée sur le rôle
    // À implémenter selon les besoins RBAC
    return true;
  }

  canAccessResource(resource: string, action: string): boolean {
    // Logique de vérification d'accès aux ressources
    // À implémenter selon les besoins RBAC
    return this.isActive && this.emailVerified;
  }

  isPatient(): boolean {
    return this.role === UserRole.PATIENT;
  }

  isMedicin(): boolean {
    return this.role === UserRole.MEDICIN;
  }

  isPharmacien(): boolean {
    return this.role === UserRole.PHARMACIEN;
  }

  isLaborantin(): boolean {
    return this.role === UserRole.LABORANTIN;
  }

  isAdminCentre(): boolean {
    return this.role === UserRole.ADMIN_CENTRE;
  }

  isSuperAdmin(): boolean {
    return this.role === UserRole.SUPER_ADMIN;
  }

  isHealthcareProfessional(): boolean {
    return [
      UserRole.MEDICIN,
      UserRole.PHARMACIEN,
      UserRole.LABORANTIN,
    ].includes(this.role);
  }

  isAdmin(): boolean {
    return [
      UserRole.ADMIN_CENTRE,
      UserRole.SUPER_ADMIN,
    ].includes(this.role);
  }

  // Méthodes de sécurité
  incrementFailedLoginAttempts(): void {
    this.failedLoginAttempts = (this.failedLoginAttempts || 0) + 1;
    if (this.failedLoginAttempts >= 5) {
      this.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    }
  }

  resetFailedLoginAttempts(): void {
    this.failedLoginAttempts = 0;
    this.lockedUntil = null;
  }

  generatePasswordResetToken(): string {
    // Générer un token aléatoire sécurisé
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    for (let i = 0; i < 32; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.passwordResetToken = token;
    this.passwordResetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 heure
    return token;
  }

  clearPasswordResetToken(): void {
    this.passwordResetToken = null;
    this.passwordResetTokenExpiresAt = null;
  }

  isPasswordResetTokenValid(token: string): boolean {
    return (
      this.passwordResetToken === token &&
      this.passwordResetTokenExpiresAt &&
      this.passwordResetTokenExpiresAt > new Date()
    );
  }

  toJSON() {
    const { 
      password, 
      mfaSecret, 
      refreshToken, 
      passwordResetToken,
      ...rest 
    } = this;
    return rest;
  }
}
