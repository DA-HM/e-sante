import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';

abstract class ProfileEvent extends Equatable {
  const ProfileEvent();

  @override
  List<Object> get props => [];
}

class LoadProfile extends ProfileEvent {}

class UpdateProfile extends ProfileEvent {
  final Map<String, dynamic> profileData;

  const UpdateProfile(this.profileData);

  @override
  List<Object> get props => [profileData];
}

class ChangePassword extends ProfileEvent {
  final String currentPassword;
  final String newPassword;

  const ChangePassword(this.currentPassword, this.newPassword);

  @override
  List<Object> get props => [currentPassword, newPassword];
}

abstract class ProfileState extends Equatable {
  const ProfileState();

  @override
  List<Object> get props => [];
}

class ProfileInitial extends ProfileState {}

class ProfileLoading extends ProfileState {}

class ProfileLoaded extends ProfileState {
  final Map<String, dynamic> profile;

  const ProfileLoaded(this.profile);

  @override
  List<Object> get props => [profile];
}

class ProfileError extends ProfileState {
  final String message;

  const ProfileError(this.message);

  @override
  List<Object> get props => [message];
}

class ProfileUpdated extends ProfileState {}

class PasswordChanged extends ProfileState {}

class ProfileBloc extends Bloc<ProfileEvent, ProfileState> {
  ProfileBloc() : super(ProfileInitial()) {
    on<LoadProfile>(_onLoadProfile);
    on<UpdateProfile>(_onUpdateProfile);
    on<ChangePassword>(_onChangePassword);
  }

  Future<void> _onLoadProfile(LoadProfile event, Emitter<ProfileState> emit) async {
    emit(ProfileLoading());
    try {
      await Future.delayed(const Duration(seconds: 1));
      final profile = {
        'id': '1',
        'firstName': 'Abdoulaye',
        'lastName': 'Mohamed',
        'email': 'abdoulaye@esante.ne',
        'phone': '+227 12345678',
        'role': 'doctor',
        'specialization': 'Médecine générale',
        'address': 'Niamey, Niger',
        'avatar': null,
      };
      emit(ProfileLoaded(profile));
    } catch (e) {
      emit(ProfileError('Erreur lors du chargement du profil: $e'));
    }
  }

  Future<void> _onUpdateProfile(UpdateProfile event, Emitter<ProfileState> emit) async {
    if (state is ProfileLoaded) {
      try {
        await Future.delayed(const Duration(seconds: 1));
        emit(ProfileUpdated());
        add(LoadProfile());
      } catch (e) {
        emit(ProfileError('Erreur lors de la mise à jour: $e'));
      }
    }
  }

  Future<void> _onChangePassword(ChangePassword event, Emitter<ProfileState> emit) async {
    try {
      await Future.delayed(const Duration(seconds: 1));
      emit(PasswordChanged());
    } catch (e) {
      emit(ProfileError('Erreur lors du changement de mot de passe: $e'));
    }
  }
}
