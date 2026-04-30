import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class NotificationsServiceService {
  async getUserNotifications(userId: string) {
    return {
      userId,
      notifications: [
        {
          id: 'notif-1',
          type: 'appointment_reminder',
          title: 'Rappel de rendez-vous',
          message: 'Vous avez un rendez-vous demain à 10h',
          read: false,
          createdAt: new Date(),
        },
      ],
      unreadCount: 1,
    };
  }

  async sendNotification(data: any) {
    return {
      id: 'new-notification-id',
      ...data,
      sent: true,
      sentAt: new Date(),
    };
  }

  async markAsRead(id: string) {
    return {
      id,
      read: true,
      readAt: new Date(),
    };
  }

  async updatePreferences(data: any) {
    return {
      userId: data.userId,
      preferences: data.preferences,
      updatedAt: new Date(),
    };
  }
}
