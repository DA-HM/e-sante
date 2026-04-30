import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';

// Events
abstract class MedicalEvent extends Equatable {
  const MedicalEvent();

  @override
  List<Object> get props => [];
}

class LoadDashboardData extends MedicalEvent {}

class LoadAppointments extends MedicalEvent {}

class LoadPrescriptions extends MedicalEvent {}

class LoadLabResults extends MedicalEvent {}

class LoadMedicalRecords extends MedicalEvent {}

class RefreshMedicalData extends MedicalEvent {}

// States
abstract class MedicalState extends Equatable {
  const MedicalState();

  @override
  List<Object> get props => [];
}

class MedicalInitial extends MedicalState {}

class MedicalLoading extends MedicalState {}

class MedicalError extends MedicalState {
  final String message;

  const MedicalError(this.message);

  @override
  List<Object> get props => [message];
}

class MedicalDashboardLoaded extends MedicalState {
  final String userName;
  final String userRole;
  final List<Map<String, dynamic>> upcomingAppointments;
  final List<Map<String, dynamic>> activePrescriptions;
  final List<Map<String, dynamic>> recentNotifications;
  final Map<String, dynamic> healthData;
  final int unreadMessages;

  const MedicalDashboardLoaded({
    required this.userName,
    required this.userRole,
    required this.upcomingAppointments,
    required this.activePrescriptions,
    required this.recentNotifications,
    required this.healthData,
    required this.unreadMessages,
  });

  @override
  List<Object> get props => [
        userName,
        userRole,
        upcomingAppointments,
        activePrescriptions,
        recentNotifications,
        healthData,
        unreadMessages,
      ];
}

class MedicalAppointmentsLoaded extends MedicalState {
  final List<Map<String, dynamic>> appointments;

  const MedicalAppointmentsLoaded(this.appointments);

  @override
  List<Object> get props => [appointments];
}

class MedicalPrescriptionsLoaded extends MedicalState {
  final List<Map<String, dynamic>> prescriptions;

  const MedicalPrescriptionsLoaded(this.prescriptions);

  @override
  List<Object> get props => [prescriptions];
}

class MedicalLabResultsLoaded extends MedicalState {
  final List<Map<String, dynamic>> labResults;

  const MedicalLabResultsLoaded(this.labResults);

  @override
  List<Object> get props => [labResults];
}

class MedicalRecordsLoaded extends MedicalState {
  final List<Map<String, dynamic>> records;

  const MedicalRecordsLoaded(this.records);

  @override
  List<Object> get props => [records];
}

// BLoC
class MedicalBloc extends Bloc<MedicalEvent, MedicalState> {
  MedicalBloc() : super(MedicalInitial()) {
    on<LoadDashboardData>(_onLoadDashboardData);
    on<LoadAppointments>(_onLoadAppointments);
    on<LoadPrescriptions>(_onLoadPrescriptions);
    on<LoadLabResults>(_onLoadLabResults);
    on<LoadMedicalRecords>(_onLoadMedicalRecords);
    on<RefreshMedicalData>(_onRefreshMedicalData);
  }

  Future<void> _onLoadDashboardData(
    LoadDashboardData event,
    Emitter<MedicalState> emit,
  ) async {
    emit(MedicalLoading());
    
    try {
      // Simulate API call
      await Future.delayed(const Duration(seconds: 2));
      
      // Mock data
      final dashboardData = MedicalDashboardLoaded(
        userName: 'Dr. Abdoulaye',
        userRole: 'doctor',
        upcomingAppointments: [
          {
            'id': '1',
            'patientName': 'Alassane Diallo',
            'time': '09:00',
            'date': '2025-04-29',
            'type': 'Consultation',
          },
          {
            'id': '2',
            'patientName': 'Mariam Seydou',
            'time': '10:30',
            'date': '2025-04-29',
            'type': 'Suivi',
          },
        ],
        activePrescriptions: [
          {
            'id': '1',
            'patientName': 'Alassane Diallo',
            'medication': 'Paracétamol 500mg',
            'dosage': '1 comprimé 3x/jour',
            'duration': '7 jours',
          },
        ],
        recentNotifications: [
          {
            'id': '1',
            'title': 'Nouveau message',
            'message': 'Patient Alassane a envoyé un message',
            'time': '08:30',
            'read': false,
          },
        ],
        healthData: {
          'totalPatients': 156,
          'appointmentsToday': 8,
          'pendingReports': 3,
          'urgentCases': 1,
        },
        unreadMessages: 5,
      );
      
      emit(dashboardData);
    } catch (e) {
      emit(MedicalError('Erreur lors du chargement des données: $e'));
    }
  }

  Future<void> _onLoadAppointments(
    LoadAppointments event,
    Emitter<MedicalState> emit,
  ) async {
    emit(MedicalLoading());
    
    try {
      await Future.delayed(const Duration(seconds: 1));
      
      final appointments = [
        {
          'id': '1',
          'patientName': 'Alassane Diallo',
          'time': '09:00',
          'date': '2025-04-29',
          'type': 'Consultation',
          'status': 'confirmed',
        },
        {
          'id': '2',
          'patientName': 'Mariam Seydou',
          'time': '10:30',
          'date': '2025-04-29',
          'type': 'Suivi',
          'status': 'confirmed',
        },
      ];
      
      emit(MedicalAppointmentsLoaded(appointments));
    } catch (e) {
      emit(MedicalError('Erreur lors du chargement des rendez-vous: $e'));
    }
  }

  Future<void> _onLoadPrescriptions(
    LoadPrescriptions event,
    Emitter<MedicalState> emit,
  ) async {
    emit(MedicalLoading());
    
    try {
      await Future.delayed(const Duration(seconds: 1));
      
      final prescriptions = [
        {
          'id': '1',
          'patientName': 'Alassane Diallo',
          'medication': 'Paracétamol 500mg',
          'dosage': '1 comprimé 3x/jour',
          'duration': '7 jours',
          'status': 'active',
        },
      ];
      
      emit(MedicalPrescriptionsLoaded(prescriptions));
    } catch (e) {
      emit(MedicalError('Erreur lors du chargement des prescriptions: $e'));
    }
  }

  Future<void> _onLoadLabResults(
    LoadLabResults event,
    Emitter<MedicalState> emit,
  ) async {
    emit(MedicalLoading());
    
    try {
      await Future.delayed(const Duration(seconds: 1));
      
      final labResults = [
        {
          'id': '1',
          'patientName': 'Alassane Diallo',
          'testType': 'Analyse sanguine',
          'date': '2025-04-28',
          'status': 'completed',
        },
      ];
      
      emit(MedicalLabResultsLoaded(labResults));
    } catch (e) {
      emit(MedicalError('Erreur lors du chargement des résultats de laboratoire: $e'));
    }
  }

  Future<void> _onLoadMedicalRecords(
    LoadMedicalRecords event,
    Emitter<MedicalState> emit,
  ) async {
    emit(MedicalLoading());
    
    try {
      await Future.delayed(const Duration(seconds: 1));
      
      final records = [
        {
          'id': '1',
          'patientName': 'Alassane Diallo',
          'recordType': 'Consultation',
          'date': '2025-04-28',
          'doctor': 'Dr. Abdoulaye',
        },
      ];
      
      emit(MedicalRecordsLoaded(records));
    } catch (e) {
      emit(MedicalError('Erreur lors du chargement des dossiers médicaux: $e'));
    }
  }

  Future<void> _onRefreshMedicalData(
    RefreshMedicalData event,
    Emitter<MedicalState> emit,
  ) async {
    // Refresh all data by loading dashboard again
    add(LoadDashboardData());
  }
}
