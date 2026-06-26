'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { apiClient } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Users,
  Calendar,
  FileText,
  Activity,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle,
  Plus,
  Bell,
  Shield,
} from 'lucide-react';

interface DashboardStats {
  totalPatients: number;
  newPatients: number;
  appointmentsToday: number;
  completedAppointments: number;
  activePrescriptions: number;
  pendingLabResults: number;
  emergencyCases: number;
  systemUptime: number;
}

interface Activity {
  id: number;
  type: string;
  title: string;
  description: string;
  time: string;
  icon?: any;
  color: string;
}

interface Appointment {
  id: number;
  patient: string;
  time: string;
  type: string;
  status: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getActivityIcon = (type: string) => {
      switch (type) {
        case 'patient':
          return Users;
        case 'appointment':
          return Calendar;
        case 'prescription':
          return FileText;
        default:
          return Activity;
      }
    };

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch stats from API
        const statsResponse = await apiClient.get('/analytics/dashboard-stats');
        const statsData = statsResponse?.data || statsResponse;
        setStats(statsData);

        // Fetch recent activities
        const activitiesResponse = await apiClient.get('/analytics/recent-activities');
        const activitiesData: Activity[] = activitiesResponse?.data || activitiesResponse || [];
        setRecentActivities(
          (activitiesData || []).map((activity: Activity) => ({
            ...activity,
            icon: getActivityIcon(activity.type),
          })),
        );

        // Fetch upcoming appointments
        const appointmentsResponse = await apiClient.get('/appointments/today');
        const appointmentsData = appointmentsResponse?.data || appointmentsResponse || [];
        setUpcomingAppointments(
          appointmentsData.map((appointment: any) => ({
            id: appointment.id,
            patient: appointment.patient || appointment.patientName || appointment.patientId || 'Patient',
            time: appointment.time || appointment.scheduledDate || 'A planifier',
            type: appointment.type || 'consultation',
            status: appointment.status || 'scheduled',
          })),
        );
      } catch (err) {
        setError('Erreur lors du chargement des données');
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="p-6">Chargement...</div>;
  }

  if (error || !stats) {
    return (
      <div className="p-6">
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800">Erreur</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700">{error || 'Données non disponibles'}</p>
            <Button 
              variant="outline" 
              className="mt-3"
              onClick={() => window.location.reload()}
            >
              Réessayer
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getWelcomeMessage = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  const getRoleSpecificContent = () => {
    switch (user?.role) {
      case 'MEDICIN':
        return {
          title: 'Tableau de Bord Médical',
          subtitle: 'Gérez vos patients et rendez-vous',
          quickActions: [
            { label: 'Nouveau patient', icon: Users, href: '/dashboard/patients/new' },
            { label: 'Prendre rendez-vous', icon: Calendar, href: '/dashboard/appointments/new' },
            { label: 'Créer prescription', icon: FileText, href: '/dashboard/prescriptions/new' },
          ],
        };
      case 'PHARMACIEN':
        return {
          title: 'Tableau de Bord Pharmacie',
          subtitle: 'Gérez les stocks et délivrances',
          quickActions: [
            { label: 'Gestion des stocks', icon: Activity, href: '/dashboard/pharmacy/inventory' },
            { label: 'Délivrer médicament', icon: Shield, href: '/dashboard/pharmacy/dispense' },
            { label: 'Commandes', icon: Plus, href: '/dashboard/pharmacy/orders' },
          ],
        };
      case 'PATIENT':
        return {
          title: 'Mon Espace Santé',
          subtitle: 'Consultez votre dossier médical',
          quickActions: [
            { label: 'Mes rendez-vous', icon: Calendar, href: '/dashboard/appointments' },
            { label: 'Mon dossier', icon: FileText, href: '/dashboard/medical-record' },
            { label: 'Mes prescriptions', icon: Shield, href: '/dashboard/prescriptions' },
          ],
        };
      default:
        return {
          title: 'Tableau de Bord',
          subtitle: 'Bienvenue sur E-Santé Niger',
          quickActions: [],
        };
    }
  };

  const roleContent = getRoleSpecificContent();

  return (
    <div className="p-6">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          {getWelcomeMessage()}, {user?.firstName}!
        </h1>
        <p className="text-gray-600 mt-2">
          {roleContent.subtitle}
        </p>
      </div>

      {/* Actions rapides */}
      {roleContent.quickActions.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Actions Rapides</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {roleContent.quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                className="h-20 flex-col gap-2"
                asChild
              >
                <a href={action.href}>
                  <action.icon className="h-6 w-6" />
                  <span>{action.label}</span>
                </a>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Patients Totaux</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPatients}</div>
            <p className="text-xs text-muted-foreground">
              +{stats.newPatients} ce mois
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rendez-vous Aujourd'hui</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.appointmentsToday}</div>
            <p className="text-xs text-muted-foreground">
              {stats.completedAppointments} complétés
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prescriptions Actives</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activePrescriptions}</div>
            <p className="text-xs text-muted-foreground">
              En cours de validité
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Disponibilité Système</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.systemUptime}%</div>
            <p className="text-xs text-green-600">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              Opérationnel
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activités récentes */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Activités Récentes</CardTitle>
            <CardDescription>
              Les dernières activités dans le système
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg bg-gray-50 ${activity.color}`}>
                    {activity.icon ? <activity.icon className="h-4 w-4" /> : <Activity className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.title}
                    </p>
                    <p className="text-sm text-gray-500">
                      {activity.description}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      <Clock className="inline h-3 w-3 mr-1" />
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Rendez-vous à venir */}
        <Card>
          <CardHeader>
            <CardTitle>Rendez-vous à Venir</CardTitle>
            <CardDescription>
              Aujourd'hui
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {appointment.patient}
                    </p>
                    <p className="text-xs text-gray-500">
                      {appointment.time} - {appointment.type}
                    </p>
                  </div>
                  <Badge
                    variant={
                      appointment.status === 'confirmed' ? 'default' : 'secondary'
                    }
                  >
                    {appointment.status === 'confirmed' ? 'Confirmé' : 'En attente'}
                  </Badge>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t">
              <Button variant="outline" className="w-full" asChild>
                <a href="/dashboard/appointments">
                  Voir tous les rendez-vous
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alertes système */}
      {stats.emergencyCases > 0 && (
        <Card className="mt-6 border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Alertes Actives
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700">
              {stats.emergencyCases} cas d'urgence nécessitent votre attention
            </p>
            <Button variant="destructive" className="mt-3" asChild>
              <a href="/dashboard/emergencies">
                Voir les urgences
              </a>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Notifications */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 text-blue-600 mr-2" />
                <span className="text-sm">Système mis à jour avec succès</span>
              </div>
              <span className="text-xs text-gray-500">Il y a 2 heures</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <Shield className="h-4 w-4 text-green-600 mr-2" />
                <span className="text-sm">Sauvegarde des données complétée</span>
              </div>
              <span className="text-xs text-gray-500">Il y a 6 heures</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
