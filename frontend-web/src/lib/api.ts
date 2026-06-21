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

declare const process: { env: { NEXT_PUBLIC_API_URL?: string } };
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function fetchWithAuth<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (response.status === 401) {
    window.location.href = '/auth/login';
    throw new Error('Session expirée');
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Erreur réseau' }));
    throw new Error(error.message || `Erreur HTTP ${response.status}`);
  }

  return response.json();
}

// Configuration de l'API client
class ApiClient {

  // Authentification
  async login(credentials: LoginCredentials): Promise<ApiResponse<AuthResponse>> {
    return fetchWithAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async register(data: RegisterData): Promise<ApiResponse<AuthResponse>> {
    return fetchWithAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async logout(): Promise<ApiResponse<null>> {
    return fetchWithAuth('/auth/logout', {
      method: 'POST',
    });
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return fetchWithAuth('/auth/me');
  }

  // Patients
  async getPatients(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<Patient>>> {
    return fetchWithAuth(`/patients?page=${page}&limit=${limit}`);
  }

  async getPatient(id: string): Promise<ApiResponse<Patient>> {
    return fetchWithAuth(`/patients/${id}`);
  }

  async createPatient(data: Partial<Patient>): Promise<ApiResponse<Patient>> {
    return fetchWithAuth('/patients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePatient(id: string, data: Partial<Patient>): Promise<ApiResponse<Patient>> {
    return fetchWithAuth(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePatient(id: string): Promise<ApiResponse<null>> {
    return fetchWithAuth(`/patients/${id}`, {
      method: 'DELETE',
    });
  }

  // Rendez-vous
  async getAppointments(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<Appointment>>> {
    return fetchWithAuth(`/appointments?page=${page}&limit=${limit}`);
  }

  async getAppointment(id: string): Promise<ApiResponse<Appointment>> {
    return fetchWithAuth(`/appointments/${id}`);
  }

  async createAppointment(data: Partial<Appointment>): Promise<ApiResponse<Appointment>> {
    return fetchWithAuth('/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAppointment(id: string, data: Partial<Appointment>): Promise<ApiResponse<Appointment>> {
    return fetchWithAuth(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async cancelAppointment(id: string): Promise<ApiResponse<Appointment>> {
    return fetchWithAuth(`/appointments/${id}/cancel`, {
      method: 'PATCH',
    });
  }

  async confirmAppointment(id: string): Promise<ApiResponse<Appointment>> {
    return fetchWithAuth(`/appointments/${id}/confirm`, {
      method: 'PATCH',
    });
  }

  async completeAppointment(id: string): Promise<ApiResponse<Appointment>> {
    return fetchWithAuth(`/appointments/${id}/complete`, {
      method: 'PATCH',
    });
  }

  // Prescriptions
  async getPrescriptions(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<Prescription>>> {
    return fetchWithAuth(`/prescriptions?page=${page}&limit=${limit}`);
  }

  async getPrescription(id: string): Promise<ApiResponse<Prescription>> {
    return fetchWithAuth(`/prescriptions/${id}`);
  }

  async createPrescription(data: Partial<Prescription>): Promise<ApiResponse<Prescription>> {
    return fetchWithAuth('/prescriptions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePrescription(id: string, data: Partial<Prescription>): Promise<ApiResponse<Prescription>> {
    return fetchWithAuth(`/prescriptions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async voidPrescription(id: string): Promise<ApiResponse<Prescription>> {
    return fetchWithAuth(`/prescriptions/${id}/void`, {
      method: 'PATCH',
    });
  }

  // Résultats de laboratoire
  async getLabResults(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<LabResult>>> {
    return fetchWithAuth(`/lab-results?page=${page}&limit=${limit}`);
  }

  async getLabResult(id: string): Promise<ApiResponse<LabResult>> {
    return fetchWithAuth(`/lab-results/${id}`);
  }

  async createLabResult(data: Partial<LabResult>): Promise<ApiResponse<LabResult>> {
    return fetchWithAuth('/lab-results', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateLabResult(id: string, data: Partial<LabResult>): Promise<ApiResponse<LabResult>> {
    return fetchWithAuth(`/lab-results/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async reviewLabResult(id: string): Promise<ApiResponse<LabResult>> {
    return fetchWithAuth(`/lab-results/${id}/review`, {
      method: 'PATCH',
    });
  }

  // Notifications
  async getNotifications(page = 1, limit = 50): Promise<ApiResponse<PaginatedResponse<Notification>>> {
    return fetchWithAuth(`/notifications?page=${page}&limit=${limit}`);
  }

  async markNotificationAsRead(id: string): Promise<ApiResponse<Notification>> {
    return fetchWithAuth(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  async markAllNotificationsAsRead(): Promise<ApiResponse<null>> {
    return fetchWithAuth('/notifications/read-all', {
      method: 'PATCH',
    });
  }

  async deleteNotification(id: string): Promise<ApiResponse<null>> {
    return fetchWithAuth(`/notifications/${id}`, {
      method: 'DELETE',
    });
  }

  // Utilisateurs
  async getUsers(page = 1, limit = 20): Promise<ApiResponse<PaginatedResponse<User>>> {
    return fetchWithAuth(`/users?page=${page}&limit=${limit}`);
  }

  async getUser(id: string): Promise<ApiResponse<User>> {
    return fetchWithAuth(`/users/${id}`);
  }

  async updateUser(id: string, data: Partial<User>): Promise<ApiResponse<User>> {
    return fetchWithAuth(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deactivateUser(id: string): Promise<ApiResponse<User>> {
    return fetchWithAuth(`/users/${id}/deactivate`, {
      method: 'PATCH',
    });
  }

  async activateUser(id: string): Promise<ApiResponse<User>> {
    return fetchWithAuth(`/users/${id}/activate`, {
      method: 'PATCH',
    });
  }

  // Upload de fichiers
  async uploadFile(file: File, type: 'avatar' | 'document' | 'lab-result'): Promise<ApiResponse<{ url: string }>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erreur upload' }));
      throw new Error(error.message);
    }

    return response.json();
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
    return fetchWithAuth('/dashboard/stats');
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
    return fetchWithAuth('/reports/health-stats');
  }

  // Recherche
  async searchPatients(query: string): Promise<ApiResponse<Patient[]>> {
    return fetchWithAuth(`/patients/search?q=${encodeURIComponent(query)}`);
  }

  async searchAppointments(query: string): Promise<ApiResponse<Appointment[]>> {
    return fetchWithAuth(`/appointments/search?q=${encodeURIComponent(query)}`);
  }

  async searchPrescriptions(query: string): Promise<ApiResponse<Prescription[]>> {
    return fetchWithAuth(`/prescriptions/search?q=${encodeURIComponent(query)}`);
  }
}

// Export de l'instance unique
export const api = new ApiClient();
export const apiClient = {
  get: <T = any>(url: string) => fetchWithAuth<T>(url),
  post: <T = any>(url: string, data?: unknown) =>
    fetchWithAuth<T>(url, { method: 'POST', body: JSON.stringify(data ?? {}) }),
  put: <T = any>(url: string, data?: unknown) =>
    fetchWithAuth<T>(url, { method: 'PUT', body: JSON.stringify(data ?? {}) }),
  patch: <T = any>(url: string, data?: unknown) =>
    fetchWithAuth<T>(url, { method: 'PATCH', body: JSON.stringify(data ?? {}) }),
  delete: <T = any>(url: string) => fetchWithAuth<T>(url, { method: 'DELETE' }),
};
