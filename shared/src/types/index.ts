export enum UserRole {
  PATIENT = 'PATIENT',
  MEDICIN = 'MEDICIN',
  PHARMACIEN = 'PHARMACIEN',
  LABORANTIN = 'LABORANTIN',
  ADMIN_CENTRE = 'ADMIN_CENTRE',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  SUSPENDED = 'SUSPENDED',
  DELETED = 'DELETED',
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export enum BloodType {
  A_POSITIVE = 'A_POSITIVE',
  A_NEGATIVE = 'A_NEGATIVE',
  B_POSITIVE = 'B_POSITIVE',
  B_NEGATIVE = 'B_NEGATIVE',
  O_POSITIVE = 'O_POSITIVE',
  O_NEGATIVE = 'O_NEGATIVE',
  AB_POSITIVE = 'AB_POSITIVE',
  AB_NEGATIVE = 'AB_NEGATIVE',
}

export enum AppointmentStatus {
  SCHEDULED = 'SCHEDULED',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
  NO_SHOW = 'NO_SHOW',
}

export enum PrescriptionStatus {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  EXPIRED = 'EXPIRED',
  CANCELLED = 'CANCELLED',
}

export enum LabResultStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  REVIEWED = 'REVIEWED',
}

export enum AllergySeverity {
  MILD = 'MILD',
  MODERATE = 'MODERATE',
  SEVERE = 'SEVERE',
}

export enum HealthCenterType {
  HOSPITAL = 'HOSPITAL',
  CLINIC = 'CLINIC',
  PHARMACY = 'PHARMACY',
  LABORATORY = 'LABORATORY',
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  role: UserRole;
  isActive: boolean;
  emailVerified: boolean;
  mfaEnabled: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Patient {
  id: string;
  userId?: string;
  nfcCardId?: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  gender: Gender;
  bloodType?: BloodType;
  phone?: string;
  email?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PatientAllergy {
  id: string;
  patientId: string;
  allergen: string;
  severity: AllergySeverity;
  reaction?: string;
  createdAt: Date;
}

export interface MedicalHistory {
  id: string;
  patientId: string;
  condition: string;
  diagnosisDate?: Date;
  status: 'ACTIVE' | 'RESOLVED' | 'CHRONIC';
  notes?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface HealthCenter {
  id: string;
  name: string;
  address: string;
  phone?: string;
  email?: string;
  type: HealthCenterType;
  isActive: boolean;
  createdAt: Date;
}

export interface Appointment {
  id: string;
  patientId: string;
  practitionerId: string;
  healthCenterId: string;
  appointmentType: string;
  scheduledStart: Date;
  scheduledEnd: Date;
  status: AppointmentStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Prescription {
  id: string;
  patientId: string;
  practitionerId: string;
  prescriptionNumber: string;
  issuedAt: Date;
  isActive: boolean;
  expiresAt?: Date;
  notes?: string;
}

export interface PrescriptionMedication {
  id: string;
  prescriptionId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: number;
  instructions?: string;
  createdAt: Date;
}

export interface PharmacyInventory {
  id: string;
  healthCenterId: string;
  medicationName: string;
  genericName?: string;
  currentStock: number;
  minStockLevel: number;
  unit: string;
  expiryDate?: Date;
  batchNumber?: string;
  supplier?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MedicationDispensation {
  id: string;
  prescriptionId: string;
  patientId: string;
  pharmacistId: string;
  healthCenterId: string;
  medicationName: string;
  quantityDispensed: number;
  nfcCardUsed: boolean;
  dispensedAt: Date;
  notes?: string;
}

export interface LabResult {
  id: string;
  patientId: string;
  testType: string;
  testName: string;
  resultValue: string;
  resultUnit?: string;
  referenceRange?: string;
  status: LabResultStatus;
  performedBy?: string;
  performedAt?: Date;
  reviewedBy?: string;
  reviewedAt?: Date;
  notes?: string;
  createdAt: Date;
}

export interface AuditLog {
  id: string;
  userId?: string;
  patientId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  oldValues?: any;
  newValues?: any;
  timestamp: Date;
}

export interface NfcCard {
  cardId: string;
  patientId: string;
  encryptedData: string;
  isActive: boolean;
  issuedAt: Date;
  expiresAt?: Date;
  lastUsedAt?: Date;
}

export interface NotificationData {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  channels: ('EMAIL' | 'SMS' | 'PUSH')[];
  status: 'PENDING' | 'SENT' | 'FAILED';
  sentAt?: Date;
  createdAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    timestamp: string;
    requestId: string;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchParams extends PaginationParams {
  query?: string;
  filters?: Record<string, any>;
}

export interface FileUpload {
  id: string;
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
  uploadedBy: string;
  createdAt: Date;
}

export interface AnalyticsMetrics {
  totalPatients: number;
  newPatients: number;
  totalAppointments: number;
  completedAppointments: number;
  totalPrescriptions: number;
  activePrescriptions: number;
  appointmentCompletionRate: number;
  prescriptionRate: number;
}

export interface HealthAlert {
  id: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  title: string;
  message: string;
  details?: any;
  recommendation?: string;
  createdAt: Date;
  resolvedAt?: Date;
}
