import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bull';

// Entities PostgreSQL
import { User } from './entities/user.entity';
import { Patient } from './entities/patient.entity';
import { PatientAllergy } from './entities/patient-allergy.entity';
import { MedicalHistory } from './entities/medical-history.entity';
import { HealthCenter } from './entities/health-center.entity';
import { Appointment } from './entities/appointment.entity';
import { Prescription } from './entities/prescription.entity';
import { PrescriptionMedication } from './entities/prescription-medication.entity';
import { PharmacyInventory } from './entities/pharmacy-inventory.entity';
import { MedicationDispensation } from './entities/medication-dispensation.entity';
import { LabResult } from './entities/lab-result.entity';
import { AuditLog } from './entities/audit-log.entity';
import { NfcCard } from './entities/nfc-card.entity';
import { Notification } from './entities/notification.entity';
import { FileUpload } from './entities/file-upload.entity';
import { HealthAlert } from './entities/health-alert.entity';

// MongoDB Schemas
import { AnalyticsEvent } from './schemas/analytics-event.schema';
import { LogEntry } from './schemas/log-entry.schema';
import { CacheEntry } from './schemas/cache-entry.schema';

// Services
import { UserService } from './services/user.service';
import { PatientService } from './services/patient.service';
import { AppointmentService } from './services/appointment.service';
import { PrescriptionService } from './services/prescription.service';
import { PharmacyService } from './services/pharmacy.service';
import { LaboratoryService } from './services/laboratory.service';
import { AuditLogService } from './services/audit-log.service';
import { NfcCardService } from './services/nfc-card.service';
import { FileUploadService } from './services/file-upload.service';
import { AnalyticsService } from './services/analytics.service';
import { CacheService } from './services/cache.service';

// Repositories
import { UserRepository } from './repositories/user.repository';
import { PatientRepository } from './repositories/patient.repository';
import { AppointmentRepository } from './repositories/appointment.repository';
import { PrescriptionRepository } from './repositories/prescription.repository';
import { PharmacyInventoryRepository } from './repositories/pharmacy-inventory.repository';
import { LabResultRepository } from './repositories/lab-result.repository';

// Queues
import { EmailQueue } from './queues/email.queue';
import { SmsQueue } from './queues/sms.queue';
import { PushNotificationQueue } from './queues/push-notification.queue';
import { AnalyticsQueue } from './queues/analytics.queue';
import { ReportQueue } from './queues/report.queue';

@Module({
  imports: [
    // PostgreSQL Module
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        ...config.get('database'),
        entities: [
          User,
          Patient,
          PatientAllergy,
          MedicalHistory,
          HealthCenter,
          Appointment,
          Prescription,
          PrescriptionMedication,
          PharmacyInventory,
          MedicationDispensation,
          LabResult,
          AuditLog,
          NfcCard,
          Notification,
          FileUpload,
          HealthAlert,
        ],
        synchronize: config.get('NODE_ENV') === 'development',
        logging: config.get('NODE_ENV') === 'development',
        migrations: ['dist/migrations/*.js'],
        migrationsRun: config.get('NODE_ENV') === 'production',
        retryAttempts: 3,
        retryDelay: 3000,
        connectionTimeout: 30000,
        queryTimeout: 30000,
      }),
      inject: [ConfigService],
      name: 'default',
    }),

    // MongoDB Module
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => config.get('mongodb'),
      inject: [ConfigService],
    }),

    // Bull Queues Module
    BullModule.registerQueueAsync({
      name: 'email',
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('redis.host'),
          port: config.get('redis.port'),
          password: config.get('redis.password'),
          db: config.get('redis.db'),
        },
        defaultJobOptions: {
          removeOnComplete: true,
          removeOnFail: false,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      }),
      inject: [ConfigService],
    }),

    BullModule.registerQueueAsync({
      name: 'sms',
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('redis.host'),
          port: config.get('redis.port'),
          password: config.get('redis.password'),
          db: config.get('redis.db'),
        },
        defaultJobOptions: {
          removeOnComplete: true,
          removeOnFail: false,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      }),
      inject: [ConfigService],
    }),

    BullModule.registerQueueAsync({
      name: 'push-notification',
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('redis.host'),
          port: config.get('redis.port'),
          password: config.get('redis.password'),
          db: config.get('redis.db'),
        },
        defaultJobOptions: {
          removeOnComplete: true,
          removeOnFail: false,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      }),
      inject: [ConfigService],
    }),

    BullModule.registerQueueAsync({
      name: 'analytics',
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('redis.host'),
          port: config.get('redis.port'),
          password: config.get('redis.password'),
          db: config.get('redis.db'),
        },
        defaultJobOptions: {
          removeOnComplete: true,
          removeOnFail: false,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      }),
      inject: [ConfigService],
    }),

    BullModule.registerQueueAsync({
      name: 'reports',
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('redis.host'),
          port: config.get('redis.port'),
          password: config.get('redis.password'),
          db: config.get('redis.db'),
        },
        defaultJobOptions: {
          removeOnComplete: true,
          removeOnFail: false,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
        },
      }),
      inject: [ConfigService],
    }),

    // Entity Modules
    TypeOrmModule.forFeature([
      User,
      Patient,
      PatientAllergy,
      MedicalHistory,
      HealthCenter,
      Appointment,
      Prescription,
      PrescriptionMedication,
      PharmacyInventory,
      MedicationDispensation,
      LabResult,
      AuditLog,
      NfcCard,
      Notification,
      FileUpload,
      HealthAlert,
    ]),

    // MongoDB Schema Modules
    MongooseModule.forFeature([
      AnalyticsEvent,
      LogEntry,
      CacheEntry,
    ]),
  ],
  providers: [
    // Services
    UserService,
    PatientService,
    AppointmentService,
    PrescriptionService,
    PharmacyService,
    LaboratoryService,
    AuditLogService,
    NfcCardService,
    FileUploadService,
    AnalyticsService,
    CacheService,

    // Repositories
    UserRepository,
    PatientRepository,
    AppointmentRepository,
    PrescriptionRepository,
    PharmacyInventoryRepository,
    LabResultRepository,

    // Queue Processors
    EmailQueue,
    SmsQueue,
    PushNotificationQueue,
    AnalyticsQueue,
    ReportQueue,

    // Config Service
    ConfigService,
  ],
  exports: [
    // Services
    UserService,
    PatientService,
    AppointmentService,
    PrescriptionService,
    PharmacyService,
    LaboratoryService,
    AuditLogService,
    NfcCardService,
    FileUploadService,
    AnalyticsService,
    CacheService,

    // Repositories
    UserRepository,
    PatientRepository,
    AppointmentRepository,
    PrescriptionRepository,
    PharmacyInventoryRepository,
    LabResultRepository,

    // TypeOrmModule for direct repository access
    TypeOrmModule,
    MongooseModule,
  ],
})
export class DatabaseModule {}
