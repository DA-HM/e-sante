import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../features/auth/screens/login_screen.dart';
import '../../features/auth/screens/register_screen.dart';
import '../../features/auth/screens/forgot_password_screen.dart';
import '../../features/medical/screens/dashboard_screen.dart';
import '../../features/medical/screens/profile_screen.dart';
import '../../features/medical/screens/appointments_screen.dart';
import '../../features/medical/screens/prescriptions_screen.dart';
import '../../features/medical/screens/lab_results_screen.dart';
import '../../features/medical/screens/medical_records_screen.dart';
import '../../features/medical/screens/emergency_screen.dart';
import '../../features/medical/screens/settings_screen.dart';
import '../../features/medical/screens/notifications_screen.dart';
import '../../features/medical/screens/search_screen.dart';
import '../../features/medical/screens/doctor_details_screen.dart';
import '../../features/medical/screens/appointment_booking_screen.dart';
import '../../features/medical/screens/prescription_details_screen.dart';
import '../../features/medical/screens/lab_result_details_screen.dart';
import '../../features/medical/screens/medical_record_details_screen.dart';
import '../../features/medical/screens/chat_screen.dart';
import '../../features/medical/screens/video_call_screen.dart';
import '../../features/auth/screens/splash_screen.dart';
import '../../features/auth/screens/onboarding_screen.dart';
import '../../features/medical/screens/health_metrics_screen.dart';
import '../../features/medical/screens/medication_reminder_screen.dart';
import '../../features/medical/screens/insurance_screen.dart';
import '../../features/medical/screens/payment_screen.dart';
import '../../features/medical/screens/help_support_screen.dart';
import '../../features/medical/screens/about_screen.dart';
import '../../features/medical/screens/privacy_policy_screen.dart';
import '../../features/medical/screens/terms_of_service_screen.dart';

class AppRouter {
  static const String splash = '/splash';
  static const String onboarding = '/onboarding';
  static const String login = '/login';
  static const String register = '/register';
  static const String forgotPassword = '/forgot-password';
  static const String dashboard = '/dashboard';
  static const String profile = '/profile';
  static const String appointments = '/appointments';
  static const String prescriptions = '/prescriptions';
  static const String labResults = '/lab-results';
  static const String medicalRecords = '/medical-records';
  static const String emergency = '/emergency';
  static const String settings = '/settings';
  static const String notifications = '/notifications';
  static const String search = '/search';
  static const String doctorDetails = '/doctor-details';
  static const String appointmentBooking = '/appointment-booking';
  static const String prescriptionDetails = '/prescription-details';
  static const String labResultDetails = '/lab-result-details';
  static const String medicalRecordDetails = '/medical-record-details';
  static const String chat = '/chat';
  static const String videoCall = '/video-call';
  static const String healthMetrics = '/health-metrics';
  static const String medicationReminder = '/medication-reminder';
  static const String insurance = '/insurance';
  static const String payment = '/payment';
  static const String helpSupport = '/help-support';
  static const String about = '/about';
  static const String privacyPolicy = '/privacy-policy';
  static const String termsOfService = '/terms-of-service';

