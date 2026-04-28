import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  ManyToOne, 
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsDate, IsNumber } from 'class-validator';

import { Patient } from './patient.entity';
import { User } from './user.entity';
import { Appointment } from './appointment.entity';

/**
 * Entité représentant un fichier uploadé dans le système
 * Cette entité gère tous les types de fichiers (documents médicaux, images, etc.)
 */
@Entity('file_uploads')
export class FileUpload {
  @ApiProperty({
    description: 'ID unique du fichier',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Nom original du fichier',
    example: 'radiologie_thorax_2024.jpg',
    maxLength: 255,
  })
  @Column({ name: 'original_name', type: 'varchar', length: 255 })
  originalName: string;

  @ApiProperty({
    description: 'Nom du fichier sur le système',
    example: 'f8a7b6c5d4e3f2a1b9c8d7e6f5a4b3c2.jpg',
    maxLength: 255,
  })
  @Column({ name: 'filename', type: 'varchar', length: 255 })
  filename: string;

  @ApiProperty({
    description: 'Chemin du fichier',
    example: '/uploads/patients/123/f8a7b6c5d4e3f2a1b9c8d7e6f5a4b3c2.jpg',
    maxLength: 500,
  })
  @Column({ name: 'file_path', type: 'varchar', length: 500 })
  filePath: string;

  @ApiProperty({
    description: 'Type MIME du fichier',
    example: 'image/jpeg',
    maxLength: 100,
  })
  @Column({ name: 'mime_type', type: 'varchar', length: 100 })
  mimeType: string;

  @ApiProperty({
    description: 'Taille du fichier en octets',
    example: 2048576,
  })
  @Column({ name: 'file_size', type: 'bigint' })
  fileSize: number;

  @ApiProperty({
    description: 'Type de fichier',
    enum: ['MEDICAL_RECORD', 'PRESCRIPTION', 'LAB_RESULT', 'IMAGING', 'ID_DOCUMENT', 'CONSENT_FORM', 'OTHER'],
    example: 'IMAGING',
  })
  @Column({ 
    name: 'file_type', 
    type: 'enum', 
    enum: ['MEDICAL_RECORD', 'PRESCRIPTION', 'LAB_RESULT', 'IMAGING', 'ID_DOCUMENT', 'CONSENT_FORM', 'OTHER'],
  })
  fileType: 'MEDICAL_RECORD' | 'PRESCRIPTION' | 'LAB_RESULT' | 'IMAGING' | 'ID_DOCUMENT' | 'CONSENT_FORM' | 'OTHER';

  @ApiProperty({
    description: 'Catégorie du fichier',
    enum: ['PATIENT', 'APPOINTMENT', 'PRESCRIPTION', 'SYSTEM', 'USER'],
    example: 'PATIENT',
  })
  @Column({ 
    name: 'category', 
    type: 'enum', 
    enum: ['PATIENT', 'APPOINTMENT', 'PRESCRIPTION', 'SYSTEM', 'USER'],
  })
  category: 'PATIENT' | 'APPOINTMENT' | 'PRESCRIPTION' | 'SYSTEM' | 'USER';

  @ApiProperty({
    description: 'Description du fichier',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'description', type: 'text', nullable: true })
  description?: string;

  @ApiProperty({
    description: 'Tags du fichier',
    type: [String],
    required: false,
  })
  @Column({ 
    name: 'tags', 
    type: 'json', 
    nullable: true,
  })
  tags?: string[];

  @ApiProperty({
    description: 'Statut du fichier',
    enum: ['UPLOADING', 'PROCESSING', 'COMPLETED', 'FAILED', 'DELETED'],
    default: 'PROCESSING',
    example: 'COMPLETED',
  })
  @Column({ 
    name: 'status', 
    type: 'enum', 
    enum: ['UPLOADING', 'PROCESSING', 'COMPLETED', 'FAILED', 'DELETED'],
    default: 'PROCESSING',
  })
  status: 'UPLOADING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'DELETED';

  @ApiProperty({
    description: 'URL d\'accès au fichier',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'access_url', type: 'varchar', length: 500, nullable: true })
  accessUrl?: string;

  @ApiProperty({
    description: 'URL de téléchargement',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'download_url', type: 'varchar', length: 500, nullable: true })
  downloadUrl?: string;

  @ApiProperty({
    description: 'URL de prévisualisation',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'preview_url', type: 'varchar', length: 500, nullable: true })
  previewUrl?: string;

  @ApiProperty({
    description: 'Indicateur de fichier public',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'is_public', 
    type: 'boolean', 
    default: false,
  })
  isPublic: boolean;

  @ApiProperty({
    description: 'Indicateur de fichier chiffré',
    default: false,
    example: false,
  })
  @Column({ 
    name: 'is_encrypted', 
    type: 'boolean', 
    default: false,
  })
  isEncrypted: boolean;

  @ApiProperty({
    description: 'Clé de chiffrement',
    required: false,
    maxLength: 500,
  })
  @Column({ name: 'encryption_key', type: 'varchar', length: 500, nullable: true })
  encryptionKey?: string;

