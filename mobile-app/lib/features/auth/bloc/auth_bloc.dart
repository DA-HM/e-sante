import 'package:bloc/bloc.dart';

import '../../../core/services/api_service.dart';
import '../../../core/services/biometric_service.dart';
import '../../../core/services/storage_service.dart';
import 'auth_event.dart';
import 'auth_state.dart';

class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final ApiService _apiService;
  final StorageService _storageService;
  final BiometricService _biometricService;

  AuthBloc({
    ApiService? apiService,
    StorageService? storageService,
    BiometricService? biometricService,
  })  : _apiService = apiService ?? ApiService(),
        _storageService = storageService ?? StorageService(),
        _biometricService = biometricService ?? BiometricService(),
        super(AuthInitial()) {
    on<AuthStarted>(_onAuthStarted);
    on<LoginRequested>(_onLoginRequested);
    on<RegisterRequested>(_onRegisterRequested);
    on<LogoutRequested>(_onLogoutRequested);
    on<BiometricLoginRequested>(_onBiometricLoginRequested);
    on<CheckBiometricAvailability>(_onCheckBiometricAvailability);
  }

  Future<void> _onAuthStarted(
    AuthStarted event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());
    try {
      // Check if user is already authenticated
      final token = await _storageService.getAuthToken();
      final user = await _storageService.getUserData();
      if (token != null && user != null) {
        emit(Authenticated(
          user: user,
          token: token,
          isBiometricEnabled: await _biometricService.isBiometricEnabled(),
        ));
      } else {
        emit(Unauthenticated());
      }
    } catch (e) {
      emit(AuthFailure(message: e.toString()));
    }
  }

  Future<void> _onLoginRequested(
    LoginRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());
    try {
      final response = await _apiService.post<Map<String, dynamic>>(
        '/auth/login',
        data: {
          'email': event.email,
          'password': event.password,
          'rememberMe': event.rememberMe,
        },
      );

      if (!response.success || response.data == null) {
        emit(AuthFailure(message: response.error ?? 'Echec de la connexion'));
        return;
      }

      final data = response.data!;
      final user = Map<String, dynamic>.from(data['user'] as Map);
      final token = data['accessToken'] as String;
      final refreshToken = data['refreshToken'] as String?;

      await _storageService.saveAuthToken(token);
      if (refreshToken != null) {
        await _storageService.saveRefreshToken(refreshToken);
      }
      await _storageService.saveUserData(user);

      emit(Authenticated(
        user: user,
        token: token,
        isBiometricEnabled: await _biometricService.isBiometricEnabled(),
      ));
    } catch (e) {
      emit(AuthFailure(message: e.toString()));
    }
  }

  Future<void> _onRegisterRequested(
    RegisterRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());
    try {
      final response = await _apiService.post<Map<String, dynamic>>(
        '/auth/register',
        data: {
          'firstName': event.firstName,
          'lastName': event.lastName,
          'email': event.email,
          'password': event.password,
          'phoneNumber': event.phoneNumber,
          'dateOfBirth': event.dateOfBirth,
        },
      );

      if (!response.success || response.data == null) {
        emit(AuthFailure(message: response.error ?? 'Echec de l inscription'));
        return;
      }

      final data = response.data!;
      final user = Map<String, dynamic>.from(data['user'] as Map);
      final token = data['accessToken'] as String;
      final refreshToken = data['refreshToken'] as String?;

      await _storageService.saveAuthToken(token);
      if (refreshToken != null) {
        await _storageService.saveRefreshToken(refreshToken);
      }
      await _storageService.saveUserData(user);

      emit(Authenticated(user: user, token: token));
    } catch (e) {
      emit(AuthFailure(message: e.toString()));
    }
  }

  Future<void> _onLogoutRequested(
    LogoutRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());
    try {
      await _storageService.clearAuthTokens();
      await _storageService.clearUserData();
      emit(Unauthenticated());
    } catch (e) {
      emit(AuthFailure(message: e.toString()));
    }
  }

  Future<void> _onBiometricLoginRequested(
    BiometricLoginRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());
    try {
      final result = await _biometricService.authenticate(
        reason: 'Connexion avec authentification biometrique',
      );
      if (!result.success) {
        emit(AuthFailure(message: result.error ?? 'Echec biometrique'));
        return;
      }

      final user = await _storageService.getUserData();
      final token = await _storageService.getAuthToken();
      if (user == null || token == null) {
        emit(const AuthFailure(message: 'Aucune session locale disponible'));
        return;
      }

      emit(Authenticated(
        user: user,
        token: token,
        isBiometricEnabled: true,
      ));
    } catch (e) {
      emit(AuthFailure(message: e.toString()));
    }
  }

  Future<void> _onCheckBiometricAvailability(
    CheckBiometricAvailability event,
    Emitter<AuthState> emit,
  ) async {
    try {
      final isAvailable = await _biometricService.checkBiometricAvailability();
      final biometricType = await _biometricService.getBiometricType();
      emit(BiometricAvailable(
        isAvailable: isAvailable,
        biometricType: biometricType,
      ));
    } catch (e) {
      emit(BiometricAvailable(isAvailable: false));
    }
  }
}
