import 'package:equatable/equatable.dart';

abstract class AuthState extends Equatable {
  const AuthState();

  @override
  List<Object> get props => [];
}

class AuthInitial extends AuthState {}

class AuthLoading extends AuthState {}

class Authenticated extends AuthState {
  final Map<String, dynamic> user;
  final String token;
  final bool isBiometricEnabled;

  const Authenticated({
    required this.user,
    required this.token,
    this.isBiometricEnabled = false,
  });

  @override
  List<Object> get props => [user, token, isBiometricEnabled];

  Authenticated copyWith({
    Map<String, dynamic>? user,
    String? token,
    bool? isBiometricEnabled,
  }) {
    return Authenticated(
      user: user ?? this.user,
      token: token ?? this.token,
      isBiometricEnabled: isBiometricEnabled ?? this.isBiometricEnabled,
    );
  }
}

class Unauthenticated extends AuthState {}

class AuthFailure extends AuthState {
  final String message;
  final String? errorCode;

  const AuthFailure({required this.message, this.errorCode});

  @override
  List<Object> get props => [message, if (errorCode != null) errorCode];

  @override
  String toString() => 'AuthFailure(message: $message, errorCode: $errorCode)';
}

class BiometricAvailable extends AuthState {
  final bool isAvailable;
  final String biometricType;

  const BiometricAvailable({
    required this.isAvailable,
    this.biometricType = 'Non disponible',
  });

  @override
  List<Object> get props => [isAvailable, biometricType];
}

class PasswordResetEmailSent extends AuthState {
  final String email;

  const PasswordResetEmailSent({required this.email});

  @override
  List<Object> get props => [email];
}

class PasswordResetSuccess extends AuthState {}

class ProfileUpdated extends AuthState {
  final Map<String, dynamic> updatedUser;

  const ProfileUpdated({required this.updatedUser});

  @override
  List<Object> get props => [updatedUser];
}

class PasswordChanged extends AuthState {}

class AccountDeleted extends AuthState {}

class BiometricEnabled extends AuthState {}

class BiometricDisabled extends AuthState {}
