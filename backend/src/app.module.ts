import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService, registerAs } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';
import { WinstonModule } from 'nest-winston';

import { DatabaseModule } from './database/database.module';
import { SecurityModule } from './security/security.module';
import { ValidationModule } from './validation/validation.module';
import { MessagingModule } from './messaging/messaging.module';
import { NFCModule } from './nfc/nfc.module';
import { FileStorageModule } from './file-storage/file-storage.module';
import { NotificationsLibModule } from './notifications-lib/notifications-lib.module';
import { CommonModule } from './common/common.module';

// Modules d'application (microservices)
import { LaboratoryModule } from './apps/laboratory/laboratory.module';
import { NotificationsServiceModule } from './apps/notifications-service/notifications-service.module';
import { AnalyticsModule } from './apps/analytics/analytics.module';
import { FunctionalApiModule } from './functional-api/functional-api.module';

// Configuration du logger
import { createLoggerOptions } from './common/logger';

const isProduction = () => process.env.NODE_ENV === 'production';

const requireInProduction = (name: string, fallback?: string): string => {
  const value = process.env[name] || fallback;

  if (isProduction() && !process.env[name]) {
    throw new Error(`Missing required production environment variable: ${name}`);
  }

  return value;
};

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      load: [
        // Configuration de la base de données
        registerAs('database', () => ({
            type: 'postgres',
            url: process.env.DATABASE_URL,
            host: process.env.DATABASE_HOST || 'localhost',
            port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
            username: process.env.DATABASE_USER || 'postgres',
            password: requireInProduction('DATABASE_PASSWORD', 'postgres_dev_password'),
            database: process.env.DATABASE_NAME || 'e_sante_dev',
            entities: [__dirname + '/**/*.entity{.ts,.js}'],
            synchronize: process.env.NODE_ENV === 'development',
            logging: process.env.NODE_ENV === 'development',
            ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
        })),
        // Configuration MongoDB
        registerAs('mongodb', () => ({
            uri: process.env.MONGODB_URL || 'mongodb://localhost:27017/e_sante_dev',
            useNewUrlParser: true,
            useUnifiedTopology: true,
        })),
        // Configuration Redis
        registerAs('redis', () => ({
            url: process.env.REDIS_URL,
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT, 10) || 6379,
            password: process.env.REDIS_PASSWORD,
            db: parseInt(process.env.REDIS_DB, 10) || 0,
        })),
        // Configuration JWT
        registerAs('jwt', () => ({
            secret: requireInProduction('JWT_SECRET'),
            expiresIn: process.env.JWT_EXPIRES_IN || '15m',
            refreshSecret: requireInProduction('JWT_REFRESH_SECRET'),
            refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
        })),
        // Configuration MFA
        registerAs('mfa', () => ({
            issuer: process.env.MFA_ISSUER || 'E-Santé Niger',
            secretLength: 32,
            digits: 6,
            window: 1,
        })),
        // Configuration NFC
        registerAs('nfc', () => ({
            encryptionKey: requireInProduction('NFC_ENCRYPTION_KEY', 'your-nfc-encryption-key-32-chars'),
            cardIssuer: process.env.NFC_CARD_ISSUER || 'E-Santé Niger',
            dataTTL: parseInt(process.env.NFC_DATA_TTL, 10) || 365 * 24 * 60 * 60, // 1 an
        })),
        // Configuration Email
        registerAs('email', () => ({
            host: process.env.SMTP_HOST || 'localhost',
            port: parseInt(process.env.SMTP_PORT, 10) || 1025,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
              user: process.env.SMTP_USER || '',
              pass: process.env.SMTP_PASSWORD || '',
            },
            from: process.env.SMTP_FROM || 'noreply@e-sante-niger.ne',
        })),
        // Configuration SMS
        registerAs('sms', () => ({
            apiKey: process.env.SMS_API_KEY || '',
            apiUrl: process.env.SMS_API_URL || '',
            sender: process.env.SMS_SENDER || 'E-Sante',
        })),
        // Configuration MinIO
        registerAs('minio', () => ({
            endPoint: process.env.MINIO_ENDPOINT || 'localhost',
            port: parseInt(process.env.MINIO_PORT, 10) || 9000,
            useSSL: process.env.MINIO_USE_SSL === 'true',
            accessKey: requireInProduction('MINIO_ACCESS_KEY', 'minioadmin'),
            secretKey: requireInProduction('MINIO_SECRET_KEY', 'minio_dev_password'),
            bucket: process.env.MINIO_BUCKET || 'e-sante-files',
        })),
        // Configuration Firebase
        registerAs('firebase', () => ({
            projectId: process.env.FIREBASE_PROJECT_ID || '',
            privateKey: process.env.FIREBASE_PRIVATE_KEY || '',
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
        })),
        // Configuration Application
        registerAs('app', () => ({
            name: process.env.APP_NAME || 'E-Santé Niger',
            url: process.env.APP_URL || 'http://localhost:3000',
            apiUrl: process.env.API_URL || 'http://localhost:3001',
            frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
            environment: process.env.NODE_ENV || 'development',
            port: parseInt(process.env.PORT, 10) || 3001,
        })),
        // Configuration Sécurité
        registerAs('security', () => ({
            bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || 12,
            sessionTimeout: parseInt(process.env.SESSION_TIMEOUT, 10) || 15 * 60, // 15 minutes
            maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS, 10) || 5,
            loginAttemptTimeout: parseInt(process.env.LOGIN_ATTEMPT_TIMEOUT, 10) || 15 * 60, // 15 minutes
            passwordMinLength: parseInt(process.env.PASSWORD_MIN_LENGTH, 10) || 14,
            passwordMaxLength: parseInt(process.env.PASSWORD_MAX_LENGTH, 10) || 128,
            mfaCodeLength: parseInt(process.env.MFA_CODE_LENGTH, 10) || 6,
            mfaCodeTTL: parseInt(process.env.MFA_CODE_TTL, 10) || 30, // 30 secondes
            rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 minutes
            rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
            maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10 * 1024 * 1024, // 10MB
            allowedFileTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || [
              'image/jpeg',
              'image/png',
              'application/pdf',
              'image/gif',
              'image/webp',
            ],
        })),
      ],
    }),

    // Modules globaux
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        ...config.get('database'),
        autoLoadEntities: true,
        keepConnectionAlive: true,
        retryAttempts: 3,
        retryDelay: 3000,
      }),
      inject: [ConfigService],
      name: 'default',
    }),

    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        redis: {
          url: config.get('redis.url'),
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

    ScheduleModule.forRoot(),

    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get('security.rateLimitWindowMs'),
          limit: config.get('security.rateLimitMaxRequests'),
        },
      ],
      inject: [ConfigService],
    }),

    WinstonModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => createLoggerOptions(),
      inject: [ConfigService],
    }),

    // Modules de la bibliothèque
    DatabaseModule,
    SecurityModule,
    ValidationModule,
    MessagingModule,
    NFCModule,
    FileStorageModule,
    NotificationsLibModule,
    CommonModule,

    // Modules d'application
    FunctionalApiModule,
    AnalyticsModule,
    LaboratoryModule,
    NotificationsServiceModule,
  ],
  providers: [
    // Services globaux
    ConfigService,
  ],
  exports: [
    // Export des modules pour utilisation dans d'autres modules
    DatabaseModule,
    SecurityModule,
    ValidationModule,
    MessagingModule,
    NFCModule,
    FileStorageModule,
    NotificationsLibModule,
    CommonModule,
  ],
})
export class AppModule {}
