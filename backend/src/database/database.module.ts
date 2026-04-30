import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UserService } from './services/user.service';

// Entities
import { User } from './entities/user.entity';
import { Patient } from './entities/patient.entity';
import { Appointment } from './entities/appointment.entity';
import { Prescription } from './entities/prescription.entity';
import { MedicalHistory } from './entities/medical-history.entity';
import { PatientAllergy } from './entities/patient-allergy.entity';
import { LabResult } from './entities/lab-result.entity';
import { Pharmacy } from './entities/pharmacy.entity';
import { Medication } from './entities/medication.entity';
import { Inventory } from './entities/inventory.entity';
import { Dispensing } from './entities/dispensing.entity';
import { DrugInteraction } from './entities/drug-interaction.entity';

const entities = [
  User,
  Patient,
  Appointment,
  Prescription,
  MedicalHistory,
  PatientAllergy,
  LabResult,
  Pharmacy,
  Medication,
  Inventory,
  Dispensing,
  DrugInteraction,
];

@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'),
        entities: entities,
        synchronize: configService.get('NODE_ENV') !== 'production',
        logging: configService.get('NODE_ENV') === 'development',
        ssl: configService.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature(entities),
  ],
  providers: [UserService],
  exports: [TypeOrmModule, UserService],
})
export class DatabaseModule {}
