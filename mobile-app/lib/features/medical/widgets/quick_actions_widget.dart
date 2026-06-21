import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import '../../../shared/widgets/icon_widget.dart';
import '../../../shared/constants/app_constants.dart';

class QuickActionsWidget extends StatelessWidget {
  final String userRole;
  final Function(String) onActionSelected;

  const QuickActionsWidget({
    super.key,
    required this.userRole,
    required this.onActionSelected,
  });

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
            style: Theme.of(
              context,
            ).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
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
            'icon': Icons.medical_services,
            'label': 'Rendez-vous',
            'action': 'appointment',
            'color': Colors.blue,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Prescription',
            'action': 'prescription',
            'color': Colors.green,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Labo',
            'action': 'lab_results',
            'color': Colors.orange,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Patients',
            'action': 'patients',
            'color': Colors.purple,
          },
        ];
      case 'patient':
        return [
          {
            'icon': Icons.medical_services,
            'label': 'Mes RDV',
            'action': 'my_appointments',
            'color': Colors.blue,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Ordonnances',
            'action': 'my_prescriptions',
            'color': Colors.green,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Résultats',
            'action': 'my_lab_results',
            'color': Colors.orange,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Urgence',
            'action': 'emergency',
            'color': Colors.red,
          },
        ];
      case 'pharmacist':
        return [
          {
            'icon': Icons.medical_services,
            'label': 'Ordonnances',
            'action': 'prescriptions',
            'color': Colors.green,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Stock',
            'action': 'inventory',
            'color': Colors.blue,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Livraisons',
            'action': 'deliveries',
            'color': Colors.orange,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Rapports',
            'action': 'reports',
            'color': Colors.purple,
          },
        ];
      case 'lab_technician':
        return [
          {
            'icon': Icons.medical_services,
            'label': 'Analyses',
            'action': 'analyses',
            'color': Colors.blue,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Labo',
            'action': 'laboratory',
            'color': Colors.green,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Résultats',
            'action': 'results',
            'color': Colors.orange,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Planning',
            'action': 'schedule',
            'color': Colors.purple,
          },
        ];
      default:
        return [
          {
            'icon': Icons.medical_services,
            'label': 'Accueil',
            'action': 'home',
            'color': Colors.blue,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Profil',
            'action': 'profile',
            'color': Colors.green,
          },
          {
            'icon': Icons.medical_services,
            'label': 'Paramètres',
            'action': 'settings',
            'color': Colors.orange,
          },
          {
            'icon': Icons.medical_services,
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
    super.key,
    required this.icon,
    required this.label,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(AppConstants.borderRadius),
      child: Container(
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.1),
          borderRadius: BorderRadius.circular(AppConstants.borderRadius),
          border: Border.all(color: color.withValues(alpha: 0.2), width: 1),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            IconWidget.fa(icon, size: 24, color: color),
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
