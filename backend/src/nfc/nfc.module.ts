import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NFCController } from './nfc.controller';
import { NFCService } from './nfc.service';
import { DatabaseModule } from '../database/database.module';
import { SecurityModule } from '../security/security.module';

@Module({
  imports: [ConfigModule, DatabaseModule, SecurityModule],
  controllers: [NFCController],
  providers: [NFCService],
  exports: [NFCService],
})
export class NFCModule {}
