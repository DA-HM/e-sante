import { getEnvVar } from '@/lib/env';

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

class ApiClient {
  constructor(private readonly baseURL: string) {}

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers = new Headers(options.headers);
    const isFormData = options.body instanceof FormData;

    if (!isFormData && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${this.baseURL}${path}`, {
      ...options,
      headers,
    });

    if (response.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      window.location.href = '/auth/login';
    }

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const message =
        typeof payload === 'object' && payload && 'message' in payload
          ? String((payload as { message: unknown }).message)
          : `API request failed with status ${response.status}`;
      throw new Error(message);
    }

    return payload as T;
  }

  get<T = any>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'GET' });
  }

  post<T = any>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
    });
  }

  put<T = any>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: 'PUT',
      body: JSON.stringify(body ?? {}),
    });
  }

  delete<T = any>(path: string): Promise<T> {
    return this.request<T>(path, { method: 'DELETE' });
  }

  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> {
    return this.post('/auth/login', credentials);
  }

  async register(data: RegisterData): Promise<ApiResponse<AuthResponse>> {
    return this.post('/auth/register', data);
  }

  async refreshToken(refreshToken: string): Promise<ApiResponse<AuthResponse>> {
    return this.post('/auth/refresh', { refreshToken });
  }

  async logout(): Promise<ApiResponse<null>> {
    return this.post('/auth/logout');
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.get('/auth/me');
  }

  async getPatients(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<Patient>>> {
    return this.get(`/patients?page=${page}&limit=${limit}`);
  }

  async getPatient(id: string): Promise<ApiResponse<Patient>> {
    return this.get(`/patients/${id}`);
  }

  async createPatient(data: Partial<Patient>): Promise<ApiResponse<Patient>> {
    return this.post('/patients', data);
  }

  async updatePatient(id: string, data: Partial<Patient>): Promise<ApiResponse<Patient>> {
    return this.put(`/patients/${id}`, data);
  }

  async deletePatient(id: string): Promise<ApiResponse<null>> {
    return this.delete(`/patients/${id}`);
  }

  async getAppointments(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<Appointment>>> {
    return this.get(`/appointments?page=${page}&limit=${limit}`);
  }

  async getAppointment(id: string): Promise<ApiResponse<Appointment>> {
    return this.get(`/appointments/${id}`);
  }

  async createAppointment(data: Partial<Appointment>): Promise<ApiResponse<Appointment>> {
    return this.post('/appointments', data);
  }

  async updateAppointment(id: string, data: Partial<Appointment>): Promise<ApiResponse<Appointment>> {
    return this.put(`/appointments/${id}`, data);
  }

  async cancelAppointment(id: string, reason = 'Annulation demandee depuis le frontend'): Promise<ApiResponse<Appointment>> {
    return this.post(`/appointments/${id}/cancel`, { reason });
  }

  async confirmAppointment(id: string): Promise<ApiResponse<Appointment>> {
    return this.post(`/appointments/${id}/confirm`);
  }

  async completeAppointment(id: string): Promise<ApiResponse<Appointment>> {
    return this.post(`/appointments/${id}/complete`);
  }

  async getPrescriptions(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<Prescription>>> {
    return this.get(`/prescriptions?page=${page}&limit=${limit}`);
  }

  async getPrescription(id: string): Promise<ApiResponse<Prescription>> {
    return this.get(`/prescriptions/${id}`);
  }

  async createPrescription(data: Partial<Prescription>): Promise<ApiResponse<Prescription>> {
    return this.post('/prescriptions', data);
  }

  async updatePrescription(id: string, data: Partial<Prescription>): Promise<ApiResponse<Prescription>> {
    return this.put(`/prescriptions/${id}`, data);
  }

  async voidPrescription(id: string, reason = 'Annulation demandee depuis le frontend'): Promise<ApiResponse<Prescription>> {
    return this.post(`/prescriptions/${id}/cancel`, { reason });
  }

  async getLabResults(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<LabResult>>> {
    return this.get(`/lab-results?page=${page}&limit=${limit}`);
  }

  async getLabResult(id: string): Promise<ApiResponse<LabResult>> {
    return this.get(`/lab-results/${id}`);
  }

  async createLabResult(data: Partial<LabResult>): Promise<ApiResponse<LabResult>> {
    return this.post('/lab-results', data);
  }

  async updateLabResult(id: string, data: Partial<LabResult>): Promise<ApiResponse<LabResult>> {
    return this.put(`/lab-results/${id}`, data);
  }

  async reviewLabResult(id: string): Promise<ApiResponse<LabResult>> {
    return this.post(`/lab-results/${id}/review`);
  }

  async getNotifications(page = 1, limit = 50): Promise<ApiResponse<PaginatedResponse<Notification>>> {
    return this.get(`/notifications?page=${page}&limit=${limit}`);
  }

  async markNotificationAsRead(id: string): Promise<ApiResponse<Notification>> {
    return this.post(`/notifications/${id}/read`);
  }

  async markAllNotificationsAsRead(): Promise<ApiResponse<null>> {
    return this.post('/notifications/read-all');
  }

  async deleteNotification(id: string): Promise<ApiResponse<null>> {
    return this.delete(`/notifications/${id}`);
  }

  async getUsers(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<User>>> {
    return this.get(`/users?page=${page}&limit=${limit}`);
  }

  async getUser(id: string): Promise<ApiResponse<User>> {
    return this.get(`/users/${id}`);
  }

  async updateUser(id: string, data: Partial<User>): Promise<ApiResponse<User>> {
    return this.put(`/users/${id}`, data);
  }

  async deactivateUser(id: string): Promise<ApiResponse<User>> {
    return this.put(`/users/${id}`, { isActive: false });
  }

  async activateUser(id: string): Promise<ApiResponse<User>> {
    return this.put(`/users/${id}`, { isActive: true });
  }

  async uploadFile(file: File, type: 'avatar' | 'document' | 'lab-result'): Promise<ApiResponse<{ url: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    return this.post('/upload', formData);
  }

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
    return this.get('/analytics/dashboard-stats');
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
    return this.get('/analytics/patients');
  }

  async searchPatients(query: string): Promise<ApiResponse<Patient[]>> {
    return this.post('/patients/search', { query });
  }

  async searchAppointments(query: string): Promise<ApiResponse<Appointment[]>> {
    return this.get(`/appointments?search=${encodeURIComponent(query)}`);
  }

  async searchPrescriptions(query: string): Promise<ApiResponse<Prescription[]>> {
    return this.get(`/prescriptions?search=${encodeURIComponent(query)}`);
  }
}

let apiInstance: ApiClient | null = null;

export function getApi(): ApiClient {
  if (apiInstance) return apiInstance;

  const base = getEnvVar('NEXT_PUBLIC_API_URL', 'http://localhost:3001/api');
  apiInstance = new ApiClient(base.replace(/\/$/, ''));
  return apiInstance;
}

export const api = typeof window !== 'undefined' ? getApi() : null;
export const apiClient = getApi();
