import 'package:flutter/widgets.dart';
import 'package:flutter/material.dart';

class AppConfig {
  // App Information
  static const String appName = 'E-Santé Niger';
  static const String appVersion = '1.0.0';
  static const String buildNumber = '1';

  // API Configuration
  static const String baseUrl = 'https://api.e-sante.ne';
  static const String apiVersion = 'v1';
  static const Duration apiTimeout = Duration(seconds: 30);

  // Development URLs
  static const String devBaseUrl = 'http://localhost:3000';
  static const String stagingBaseUrl = 'https://staging-api.e-sante.ne';

  // Firebase Configuration
  static const String firebaseProjectId = 'e-sante-niger';
  static const String firebaseAppId = '1:123456789:android:abcdef';
  static const String firebaseMessagingSenderId = '123456789';

  // Security
  static const Duration sessionTimeout = Duration(hours: 8);
  static const Duration biometricTimeout = Duration(minutes: 5);
  static const int maxLoginAttempts = 3;
  static const Duration lockoutDuration = Duration(minutes: 15);

  // Storage Keys
  static const String tokenKey = 'auth_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userKey = 'user_data';
  static const String biometricEnabledKey = 'biometric_enabled';
  static const String languageKey = 'language';
  static const String themeKey = 'theme';
  static const String notificationsKey = 'notifications_enabled';

  // Cache Configuration
  static const Duration cacheExpiration = Duration(hours: 24);
  static const int maxCacheSize = 100 * 1024 * 1024; // 100MB

  // Notification Configuration
  static const String notificationChannelId = 'e_sante_notifications';
  static const String notificationChannelName = 'E-Santé Notifications';
  static const String notificationChannelDescription =
      'Notifications médicales et rappels';

  // Medical Data
  static const int maxFileSize = 10 * 1024 * 1024; // 10MB
  static const List<String> allowedImageFormats = ['jpg', 'jpeg', 'png', 'gif'];
  static const List<String> allowedDocumentFormats = ['pdf', 'doc', 'docx'];

  // Map Configuration
  static const double defaultMapZoom = 14.0;
  static const double maxMapZoom = 18.0;
  static const double minMapZoom = 2.0;

  // Health Data
  static const Duration healthDataSyncInterval = Duration(hours: 6);
  static const int maxHealthRecords = 1000;

  // Emergency
  static const String emergencyNumber = '117'; // Niger emergency number
  static const String supportNumber = '+227 20 20 20 20';
  static const String supportEmail = 'support@e-sante.ne';

  // Legal
  static const String privacyPolicyUrl = 'https://e-sante.ne/privacy';
  static const String termsOfServiceUrl = 'https://e-sante.ne/terms';
  static const String aboutUrl = 'https://e-sante.ne/about';

  // Feature Flags
  static const bool enableBiometrics = true;
  static const bool enablePushNotifications = true;
  static const bool enableHealthIntegration = true;
  static const bool enableLocationServices = true;
  static const bool enableOfflineMode = true;
  static const bool enableDarkMode = true;

  // Rate Limiting
  static const int maxApiCallsPerMinute = 60;
  static const int maxImageUploadsPerDay = 20;
  static const int maxDocumentUploadsPerDay = 10;

  // Validation Rules
  static const int minPasswordLength = 8;
  static const int maxPasswordLength = 128;
  static const int minPhoneNumberLength = 10;
  static const int maxPhoneNumberLength = 15;

  // UI Configuration
  static const double defaultPadding = 16.0;
  static const double borderRadius = 12.0;
  static const double buttonHeight = 48.0;
  static const int animationDuration = 300; // milliseconds

  // Colors (for programmatic use)
  static const int primaryColorValue = 0xFF1976D2; // Blue
  static const int secondaryColorValue = 0xFF4CAF50; // Green
  static const int errorColorValue = 0xFFF44336; // Red
  static const int warningColorValue = 0xFFFF9800; // Orange
  static const int successColorValue = 0xFF4CAF50; // Green

  // Environment
  static const String environment = String.fromEnvironment(
    'ENVIRONMENT',
    defaultValue: 'development',
  );

  // Debug mode
  static const bool isDebugMode = !bool.fromEnvironment('dart.vm.product');

  // Current environment configuration
  static String get currentBaseUrl {
    switch (environment) {
      case 'production':
        return baseUrl;
      case 'staging':
        return stagingBaseUrl;
      default:
        return devBaseUrl;
    }
  }

  // API Base URL with version
  static String get apiBaseUrl => '$currentBaseUrl/api/$apiVersion';

  // Logging level
  static bool get enableDebugLogs =>
      isDebugMode || environment == 'development';

  // Analytics
  static const bool enableAnalytics = true;
  static const bool enableCrashReporting = true;

  // Performance
  static const int maxConcurrentRequests = 5;
  static const Duration requestTimeout = Duration(seconds: 30);
  static const Duration connectionTimeout = Duration(seconds: 10);

  // Offline mode
  static const Duration offlineSyncInterval = Duration(minutes: 15);
  static const int maxOfflineQueueSize = 100;

