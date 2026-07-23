import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:provider/provider.dart';
import 'package:hive_flutter/hive_flutter.dart';

import 'core/config/app_config.dart';
import 'core/services/notification_service.dart';
import 'core/services/biometric_service.dart';
import 'core/services/storage_service.dart';
import 'core/services/api_service.dart';
import 'core/navigation/app_router.dart';
import 'core/theme/app_theme.dart';
import 'core/utils/logger.dart';
import 'features/auth/bloc/auth_bloc.dart';
import 'features/auth/bloc/auth_event.dart';
import 'features/auth/bloc/auth_state.dart';
import 'features/medical/bloc/medical_bloc.dart';
import 'features/notifications/bloc/notification_bloc.dart';
import 'features/profile/bloc/profile_bloc.dart';
import 'features/appointments/bloc/appointment_bloc.dart';
import 'features/prescriptions/bloc/prescription_bloc.dart';
import 'features/lab_results/bloc/lab_result_bloc.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  bool firebaseAvailable = false;
  try {
    await Firebase.initializeApp();
    firebaseAvailable = true;
  } catch (e) {
    Logger.warning('Firebase initialization skipped: $e');
  }

  // Initialize Hive for local storage
  await Hive.initFlutter();
  await Hive.openBox('userBox');
  await Hive.openBox('settingsBox');
  await Hive.openBox('cacheBox');

  // Initialize services (create instances and initialize them)
  final notificationService = NotificationService(firebaseAvailable: firebaseAvailable);
  await notificationService.initialize();

  final biometricService = BiometricService();
  await biometricService.initialize();

  await StorageService.initialize();
  final storageService = StorageService();

  await ApiService.initialize();
  final apiService = ApiService();

  // Set preferred orientations
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.portraitUp,
    DeviceOrientation.portraitDown,
  ]);

  // Set system UI overlay style
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
      systemNavigationBarColor: Colors.white,
      systemNavigationBarIconBrightness: Brightness.dark,
    ),
  );

  Logger.info('Application initialized successfully');

  runApp(ESanteApp(
    apiService: apiService,
    notificationService: notificationService,
    biometricService: biometricService,
    storageService: storageService,
  ));
}

class ESanteApp extends StatelessWidget {
  final ApiService apiService;
  final NotificationService notificationService;
  final BiometricService biometricService;
  final StorageService storageService;

  const ESanteApp({
    super.key,
    required this.apiService,
    required this.notificationService,
    required this.biometricService,
    required this.storageService,
  });

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        // Services
        Provider<ApiService>.value(value: apiService),
        Provider<NotificationService>.value(value: notificationService),
        Provider<BiometricService>.value(value: biometricService),
        Provider<StorageService>.value(value: storageService),

        // BLoCs
        BlocProvider<AuthBloc>(
          create: (context) => AuthBloc(
            apiService: context.read<ApiService>(),
            storageService: context.read<StorageService>(),
            biometricService: context.read<BiometricService>(),
          ),
        ),
        BlocProvider<MedicalBloc>(create: (context) => MedicalBloc()),
        BlocProvider<NotificationBloc>(create: (context) => NotificationBloc()),
        BlocProvider<ProfileBloc>(create: (context) => ProfileBloc()),
        BlocProvider<AppointmentBloc>(create: (context) => AppointmentBloc()),
        BlocProvider<PrescriptionBloc>(create: (context) => PrescriptionBloc()),
        BlocProvider<LabResultBloc>(create: (context) => LabResultBloc()),
      ],
      child: MaterialApp.router(
        title: AppConfig.appName,
        debugShowCheckedModeBanner: false,

        // Theme configuration
        theme: AppTheme.lightTheme,
        darkTheme: AppTheme.darkTheme,
        themeMode: ThemeMode.system,

        // Localization
        localizationsDelegates: const [
          GlobalMaterialLocalizations.delegate,
          GlobalWidgetsLocalizations.delegate,
          GlobalCupertinoLocalizations.delegate,
        ],
        supportedLocales: AppConfig.supportedLocales,

        // Router configuration
        routerConfig: AppRouter.router,

        // Builder for custom error handling and loading indicators
        builder: (context, child) {
          final mq = MediaQuery.of(context);
          final clamped = mq.textScaleFactor.clamp(0.85, 1.25);
          return MediaQuery(
            data: mq.copyWith(textScaleFactor: clamped),
            child: child ?? const SizedBox.shrink(),
          );
        },
      ),
    );
  }
}

