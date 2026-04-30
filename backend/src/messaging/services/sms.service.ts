import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface SmsOptions {
  to: string;
  message: string;
  from?: string;
}

@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  constructor(private readonly configService: ConfigService) {}

  async sendSms(options: SmsOptions): Promise<void> {
    this.logger.log(`Sending SMS to ${options.to}: ${options.message}`);
    // Implementation would use Twilio, Africa's Talking, or local SMS gateway
    // For now, this is a placeholder
  }

  async sendAppointmentReminder(phoneNumber: string, appointmentDate: Date, doctorName: string): Promise<void> {
    const message = `Rappel: Vous avez un rendez-vous avec Dr. ${doctorName} le ${appointmentDate.toLocaleDateString('fr-FR')}. E-Santé Niger`;
    await this.sendSms({ to: phoneNumber, message });
  }

  async sendVerificationCode(phoneNumber: string, code: string): Promise<void> {
    const message = `Votre code de vérification E-Santé est: ${code}. Ce code expire dans 15 minutes.`;
    await this.sendSms({ to: phoneNumber, message });
  }

  async sendLabResultsReadyNotification(phoneNumber: string): Promise<void> {
    const message = `Vos résultats d\'analyses sont disponibles. Connectez-vous sur l\'application E-Santé pour les consulter.`;
    await this.sendSms({ to: phoneNumber, message });
  }
}
