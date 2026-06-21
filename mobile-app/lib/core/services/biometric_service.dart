import 'dart:async';
import 'dart:io';
import 'package:flutter/services.dart';
import 'package:local_auth/local_auth.dart';
import 'package:local_auth_android/local_auth_android.dart';
import 'package:local_auth_darwin/local_auth_darwin.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../config/app_config.dart';
import '../utils/logger.dart';

class BiometricService {
  static final BiometricService _instance = BiometricService._internal();
  factory BiometricService() => _instance;
  BiometricService._internal();

  final LocalAuthentication _localAuth = LocalAuthentication();
  final FlutterSecureStorage _secureStorage = const FlutterSecureStorage();

  bool _isDeviceSupported = false;
  List<BiometricType> _availableBiometrics = [];
  bool _isInitialized = false;

  bool get isDeviceSupported => _isDeviceSupported;
  List<BiometricType> get availableBiometrics => _availableBiometrics;
  bool get isInitialized => _isInitialized;

  Future<void> initialize() async {
    await _initializeBiometrics();
    Logger.info('BiometricService initialized');
  }

  Future<void> _initializeBiometrics() async {
    try {
      // Check if device supports biometric authentication
      _isDeviceSupported = await _localAuth.isDeviceSupported();

      if (_isDeviceSupported) {
        // Get available biometric types
        _availableBiometrics = await _localAuth.getAvailableBiometrics();
      }

      _isInitialized = true;
      Logger.info(
          'Biometric support: $_isDeviceSupported, Available: $_availableBiometrics');
    } catch (e) {
      Logger.error('Failed to initialize biometrics: $e');
      _isInitialized = false;
    }
  }

  Future<bool> isBiometricEnabled() async {
    try {
      final isEnabled =
          await _secureStorage.read(key: AppConfig.biometricEnabledKey);
      return isEnabled == 'true';
    } catch (e) {
      Logger.error('Failed to check biometric status: $e');
      return false;
    }
  }

  Future<void> setBiometricEnabled(bool enabled) async {
    try {
      await _secureStorage.write(
        key: AppConfig.biometricEnabledKey,
        value: enabled.toString(),
      );
      Logger.info(
          'Biometric authentication ${enabled ? 'enabled' : 'disabled'}');
    } catch (e) {
      Logger.error('Failed to set biometric status: $e');
      rethrow;
    }
  }

  Future<bool> canAuthenticate() async {
    if (!_isInitialized) {
      await _initializeBiometrics();
    }

    return _isDeviceSupported && _availableBiometrics.isNotEmpty;
  }

  Future<bool> hasFingerprint() async {
    return _availableBiometrics.contains(BiometricType.fingerprint);
  }

  Future<bool> hasFaceId() async {
    return _availableBiometrics.contains(BiometricType.face);
  }

  Future<bool> hasIris() async {
    return _availableBiometrics.contains(BiometricType.iris);
  }

