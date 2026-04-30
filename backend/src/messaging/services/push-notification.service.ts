import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface PushNotificationOptions {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
  sound?: string;
}

@Injectable()
export class PushNotificationService {
  private readonly logger = new Logger(PushNotificationService.name);

  constructor(private readonly configService: ConfigService) {}

  async sendNotification(options: PushNotificationOptions): Promise<void> {
    this.logger.log(`Sending push notification to user ${options.userId}: ${options.title}`);
    // Implementation would use Firebase Cloud Messaging or OneSignal
    // For now, this is a placeholder
  }

  async sendAppointmentReminder(userId: string, appointmentDate: Date, doctorName: string): Promise<void> {
    await this.sendNotification({
      userId,
      title: 'Rappel de rendez-vous',
      body: `Votre rendez-vous avec Dr. ${doctorName} est prévu pour demain à ${appointmentDate.toLocaleTimeString('fr-FR')}`,
      data: { type: 'APPOINTMENT_REMINDER' },
    });
  }

  async sendLabResultsReady(userId: string): Promise<void> {
    await this.sendNotification({
      userId,
      title: 'Nouveaux résultats disponibles',
      body: 'Vos résultats d\'analyses sont maintenant disponibles. Appuyez pour consulter.',
      data: { type: 'LAB_RESULTS_READY' },
    });
  }

  async sendMedicationReminder(userId: string, medicationName: string): Promise<void> {
    await this.sendNotification({
      userId,
      title: 'Rappel de médicament',
      body: `Il est temps de prendre votre médicament: ${medicationName}`,
      data: { type: 'MEDICATION_REMINDER', medicationName },
    });
  }

  async sendNfcAccessNotification(userId: string, location: string): Promise<void> {
    await this.sendNotification({
      userId,
      title: 'Accès NFC détecté',
      body: `Votre carte NFC a été utilisée à ${location}`,
      data: { type: 'NFC_ACCESS' },
    });
  }
}
