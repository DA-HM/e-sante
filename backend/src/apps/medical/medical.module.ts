import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ThrottlerModule } from '@nestjs/throttler';

// Modules de la bibliothèque
import { DatabaseModule } from '../../database/database.module';
import { SecurityModule } from '../../security/security.module';
import { ValidationModule } from '../../validation/validation.module';
import { MessagingModule } from '../../messaging/messaging.module';
import { NotificationsLibModule } from '../../notifications-lib/notifications-lib.module';

// Controllers
import { PatientController } from './controllers/patient.controller';
import { AppointmentController } from './controllers/appointment.controller';
import { PrescriptionController } from './controllers/prescription.controller';
import { MedicalRecordController } from './controllers/medical-record.controller';
import { VitalSignsController } from './controllers/vital-signs.controller';

// Services
import { PatientService } from './services/patient.service';
import { AppointmentService } from './services/appointment.service';
import { PrescriptionService } from './services/prescription.service';
import { MedicalRecordService } from './services/medical-record.service';
import { VitalSignsService } from './services/vital-signs.service';
import { MedicalHistoryService } from './services/medical-history.service';
import { AllergyService } from './services/allergy.service';

// Guards
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@e-sante/shared';

// DTOs
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { SearchPatientDto } from './dto/search-patient.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import { UpdatePrescriptionDto } from './dto/update-prescription.dto';
import { CreateMedicalRecordDto } from './dto/create-medical-record.dto';
import { CreateVitalSignsDto } from './dto/create-vital-signs.dto';

// Entités
import { Patient } from '../../database/entities/patient.entity';
import { Appointment } from '../../database/entities/appointment.entity';
import { Prescription } from '../../database/entities/prescription.entity';
import { MedicalHistory } from '../../database/entities/medical-history.entity';
import { PatientAllergy } from '../../database/entities/patient-allergy.entity';
import { LabResult } from '../../database/entities/lab-result.entity';
import { VitalSigns } from '../../database/entities/vital-signs.entity';

@Module({
  imports: [
    // Configuration
    ConfigModule,
    
    // Database et Core Modules
    DatabaseModule,
    SecurityModule,
    ValidationModule,
    MessagingModule,
    NotificationsLibModule,
    
    // TypeORM pour les entités médicales
    TypeOrmModule.forFeature([
      Patient,
      Appointment,
      Prescription,
      MedicalHistory,
      PatientAllergy,
      LabResult,
      VitalSigns,
    ]),
    
    // Bull Queue pour le traitement asynchrone
    BullModule.registerQueue({
      name: 'medical-appointments',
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
    
    BullModule.registerQueue({
      name: 'medical-prescriptions',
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
    
    BullModule.registerQueue({
      name: 'medical-notifications',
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
    
    // Rate Limiting
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService) => [
        {
          ttl: 60000, // 1 minute
          limit: 30, // 30 requêtes par minute
          skipIf: () => process.env.NODE_ENV === 'development',
        },
      ],
      inject: [ConfigService],
    }),
  ],
  controllers: [
    PatientController,
    AppointmentController,
    PrescriptionController,
    MedicalRecordController,
    VitalSignsController,
  ],
  providers: [
    // Services
    PatientService,
    AppointmentService,
    PrescriptionService,
    MedicalRecordService,
    VitalSignsService,
    MedicalHistoryService,
    AllergyService,
    
    // Guards
    JwtAuthGuard,
    RolesGuard,
    
    // Decorators
    Roles,
  ],
  exports: [
    // Services pour utilisation dans d'autres modules
    PatientService,
    AppointmentService,
    PrescriptionService,
    MedicalRecordService,
    VitalSignsService,
    MedicalHistoryService,
    AllergyService,
  ],
})
export class MedicalModule {}
