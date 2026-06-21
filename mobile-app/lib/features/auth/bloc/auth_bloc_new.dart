import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';

import '../../../core/services/api_service.dart';
import '../../../core/services/storage_service.dart';
import '../../../core/services/biometric_service.dart';
import '../../../core/utils/logger.dart';
import '../../../core/config/app_config.dart';
import 'auth_event.dart';
import 'auth_state.dart';

class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final ApiService _apiService;
  final StorageService _storageService;
  final BiometricService _biometricService;

  AuthBloc({
    required ApiService apiService,
    required StorageService storageService,
    required BiometricService biometricService,
  })  : _apiService = apiService,
        _storageService = storageService,
        _biometricService = biometricService,
        super(AuthInitial()) {
    on<AuthStarted>(_onAuthStarted);
    on<LoginRequested>(_onLoginRequested);
    on<RegisterRequested>(_onRegisterRequested);
    on<BiometricLoginRequested>(_onBiometricLoginRequested);
    on<CheckBiometricAvailability>(_onCheckBiometricAvailability);
    on<LogoutRequested>(_onLogoutRequested);
    on<ForgotPasswordRequested>(_onForgotPasswordRequested);
    on<ResetPasswordRequested>(_onResetPasswordRequested);
    on<RefreshTokenRequested>(_onRefreshTokenRequested);
    on<UpdateProfileRequested>(_onUpdateProfileRequested);
    on<ChangePasswordRequested>(_onChangePasswordRequested);
    on<DeleteAccountRequested>(_onDeleteAccountRequested);
    on<EnableBiometricRequested>(_onEnableBiometricRequested);
    on<DisableBiometricRequested>(_onDisableBiometricRequested);
  }

  Future<void> _onAuthStarted(
    AuthStarted event,
    Emitter<AuthState> emit,
  ) async {
    try {
      emit(AuthLoading());
      
      // Check if user has stored credentials
      final token = await _storageService.getAuthToken();
      final userData = await _storageService.getUserData();
      
      if (token != null && userData != null) {
        // Verify token is still valid
        final response = await _apiService.get<Map<String, dynamic>>('/auth/verify');
        
        if (response.success) {
          final isBiometricEnabled = await _biometricService.isBiometricEnabled();
          emit(Authenticated(
            user: userData,
            token: token,
            isBiometricEnabled: isBiometricEnabled,
          ));
        } else {
          // Token invalid, clear stored data
          await _clearAuthData();
          emit(Unauthenticated());
        }
      } else {
        emit(Unauthenticated());
      }
    } catch (e) {
      Logger.error('Auth start error: $e');
      await _clearAuthData();
      emit(Unauthenticated());
    }
  }

  Future<void> _onLoginRequested(
    LoginRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      emit(AuthLoading());
      
      final response = await _apiService.post<Map<String, dynamic>>(
        '/auth/login',
        data: {
          'email': event.email,
          'password': event.password,
          'rememberMe': event.rememberMe,
        },
      );
      
      if (response.success) {
        final data = response.data!;
        final user = data['user'] as Map<String, dynamic>;
        final token = data['accessToken'] as String;
        final refreshToken = data['refreshToken'] as String?;
        
        // Store credentials
        await _storageService.saveAuthToken(token);
        if (refreshToken != null) {
          await _storageService.saveRefreshToken(refreshToken);
        }
        await _storageService.saveUserData(user);
        
        final isBiometricEnabled = await _biometricService.isBiometricEnabled();
        
        emit(Authenticated(
          user: user,
          token: token,
          isBiometricEnabled: isBiometricEnabled,
        ));
        
        Logger.logUserAction('login', parameters: {'email': event.email});
      } else {
        emit(AuthFailure(message: response.error ?? 'Échec de la connexion'));
      }
    } catch (e) {
      Logger.error('Login error: $e');
      emit(AuthFailure(message: 'Erreur de connexion: ${e.toString()}'));
    }
  }

  Future<void> _onRegisterRequested(
    RegisterRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      emit(AuthLoading());
      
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
      
      if (response.success) {
        final data = response.data!;
        final user = data['user'] as Map<String, dynamic>;
        final token = data['accessToken'] as String;
        final refreshToken = data['refreshToken'] as String?;
        
        // Store credentials
        await _storageService.saveAuthToken(token);
        if (refreshToken != null) {
          await _storageService.saveRefreshToken(refreshToken);
        }
        await _storageService.saveUserData(user);
        
        emit(Authenticated(
          user: user,
          token: token,
          isBiometricEnabled: false,
        ));
        
        Logger.logUserAction('register', parameters: {'email': event.email});
      } else {
        emit(AuthFailure(message: response.error ?? 'Échec de l\'inscription'));
      }
    } catch (e) {
      Logger.error('Register error: $e');
      emit(AuthFailure(message: 'Erreur d\'inscription: ${e.toString()}'));
    }
  }

  Future<void> _onBiometricLoginRequested(
    BiometricLoginRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      emit(AuthLoading());
      
      // Check if biometric is enabled
      final isBiometricEnabled = await _biometricService.isBiometricEnabled();
      if (!isBiometricEnabled) {
        emit(AuthFailure(message: 'L\'authentification biométrique n\'est pas activée'));
        return;
      }
      
      // Perform biometric authentication
      final result = await _biometricService.authenticate(
        reason: 'Connexion avec l\'authentification biométrique',
      );
      
      if (result.success) {
        // Get stored credentials and login
        final userData = await _storageService.getUserData();
        final token = await _storageService.getAuthToken();
        
        if (userData != null && token != null) {
          emit(Authenticated(
            user: userData,
            token: token,
            isBiometricEnabled: true,
          ));
          
          Logger.logBiometricEvent('login_success');
        } else {
          emit(AuthFailure(message: 'Aucune donnée de connexion stockée'));
        }
      } else {
        emit(AuthFailure(message: result.error ?? 'Échec de l\'authentification biométrique'));
        Logger.logBiometricEvent('login_failed', error: result.error);
      }
    } catch (e) {
      Logger.error('Biometric login error: $e');
      emit(AuthFailure(message: 'Erreur biométrique: ${e.toString()}'));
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
      Logger.error('Check biometric availability error: $e');
      emit(const BiometricAvailable(
        isAvailable: false,
        biometricType: 'Non disponible',
      ));
    }
  }

  Future<void> _onLogoutRequested(
    LogoutRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      // Call logout API
      await _apiService.post('/auth/logout');
    } catch (e) {
      Logger.warning('Logout API call failed: $e');
    } finally {
      // Clear local data regardless of API call success
      await _clearAuthData();
      emit(Unauthenticated());
      Logger.logUserAction('logout');
    }
  }

  Future<void> _onForgotPasswordRequested(
    ForgotPasswordRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      emit(AuthLoading());
      
      final response = await _apiService.post<Map<String, dynamic>>(
        '/auth/forgot-password',
        data: {'email': event.email},
      );
      
      if (response.success) {
        emit(PasswordResetEmailSent(email: event.email));
        Logger.logUserAction('forgot_password', parameters: {'email': event.email});
      } else {
        emit(AuthFailure(message: response.error ?? 'Échec de l\'envoi de l\'email'));
      }
    } catch (e) {
      Logger.error('Forgot password error: $e');
      emit(AuthFailure(message: 'Erreur: ${e.toString()}'));
    }
  }

  Future<void> _onResetPasswordRequested(
    ResetPasswordRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      emit(AuthLoading());
      
      final response = await _apiService.post<Map<String, dynamic>>(
        '/auth/reset-password',
        data: {
          'token': event.token,
          'newPassword': event.newPassword,
        },
      );
      
      if (response.success) {
        emit(PasswordResetSuccess());
        Logger.logUserAction('password_reset');
      } else {
        emit(AuthFailure(message: response.error ?? 'Échec de la réinitialisation du mot de passe'));
      }
    } catch (e) {
      Logger.error('Reset password error: $e');
      emit(AuthFailure(message: 'Erreur: ${e.toString()}'));
    }
  }

  Future<void> _onRefreshTokenRequested(
    RefreshTokenRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      final refreshToken = await _storageService.getRefreshToken();
      if (refreshToken == null) {
        emit(const AuthFailure(message: 'No refresh token available'));
        return;
      }
      
      final response = await _apiService.post<Map<String, dynamic>>(
        '/auth/refresh',
        data: {'refreshToken': refreshToken},
      );
      
      if (response.success) {
        final data = response.data!;
        final newToken = data['accessToken'] as String;
        final newRefreshToken = data['refreshToken'] as String?;
        
        await _storageService.saveAuthToken(newToken);
        if (newRefreshToken != null) {
          await _storageService.saveRefreshToken(newRefreshToken);
        }
        
        // Keep current state but update token
        if (state is Authenticated) {
          final currentState = state as Authenticated;
          emit(currentState.copyWith(token: newToken));
        }
      } else {
        await _clearAuthData();
        emit(Unauthenticated());
      }
    } catch (e) {
      Logger.error('Refresh token error: $e');
      await _clearAuthData();
      emit(Unauthenticated());
    }
  }

  Future<void> _onUpdateProfileRequested(
    UpdateProfileRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      emit(AuthLoading());
      
      final response = await _apiService.put<Map<String, dynamic>>(
        '/users/profile',
        data: event.profileData,
      );
      
      if (response.success) {
        final updatedUser = response.data!;
        await _storageService.saveUserData(updatedUser);
        
        emit(ProfileUpdated(updatedUser: updatedUser));
        
        // Update current authenticated state
        if (state is Authenticated) {
          final currentState = state as Authenticated;
          emit(currentState.copyWith(user: updatedUser));
        }
        
        Logger.logUserAction('profile_update');
      } else {
        emit(AuthFailure(message: response.error ?? 'Échec de la mise à jour du profil'));
      }
    } catch (e) {
      Logger.error('Update profile error: $e');
      emit(AuthFailure(message: 'Erreur: ${e.toString()}'));
    }
  }

  Future<void> _onChangePasswordRequested(
    ChangePasswordRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      emit(AuthLoading());
      
      final response = await _apiService.post<Map<String, dynamic>>(
        '/auth/change-password',
        data: {
          'currentPassword': event.currentPassword,
          'newPassword': event.newPassword,
        },
      );
      
      if (response.success) {
        emit(PasswordChanged());
        Logger.logUserAction('password_change');
      } else {
        emit(AuthFailure(message: response.error ?? 'Échec du changement de mot de passe'));
      }
    } catch (e) {
      Logger.error('Change password error: $e');
      emit(AuthFailure(message: 'Erreur: ${e.toString()}'));
    }
  }

  Future<void> _onDeleteAccountRequested(
    DeleteAccountRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      emit(AuthLoading());
      
      final response = await _apiService.delete<Map<String, dynamic>>(
        '/users/account',
        data: {'password': event.password},
      );
      
      if (response.success) {
        await _clearAuthData();
        emit(AccountDeleted());
        Logger.logUserAction('account_delete');
      } else {
        emit(AuthFailure(message: response.error ?? 'Échec de la suppression du compte'));
      }
    } catch (e) {
      Logger.error('Delete account error: $e');
      emit(AuthFailure(message: 'Erreur: ${e.toString()}'));
    }
  }

  Future<void> _onEnableBiometricRequested(
    EnableBiometricRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      // First check biometric availability
      final isAvailable = await _biometricService.checkBiometricAvailability();
      if (!isAvailable) {
        emit(const AuthFailure(message: 'L\'authentification biométrique n\'est pas disponible'));
        return;
      }
      
      // Authenticate to enable biometric
      final result = await _biometricService.authenticate(
        reason: 'Activer l\'authentification biométrique',
      );
      
      if (result.success) {
        await _biometricService.setBiometricEnabled(true);
        
        if (state is Authenticated) {
          final currentState = state as Authenticated;
          emit(currentState.copyWith(isBiometricEnabled: true));
        }
        
        emit(BiometricEnabled());
        Logger.logBiometricEvent('enabled');
      } else {
        emit(AuthFailure(message: result.error ?? 'Échec de l\'activation biométrique'));
      }
    } catch (e) {
      Logger.error('Enable biometric error: $e');
      emit(AuthFailure(message: 'Erreur: ${e.toString()}'));
    }
  }

  Future<void> _onDisableBiometricRequested(
    DisableBiometricRequested event,
    Emitter<AuthState> emit,
  ) async {
    try {
      await _biometricService.setBiometricEnabled(false);
      
      if (state is Authenticated) {
        final currentState = state as Authenticated;
        emit(currentState.copyWith(isBiometricEnabled: false));
      }
      
      emit(BiometricDisabled());
      Logger.logBiometricEvent('disabled');
    } catch (e) {
      Logger.error('Disable biometric error: $e');
      emit(AuthFailure(message: 'Erreur: ${e.toString()}'));
    }
  }

  Future<void> _clearAuthData() async {
    try {
      await _storageService.clearAuthTokens();
      await _storageService.clearUserData();
      await _biometricService.clearBiometricData();
    } catch (e) {
      Logger.error('Clear auth data error: $e');
    }
  }
}