  static final GoRouter router = GoRouter(
    initialLocation: splash,
    debugLogDiagnostics: true,
    routes: [
      // Splash Screen
      GoRoute(
        path: splash,
        name: 'splash',
        builder: (context, state) => const SplashScreen(),
      ),

      // Onboarding
      GoRoute(
        path: onboarding,
        name: 'onboarding',
        builder: (context, state) => const OnboardingScreen(),
      ),

      // Authentication Routes
      GoRoute(
        path: login,
        name: 'login',
        builder: (context, state) => const LoginScreen(),
      ),

      GoRoute(
        path: register,
        name: 'register',
        builder: (context, state) => const RegisterScreen(),
      ),

      GoRoute(
        path: forgotPassword,
        name: 'forgot-password',
        builder: (context, state) => const ForgotPasswordScreen(),
      ),

      // Main App Routes (with bottom navigation)
      ShellRoute(
        builder: (context, state, child) {
          return MainNavigationScreen(child: child);
        },
        routes: [
          // Dashboard
          GoRoute(
            path: dashboard,
            name: 'dashboard',
            builder: (context, state) => const DashboardScreen(),
          ),

          // Appointments
          GoRoute(
            path: appointments,
            name: 'appointments',
            builder: (context, state) => const AppointmentsScreen(),
            routes: [
              GoRoute(
                path: 'booking',
                name: 'appointment-booking',
                builder: (context, state) {
                  final doctor = state.extra as Map<String, dynamic>?;
                  return AppointmentBookingScreen(doctor: doctor ?? {});
                },
              ),
              GoRoute(
                path: 'doctor/:doctorId',
                name: 'doctor-details',
                builder: (context, state) {
                  final doctor = state.extra as Map<String, dynamic>?;
                  return DoctorDetailsScreen(doctor: doctor ?? {});
                },
              ),
            ],
          ),

          // Prescriptions
          GoRoute(
            path: prescriptions,
            name: 'prescriptions',
            builder: (context, state) => const PrescriptionsScreen(),
            routes: [
              GoRoute(
                path: ':prescriptionId',
                name: 'prescription-details',
                builder: (context, state) {
                  final prescription = state.extra as Map<String, dynamic>?;
                  return PrescriptionDetailsScreen(
                    prescription: prescription ?? const {},
                  );
                },
              ),
            ],
          ),

          // Lab Results
          GoRoute(
            path: labResults,
            name: 'lab-results',
            builder: (context, state) => const LabResultsScreen(),
            routes: [
              GoRoute(
                path: ':resultId',
                name: 'lab-result-details',
                builder: (context, state) {
                  final labResult = state.extra as Map<String, dynamic>?;
                  return LabResultDetailsScreen(labResult: labResult ?? {});
                },
              ),
            ],
          ),

          // Medical Records
          GoRoute(
            path: medicalRecords,
            name: 'medical-records',
            builder: (context, state) => const MedicalRecordsScreen(),
            routes: [
              GoRoute(
                path: ':recordId',
                name: 'medical-record-details',
                builder: (context, state) {
                  final medicalRecord = state.extra as Map<String, dynamic>?;
                  return MedicalRecordDetailsScreen(
                    medicalRecord: medicalRecord ?? {},
                  );
                },
              ),
            ],
          ),

          // Profile
          GoRoute(
            path: profile,
            name: 'profile',
            builder: (context, state) => const ProfileScreen(),
          ),
        ],
      ),

      // Standalone Routes
      GoRoute(
        path: emergency,
        name: 'emergency',
        builder: (context, state) => const EmergencyScreen(),
      ),

      GoRoute(
        path: settings,
        name: 'settings',
        builder: (context, state) => const SettingsScreen(),
        routes: [
          GoRoute(
            path: 'notifications',
            name: 'settings-notifications',
            builder: (context, state) => const NotificationsScreen(),
          ),
          GoRoute(
            path: 'health-metrics',
            name: 'settings-health-metrics',
            builder: (context, state) => const HealthMetricsScreen(),
          ),
          GoRoute(
            path: 'medication-reminder',
            name: 'settings-medication-reminder',
            builder: (context, state) => const MedicationReminderScreen(),
          ),
          GoRoute(
            path: 'insurance',
            name: 'settings-insurance',
            builder: (context, state) => const InsuranceScreen(),
          ),
          GoRoute(
            path: 'payment',
            name: 'settings-payment',
            builder: (context, state) => const PaymentScreen(),
          ),
          GoRoute(
            path: 'help-support',
            name: 'settings-help-support',
            builder: (context, state) => const HelpSupportScreen(),
          ),
          GoRoute(
            path: 'about',
            name: 'settings-about',
            builder: (context, state) => const AboutScreen(),
          ),
          GoRoute(
            path: 'privacy-policy',
            name: 'settings-privacy-policy',
            builder: (context, state) => const PrivacyPolicyScreen(),
          ),
          GoRoute(
            path: 'terms-of-service',
            name: 'settings-terms-of-service',
            builder: (context, state) => const TermsOfServiceScreen(),
          ),
        ],
      ),

      GoRoute(
        path: search,
        name: 'search',
        builder: (context, state) => const SearchScreen(),
      ),

      GoRoute(
        path: '/chat/:userId',
        name: 'chat',
        builder: (context, state) {
          final doctor = state.extra as Map<String, dynamic>?;
          return ChatScreen(doctor: doctor);
        },
      ),

      GoRoute(
        path: '/video-call/:callId',
        name: 'video-call',
        builder: (context, state) {
          final doctor = state.extra as Map<String, dynamic>?;
          return VideoCallScreen(doctor: doctor);
        },
      ),
    ],
    errorBuilder: (context, state) => ErrorScreen(error: state.error),
    redirect: (context, state) {
      // Add authentication logic here
      // For now, just return null to allow navigation
      return null;
    },
  );
}

// Main Navigation Screen with Bottom Navigation
class MainNavigationScreen extends StatefulWidget {
  final Widget child;

  const MainNavigationScreen({super.key, required this.child});

  @override
  State<MainNavigationScreen> createState() => _MainNavigationScreenState();
}

class _MainNavigationScreenState extends State<MainNavigationScreen> {
  int _currentIndex = 0;

  final List<NavigationItem> _navigationItems = [
    NavigationItem(
      icon: Icons.dashboard,
      label: 'Tableau de bord',
      route: AppRouter.dashboard,
    ),
    NavigationItem(
      icon: Icons.calendar_today,
      label: 'Rendez-vous',
      route: AppRouter.appointments,
    ),
    NavigationItem(
      icon: Icons.medication,
      label: 'Prescriptions',
      route: AppRouter.prescriptions,
    ),
    NavigationItem(
      icon: Icons.science,
      label: 'Laboratoire',
      route: AppRouter.labResults,
    ),
    NavigationItem(
      icon: Icons.folder_shared,
      label: 'Dossiers',
      route: AppRouter.medicalRecords,
    ),
    NavigationItem(
      icon: Icons.person,
      label: 'Profil',
      route: AppRouter.profile,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: widget.child,
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _getCurrentIndex(context),
        onTap: (index) {
          setState(() {
            _currentIndex = index;
          });
          context.go(_navigationItems[index].route);
        },
        type: BottomNavigationBarType.fixed,
        items: _navigationItems.map((item) {
          return BottomNavigationBarItem(
            icon: Icon(item.icon),
            label: item.label,
          );
        }).toList(),
      ),
    );
  }

  int _getCurrentIndex(BuildContext context) {
    final location = GoRouter.of(context).state.uri.toString();
    for (int i = 0; i < _navigationItems.length; i++) {
      if (location.startsWith(_navigationItems[i].route)) {
        return i;
      }
    }
    return 0;
  }
}

