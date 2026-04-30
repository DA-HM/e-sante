import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ThrottlerModule } from '@nestjs/throttler';

// Modules partagés
import { DatabaseModule } from '../../libs/database/database.module';
import { SecurityModule } from '../../libs/security/security.module';
import { ValidationModule } from '../../libs/validation/validation.module';
import { MessagingModule } from '../../libs/messaging/messaging.module';
import { NotificationsLibModule } from '../../libs/notifications-lib/notifications-lib.module';
import { FileStorageModule } from '../../libs/file-storage/file-storage.module';

// Controllers
import { PharmacyController } from './controllers/pharmacy.controller';
import { InventoryController } from './controllers/inventory.controller';
import { DispensingController } from './controllers/dispensing.controller';

// Services
import { PharmacyService } from './services/pharmacy.service';
import { InventoryService } from './services/inventory.service';
import { DispensingService } from './services/dispensing.service';
import { DrugInteractionService } from './services/drug-interaction.service';
import { StockAlertService } from './services/stock-alert.service';

// Entities
import { Pharmacy } from '../../libs/database/entities/pharmacy.entity';
import { Medication } from '../../libs/database/entities/medication.entity';
import { Inventory } from '../../libs/database/entities/inventory.entity';
import { Dispensing } from '../../libs/database/entities/dispensing.entity';
import { DrugInteraction } from '../../libs/database/entities/drug-interaction.entity';

/**
 * Module Pharmacie - Gestion complète des opérations pharmaceutiques
 * 
 * Ce module gère :
 * - La gestion des stocks de médicaments
 * - La délivrance des prescriptions
 * - La détection des interactions médicamenteuses
 * - Les alertes de stock
 * - La traçabilité des opérations
 */
@Module({
  imports: [
    // Configuration
    ConfigModule,
    
    // Base de données et modules partagés
    DatabaseModule,
    SecurityModule,
    ValidationModule,
    MessagingModule,
    NotificationsLibModule,
    FileStorageModule,
    
    // Entités de la base de données
    TypeOrmModule.forFeature([
      Pharmacy,
      Medication,
      Inventory,
      Dispensing,
      DrugInteraction,
    ]),
    
    // Queue pour les traitements asynchrones
    BullModule.registerQueue({
      name: 'pharmacy-alerts',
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
      name: 'inventory-updates',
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
    
    // Rate limiting pour protéger les endpoints critiques
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => [
        {
          ttl: 60000, // 1 minute
          limit: 100, // 100 requêtes par minute
          skipIf: () => process.env.NODE_ENV === 'development',
        },
        {
          ttl: 60000, // 1 minute
          limit: 20, // 20 délivrances par minute
          skipIf: () => process.env.NODE_ENV === 'development',
        },
      ],
    }),
  ],
  controllers: [
    PharmacyController,
    InventoryController,
    DispensingController,
  ],
  providers: [
    // Services métier
    PharmacyService,
    InventoryService,
    DispensingService,
    DrugInteractionService,
    StockAlertService,
  ],
  exports: [
    // Services exportés pour utilisation dans d'autres modules
    PharmacyService,
    InventoryService,
    DispensingService,
    DrugInteractionService,
    StockAlertService,
  ],
})
export class PharmacyModule {}
