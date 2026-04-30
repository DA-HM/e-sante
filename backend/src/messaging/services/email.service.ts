import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface EmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  from?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {}

  async sendEmail(options: EmailOptions): Promise<void> {
    this.logger.log(`Sending email to ${options.to} - Subject: ${options.subject}`);
    // Implementation would use nodemailer or SendGrid/AWS SES
    // For now, this is a placeholder
  }

  async sendVerificationEmail(email: string, token: string): Promise<void> {
    await this.sendEmail({
      to: email,
      subject: 'Vérification de votre compte E-Santé',
      html: `
        <h1>Vérification de votre compte</h1>
        <p>Cliquez sur le lien suivant pour vérifier votre compte:</p>
        <a href="${this.configService.get('FRONTEND_URL')}/verify-email?token=${token}">
          Vérifier mon compte
        </a>
      `,
    });
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    await this.sendEmail({
      to: email,
      subject: 'Réinitialisation de votre mot de passe',
      html: `
        <h1>Réinitialisation de mot de passe</h1>
        <p>Cliquez sur le lien suivant pour réinitialiser votre mot de passe:</p>
        <a href="${this.configService.get('FRONTEND_URL')}/reset-password?token=${token}">
          Réinitialiser mon mot de passe
        </a>
      `,
    });
  }

  async sendAppointmentReminder(email: string, appointmentDetails: any): Promise<void> {
    await this.sendEmail({
      to: email,
      subject: 'Rappel de rendez-vous',
      html: `
        <h1>Rappel de rendez-vous</h1>
        <p>Vous avez un rendez-vous prévu:</p>
        <pre>${JSON.stringify(appointmentDetails, null, 2)}</pre>
      `,
    });
  }

  async sendLabResultsNotification(email: string, patientName: string): Promise<void> {
    await this.sendEmail({
      to: email,
      subject: 'Nouveaux résultats d\'analyses disponibles',
      html: `
        <h1>Résultats d\'analyses</h1>
        <p>Bonjour ${patientName},</p>
        <p>Vos résultats d\'analyses sont maintenant disponibles dans votre espace patient.</p>
        <p>Connectez-vous pour les consulter.</p>
      `,
    });
  }
}
