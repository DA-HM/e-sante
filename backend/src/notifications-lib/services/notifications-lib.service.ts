import { Injectable, Logger } from '@nestjs/common';
import { EmailService } from '../../messaging/services/email.service';
import { SmsService } from '../../messaging/services/sms.service';
import { PushNotificationService } from '../../messaging/services/push-notification.service';

export enum NotificationType {
  APPOINTMENT_REMINDER = 'APPOINTMENT_REMINDER',
  APPOINTMENT_CONFIRMATION = 'APPOINTMENT_CONFIRMATION',
  APPOINTMENT_CANCELLED = 'APPOINTMENT_CANCELLED',
  LAB_RESULTS_READY = 'LAB_RESULTS_READY',
  PRESCRIPTION_READY = 'PRESCRIPTION_READY',
  MEDICATION_REMINDER = 'MEDICATION_REMINDER',
  ACCOUNT_VERIFICATION = 'ACCOUNT_VERIFICATION',
  PASSWORD_RESET = 'PASSWORD_RESET',
  SECURITY_ALERT = 'SECURITY_ALERT',
  NFC_ACCESS = 'NFC_ACCESS',
  SYSTEM_MAINTENANCE = 'SYSTEM_MAINTENANCE',
}

export enum NotificationChannel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
}

export interface NotificationPayload {
  userId: string;
  type: NotificationType;
  channels: NotificationChannel[];
  title: string;
  message: string;
  data?: Record<string, any>;
  email?: string;
  phoneNumber?: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
}

@Injectable()
export class NotificationsLibService {
  private readonly logger = new Logger(NotificationsLibService.name);

  constructor(
    private readonly emailService: EmailService,
    private readonly smsService: SmsService,
    private readonly pushService: PushNotificationService,
  ) {}

  async sendNotification(payload: NotificationPayload): Promise<void> {
    this.logger.log(`Sending notification: ${payload.type} to user ${payload.userId}`);

    const promises: Promise<void>[] = [];

    if (payload.channels.includes(NotificationChannel.EMAIL) && payload.email) {
      promises.push(this.sendEmailNotification(payload));
    }

    if (payload.channels.includes(NotificationChannel.SMS) && payload.phoneNumber) {
      promises.push(this.sendSmsNotification(payload));
    }

    if (payload.channels.includes(NotificationChannel.PUSH)) {
      promises.push(this.sendPushNotification(payload));
    }

    await Promise.all(promises);
  }

  async sendToMultipleUsers(payloads: NotificationPayload[]): Promise<void> {
    await Promise.all(payloads.map(p => this.sendNotification(p)));
  }

  private async sendEmailNotification(payload: NotificationPayload): Promise<void> {
    try {
      switch (payload.type) {
        case NotificationType.ACCOUNT_VERIFICATION:
          await this.emailService.sendVerificationEmail(
            payload.email!,
            payload.data?.token,
          );
          break;
        case NotificationType.PASSWORD_RESET:
          await this.emailService.sendPasswordResetEmail(
            payload.email!,
            payload.data?.token,
          );
          break;
        case NotificationType.LAB_RESULTS_READY:
          await this.emailService.sendLabResultsNotification(
            payload.email!,
            payload.data?.patientName || 'Patient',
          );
          break;
        default:
          await this.emailService.sendEmail({
            to: payload.email!,
            subject: payload.title,
            html: `<p>${payload.message}</p>`,
          });
      }
    } catch (error) {
      this.logger.error(`Failed to send email notification: ${error.message}`);
    }
  }

  private async sendSmsNotification(payload: NotificationPayload): Promise<void> {
    try {
      switch (payload.type) {
        case NotificationType.APPOINTMENT_REMINDER:
          await this.smsService.sendAppointmentReminder(
            payload.phoneNumber!,
            new Date(payload.data?.appointmentDate),
            payload.data?.doctorName,
          );
          break;
        case NotificationType.LAB_RESULTS_READY:
          await this.smsService.sendLabResultsReadyNotification(payload.phoneNumber!);
          break;
        default:
          await this.smsService.sendSms({
            to: payload.phoneNumber!,
            message: payload.message,
          });
      }
    } catch (error) {
      this.logger.error(`Failed to send SMS notification: ${error.message}`);
    }
  }

  private async sendPushNotification(payload: NotificationPayload): Promise<void> {
    try {
      switch (payload.type) {
        case NotificationType.APPOINTMENT_REMINDER:
          await this.pushService.sendAppointmentReminder(
            payload.userId,
            new Date(payload.data?.appointmentDate),
            payload.data?.doctorName,
          );
          break;
        case NotificationType.LAB_RESULTS_READY:
          await this.pushService.sendLabResultsReady(payload.userId);
          break;
        case NotificationType.MEDICATION_REMINDER:
          await this.pushService.sendMedicationReminder(
            payload.userId,
            payload.data?.medicationName,
          );
          break;
        case NotificationType.NFC_ACCESS:
          await this.pushService.sendNfcAccessNotification(
            payload.userId,
            payload.data?.location,
          );
          break;
        default:
          await this.pushService.sendNotification({
            userId: payload.userId,
            title: payload.title,
            body: payload.message,
            data: payload.data,
          });
      }
    } catch (error) {
      this.logger.error(`Failed to send push notification: ${error.message}`);
    }
  }

  async scheduleNotification(
    payload: NotificationPayload,
    scheduledAt: Date,
  ): Promise<string> {
    // Implementation would use a job queue (Bull/Redis) to schedule
    const jobId = `notification-${Date.now()}`;
    this.logger.log(`Scheduled notification ${jobId} for ${scheduledAt}`);
    return jobId;
  }

  async cancelScheduledNotification(jobId: string): Promise<void> {
    this.logger.log(`Cancelling scheduled notification ${jobId}`);
    // Implementation would cancel from job queue
  }
}
