import { Controller, Get, Post, Body, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsServiceService } from './notifications-service.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsServiceController {
  constructor(private readonly notificationsService: NotificationsServiceService) {}

  @Get()
  @ApiOperation({ summary: 'Liste des notifications utilisateur' })
  @ApiResponse({ status: 200, description: 'Notifications récupérées' })
  async getUserNotifications(@Query('userId') userId: string) {
    return this.notificationsService.getUserNotifications(userId);
  }

  @Post('send')
  @ApiOperation({ summary: 'Envoyer une notification' })
  @ApiResponse({ status: 201, description: 'Notification envoyée' })
  async sendNotification(@Body() data: any) {
    return this.notificationsService.sendNotification(data);
  }

  @Post(':id/read')
  @ApiOperation({ summary: 'Marquer comme lue' })
  @ApiResponse({ status: 200, description: 'Notification marquée comme lue' })
  async markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(id);
  }

  @Post('preferences')
  @ApiOperation({ summary: 'Mettre à jour les préférences' })
  @ApiResponse({ status: 200, description: 'Préférences mises à jour' })
  async updatePreferences(@Body() data: any) {
    return this.notificationsService.updatePreferences(data);
  }
}
