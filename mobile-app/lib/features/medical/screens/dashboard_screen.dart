import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:fl_chart/fl_chart.dart';

import '../../../shared/constants/app_constants.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_card.dart';
import '../../../core/widgets/loading_indicator.dart';
import '../../../shared/utils/logger.dart';
import '../bloc/medical_bloc.dart';
import '../widgets/quick_actions_widget.dart';
import '../widgets/upcoming_appointments_widget.dart';
import '../widgets/recent_prescriptions_widget.dart';
import '../widgets/health_stats_widget.dart';
import '../widgets/notifications_widget.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({Key? key}) : super(key: key);

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen>
    with TickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
    _loadDashboardData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  void _loadDashboardData() {
    final medicalBloc = context.read<MedicalBloc>();
    medicalBloc.add(LoadDashboardData());
  }

  void _refreshData() {
    _loadDashboardData();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.grey.shade50,
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: () async => _refreshData(),
          child: BlocBuilder<MedicalBloc, MedicalState>(
            builder: (context, state) {
              if (state is MedicalLoading) {
                return const LoadingIndicator(message: 'Chargement...');
              }

              if (state is MedicalError) {
                return _buildErrorWidget(state.message);
              }

              if (state is MedicalDashboardLoaded) {
                return _buildDashboard(state);
              }

              return const LoadingIndicator();
            },
          ),
        ),
      ),
    );
  }

  Widget _buildErrorWidget(String message) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(AppConstants.defaultPadding),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            FaIcon(
              FontAwesomeIcons.triangleExclamation,
              size: 64,
              color: Theme.of(context).colorScheme.error,
            ),
            const SizedBox(height: 16),
            Text(
              'Erreur de chargement',
              style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                    color: Theme.of(context).colorScheme.error,
                    fontWeight: FontWeight.bold,
                  ),
            ),
            const SizedBox(height: 8),
            Text(
              message,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                    color: Colors.grey.shade600,
                  ),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: _refreshData,
              icon: FaIcon(FontAwesomeIcons.refresh),
              label: const Text('Réessayer'),
              style: ElevatedButton.styleFrom(
                backgroundColor: Theme.of(context).primaryColor,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(
                  horizontal: 24,
                  vertical: 12,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDashboard(MedicalDashboardLoaded state) {
    return CustomScrollView(
      slivers: [
        // App Bar
        _buildAppBar(state),

        // Content
        SliverPadding(
          padding: const EdgeInsets.all(AppConstants.defaultPadding),
          sliver: SliverList(
            delegate: SliverChildListDelegate([
              // Welcome Card
              _buildWelcomeCard(state),

              const SizedBox(height: 16),

              // Quick Actions
              QuickActionsWidget(
                userRole: state.userRole,
                onActionSelected: _onQuickActionSelected,
              ),

              const SizedBox(height: 16),

              // Health Stats
              HealthStatsWidget(
                healthData: state.healthData,
                onTap: _onHealthStatsTapped,
              ),

              const SizedBox(height: 16),

              // Tab Bar
              _buildTabBar(),

              const SizedBox(height: 16),

              // Tab Content
              _buildTabContent(state),
            ]),
          ),
        ),
      ],
    );
  }

  Widget _buildAppBar(MedicalDashboardLoaded state) {
    return SliverAppBar(
      expandedHeight: 120,
      floating: false,
      pinned: true,
      backgroundColor: Theme.of(context).primaryColor,
      flexibleSpace: FlexibleSpaceBar(
        title: Text(
          'Bonjour, ${state.userName}',
          style: const TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.bold,
          ),
        ),
        subtitle: Text(
          _getGreetingMessage(),
          style: const TextStyle(
            color: Colors.white70,
            fontSize: 14,
          ),
        ),
        background: Container(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [
                Theme.of(context).primaryColor,
                Theme.of(context).primaryColor.withOpacity(0.8),
              ],
            ),
          ),
        ),
      ),
      actions: [
        IconButton(
          icon: FaIcon(FontAwesomeIcons.bell, color: Colors.white),
          onPressed: _onNotificationsTapped,
        ),
        IconButton(
          icon: FaIcon(FontAwesomeIcons.circleUser, color: Colors.white),
          onPressed: _onProfileTapped,
        ),
      ],
    );
  }

  Widget _buildWelcomeCard(MedicalDashboardLoaded state) {
    return CustomCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 60,
                height: 60,
                decoration: BoxDecoration(
                  color: Theme.of(context).primaryColor.withOpacity(0.1),
                  shape: BoxShape.circle,
                ),
                child: FaIcon(
                  FontAwesomeIcons.userDoctor,
                  size: 30,
                  color: Theme.of(context).primaryColor,
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Tableau de bord',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      _getRoleDisplayName(state.userRole),
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: Colors.grey.shade600,
                          ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              _buildStatItem(
                'Rendez-vous',
                '${state.upcomingAppointments.length}',
                FontAwesomeIcons.calendarCheck,
                Colors.green,
              ),
              const SizedBox(width: 16),
              _buildStatItem(
                'Prescriptions',
                '${state.activePrescriptions.length}',
                FontAwesomeIcons.prescription,
                Colors.blue,
              ),
              const SizedBox(width: 16),
              _buildStatItem(
                'Messages',
                '${state.unreadMessages}',
                FontAwesomeIcons.envelope,
                Colors.orange,
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildStatItem(
      String label, String value, IconData icon, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(8),
        ),
        child: Column(
          children: [
            Icon(icon, color: color, size: 24),
            const SizedBox(height: 4),
            Text(
              value,
              style: Theme.of(context).textTheme.titleLarge?.copyWith(
                    color: color,
                    fontWeight: FontWeight.bold,
                  ),
            ),
            Text(
              label,
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: color,
                  ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTabBar() {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 10,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: TabBar(
        controller: _tabController,
        indicatorColor: Theme.of(context).primaryColor,
        labelColor: Theme.of(context).primaryColor,
        unselectedLabelColor: Colors.grey.shade600,
        tabs: const [
          Tab(
            icon: FaIcon(FontAwesomeIcons.calendarDays),
            text: 'Rendez-vous',
          ),
          Tab(
            icon: FaIcon(FontAwesomeIcons.prescription),
            text: 'Prescriptions',
          ),
          Tab(
            icon: FaIcon(FontAwesomeIcons.flask),
            text: 'Résultats',
          ),
        ],
      ),
    );
  }

  Widget _buildTabContent(MedicalDashboardLoaded state) {
    return SizedBox(
      height: 400,
      child: TabBarView(
        controller: _tabController,
        children: [
          UpcomingAppointmentsWidget(
            appointments: state.upcomingAppointments,
            onAppointmentSelected: _onAppointmentSelected,
          ),
          RecentPrescriptionsWidget(
            prescriptions: state.activePrescriptions,
            onPrescriptionSelected: _onPrescriptionSelected,
          ),
          NotificationsWidget(
            notifications: state.recentNotifications,
            onNotificationSelected: _onNotificationSelected,
          ),
        ],
      ),
    );
  }

  String _getGreetingMessage() {
    final hour = DateTime.now().hour;
    if (hour < 12) {
      return 'Bonjour et bienvenue';
    } else if (hour < 18) {
      return 'Bon après-midi';
    } else {
      return 'Bonsoir';
    }
  }

  String _getRoleDisplayName(String role) {
    switch (role.toLowerCase()) {
      case 'medecin':
      case 'doctor':
        return 'Médecin';
      case 'pharmacien':
      case 'pharmacist':
        return 'Pharmacien';
      case 'laborantin':
      case 'lab_technician':
        return 'Laborantin';
      case 'patient':
        return 'Patient';
      case 'admin':
        return 'Administrateur';
      default:
        return 'Utilisateur';
    }
  }

  void _onQuickActionSelected(String action) {
    switch (action) {
      case 'appointment':
        // Navigate to appointment booking
        break;
      case 'prescription':
        // Navigate to prescriptions
        break;
      case 'lab_results':
        // Navigate to lab results
        break;
      case 'emergency':
        // Open emergency contact
        break;
      case 'profile':
        // Navigate to profile
        break;
      case 'settings':
        // Navigate to settings
        break;
    }
  }

  void _onHealthStatsTapped() {
    // Navigate to detailed health stats
  }

  void _onNotificationsTapped() {
    // Navigate to notifications screen
  }

  void _onProfileTapped() {
    // Navigate to profile screen
  }

  void _onAppointmentSelected(String appointmentId) {
    // Navigate to appointment details
  }

  void _onPrescriptionSelected(String prescriptionId) {
    // Navigate to prescription details
  }

  void _onNotificationSelected(String notificationId) {
    // Navigate to notification details
  }
}
