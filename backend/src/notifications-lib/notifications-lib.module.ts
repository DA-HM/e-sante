import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NotificationsLibService } from './services/notifications-lib.service';
import { MessagingModule } from '../messaging/messaging.module';

@Global()
@Module({
  imports: [ConfigModule, MessagingModule],
  providers: [NotificationsLibService],
  exports: [NotificationsLibService],
})
export class NotificationsLibModule {}
