'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Users, Calendar, FileText, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardStatsProps {
  stats: {
    totalPatients: number;
    totalAppointments: number;
    totalPrescriptions: number;
    totalLabResults: number;
    appointmentsToday: number;
    upcomingAppointments: number;
    newPatientsThisMonth: number;
    appointmentGrowth: number;
  };
}

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ReactNode;
  description?: string;
}

function StatCard({ title, value, change, icon, description }: StatCardProps) {
  const isPositive = change && change > 0;
  const isNegative = change && change < 0;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-blue-100 rounded-lg">
              {icon}
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <p className="text-2xl font-bold">{value}</p>
              {description && (
                <p className="text-xs text-muted-foreground">{description}</p>
              )}
            </div>
          </div>
          {change !== undefined && (
            <div className="flex items-center space-x-1">
              {isPositive ? (
                <TrendingUp className="h-4 w-4 text-green-600" />
              ) : isNegative ? (
                <TrendingDown className="h-4 w-4 text-red-600" />
              ) : null}
              <span
                className={cn(
                  'text-sm font-medium',
                  isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600'
                )}
              >
                {change > 0 ? '+' : ''}{change}%
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardStats({ stats }: DashboardStatsProps) {
  return (
    <div className="space-y-6">
      {/* Cartes de statistiques principales */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Patients Total"
          value={stats.totalPatients.toLocaleString()}
          change={stats.newPatientsThisMonth}
          description="Ce mois"
          icon={<Users className="h-4 w-4 text-blue-600" />}
        />
        <StatCard
          title="Rendez-vous"
          value={stats.totalAppointments.toLocaleString()}
          change={stats.appointmentGrowth}
          description="Total"
          icon={<Calendar className="h-4 w-4 text-green-600" />}
        />
        <StatCard
          title="Prescriptions"
          value={stats.totalPrescriptions.toLocaleString()}
          icon={<FileText className="h-4 w-4 text-orange-600" />}
        />
        <StatCard
          title="Analyses Labo"
          value={stats.totalLabResults.toLocaleString()}
          icon={<Activity className="h-4 w-4 text-purple-600" />}
        />
      </div>

      {/* Statistiques du jour */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Aujourd'hui</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">Rendez-vous aujourd'hui</span>
                </div>
                <Badge variant="secondary" className="text-lg px-3 py-1">
                  {stats.appointmentsToday}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-sm">À venir</span>
                </div>
                <Badge variant="outline" className="text-lg px-3 py-1">
                  {stats.upcomingAppointments}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Activité Récente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Nouveaux patients</span>
                <span className="font-medium">{stats.newPatientsThisMonth}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Taux de croissance</span>
                <span className="font-medium text-green-600">
                  {stats.appointmentGrowth > 0 ? '+' : ''}{stats.appointmentGrowth}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: `${Math.min(Math.abs(stats.appointmentGrowth) * 10, 100)}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
