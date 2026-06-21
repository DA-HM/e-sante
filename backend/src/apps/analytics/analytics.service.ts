import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class AnalyticsService {
  async getDashboardStats() {
    return {
      totalPatients: 1247,
      newPatients: 89,
      appointmentsToday: 24,
      completedAppointments: 18,
      activePrescriptions: 156,
      pendingLabResults: 12,
      emergencyCases: 0,
      systemUptime: 99.9,
    };
  }

  async getRecentActivities(limit = 10) {
    return [
      {
        id: 1,
        type: 'patient',
        title: 'Nouveau dossier patient',
        description: 'Un dossier medical a ete cree',
        time: 'Il y a 15 minutes',
        color: 'text-blue-600',
      },
      {
        id: 2,
        type: 'appointment',
        title: 'Rendez-vous confirme',
        description: 'Une consultation a ete confirmee',
        time: 'Il y a 35 minutes',
        color: 'text-green-600',
      },
    ].slice(0, Number(limit) || 10);
  }

  async getHealthCenterReports(query: Record<string, unknown>) {
    return {
      filters: query,
      generatedAt: new Date(),
      centers: [],
      totals: {
        patients: 0,
        appointments: 0,
        prescriptions: 0,
      },
    };
  }

  async getPatientAnalytics(period: string) {
    return {
      period,
      newPatients: 156,
      recurringPatients: 891,
      patientSatisfaction: 4.6,
      averageConsultationTime: 18,
    };
  }

  async getAppointmentAnalytics(period: string) {
    return {
      period,
      totalAppointments: 456,
      completed: 389,
      cancelled: 42,
      noShow: 25,
      averageWaitTime: 15,
    };
  }

  async getEpidemiologyData() {
    return {
      trends: [
        { disease: 'Paludisme', cases: 234, trend: 'decreasing' },
        { disease: 'Diarrhée', cases: 156, trend: 'stable' },
        { disease: 'IRA', cases: 89, trend: 'increasing' },
      ],
      alerts: [
        { type: 'outbreak', disease: 'Choléra', region: 'Niamey', severity: 'medium' },
      ],
    };
  }

  async generateReport(data: any) {
    return {
      id: 'report-' + Date.now(),
      type: data.type,
      generatedAt: new Date(),
      downloadUrl: '/reports/report-' + Date.now() + '.pdf',
    };
  }

  async exportData(format: string) {
    return {
      format,
      exportedAt: new Date(),
      downloadUrl: '/exports/export-' + Date.now() + '.' + format,
    };
  }
}
