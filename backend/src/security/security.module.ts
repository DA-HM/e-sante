import { Module, Global } from '@nestjs/common';
import { EncryptionService } from './services/encryption.service';
import { HashingService } from './services/hashing.service';
import { AuditService } from './services/audit.service';

@Global()
@Module({
  providers: [EncryptionService, HashingService, AuditService],
  exports: [EncryptionService, HashingService, AuditService],
})
export class SecurityModule {}
