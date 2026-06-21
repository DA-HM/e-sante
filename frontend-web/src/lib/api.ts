import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { getEnvVar } from '@/lib/env';

// Types de base pour l'API
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
  path: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'patient' | 'doctor' | 'pharmacist' | 'lab_technician' | 'admin';
  specialization?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Patient extends User {
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodType: string;
  allergies?: string[];
  chronicDiseases?: string[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  duration: number;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no-show';
  type: 'consultation' | 'follow-up' | 'emergency' | 'surgery';
  notes?: string;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  doctor?: User;
}

export interface Prescription {
  id: string;
  patientId: string;
  doctorId: string;
  medications: Medication[];
  diagnosis: string;
  notes?: string;
  issuedAt: string;
  expiresAt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  doctor?: User;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface LabResult {
  id: string;
  patientId: string;
  doctorId: string;
  testType: string;
  results: LabTestResult[];
  status: 'pending' | 'completed' | 'reviewed';
  notes?: string;
  collectedAt: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
  patient?: Patient;
  doctor?: User;
}

export interface LabTestResult {
  name: string;
  value: string;
  unit: string;
  referenceRange: string;
  status: 'normal' | 'abnormal' | 'critical';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'appointment' | 'prescription' | 'lab_result' | 'reminder' | 'system';
  isRead: boolean;
  createdAt: string;
  readAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  role: 'patient' | 'doctor' | 'pharmacist' | 'lab_technician';
  specialization?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

// Configuration de l'API client
class ApiClient {
  private client: AxiosInstance;

  constructor(baseURL: string) {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Intercepteur pour ajouter le token d'authentification (protégé pour SSR)
    this.client.interceptors.request.use(
      (config) => {
        try {
          if (typeof window !== 'undefined') {
            const token = localStorage.getItem('token');
            if (token) {
              config.headers = { ...(config.headers || {}), Authorization: `Bearer ${token}` } as any;
            }
          }
        } catch (e) {
          // eslint-disable-next-line no-console
          console.warn('ApiClient: failed to read token from localStorage', e);
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Intercepteur pour gérer les erreurs (protégé pour SSR)
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        try {
          const status = error?.response?.status;
          if (status === 401 && typeof window !== 'undefined') {
            try {
              localStorage.removeItem('token');
            } catch (e) {
              // ignore
            }
            window.location.href = '/auth/login';
          }
        } catch (e) {
          // ignore any interceptor errors
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentification
  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> {
    const response = await this.client.post('/auth/login', credentials);
    return response.data;
  }

  async register(data: RegisterData): Promise<ApiResponse<AuthResponse>> {
    const response = await this.client.post('/auth/register', data);
    return response.data;
  }

  async refreshToken(refreshToken: string): Promise<ApiResponse<AuthResponse>> {
    const response = await this.client.post('/auth/refresh', { refreshToken });
    return response.data;
  }

  async logout(): Promise<ApiResponse<null>> {
    const response = await this.client.post('/auth/logout');
    return response.data;
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    const response = await this.client.get('/auth/me');
    return response.data;
  }

  // Patients
  async getPatients(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<Patient>>> {
    const response = await this.client.get(`/patients?page=${page}&limit=${limit}`);
    return response.data;
  }

  async getPatient(id: string): Promise<ApiResponse<Patient>> {
    const response = await this.client.get(`/patients/${id}`);
    return response.data;
  }

  async createPatient(data: Partial<Patient>): Promise<ApiResponse<Patient>> {
    const response = await this.client.post('/patients', data);
    return response.data;
  }

  async updatePatient(id: string, data: Partial<Patient>): Promise<ApiResponse<Patient>> {
    const response = await this.client.put(`/patients/${id}`, data);
    return response.data;
  }

  async deletePatient(id: string): Promise<ApiResponse<null>> {
    const response = await this.client.delete(`/patients/${id}`);
    return response.data;
  }

  // Rendez-vous
  async getAppointments(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<Appointment>>> {
    const response = await this.client.get(`/appointments?page=${page}&limit=${limit}`);
    return response.data;
  }

  async getAppointment(id: string): Promise<ApiResponse<Appointment>> {
    const response = await this.client.get(`/appointments/${id}`);
    return response.data;
  }

  async createAppointment(data: Partial<Appointment>): Promise<ApiResponse<Appointment>> {
    const response = await this.client.post('/appointments', data);
    return response.data;
  }

  async updateAppointment(id: string, data: Partial<Appointment>): Promise<ApiResponse<Appointment>> {
    const response = await this.client.put(`/appointments/${id}`, data);
    return response.data;
  }

  async cancelAppointment(id: string): Promise<ApiResponse<Appointment>> {
    const response = await this.client.patch(`/appointments/${id}/cancel`);
    return response.data;
  }

  async confirmAppointment(id: string): Promise<ApiResponse<Appointment>> {
    const response = await this.client.patch(`/appointments/${id}/confirm`);
    return response.data;
  }

  async completeAppointment(id: string): Promise<ApiResponse<Appointment>> {
    const response = await this.client.patch(`/appointments/${id}/complete`);
    return response.data;
  }

  // Prescriptions
  async getPrescriptions(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<Prescription>>> {
    const response = await this.client.get(`/prescriptions?page=${page}&limit=${limit}`);
    return response.data;
  }

  async getPrescription(id: string): Promise<ApiResponse<Prescription>> {
    const response = await this.client.get(`/prescriptions/${id}`);
    return response.data;
  }

  async createPrescription(data: Partial<Prescription>): Promise<ApiResponse<Prescription>> {
    const response = await this.client.post('/prescriptions', data);
    return response.data;
  }

  async updatePrescription(id: string, data: Partial<Prescription>): Promise<ApiResponse<Prescription>> {
    const response = await this.client.put(`/prescriptions/${id}`, data);
    return response.data;
  }

  async voidPrescription(id: string): Promise<ApiResponse<Prescription>> {
    const response = await this.client.patch(`/prescriptions/${id}/void`);
    return response.data;
  }

  // Résultats de laboratoire
  async getLabResults(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<LabResult>>> {
    const response = await this.client.get(`/lab-results?page=${page}&limit=${limit}`);
    return response.data;
  }

  async getLabResult(id: string): Promise<ApiResponse<LabResult>> {
    const response = await this.client.get(`/lab-results/${id}`);
    return response.data;
  }

  async createLabResult(data: Partial<LabResult>): Promise<ApiResponse<LabResult>> {
    const response = await this.client.post('/lab-results', data);
    return response.data;
  }

  async updateLabResult(id: string, data: Partial<LabResult>): Promise<ApiResponse<LabResult>> {
    const response = await this.client.put(`/lab-results/${id}`, data);
    return response.data;
  }

  async reviewLabResult(id: string): Promise<ApiResponse<LabResult>> {
    const response = await this.client.patch(`/lab-results/${id}/review`);
    return response.data;
  }

  // Notifications
  async getNotifications(page = 1, limit = 50): Promise<ApiResponse<PaginatedResponse<Notification>>> {
    const response = await this.client.get(`/notifications?page=${page}&limit=${limit}`);
    return response.data;
  }

  async markNotificationAsRead(id: string): Promise<ApiResponse<Notification>> {
    const response = await this.client.patch(`/notifications/${id}/read`);
    return response.data;
  }

  async markAllNotificationsAsRead(): Promise<ApiResponse<null>> {
    const response = await this.client.patch('/notifications/read-all');
    return response.data;
  }

  async deleteNotification(id: string): Promise<ApiResponse<null>> {
    const response = await this.client.delete(`/notifications/${id}`);
    return response.data;
  }

  // Utilisateurs
  async getUsers(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<User>>> {
    const response = await this.client.get(`/users?page=${page}&limit=${limit}`);
    return response.data;
  }

  async getUser(id: string): Promise<ApiResponse<User>> {
    const response = await this.client.get(`/users/${id}`);
    return response.data;
  }

  async updateUser(id: string, data: Partial<User>): Promise<ApiResponse<User>> {
    const response = await this.client.put(`/users/${id}`, data);
    return response.data;
  }

  async deactivateUser(id: string): Promise<ApiResponse<User>> {
    const response = await this.client.patch(`/users/${id}/deactivate`);
    return response.data;
  }

  async activateUser(id: string): Promise<ApiResponse<User>> {
    const response = await this.client.patch(`/users/${id}/activate`);
    return response.data;
  }

  // Upload de fichiers
  async uploadFile(file: File, type: 'avatar' | 'document' | 'lab-result'): Promise<ApiResponse<{ url: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const response = await this.client.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Statistiques et rapports
  async getDashboardStats(): Promise<ApiResponse<{
    totalPatients: number;
    totalAppointments: number;
    totalPrescriptions: number;
    totalLabResults: number;
    appointmentsToday: number;
    upcomingAppointments: number;
    recentPatients: Patient[];
    recentAppointments: Appointment[];
  }>> {
    const response = await this.client.get('/dashboard/stats');
    return response.data;
  }

  async getHealthStats(): Promise<ApiResponse<{
    totalPatients: number;
    newPatientsThisMonth: number;
    appointmentsThisMonth: number;
    prescriptionsThisMonth: number;
    labResultsThisMonth: number;
    patientGrowth: number[];
    appointmentTrends: number[];
  }>> {
    const response = await this.client.get('/reports/health-stats');
    return response.data;
  }

  // Recherche
  async searchPatients(query: string): Promise<ApiResponse<Patient[]>> {
    const response = await this.client.get(`/patients/search?q=${encodeURIComponent(query)}`);
    return response.data;
  }

  async searchAppointments(query: string): Promise<ApiResponse<Appointment[]>> {
    const response = await this.client.get(`/appointments/search?q=${encodeURIComponent(query)}`);
    return response.data;
  }

  async searchPrescriptions(query: string): Promise<ApiResponse<Prescription[]>> {
    const response = await this.client.get(`/prescriptions/search?q=${encodeURIComponent(query)}`);
    return response.data;
  }
}

// Factory / singleton - no SSR side effects at module import
let _apiInstance: ApiClient | null = null;

export function getApi(): ApiClient {
  if (_apiInstance) return _apiInstance;

  const base = getEnvVar('NEXT_PUBLIC_API_URL', 'http://localhost:3001/api');
  _apiInstance = new ApiClient(base);
  return _apiInstance;
}

// Export a client instance only on the client to avoid SSR side-effects
export const api = typeof window !== 'undefined' ? getApi() : null;

// Export des types pour utilisation dans les composants
export type { AxiosResponse };
