import { Controller, Get, Post, Body, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Statistiques tableau de bord' })
  @ApiResponse({ status: 200, description: 'Statistiques récupérées' })
  async getDashboardStats() {
    return this.analyticsService.getDashboardStats();
  }

  @Get('patients')
  @ApiOperation({ summary: 'Analytics patients' })
  @ApiResponse({ status: 200, description: 'Données patients récupérées' })
  async getPatientAnalytics(@Query('period') period: string) {
    return this.analyticsService.getPatientAnalytics(period);
  }

  @Get('appointments')
  @ApiOperation({ summary: 'Analytics rendez-vous' })
  @ApiResponse({ status: 200, description: 'Données RDV récupérées' })
  async getAppointmentAnalytics(@Query('period') period: string) {
    return this.analyticsService.getAppointmentAnalytics(period);
  }

  @Get('epidemiology')
  @ApiOperation({ summary: 'Tendances épidémiologiques' })
  @ApiResponse({ status: 200, description: 'Données épidémiologiques' })
  async getEpidemiologyData() {
    return this.analyticsService.getEpidemiologyData();
  }

  @Get('reports/health-centers')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_CENTRE)
  @ApiOperation({ summary: 'Get health center reports' })
  @ApiResponse({ status: 200, description: 'Health center reports retrieved' })
  async getHealthCenterReports(@Query() query: any) {
    return this.analyticsService.getHealthCenterReports(query);
  }

  @Get('dashboard-stats')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_CENTRE, UserRole.MEDICIN, UserRole.PHARMACIEN)
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard statistics retrieved' })
  async getDashboardStats() {
    return this.analyticsService.getDashboardStats();
  }

  @Get('recent-activities')
  @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN_CENTRE, UserRole.MEDICIN, UserRole.PHARMACIEN)
  @ApiOperation({ summary: 'Get recent activities' })
  @ApiResponse({ status: 200, description: 'Recent activities retrieved' })
  async getRecentActivities(@Query('limit') limit: number = 10) {
    return this.analyticsService.getRecentActivities(limit);
  }

  @Post('reports')
  @ApiOperation({ summary: 'Générer un rapport' })
  @ApiResponse({ status: 201, description: 'Rapport généré' })
  async generateReport(@Body() data: any) {
    return this.analyticsService.generateReport(data);
  }

  @Get('export')
  @ApiOperation({ summary: 'Exporter les données' })
  @ApiResponse({ status: 200, description: 'Données exportées' })
  async exportData(@Query('format') format: string) {
    return this.analyticsService.exportData(format);
  }
}
