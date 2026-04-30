class AppConstants {
  // App Info
  static const String appName = 'E-Santé Niger';
  static const String appVersion = '1.0.0';

  // API Endpoints
  static const String baseUrl = 'https://api.e-sante.ne';
  static const String loginEndpoint = '/auth/login';
  static const String registerEndpoint = '/auth/register';
  static const String profileEndpoint = '/profile';
  static const String appointmentsEndpoint = '/appointments';
  static const String prescriptionsEndpoint = '/prescriptions';
  static const String labResultsEndpoint = '/lab-results';
  static const String notificationsEndpoint = '/notifications';

  // Storage Keys
  static const String tokenKey = 'auth_token';
  static const String refreshTokenKey = 'refresh_token';
  static const String userKey = 'user_data';
  static const String themeKey = 'theme';
  static const String languageKey = 'language';
  static const String biometricEnabledKey = 'biometric_enabled';

  // Hive Box Names
  static const String userBox = 'userBox';
  static const String settingsBox = 'settingsBox';
  static const String cacheBox = 'cacheBox';

  // Notification Channel
  static const String notificationChannelId = 'e_sante_notifications';
  static const String notificationChannelName = 'E-Santé Notifications';
  static const String notificationChannelDescription = 'Notifications médicales et rappels';

  // UI Constants
  static const double defaultPadding = 16.0;
  static const double borderRadius = 12.0;
  static const double cardElevation = 2.0;

  // Animation Durations
  static const Duration shortAnimation = Duration(milliseconds: 200);
  static const Duration mediumAnimation = Duration(milliseconds: 300);
  static const Duration longAnimation = Duration(milliseconds: 500);

  // Cache Duration
  static const Duration cacheDuration = Duration(hours: 1);

  // Pagination
  static const int defaultPageSize = 20;

  // Validation
  static const int minPasswordLength = 8;
  static const int maxPasswordLength = 128;
  static const int maxUsernameLength = 50;

  // File Sizes
  static const int maxFileSize = 5 * 1024 * 1024; // 5MB
  static const List<String> supportedImageFormats = ['jpg', 'jpeg', 'png', 'gif'];
  static const List<String> supportedDocumentFormats = ['pdf', 'doc', 'docx'];

  // Medical Constants
  static const List<String> bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  static const List<String> genders = ['Male', 'Female', 'Other'];
  static const List<String> userRoles = ['patient', 'doctor', 'pharmacist', 'lab_technician', 'admin'];
}
