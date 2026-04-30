import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';

abstract class AppointmentEvent extends Equatable {
  const AppointmentEvent();

  @override
  List<Object> get props => [];
}

class LoadAppointments extends AppointmentEvent {}

class BookAppointment extends AppointmentEvent {
  final Map<String, dynamic> appointmentData;

  const BookAppointment(this.appointmentData);

  @override
  List<Object> get props => [appointmentData];
}

class CancelAppointment extends AppointmentEvent {
  final String appointmentId;

  const CancelAppointment(this.appointmentId);

  @override
  List<Object> get props => [appointmentId];
}

class RescheduleAppointment extends AppointmentEvent {
  final String appointmentId;
  final String newDateTime;

  const RescheduleAppointment(this.appointmentId, this.newDateTime);

  @override
  List<Object> get props => [appointmentId, newDateTime];
}

abstract class AppointmentState extends Equatable {
  const AppointmentState();

  @override
  List<Object> get props => [];
}

class AppointmentInitial extends AppointmentState {}

class AppointmentLoading extends AppointmentState {}

class AppointmentLoaded extends AppointmentState {
  final List<Map<String, dynamic>> appointments;

  const AppointmentLoaded(this.appointments);

  @override
  List<Object> get props => [appointments];
}

class AppointmentError extends AppointmentState {
  final String message;

  const AppointmentError(this.message);

  @override
  List<Object> get props => [message];
}

class AppointmentBooked extends AppointmentState {}

class AppointmentCancelled extends AppointmentState {}

class AppointmentRescheduled extends AppointmentState {}

class AppointmentBloc extends Bloc<AppointmentEvent, AppointmentState> {
  AppointmentBloc() : super(AppointmentInitial()) {
    on<LoadAppointments>(_onLoadAppointments);
    on<BookAppointment>(_onBookAppointment);
    on<CancelAppointment>(_onCancelAppointment);
    on<RescheduleAppointment>(_onRescheduleAppointment);
  }

  Future<void> _onLoadAppointments(LoadAppointments event, Emitter<AppointmentState> emit) async {
    emit(AppointmentLoading());
    try {
      await Future.delayed(const Duration(seconds: 1));
      final appointments = [
        {
          'id': '1',
          'patientName': 'Alassane Diallo',
          'dateTime': '2025-04-29T09:00:00Z',
          'type': 'Consultation',
          'status': 'confirmed',
          'notes': 'Consultation de routine',
        },
        {
          'id': '2',
          'patientName': 'Mariam Seydou',
          'dateTime': '2025-04-29T10:30:00Z',
          'type': 'Suivi',
          'status': 'confirmed',
          'notes': 'Suivi post-traitement',
        },
      ];
      emit(AppointmentLoaded(appointments));
    } catch (e) {
      emit(AppointmentError('Erreur lors du chargement des rendez-vous: $e'));
    }
  }

  Future<void> _onBookAppointment(BookAppointment event, Emitter<AppointmentState> emit) async {
    try {
      await Future.delayed(const Duration(seconds: 1));
      emit(AppointmentBooked());
      add(LoadAppointments());
    } catch (e) {
      emit(AppointmentError('Erreur lors de la réservation: $e'));
    }
  }

  Future<void> _onCancelAppointment(CancelAppointment event, Emitter<AppointmentState> emit) async {
    try {
      await Future.delayed(const Duration(seconds: 1));
      emit(AppointmentCancelled());
      add(LoadAppointments());
    } catch (e) {
      emit(AppointmentError('Erreur lors de l\'annulation: $e'));
    }
  }

  Future<void> _onRescheduleAppointment(RescheduleAppointment event, Emitter<AppointmentState> emit) async {
    try {
      await Future.delayed(const Duration(seconds: 1));
      emit(AppointmentRescheduled());
      add(LoadAppointments());
    } catch (e) {
      emit(AppointmentError('Erreur lors du report: $e'));
    }
  }
}