class NavigationItem {
  final IconData icon;
  final String label;
  final String route;

  NavigationItem({
    required this.icon,
    required this.label,
    required this.route,
  });
}

// Error Screen
class ErrorScreen extends StatelessWidget {
  final Exception? error;

  const ErrorScreen({super.key, this.error});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Erreur')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.error_outline, size: 64, color: Colors.red),
              const SizedBox(height: 16),
              const Text(
                'Une erreur est survenue',
                style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 8),
              Text(
                error?.toString() ?? 'Erreur inconnue',
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 16),
              ),
              const SizedBox(height: 24),
              ElevatedButton(
                onPressed: () => context.go(AppRouter.dashboard),
                child: const Text('Retour à l\'accueil'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// Navigation Helpers
class NavigationHelpers {
  static void navigateToLogin(BuildContext context) {
    context.go(AppRouter.login);
  }

  static void navigateToDashboard(BuildContext context) {
    context.go(AppRouter.dashboard);
  }

  static void navigateToAppointments(BuildContext context) {
    context.go(AppRouter.appointments);
  }

  static void navigateToPrescriptions(BuildContext context) {
    context.go(AppRouter.prescriptions);
  }

  static void navigateToLabResults(BuildContext context) {
    context.go(AppRouter.labResults);
  }

  static void navigateToMedicalRecords(BuildContext context) {
    context.go(AppRouter.medicalRecords);
  }

  static void navigateToProfile(BuildContext context) {
    context.go(AppRouter.profile);
  }

  static void navigateToEmergency(BuildContext context) {
    context.go(AppRouter.emergency);
  }

  static void navigateToSettings(BuildContext context) {
    context.go(AppRouter.settings);
  }

  static void navigateToDoctorDetails(BuildContext context, String doctorId) {
    context.go('${AppRouter.appointments}/doctor/$doctorId');
  }

  static void navigateToAppointmentBooking(
    BuildContext context, {
    String? doctorId,
  }) {
    final query = doctorId != null ? '?doctorId=$doctorId' : '';
    context.go('${AppRouter.appointments}/booking$query');
  }

  static void navigateToPrescriptionDetails(
    BuildContext context,
    String prescriptionId,
  ) {
    context.go('${AppRouter.prescriptions}/$prescriptionId');
  }

  static void navigateToLabResultDetails(
    BuildContext context,
    String resultId,
  ) {
    context.go('${AppRouter.labResults}/$resultId');
  }

  static void navigateToMedicalRecordDetails(
    BuildContext context,
    String recordId,
  ) {
    context.go('${AppRouter.medicalRecords}/$recordId');
  }

  static void navigateToChat(BuildContext context, String userId) {
    context.go('/chat/$userId');
  }

  static void navigateToVideoCall(BuildContext context, String callId) {
    context.go('/video-call/$callId');
  }

  static void navigateToSearch(BuildContext context) {
    context.go(AppRouter.search);
  }

  static void navigateToNotifications(BuildContext context) {
    context.go('${AppRouter.settings}/notifications');
  }

  static void navigateToHealthMetrics(BuildContext context) {
    context.go('${AppRouter.settings}/health-metrics');
  }

  static void navigateToMedicationReminder(BuildContext context) {
    context.go('${AppRouter.settings}/medication-reminder');
  }

  static void navigateToInsurance(BuildContext context) {
    context.go('${AppRouter.settings}/insurance');
  }

  static void navigateToPayment(BuildContext context) {
    context.go('${AppRouter.settings}/payment');
  }

  static void navigateToHelpSupport(BuildContext context) {
    context.go('${AppRouter.settings}/help-support');
  }

  static void navigateToAbout(BuildContext context) {
    context.go('${AppRouter.settings}/about');
  }

  static void navigateToPrivacyPolicy(BuildContext context) {
    context.go('${AppRouter.settings}/privacy-policy');
  }

  static void navigateToTermsOfService(BuildContext context) {
    context.go('${AppRouter.settings}/terms-of-service');
  }

  static void navigateToForgotPassword(BuildContext context) {
    context.go(AppRouter.forgotPassword);
  }

  static void navigateToRegister(BuildContext context) {
    context.go(AppRouter.register);
  }

  static void navigateToOnboarding(BuildContext context) {
    context.go(AppRouter.onboarding);
  }

  static void popToRoot(BuildContext context) {
    while (Navigator.canPop(context)) {
      Navigator.pop(context);
    }
  }

  static void popUntilFirst(BuildContext context) {
    Navigator.popUntil(context, (route) => route.isFirst);
  }
}
