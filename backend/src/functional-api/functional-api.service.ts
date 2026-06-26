import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { randomUUID } from 'crypto';

type RecordMap<T extends { id: string }> = Map<string, T>;

interface UserRecord {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PatientRecord {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodType?: string;
  allergies: string[];
  chronicDiseases: string[];
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface AppointmentRecord {
  id: string;
  patientId?: string;
  doctorId?: string;
  scheduledDate?: string;
  date?: string;
  time?: string;
  status: string;
  type?: string;
  notes?: string;
  reason?: string;
  createdAt: string;
  updatedAt: string;
}

interface PrescriptionRecord {
  id: string;
  patientId?: string;
  doctorId?: string;
  diagnosis?: string;
  medications: unknown[];
  status: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface LabResultRecord {
  id: string;
  patientId?: string;
  doctorId?: string;
  testType?: string;
  results: unknown[];
  status: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

interface NotificationRecord {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
}

const now = () => new Date().toISOString();

@Injectable()
export class FunctionalApiService {
  private readonly users: RecordMap<UserRecord> = new Map();
  private readonly patients: RecordMap<PatientRecord> = new Map();
  private readonly appointments: RecordMap<AppointmentRecord> = new Map();
  private readonly prescriptions: RecordMap<PrescriptionRecord> = new Map();
  private readonly labResults: RecordMap<LabResultRecord> = new Map();
  private readonly notifications: RecordMap<NotificationRecord> = new Map();

  constructor() {
    this.seed();
  }

  private seed() {
    const admin = this.createUser({
      firstName: 'Admin',
      lastName: 'E-Sante',
      email: 'admin@e-sante.local',
      password: 'Admin123456!',
      role: 'admin',
      phone: '+22700000000',
    });

    const patient = this.createPatient({
      firstName: 'Aminata',
      lastName: 'Diallo',
      email: 'aminata.diallo@example.ne',
      phone: '+22720304050',
      dateOfBirth: '1985-03-15',
      gender: 'FEMALE',
      bloodType: 'O_POSITIVE',
      allergies: ['Penicilline'],
      chronicDiseases: ['Hypertension'],
    });

    this.createAppointment({
      patientId: patient.id,
      doctorId: admin.id,
      date: new Date().toISOString().slice(0, 10),
      time: '09:00',
      type: 'consultation',
      reason: 'Consultation de suivi',
    });

    this.createPrescription({
      patientId: patient.id,
      doctorId: admin.id,
      diagnosis: 'Hypertension',
      medications: [{ name: 'Amlodipine', dosage: '5mg', frequency: '1/jour' }],
    });

    this.createLabResult({
      patientId: patient.id,
      doctorId: admin.id,
      testType: 'NFS',
      results: [{ name: 'Hemoglobine', value: '13.1', unit: 'g/dL', status: 'normal' }],
      status: 'completed',
    });

    this.createNotification({
      userId: admin.id,
      title: 'Bienvenue',
      message: 'Votre espace E-Sante est pret.',
      type: 'system',
    });
  }

  private paginate<T>(items: T[], page = 1, limit = 20) {
    const safePage = Number(page) > 0 ? Number(page) : 1;
    const safeLimit = Number(limit) > 0 ? Number(limit) : 20;
    const start = (safePage - 1) * safeLimit;

    return {
      items: items.slice(start, start + safeLimit),
      total: items.length,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(items.length / safeLimit)),
    };
  }

  private findOrThrow<T extends { id: string }>(store: RecordMap<T>, id: string, label: string): T {
    const value = store.get(id);
    if (!value) throw new NotFoundException(`${label} not found`);
    return value;
  }

  login(email: string, password: string) {
    const user = [...this.users.values()].find((item) => item.email === email);
    if (!user || user.password !== password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { password: _password, ...safeUser } = user;
    return {
      user: safeUser,
      token: Buffer.from(`${user.id}:${Date.now()}`).toString('base64url'),
      refreshToken: Buffer.from(`${user.id}:refresh:${Date.now()}`).toString('base64url'),
      expiresIn: 900,
    };
  }

  createUser(input: Partial<UserRecord>) {
    const timestamp = now();
    const user: UserRecord = {
      id: randomUUID(),
      firstName: input.firstName || 'Utilisateur',
      lastName: input.lastName || 'Demo',
      email: input.email || `user-${Date.now()}@example.ne`,
      password: input.password || 'Password123!',
      phone: input.phone,
      role: input.role || 'patient',
      isActive: input.isActive ?? true,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.users.set(user.id, user);
    return user;
  }

  listUsers(page?: number, limit?: number) {
    return this.paginate([...this.users.values()].map(({ password, ...user }) => user), page, limit);
  }

  updateUser(id: string, input: Partial<UserRecord>) {
    const user = this.findOrThrow(this.users, id, 'User');
    const updated = { ...user, ...input, id, updatedAt: now() };
    this.users.set(id, updated);
    const { password, ...safeUser } = updated;
    return safeUser;
  }

  removeUser(id: string) {
    this.findOrThrow(this.users, id, 'User');
    this.users.delete(id);
  }

  createPatient(input: Partial<PatientRecord>) {
    const timestamp = now();
    const patient: PatientRecord = {
      id: randomUUID(),
      firstName: input.firstName || 'Patient',
      lastName: input.lastName || 'Demo',
      email: input.email,
      phone: input.phone,
      dateOfBirth: input.dateOfBirth,
      gender: input.gender || 'OTHER',
      bloodType: input.bloodType || 'UNKNOWN',
      allergies: input.allergies || [],
      chronicDiseases: input.chronicDiseases || [],
      status: input.status || 'active',
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.patients.set(patient.id, patient);
    return patient;
  }

  listPatients(page?: number, limit?: number, search?: string) {
    const needle = search?.toLowerCase();
    const items = [...this.patients.values()].filter((patient) => !needle
      || patient.firstName.toLowerCase().includes(needle)
      || patient.lastName.toLowerCase().includes(needle)
      || patient.email?.toLowerCase().includes(needle)
      || patient.phone?.includes(needle));
    return this.paginate(items, page, limit);
  }

  getPatient(id: string) {
    return this.findOrThrow(this.patients, id, 'Patient');
  }

  updatePatient(id: string, input: Partial<PatientRecord>) {
    const patient = this.getPatient(id);
    const updated = { ...patient, ...input, id, updatedAt: now() };
    this.patients.set(id, updated);
    return updated;
  }

  removePatient(id: string) {
    this.getPatient(id);
    this.patients.delete(id);
  }

  createAppointment(input: Partial<AppointmentRecord>) {
    const timestamp = now();
    const appointment: AppointmentRecord = {
      id: randomUUID(),
      patientId: input.patientId,
      doctorId: input.doctorId,
      scheduledDate: input.scheduledDate,
      date: input.date,
      time: input.time,
      type: input.type || 'consultation',
      reason: input.reason,
      notes: input.notes,
      status: input.status || 'scheduled',
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.appointments.set(appointment.id, appointment);
    return appointment;
  }

  listAppointments(page?: number, limit?: number) {
    return this.paginate([...this.appointments.values()], page, limit);
  }

  getAppointment(id: string) {
    return this.findOrThrow(this.appointments, id, 'Appointment');
  }

  updateAppointment(id: string, input: Partial<AppointmentRecord>) {
    const appointment = this.findOrThrow(this.appointments, id, 'Appointment');
    const updated = { ...appointment, ...input, id, updatedAt: now() };
    this.appointments.set(id, updated);
    return updated;
  }

  transitionAppointment(id: string, status: string, extra: Partial<AppointmentRecord> = {}) {
    return this.updateAppointment(id, { ...extra, status });
  }

  removeAppointment(id: string) {
    this.findOrThrow(this.appointments, id, 'Appointment');
    this.appointments.delete(id);
  }

  createPrescription(input: Partial<PrescriptionRecord>) {
    const timestamp = now();
    const prescription: PrescriptionRecord = {
      id: randomUUID(),
      patientId: input.patientId,
      doctorId: input.doctorId,
      diagnosis: input.diagnosis,
      medications: input.medications || [],
      status: input.status || 'active',
      isActive: input.isActive ?? true,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.prescriptions.set(prescription.id, prescription);
    return prescription;
  }

  listPrescriptions(page?: number, limit?: number) {
    return this.paginate([...this.prescriptions.values()], page, limit);
  }

  updatePrescription(id: string, input: Partial<PrescriptionRecord>) {
    const prescription = this.findOrThrow(this.prescriptions, id, 'Prescription');
    const updated = { ...prescription, ...input, id, updatedAt: now() };
    this.prescriptions.set(id, updated);
    return updated;
  }

  cancelPrescription(id: string) {
    return this.updatePrescription(id, { status: 'cancelled', isActive: false });
  }

  removePrescription(id: string) {
    this.findOrThrow(this.prescriptions, id, 'Prescription');
    this.prescriptions.delete(id);
  }

  createLabResult(input: Partial<LabResultRecord>) {
    const timestamp = now();
    const result: LabResultRecord = {
      id: randomUUID(),
      patientId: input.patientId,
      doctorId: input.doctorId,
      testType: input.testType,
      results: input.results || [],
      status: input.status || 'pending',
      notes: input.notes,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.labResults.set(result.id, result);
    return result;
  }

  listLabResults(page?: number, limit?: number) {
    return this.paginate([...this.labResults.values()], page, limit);
  }

  updateLabResult(id: string, input: Partial<LabResultRecord>) {
    const result = this.findOrThrow(this.labResults, id, 'Lab result');
    const updated = { ...result, ...input, id, updatedAt: now() };
    this.labResults.set(id, updated);
    return updated;
  }

  createNotification(input: Partial<NotificationRecord>) {
    const notification: NotificationRecord = {
      id: randomUUID(),
      userId: input.userId,
      title: input.title || 'Notification',
      message: input.message || '',
      type: input.type || 'system',
      isRead: input.isRead ?? false,
      createdAt: now(),
    };
    this.notifications.set(notification.id, notification);
    return notification;
  }

  listNotifications(page?: number, limit?: number) {
    return this.paginate([...this.notifications.values()], page, limit);
  }

  markNotificationRead(id: string) {
    const notification = this.findOrThrow(this.notifications, id, 'Notification');
    const updated = { ...notification, isRead: true, readAt: now() };
    this.notifications.set(id, updated);
    return updated;
  }

  markAllNotificationsRead() {
    for (const notification of this.notifications.values()) {
      this.notifications.set(notification.id, { ...notification, isRead: true, readAt: now() });
    }
  }

  removeNotification(id: string) {
    this.findOrThrow(this.notifications, id, 'Notification');
    this.notifications.delete(id);
  }

  dashboardStats() {
    const today = new Date().toISOString().slice(0, 10);
    const appointments = [...this.appointments.values()];
    const prescriptions = [...this.prescriptions.values()];
    const labResults = [...this.labResults.values()];
    return {
      totalPatients: this.patients.size,
      newPatients: this.patients.size,
      totalAppointments: this.appointments.size,
      totalPrescriptions: this.prescriptions.size,
      totalLabResults: this.labResults.size,
      appointmentsToday: appointments.filter((item) => item.date === today).length,
      completedAppointments: appointments.filter((item) => item.status === 'completed').length,
      activePrescriptions: prescriptions.filter((item) => item.status === 'active').length,
      pendingLabResults: labResults.filter((item) => item.status === 'pending').length,
      emergencyCases: 0,
      systemUptime: 99.9,
      upcomingAppointments: appointments.filter((item) => item.status === 'scheduled').length,
      recentPatients: [...this.patients.values()].slice(-5).reverse(),
      recentAppointments: appointments.slice(-5).reverse(),
    };
  }

  recentActivities() {
    return [
      ...[...this.patients.values()].slice(-3).map((patient) => ({
        id: patient.id,
        type: 'patient',
        title: 'Patient enregistre',
        description: `${patient.firstName} ${patient.lastName}`,
        time: patient.createdAt,
        color: 'blue',
      })),
      ...[...this.appointments.values()].slice(-3).map((appointment) => ({
        id: appointment.id,
        type: 'appointment',
        title: 'Rendez-vous',
        description: appointment.reason || appointment.type || 'Rendez-vous medical',
        time: appointment.createdAt,
        color: 'green',
      })),
    ];
  }
}
