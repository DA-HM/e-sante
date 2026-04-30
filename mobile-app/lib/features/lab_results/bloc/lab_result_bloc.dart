import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';

abstract class LabResultEvent extends Equatable {
  const LabResultEvent();

  @override
  List<Object> get props => [];
}

class LoadLabResults extends LabResultEvent {}

class UploadLabResult extends LabResultEvent {
  final Map<String, dynamic> resultData;

  const UploadLabResult(this.resultData);

  @override
  List<Object> get props => [resultData];
}

class UpdateLabResult extends LabResultEvent {
  final String resultId;
  final Map<String, dynamic> updateData;

  const UpdateLabResult(this.resultId, this.updateData);

  @override
  List<Object> get props => [resultId, updateData];
}

class DeleteLabResult extends LabResultEvent {
  final String resultId;

  const DeleteLabResult(this.resultId);

  @override
  List<Object> get props => [resultId];
}

abstract class LabResultState extends Equatable {
  const LabResultState();

  @override
  List<Object> get props => [];
}

class LabResultInitial extends LabResultState {}

class LabResultLoading extends LabResultState {}

class LabResultLoaded extends LabResultState {
  final List<Map<String, dynamic>> labResults;

  const LabResultLoaded(this.labResults);

  @override
  List<Object> get props => [labResults];
}

class LabResultError extends LabResultState {
  final String message;

  const LabResultError(this.message);

  @override
  List<Object> get props => [message];
}

class LabResultUploaded extends LabResultState {}

class LabResultUpdated extends LabResultState {}

class LabResultDeleted extends LabResultState {}

class LabResultBloc extends Bloc<LabResultEvent, LabResultState> {
  LabResultBloc() : super(LabResultInitial()) {
    on<LoadLabResults>(_onLoadLabResults);
    on<UploadLabResult>(_onUploadLabResult);
    on<UpdateLabResult>(_onUpdateLabResult);
    on<DeleteLabResult>(_onDeleteLabResult);
  }

  Future<void> _onLoadLabResults(LoadLabResults event, Emitter<LabResultState> emit) async {
    emit(LabResultLoading());
    try {
      await Future.delayed(const Duration(seconds: 1));
      final labResults = [
        {
          'id': '1',
          'patientName': 'Alassane Diallo',
          'testType': 'Analyse sanguine',
          'testDate': '2025-04-28',
          'status': 'completed',
          'results': {
            'hemoglobin': '14.5 g/dL',
            'whiteBloodCells': '7.2 x 10^9/L',
            'redBloodCells': '4.8 x 10^12/L',
          },
          'doctor': 'Dr. Abdoulaye',
        },
      ];
      emit(LabResultLoaded(labResults));
    } catch (e) {
      emit(LabResultError('Erreur lors du chargement des résultats: $e'));
    }
  }

  Future<void> _onUploadLabResult(UploadLabResult event, Emitter<LabResultState> emit) async {
    try {
      await Future.delayed(const Duration(seconds: 1));
      emit(LabResultUploaded());
      add(LoadLabResults());
    } catch (e) {
      emit(LabResultError('Erreur lors de l\'upload: $e'));
    }
  }

  Future<void> _onUpdateLabResult(UpdateLabResult event, Emitter<LabResultState> emit) async {
    try {
      await Future.delayed(const Duration(seconds: 1));
      emit(LabResultUpdated());
      add(LoadLabResults());
    } catch (e) {
      emit(LabResultError('Erreur lors de la mise à jour: $e'));
    }
  }

  Future<void> _onDeleteLabResult(DeleteLabResult event, Emitter<LabResultState> emit) async {
    try {
      await Future.delayed(const Duration(seconds: 1));
      emit(LabResultDeleted());
      add(LoadLabResults());
    } catch (e) {
      emit(LabResultError('Erreur lors de la suppression: $e'));
    }
  }
}