  Future<AuthenticationResult> authenticate({
    String reason = 'Authentification biométrique requise',
    bool useErrorDialogs = true,
    bool stickyAuth = true,
    bool biometricOnly = true,
  }) async {
    if (!await canAuthenticate()) {
      return AuthenticationResult(
        success: false,
        error: 'L\'appareil ne supporte pas l\'authentification biométrique',
      );
    }

    if (!await isBiometricEnabled()) {
      return AuthenticationResult(
        success: false,
        error: 'L\'authentification biométrique n\'est pas activée',
      );
    }

    try {
      final authenticated = await _localAuth.authenticate(
        localizedReason: reason,
        biometricOnly: biometricOnly,
        sensitiveTransaction: true,
        persistAcrossBackgrounding: stickyAuth,
        authMessages: [
          if (Platform.isIOS)
            const IOSAuthMessages(
              cancelButton: 'Annuler',
              localizedFallbackTitle: 'Utiliser le code',
            )
          else
            const AndroidAuthMessages(
              signInTitle: 'Authentification biométrique',
              signInHint: 'Touchez le capteur biometrique',
              cancelButton: 'Annuler',
            ),
        ],
      );

      if (authenticated) {
        Logger.info('Biometric authentication successful');
        return AuthenticationResult(success: true);
      } else {
        Logger.warning('Biometric authentication failed');
        return AuthenticationResult(
          success: false,
          error: 'Échec de l\'authentification biométrique',
        );
      }
    } on PlatformException catch (e) {
      String errorMessage = 'Erreur d\'authentification biométrique';

      switch (e.code) {
        case 'NotAvailable':
          errorMessage =
              'L\'authentification biométrique n\'est pas disponible sur cet appareil';
          break;
        case 'NotEnrolled':
          errorMessage = 'Aucune biométrie n\'est configurée sur cet appareil';
          break;
        case 'LockedOut':
          errorMessage = 'Trop de tentatives. Veuillez réessayer plus tard';
          break;
        case 'PermanentlyLockedOut':
          errorMessage =
              'Authentification biométrique bloquée. Utilisez votre mot de passe';
          break;
        case 'OtherOperatingSystem':
          errorMessage = 'Système d\'exploitation non supporté';
          break;
        case 'PasscodeNotSet':
          errorMessage = 'Aucun code de passe configuré';
          break;
        case 'UserCanceled':
          errorMessage = 'Authentification annulée par l\'utilisateur';
          break;
        case 'SystemError':
          errorMessage = 'Erreur système lors de l\'authentification';
          break;
        default:
          errorMessage = 'Erreur inconnue: ${e.message}';
      }

      Logger.error('Biometric authentication error: ${e.code} - ${e.message}');
      return AuthenticationResult(success: false, error: errorMessage);
    } catch (e) {
      Logger.error('Unexpected biometric authentication error: $e');
      return AuthenticationResult(
        success: false,
        error: 'Erreur inattendue lors de l\'authentification biométrique',
      );
    }
  }

  Future<bool> authenticateWithFallback({
    String reason = 'Authentification requise',
  }) async {
    // Try biometric first
    final result = await authenticate(reason: reason, biometricOnly: false);

    if (result.success) {
      return true;
    }

    // If biometric fails, try with device credentials (PIN/Pattern/Password)
    try {
      final authenticated = await _localAuth.authenticate(
        localizedReason: reason,
        biometricOnly: false,
        persistAcrossBackgrounding: true,
      );

      Logger.info(
          'Device credential authentication: ${authenticated ? 'success' : 'failed'}');
      return authenticated;
    } catch (e) {
      Logger.error('Device credential authentication error: $e');
      return false;
    }
  }

  Future<void> stopAuthentication() async {
    try {
      await _localAuth.stopAuthentication();
      Logger.info('Biometric authentication stopped');
    } catch (e) {
      Logger.error('Failed to stop biometric authentication: $e');
    }
  }

  Future<bool> checkBiometricAvailability() async {
    if (!_isInitialized) {
      await _initializeBiometrics();
    }

    if (!await canAuthenticate()) {
      return false;
    }

    if (!await isBiometricEnabled()) {
      return false;
    }

    return true;
  }

  Future<String> getBiometricType() async {
    if (!await canAuthenticate()) {
      return 'Non disponible';
    }

    if (await hasFaceId()) {
      return 'Face ID';
    } else if (await hasFingerprint()) {
      return 'Empreinte digitale';
    } else if (await hasIris()) {
      return 'Reconnaissance irienne';
    } else {
      return 'Biométrie';
    }
  }

  Future<bool> requestPermissions() async {
    return true;
  }

  Future<void> clearBiometricData() async {
    try {
      await _secureStorage.delete(key: AppConfig.biometricEnabledKey);
      Logger.info('Biometric data cleared');
    } catch (e) {
      Logger.error('Failed to clear biometric data: $e');
      rethrow;
    }
  }
}

class AuthenticationResult {
  final bool success;
  final String? error;

  AuthenticationResult({required this.success, this.error});

  @override
  String toString() {
    return 'AuthenticationResult(success: $success, error: $error)';
  }
}
