import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';

abstract class PrescriptionEvent extends Equatable {
  const PrescriptionEvent();

  @override
  List<Object> get props => [];
}

class LoadPrescriptions extends PrescriptionEvent {}

class CreatePrescription extends PrescriptionEvent {
  final Map<String, dynamic> prescriptionData;

  const CreatePrescription(this.prescriptionData);

  @override
  List<Object> get props => [prescriptionData];
}

class UpdatePrescription extends PrescriptionEvent {
  final String prescriptionId;
  final Map<String, dynamic> updateData;

  const UpdatePrescription(this.prescriptionId, this.updateData);

  @override
  List<Object> get props => [prescriptionId, updateData];
}

class DeletePrescription extends PrescriptionEvent {
  final String prescriptionId;

  const DeletePrescription(this.prescriptionId);

  @override
  List<Object> get props => [prescriptionId];
}

abstract class PrescriptionState extends Equatable {
  const PrescriptionState();

  @override
  List<Object> get props => [];
}

class PrescriptionInitial extends PrescriptionState {}

class PrescriptionLoading extends PrescriptionState {}

class PrescriptionLoaded extends PrescriptionState {
  final List<Map<String, dynamic>> prescriptions;

  const PrescriptionLoaded(this.prescriptions);

  @override
  List<Object> get props => [prescriptions];
}

class PrescriptionError extends PrescriptionState {
  final String message;

  const PrescriptionError(this.message);

  @override
  List<Object> get props => [message];
}

class PrescriptionCreated extends PrescriptionState {}

class PrescriptionUpdated extends PrescriptionState {}

class PrescriptionDeleted extends PrescriptionState {}

class PrescriptionBloc extends Bloc<PrescriptionEvent, PrescriptionState> {
  PrescriptionBloc() : super(PrescriptionInitial()) {
    on<LoadPrescriptions>(_onLoadPrescriptions);
    on<CreatePrescription>(_onCreatePrescription);
    on<UpdatePrescription>(_onUpdatePrescription);
    on<DeletePrescription>(_onDeletePrescription);
  }

  Future<void> _onLoadPrescriptions(LoadPrescriptions event, Emitter<PrescriptionState> emit) async {
    emit(PrescriptionLoading());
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
          'prescribedDate': '2025-04-28',
          'prescribedBy': 'Dr. Abdoulaye',
        },
      ];
      emit(PrescriptionLoaded(prescriptions));
    } catch (e) {
      emit(PrescriptionError('Erreur lors du chargement des prescriptions: $e'));
    }
  }

  Future<void> _onCreatePrescription(CreatePrescription event, Emitter<PrescriptionState> emit) async {
    try {
      await Future.delayed(const Duration(seconds: 1));
      emit(PrescriptionCreated());
      add(LoadPrescriptions());
    } catch (e) {
      emit(PrescriptionError('Erreur lors de la création: $e'));
    }
  }

  Future<void> _onUpdatePrescription(UpdatePrescription event, Emitter<PrescriptionState> emit) async {
    try {
      await Future.delayed(const Duration(seconds: 1));
      emit(PrescriptionUpdated());
      add(LoadPrescriptions());
    } catch (e) {
      emit(PrescriptionError('Erreur lors de la mise à jour: $e'));
    }
  }

  Future<void> _onDeletePrescription(DeletePrescription event, Emitter<PrescriptionState> emit) async {
    try {
      await Future.delayed(const Duration(seconds: 1));
      emit(PrescriptionDeleted());
      add(LoadPrescriptions());
    } catch (e) {
      emit(PrescriptionError('Erreur lors de la suppression: $e'));
    }
  }
}
