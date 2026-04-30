import { Module } from '@nestjs/common';
import { NotificationsServiceController } from './notifications-service.controller';
import { NotificationsServiceService } from './notifications-service.service';

@Module({
  imports: [],
  controllers: [NotificationsServiceController],
  providers: [NotificationsServiceService],
  exports: [NotificationsServiceService],
})
export class NotificationsServiceModule {}
