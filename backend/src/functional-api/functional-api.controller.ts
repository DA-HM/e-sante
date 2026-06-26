import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { FunctionalApiService } from './functional-api.service';

const ok = (data: any, message?: string): any => ({
  success: true,
  data,
  message,
  timestamp: new Date().toISOString(),
});

@Controller()
export class FunctionalApiController {
  constructor(private readonly service: FunctionalApiService) {}

  @Post('auth/login')
  login(@Body() body: any) {
    return ok(this.service.login(body.email, body.password), 'Connexion reussie');
  }

  @Post('auth/register')
  register(@Body() body: any) {
    const user = this.service.createUser(body);
    return ok({
      user,
      token: Buffer.from(`${user.id}:${Date.now()}`).toString('base64url'),
      refreshToken: Buffer.from(`${user.id}:refresh:${Date.now()}`).toString('base64url'),
      expiresIn: 900,
    }, 'Inscription reussie');
  }

  @Post('auth/refresh')
  refresh(@Body() body: any) {
    return ok({
      token: Buffer.from(`refresh:${body.refreshToken || Date.now()}`).toString('base64url'),
      refreshToken: body.refreshToken,
      expiresIn: 900,
    });
  }

  @Post('auth/logout')
  logout() {
    return ok(null, 'Deconnexion reussie');
  }

  @Get('auth/me')
  me() {
    return ok(this.service.listUsers(1, 1).items[0]);
  }

  @Get('users')
  users(@Query('page') page?: number, @Query('limit') limit?: number) {
    return ok(this.service.listUsers(page, limit));
  }

  @Get('users/:id')
  user(@Param('id') id: string) {
    return ok(this.service.updateUser(id, {}));
  }

  @Put('users/:id')
  updateUser(@Param('id') id: string, @Body() body: any) {
    return ok(this.service.updateUser(id, body), 'Utilisateur mis a jour');
  }

  @Delete('users/:id')
  deleteUser(@Param('id') id: string) {
    this.service.removeUser(id);
    return ok(null, 'Utilisateur supprime');
  }

  @Get('patients')
  patients(@Query('page') page?: number, @Query('limit') limit?: number, @Query('search') search?: string) {
    return ok(this.service.listPatients(page, limit, search));
  }

  @Post('patients/search')
  searchPatients(@Body() body: any) {
    return ok(this.service.listPatients(body.page, body.limit, body.query).items);
  }

  @Post('patients')
  createPatient(@Body() body: any) {
    return ok(this.service.createPatient(body), 'Patient cree');
  }

  @Get('patients/:id')
  patient(@Param('id') id: string) {
    return ok(this.service.getPatient(id));
  }

  @Put('patients/:id')
  updatePatient(@Param('id') id: string, @Body() body: any) {
    return ok(this.service.updatePatient(id, body), 'Patient mis a jour');
  }

  @Delete('patients/:id')
  deletePatient(@Param('id') id: string) {
    this.service.removePatient(id);
    return ok(null, 'Patient supprime');
  }

  @Get('appointments')
  appointments(@Query('page') page?: number, @Query('limit') limit?: number) {
    return ok(this.service.listAppointments(page, limit));
  }

  @Get('appointments/today')
  todayAppointments() {
    const today = new Date().toISOString().slice(0, 10);
    return ok(this.service.listAppointments(1, 100).items.filter((item: any) => item.date === today));
  }

  @Post('appointments')
  createAppointment(@Body() body: any) {
    return ok(this.service.createAppointment(body), 'Rendez-vous cree');
  }

  @Get('appointments/:id')
  appointment(@Param('id') id: string) {
    return ok(this.service.getAppointment(id));
  }

  @Put('appointments/:id')
  updateAppointment(@Param('id') id: string, @Body() body: any) {
    return ok(this.service.updateAppointment(id, body), 'Rendez-vous mis a jour');
  }

  @Post('appointments/:id/confirm')
  confirmAppointment(@Param('id') id: string) {
    return ok(this.service.transitionAppointment(id, 'confirmed'), 'Rendez-vous confirme');
  }

  @Post('appointments/:id/cancel')
  cancelAppointment(@Param('id') id: string, @Body() body: any) {
    return ok(this.service.transitionAppointment(id, 'cancelled', { notes: body.reason }), 'Rendez-vous annule');
  }