// Error boundary widget
class ErrorBoundary extends StatelessWidget {
  final String error;
  final VoidCallback onRetry;

  const ErrorBoundary({super.key, required this.error, required this.onRetry});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // Error icon
              Container(
                width: 80,
                height: 80,
                decoration: BoxDecoration(
                  color: Colors.red.shade50,
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  Icons.error_outline,
                  size: 40,
                  color: Colors.red.shade600,
                ),
              ),

              const SizedBox(height: 24),

              // Error title
              Text(
                'Une erreur est survenue',
                style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: Colors.red.shade600,
                ),
                textAlign: TextAlign.center,
              ),

              const SizedBox(height: 12),

              // Error message
              Text(
                error,
                style: Theme.of(
                  context,
                ).textTheme.bodyMedium?.copyWith(color: Colors.grey.shade600),
                textAlign: TextAlign.center,
              ),

              const SizedBox(height: 32),

              // Retry button
              ElevatedButton.icon(
                onPressed: onRetry,
                icon: const Icon(Icons.refresh),
                label: const Text('Réessayer'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.red.shade600,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 24,
                    vertical: 12,
                  ),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(8),
                  ),
                ),
              ),

              const SizedBox(height: 16),

              // Contact support button
              TextButton.icon(
                onPressed: () {
                  // Open support contact
                },
                icon: const Icon(Icons.support_agent),
                label: const Text('Contacter le support'),
                style: TextButton.styleFrom(
                  foregroundColor: Colors.grey.shade600,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// Loading indicator widget
class LoadingIndicator extends StatelessWidget {
  final String? message;

  const LoadingIndicator({super.key, this.message});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // App logo or loading animation
              Container(
                width: 100,
                height: 100,
                decoration: BoxDecoration(
                  color: Theme.of(context).primaryColor.withOpacity(0.1),
                  shape: BoxShape.circle,
                ),
                child: Center(
                  child: CircularProgressIndicator(
                    valueColor: AlwaysStoppedAnimation<Color>(
                      Theme.of(context).primaryColor,
                    ),
                    strokeWidth: 3,
                  ),
                ),
              ),

              const SizedBox(height: 24),

              // Loading message
              Text(
                message ?? 'Chargement...',
                style: Theme.of(
                  context,
                ).textTheme.bodyLarge?.copyWith(color: Colors.grey.shade600),
              ),

              const SizedBox(height: 8),

              // App name
              Text(
                AppConfig.appName,
                style: Theme.of(
                  context,
                ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade400),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// Network error widget
class NetworkErrorWidget extends StatelessWidget {
  final VoidCallback onRetry;

  const NetworkErrorWidget({super.key, required this.onRetry});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // Network error icon
              Container(
                width: 80,
                height: 80,
                decoration: BoxDecoration(
                  color: Colors.orange.shade50,
                  shape: BoxShape.circle,
                ),
                child: Icon(
                  Icons.wifi_off,
                  size: 40,
                  color: Colors.orange.shade600,
                ),
              ),

              const SizedBox(height: 24),

              // Error title
              Text(
                'Problème de connexion',
                style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: Colors.orange.shade600,
                ),
                textAlign: TextAlign.center,
              ),

              const SizedBox(height: 12),

              // Error message
              Text(
                'Vérifiez votre connexion Internet et réessayez.',
                style: Theme.of(
                  context,
                ).textTheme.bodyMedium?.copyWith(color: Colors.grey.shade600),
                textAlign: TextAlign.center,
              ),

              const SizedBox(height: 32),

              // Retry button
              ElevatedButton.icon(
                onPressed: onRetry,
                icon: const Icon(Icons.refresh),
                label: const Text('Réessayer'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.orange.shade600,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(
                    horizontal: 24,
                    vertical: 12,
                  ),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(8),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
