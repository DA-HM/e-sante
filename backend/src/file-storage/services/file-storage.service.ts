import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import * as path from 'path';

export interface FileUploadResult {
  key: string;
  url: string;
  mimeType: string;
  size: number;
  originalName: string;
}

export interface FileMetadata {
  filename: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  uploadedAt: Date;
  entityType?: string;
  entityId?: string;
}

@Injectable()
export class FileStorageService {
  private readonly logger = new Logger(FileStorageService.name);

  constructor(private readonly configService: ConfigService) {}

  async uploadFile(
    file: Buffer,
    originalName: string,
    mimeType: string,
    uploadedBy: string,
    metadata?: Record<string, any>,
  ): Promise<FileUploadResult> {
    if (!this.isAllowedMimeType(mimeType)) {
      throw new BadRequestException(`Type de fichier non autorisé: ${mimeType}`);
    }

    const maxSize = this.configService.get<number>('MAX_FILE_SIZE', 10 * 1024 * 1024); // 10MB default
    if (file.length > maxSize) {
      throw new BadRequestException(`Fichier trop volumineux. Taille maximale: ${maxSize / 1024 / 1024}MB`);
    }

    const key = this.generateFileKey(originalName, uploadedBy);
    const bucket = this.configService.get<string>('MINIO_BUCKET', 'e-sante-files');

    this.logger.log(`Uploading file: ${key} (${file.length} bytes)`);

    // Implementation would use MinIO/AWS S3 SDK here
    // For now, this is a placeholder

    return {
      key,
      url: `${this.configService.get('MINIO_ENDPOINT')}/${bucket}/${key}`,
      mimeType,
      size: file.length,
      originalName,
    };
  }

  async uploadPdf(
    pdfBuffer: Buffer,
    filename: string,
    uploadedBy: string,
    metadata?: Record<string, any>,
  ): Promise<FileUploadResult> {
    return this.uploadFile(pdfBuffer, filename, 'application/pdf', uploadedBy, metadata);
  }

  async uploadImage(
    imageBuffer: Buffer,
    filename: string,
    uploadedBy: string,
    metadata?: Record<string, any>,
  ): Promise<FileUploadResult> {
    const mimeType = this.getImageMimeType(filename);
    return this.uploadFile(imageBuffer, filename, mimeType, uploadedBy, metadata);
  }

  async deleteFile(key: string): Promise<void> {
    this.logger.log(`Deleting file: ${key}`);
    // Implementation would delete from MinIO/AWS S3
  }

  async getFileUrl(key: string, expirySeconds: number = 3600): Promise<string> {
    // Implementation would generate signed URL
    const bucket = this.configService.get<string>('MINIO_BUCKET', 'e-sante-files');
    return `${this.configService.get('MINIO_ENDPOINT')}/${bucket}/${key}`;
  }

  async downloadFile(key: string): Promise<Buffer> {
    this.logger.log(`Downloading file: ${key}`);
    // Implementation would download from MinIO/AWS S3
    return Buffer.from([]);
  }

  private generateFileKey(originalName: string, uploadedBy: string): string {
    const timestamp = Date.now();
    const random = crypto.randomBytes(8).toString('hex');
    const ext = path.extname(originalName).toLowerCase();
    return `${uploadedBy}/${timestamp}-${random}${ext}`;
  }

  private isAllowedMimeType(mimeType: string): boolean {
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/gif',
      'text/plain',
      'application/json',
      'application/xml',
      'text/csv',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];
    return allowedTypes.includes(mimeType);
  }

  private getImageMimeType(filename: string): string {
    const ext = path.extname(filename).toLowerCase();
    switch (ext) {
      case '.jpg':
      case '.jpeg':
        return 'image/jpeg';
      case '.png':
        return 'image/png';
      case '.gif':
        return 'image/gif';
      case '.webp':
        return 'image/webp';
      default:
        return 'application/octet-stream';
    }
  }

  sanitizeFilename(filename: string): string {
    return filename
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .replace(/_{2,}/g, '_')
      .substring(0, 255);
  }
}
