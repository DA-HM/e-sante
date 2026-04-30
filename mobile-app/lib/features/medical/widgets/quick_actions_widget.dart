import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import '../../../shared/widgets/icon_widget.dart';
import '../../../shared/constants/app_constants.dart';

class QuickActionsWidget extends StatelessWidget {
  final String userRole;
  final Function(String) onActionSelected;

  const QuickActionsWidget({
    Key? key,
    required this.userRole,
    required this.onActionSelected,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final actions = _getActionsForRole(userRole);

    return Container(
      padding: const EdgeInsets.all(AppConstants.defaultPadding),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(AppConstants.borderRadius),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.1),
            blurRadius: 8,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Actions Rapides',
            style: Theme.of(context).textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.bold,
                ),
          ),
          const SizedBox(height: 16),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 4,
              childAspectRatio: 1,
              crossAxisSpacing: 12,
              mainAxisSpacing: 12,
            ),
            itemCount: actions.length,
            itemBuilder: (context, index) {
              final action = actions[index];
              return _ActionItem(
                icon: action['icon'] as IconData,
                label: action['label'] as String,
                color: action['color'] as Color,
                onTap: () => onActionSelected(action['action'] as String),
              );
            },
          ),
        ],
      ),
    );
  }

  List<Map<String, dynamic>> _getActionsForRole(String role) {
    switch (role.toLowerCase()) {
      case 'doctor':
        return [
          {
            'icon': FontAwesomeIcons.calendarPlus,
            'label': 'Rendez-vous',
            'action': 'appointment',
            'color': Colors.blue,
          },
          {
            'icon': FontAwesomeIcons.capsules,
            'label': 'Prescription',
            'action': 'prescription',
            'color': Colors.green,
          },
          {
            'icon': FontAwesomeIcons.vial,
            'label': 'Labo',
            'action': 'lab_results',
            'color': Colors.orange,
          },
          {
            'icon': FontAwesomeIcons.userInjured,
            'label': 'Patients',
            'action': 'patients',
            'color': Colors.purple,
          },
        ];
      case 'patient':
        return [
          {
            'icon': FontAwesomeIcons.calendarCheck,
            'label': 'Mes RDV',
            'action': 'my_appointments',
            'color': Colors.blue,
          },
          {
            'icon': FontAwesomeIcons.prescription,
            'label': 'Ordonnances',
            'action': 'my_prescriptions',
            'color': Colors.green,
          },
          {
            'icon': FontAwesomeIcons.flask,
            'label': 'Résultats',
            'action': 'my_lab_results',
            'color': Colors.orange,
          },
          {
            'icon': FontAwesomeIcons.phoneVolume,
            'label': 'Urgence',
            'action': 'emergency',
            'color': Colors.red,
          },
        ];
      case 'pharmacist':
        return [
          {
            'icon': FontAwesomeIcons.prescription,
            'label': 'Ordonnances',
            'action': 'prescriptions',
            'color': Colors.green,
          },
          {
            'icon': FontAwesomeIcons.pills,
            'label': 'Stock',
            'action': 'inventory',
            'color': Colors.blue,
          },
          {
            'icon': FontAwesomeIcons.truck,
            'label': 'Livraisons',
            'action': 'deliveries',
            'color': Colors.orange,
          },
          {
            'icon': FontAwesomeIcons.chartLine,
            'label': 'Rapports',
            'action': 'reports',
            'color': Colors.purple,
          },
        ];
      case 'lab_technician':
        return [
          {
            'icon': FontAwesomeIcons.vial,
            'label': 'Analyses',
            'action': 'analyses',
            'color': Colors.blue,
          },
          {
            'icon': FontAwesomeIcons.microscope,
            'label': 'Labo',
            'action': 'laboratory',
            'color': Colors.green,
          },
          {
            'icon': FontAwesomeIcons.fileMedical,
            'label': 'Résultats',
            'action': 'results',
            'color': Colors.orange,
          },
          {
            'icon': FontAwesomeIcons.calendarAlt,
            'label': 'Planning',
            'action': 'schedule',
            'color': Colors.purple,
          },
        ];
      default:
        return [
          {
            'icon': FontAwesomeIcons.home,
            'label': 'Accueil',
            'action': 'home',
            'color': Colors.blue,
          },
          {
            'icon': FontAwesomeIcons.user,
            'label': 'Profil',
            'action': 'profile',
            'color': Colors.green,
          },
          {
            'icon': FontAwesomeIcons.cog,
            'label': 'Paramètres',
            'action': 'settings',
            'color': Colors.orange,
          },
          {
            'icon': FontAwesomeIcons.bell,
            'label': 'Notifications',
            'action': 'notifications',
            'color': Colors.purple,
          },
        ];
    }
  }
}

class _ActionItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color color;
  final VoidCallback onTap;

  const _ActionItem({
    Key? key,
    required this.icon,
    required this.label,
    required this.color,
    required this.onTap,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(AppConstants.borderRadius),
      child: Container(
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(AppConstants.borderRadius),
          border: Border.all(
            color: color.withValues(alpha: 0.2),
            width: 1,
          ),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            IconWidget.fa(
              icon,
              size: 24,
              color: color,
            ),
            const SizedBox(height: 8),
            Text(
              label,
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: color,
                    fontWeight: FontWeight.w600,
                  ),
              textAlign: TextAlign.center,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
      ),
    );
  }
}