  @ApiProperty({
    description: 'Hash du fichier pour vérification d\'intégrité',
    required: false,
    maxLength: 128,
  })
  @Column({ name: 'file_hash', type: 'varchar', length: 128, nullable: true })
  fileHash?: string;

  @ApiProperty({
    description: 'Date d\'expiration du fichier',
    required: false,
  })
  @Column({ name: 'expiry_date', type: 'timestamp', nullable: true })
  expiryDate?: Date;

  @ApiProperty({
    description: 'Nombre de téléchargements',
    default: 0,
    example: 5,
  })
  @Column({ 
    name: 'download_count', 
    type: 'int', 
    default: 0,
  })
  downloadCount: number;

  @ApiProperty({
    description: 'Date du dernier téléchargement',
    required: false,
  })
  @Column({ name: 'last_downloaded_at', type: 'timestamp', nullable: true })
  lastDownloadedAt?: Date;

  @ApiProperty({
    description: 'ID du patient associé',
    required: false,
  })
  @Column({ name: 'patient_id', type: 'uuid', nullable: true })
  patientId?: string;

  @ManyToOne(() => Patient, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient?: Patient;

  @ApiProperty({
    description: 'ID du rendez-vous associé',
    required: false,
  })
  @Column({ name: 'appointment_id', type: 'uuid', nullable: true })
  appointmentId?: string;

  @ManyToOne(() => Appointment, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'appointment_id' })
  appointment?: Appointment;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a uploadé le fichier',
  })
  @Column({ name: 'uploaded_by', type: 'uuid', nullable: true })
  uploadedBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'uploaded_by' })
  uploader?: User;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a créé le fichier',
  })
  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator?: User;

  @ApiProperty({
    description: 'ID de l\'utilisateur qui a mis à jour le fichier',
  })
  @Column({ name: 'updated_by', type: 'uuid', nullable: true })
  updatedBy?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'updated_by' })
  updater?: User;

  @ApiProperty({
    description: 'Date de création',
    example: '2024-01-15T10:30:00Z',
  })
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @ApiProperty({
    description: 'Date de mise à jour',
    example: '2024-01-15T10:30:00Z',
  })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Propriétés virtuelles
  @ApiProperty({
    description: 'Taille du fichier formatée',
    required: false,
    example: '2.0 MB',
  })
  get formattedFileSize(): string {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let size = this.fileSize;
    let unitIndex = 0;
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }
    
    return `${size.toFixed(1)} ${units[unitIndex]}`;
  }

  @ApiProperty({
    description: 'Extension du fichier',
    required: false,
    example: 'jpg',
  })
  get fileExtension(): string {
    return this.originalName.split('.').pop()?.toLowerCase() || '';
  }

  @ApiProperty({
    description: 'Indique si c\'est une image',
    example: true,
  })
  get isImage(): boolean {
    const imageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
    return imageTypes.includes(this.mimeType);
  }

  @ApiProperty({
    description: 'Indique si c\'est un document PDF',
    example: false,
  })
  get isPdf(): boolean {
    return this.mimeType === 'application/pdf';
  }

  @ApiProperty({
    description: 'Indique si le fichier est expiré',
    example: false,
  })
  get isExpired(): boolean {
    if (!this.expiryDate) return false;
    return this.expiryDate < new Date();
  }

  @ApiProperty({
    description: 'Indique si le fichier est accessible',
    example: true,
  })
  get isAccessible(): boolean {
    return this.status === 'COMPLETED' && 
           !this.isExpired && 
           !this.isDeleted;
  }

  @ApiProperty({
    description: 'Type de fichier formaté',
    required: false,
    example: 'Imagerie médicale',
  })
  get formattedFileType(): string {
    const typeMap = {
      'MEDICAL_RECORD': 'Dossier médical',
      'PRESCRIPTION': 'Prescription',
      'LAB_RESULT': 'Résultat de laboratoire',
      'IMAGING': 'Imagerie médicale',
      'ID_DOCUMENT': 'Document d\'identité',
      'CONSENT_FORM': 'Formulaire de consentement',
      'OTHER': 'Autre',
    };
    return typeMap[this.fileType] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Statut formaté',
    required: false,
    example: 'Terminé',
  })
  get formattedStatus(): string {
    const statusMap = {
      'UPLOADING': 'Téléchargement en cours',
      'PROCESSING': 'Traitement en cours',
      'COMPLETED': 'Terminé',
      'FAILED': 'Échoué',
      'DELETED': 'Supprimé',
    };
    return statusMap[this.status] || 'Inconnu';
  }

  @ApiProperty({
    description: 'Indique si le fichier est supprimé',
    example: false,
  })
  get isDeleted(): boolean {
    return this.status === 'DELETED';
  }

  // Méthodes utilitaires
  canBeDownloaded(): boolean {
    return this.isAccessible && !this.isDeleted;
  }

  canBePreviewed(): boolean {
    return this.isAccessible && 
           this.isImage && 
           this.previewUrl;
  }

  canBeShared(): boolean {
    return this.isAccessible && 
           !this.isEncrypted && 
           (this.isPublic || this.category === 'PATIENT');
  }

  markAsDownloaded(): void {
    this.downloadCount += 1;
    this.lastDownloadedAt = new Date();
  }

  markAsCompleted(accessUrl?: string, downloadUrl?: string, previewUrl?: string): void {
    this.status = 'COMPLETED';
    if (accessUrl) this.accessUrl = accessUrl;
    if (downloadUrl) this.downloadUrl = downloadUrl;
    if (previewUrl) this.previewUrl = previewUrl;
  }

  markAsFailed(reason?: string): void {
    this.status = 'FAILED';
    if (reason) this.description = reason;
  }

  markAsDeleted(deletedBy?: string): void {
    this.status = 'DELETED';
    this.updatedBy = deletedBy;
  }

  setExpiryDate(daysFromNow: number): void {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysFromNow);
    this.expiryDate = expiryDate;
  }

  addTag(tag: string): void {
    if (!this.tags) {
      this.tags = [];
    }
    if (!this.tags.includes(tag)) {
      this.tags.push(tag);
    }
  }

  removeTag(tag: string): void {
    if (this.tags) {
      this.tags = this.tags.filter(t => t !== tag);
    }
  }

  // Validation
  validate(): string[] {
    const errors: string[] = [];

    if (!this.originalName || this.originalName.trim().length === 0) {
      errors.push('Le nom original du fichier est requis');
    }

    if (!this.filename || this.filename.trim().length === 0) {
      errors.push('Le nom du fichier est requis');
    }

    if (!this.filePath || this.filePath.trim().length === 0) {
      errors.push('Le chemin du fichier est requis');
    }

    if (!this.mimeType || this.mimeType.trim().length === 0) {
      errors.push('Le type MIME est requis');
    }

    if (!this.fileSize || this.fileSize <= 0) {
      errors.push('La taille du fichier doit être positive');
    }

    if (this.fileSize > 100 * 1024 * 1024) { // 100MB
      errors.push('La taille du fichier ne peut pas dépasser 100MB');
    }

    if (!this.fileType) {
      errors.push('Le type de fichier est requis');
    }

    if (!this.category) {
      errors.push('La catégorie du fichier est requise');
    }

    if (this.expiryDate && this.expiryDate <= new Date()) {
      errors.push('La date d\'expiration doit être dans le futur');
    }

    if (this.downloadCount < 0) {
      errors.push('Le nombre de téléchargements ne peut pas être négatif');
    }

    return errors;
  }

  // Sérialisation
  toJSON(): Partial<FileUpload> {
    const { 
      creator, 
      updater, 
      uploader,
      patient,
      appointment,
      encryptionKey,
      fileHash,
      ...rest 
    } = this;
    
    return {
      ...rest,
      creator: creator ? {
        id: creator.id,
        firstName: creator.firstName,
        lastName: creator.lastName,
        email: creator.email,
      } : null,
      updater: updater ? {
        id: updater.id,
        firstName: updater.firstName,
        lastName: updater.lastName,
        email: updater.email,
      } : null,
      uploader: uploader ? {
        id: uploader.id,
        firstName: uploader.firstName,
        lastName: uploader.lastName,
        email: uploader.email,
      } : null,
      patient: patient ? {
        id: patient.id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        email: patient.email,
      } : null,
      appointment: appointment ? {
        id: appointment.id,
        scheduledDate: appointment.scheduledDate,
        status: appointment.status,
      } : null,
    };
  }

  // Méthodes de recherche statiques
  static findByPatientId(patientId: string): Promise<FileUpload[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByAppointmentId(appointmentId: string): Promise<FileUpload[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findByFileType(fileType: string): Promise<FileUpload[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findExpired(): Promise<FileUpload[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  static findLargeFiles(minSize: number): Promise<FileUpload[]> {
    // Implémenter la logique de recherche
    return Promise.resolve([]);
  }

  // Export/Import
  static toExportFormat(files: FileUpload[]): any[] {
    return files.map(file => ({
      originalName: file.originalName,
      filename: file.filename,
      mimeType: file.mimeType,
      fileSize: file.fileSize,
      fileType: file.fileType,
      category: file.category,
      description: file.description,
      tags: file.tags,
      status: file.status,
      isPublic: file.isPublic,
      isEncrypted: file.isEncrypted,
      expiryDate: file.expiryDate,
      downloadCount: file.downloadCount,
      createdAt: file.createdAt,
    }));
  }

  static fromImportFormat(data: any): FileUpload {
    const file = new FileUpload();
    file.originalName = data.originalName;
    file.filename = data.filename;
    file.filePath = data.filePath || `/uploads/${data.filename}`;
    file.mimeType = data.mimeType;
    file.fileSize = data.fileSize;
    file.fileType = data.fileType;
    file.category = data.category;
    file.description = data.description;
    file.tags = data.tags || [];
    file.status = data.status || 'PROCESSING';
    file.isPublic = data.isPublic || false;
    file.isEncrypted = data.isEncrypted || false;
    file.expiryDate = data.expiryDate ? new Date(data.expiryDate) : null;
    file.downloadCount = data.downloadCount || 0;
    return file;
  }
}