  // Medical emergency thresholds
  static const double highBloodPressureThreshold = 140.0; // mmHg
  static const double lowBloodPressureThreshold = 90.0; // mmHg
  static const double highHeartRateThreshold = 100.0; // bpm
  static const double lowHeartRateThreshold = 60.0; // bpm
  static const double highTemperatureThreshold = 38.5; // Celsius
  static const double lowTemperatureThreshold = 35.0; // Celsius

  // Appointment reminders
  static const Duration appointmentReminderTime = Duration(hours: 24);
  static const Duration appointmentSecondReminderTime = Duration(hours: 2);

  // Medication reminders
  static const Duration medicationReminderWindow = Duration(minutes: 30);
  static const int maxMedicationRemindersPerDay = 12;

  // Lab result notifications
  static const Duration labResultNotificationDelay = Duration(hours: 1);

  // Security questions
  static const List<String> securityQuestions = [
    'Quel est le nom de votre première école ?',
    'Quelle est votre couleur préférée ?',
    'Quel est le nom de votre meilleur ami d\'enfance ?',
    'Dans quelle ville êtes-vous né ?',
    'Quel est le nom de votre animal de compagnie ?',
  ];

  // Supported languages
  static final List<Locale> supportedLocales = [
    Locale('fr', 'FR'), // French (Niger)
    Locale('en', 'US'), // English
  ];

  // Default locale
  static const Locale defaultLocale = Locale('fr', 'FR');

  // Medical specialties
  static const List<String> medicalSpecialties = [
    'Médecine générale',
    'Cardiologie',
    'Dermatologie',
    'Endocrinologie',
    'Gastro-entérologie',
    'Gynécologie',
    'Hématologie',
    'Immunologie',
    'Néphrologie',
    'Neurologie',
    'Ophtalmologie',
    'Pédiatrie',
    'Psychiatrie',
    'Radiologie',
    'Rhumatologie',
    'Urologie',
    'Chirurgie générale',
    'Anesthésiologie',
    'Médecine d\'urgence',
    'Médecine interne',
  ];

  // Appointment types
  static const List<String> appointmentTypes = [
    'Consultation générale',
    'Consultation de suivi',
    'Consultation d\'urgence',
    'Examen médical',
    'Vaccination',
    'Prise de sang',
    'Imagerie médicale',
    'Test COVID-19',
    'Autre',
  ];

  // Payment methods
  static const List<String> paymentMethods = [
    'Espèces',
    'Carte bancaire',
    'Orange Money',
    'Moov Money',
    'Assurance maladie',
    'Autre',
  ];

  // File size limits for different types
  static const Map<String, int> fileSizeLimits = {
    'profile_image': 2 * 1024 * 1024, // 2MB
    'medical_document': 10 * 1024 * 1024, // 10MB
    'lab_result': 5 * 1024 * 1024, // 5MB
    'prescription': 2 * 1024 * 1024, // 2MB
  };

  // API endpoints
  static const String authEndpoint = '/auth';
  static const String usersEndpoint = '/users';
  static const String appointmentsEndpoint = '/appointments';
  static const String prescriptionsEndpoint = '/prescriptions';
  static const String labResultsEndpoint = '/lab-results';
  static const String medicalRecordsEndpoint = '/medical-records';
  static const String notificationsEndpoint = '/notifications';
  static const String filesEndpoint = '/files';

  // WebSocket endpoints
  static const String wsNotificationsEndpoint = '/ws/notifications';
  static const String wsChatEndpoint = '/ws/chat';

  // Cache keys
  static const String userProfileCacheKey = 'user_profile';
  static const String appointmentsCacheKey = 'appointments';
  static const String prescriptionsCacheKey = 'prescriptions';
  static const String labResultsCacheKey = 'lab_results';
  static const String medicalRecordsCacheKey = 'medical_records';

  // Sync status
  static const String syncStatusPending = 'pending';
  static const String syncStatusSyncing = 'syncing';
  static const String syncStatusCompleted = 'completed';
  static const String syncStatusFailed = 'failed';

  // Data retention
  static const Duration notificationRetentionPeriod = Duration(days: 30);
  static const Duration logRetentionPeriod = Duration(days: 7);
  static const Duration cacheRetentionPeriod = Duration(days: 1);

  // Performance metrics
  static const Duration appStartupTimeout = Duration(seconds: 10);
  static const Duration screenLoadTimeout = Duration(seconds: 3);
  static const Duration apiResponseTimeout = Duration(seconds: 30);

  // Accessibility
  static const bool enableAccessibility = true;
  static const double defaultTextScale = 1.0;
  static const double minTextScale = 0.8;
  static const double maxTextScale = 2.0;

  // Testing
  static const bool enableTestMode = false;
  static const String testUserEmail = 'test@e-sante.ne';
  static const String testUserPassword = 'Test123!';

  // Feature availability by region
  static const Map<String, bool> regionalFeatures = {
    'telemedicine': true,
    'home_delivery': false,
    'online_payment': true,
    'emergency_services': true,
  };

  // Compliance
  static const bool gdprCompliant = true;
  static const bool hipaaCompliant = true;
  static const bool dataEncryptionEnabled = true;

  // Backup and restore
  static const bool enableAutoBackup = true;
  static const Duration backupInterval = Duration(days: 7);
  static const int maxBackupFiles = 5;
}