  @Post('appointments/:id/complete')
  completeAppointment(@Param('id') id: string, @Body() body: any) {
    return ok(this.service.transitionAppointment(id, 'completed', { notes: body.notes }), 'Rendez-vous termine');
  }

  @Delete('appointments/:id')
  deleteAppointment(@Param('id') id: string) {
    this.service.removeAppointment(id);
    return ok(null, 'Rendez-vous supprime');
  }

  @Get('prescriptions')
  prescriptions(@Query('page') page?: number, @Query('limit') limit?: number) {
    return ok(this.service.listPrescriptions(page, limit));
  }

  @Post('prescriptions')
  createPrescription(@Body() body: any) {
    return ok(this.service.createPrescription(body), 'Prescription creee');
  }

  @Get('prescriptions/:id')
  prescription(@Param('id') id: string) {
    return ok(this.service.updatePrescription(id, {}));
  }

  @Put('prescriptions/:id')
  updatePrescription(@Param('id') id: string, @Body() body: any) {
    return ok(this.service.updatePrescription(id, body), 'Prescription mise a jour');
  }

  @Post('prescriptions/:id/cancel')
  cancelPrescription(@Param('id') id: string) {
    return ok(this.service.cancelPrescription(id), 'Prescription annulee');
  }

  @Delete('prescriptions/:id')
  deletePrescription(@Param('id') id: string) {
    this.service.removePrescription(id);
    return ok(null, 'Prescription supprimee');
  }

  @Get('lab-results')
  labResults(@Query('page') page?: number, @Query('limit') limit?: number) {
    return ok(this.service.listLabResults(page, limit));
  }

  @Post('lab-results')
  createLabResult(@Body() body: any) {
    return ok(this.service.createLabResult(body), 'Resultat de laboratoire cree');
  }

  @Get('lab-results/:id')
  labResult(@Param('id') id: string) {
    return ok(this.service.updateLabResult(id, {}));
  }

  @Put('lab-results/:id')
  updateLabResult(@Param('id') id: string, @Body() body: any) {
    return ok(this.service.updateLabResult(id, body), 'Resultat de laboratoire mis a jour');
  }

  @Post('lab-results/:id/review')
  reviewLabResult(@Param('id') id: string) {
    return ok(this.service.updateLabResult(id, { status: 'reviewed' }), 'Resultat valide');
  }

  @Get('notifications')
  notifications(@Query('page') page?: number, @Query('limit') limit?: number) {
    return ok(this.service.listNotifications(page, limit));
  }

  @Post('notifications/send')
  sendNotification(@Body() body: any) {
    return ok(this.service.createNotification(body), 'Notification envoyee');
  }

  @Post('notifications/:id/read')
  readNotification(@Param('id') id: string) {
    return ok(this.service.markNotificationRead(id), 'Notification lue');
  }

  @Post('notifications/read-all')
  readAllNotifications() {
    this.service.markAllNotificationsRead();
    return ok(null, 'Notifications lues');
  }

  @Delete('notifications/:id')
  deleteNotification(@Param('id') id: string) {
    this.service.removeNotification(id);
    return ok(null, 'Notification supprimee');
  }

  @Post('upload')
  upload(@Body() body: any) {
    return ok({
      url: `/uploads/${Date.now()}-${body?.type || 'file'}`,
    }, 'Fichier reference');
  }

  @Get('analytics/dashboard-stats')
  dashboardStats() {
    return ok(this.service.dashboardStats());
  }

  @Get('analytics/recent-activities')
  recentActivities() {
    return this.service.recentActivities();
  }

  @Get('analytics/patients')
  patientAnalytics() {
    return ok({
      totalPatients: this.service.dashboardStats().totalPatients,
      newPatientsThisMonth: this.service.dashboardStats().totalPatients,
      appointmentsThisMonth: this.service.dashboardStats().totalAppointments,
      prescriptionsThisMonth: this.service.dashboardStats().totalPrescriptions,
      labResultsThisMonth: this.service.dashboardStats().totalLabResults,
      patientGrowth: [1, 2, 3, 5, 8],
      appointmentTrends: [2, 3, 4, 3, 6],
    });
  }
}
