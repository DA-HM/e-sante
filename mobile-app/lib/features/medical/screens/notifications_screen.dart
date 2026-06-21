import 'package:flutter/material.dart';
import '../../../shared/constants/app_constants.dart';

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        backgroundColor: Colors.transparent,
        elevation: 0,
        actions: [
          IconButton(
            icon: const Icon(Icons.check_circle),
            onPressed: () {},
            tooltip: 'Tout marquer comme lu',
          ),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(AppConstants.defaultPadding),
        child: Column(
          children: [
            // Filter Chips
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: [
                  _buildFilterChip(context, 'Toutes', true),
                  _buildFilterChip(context, 'Non lues', false),
                  _buildFilterChip(context, 'Rendez-vous', false),
                  _buildFilterChip(context, 'Prescriptions', false),
                  _buildFilterChip(context, 'Labo', false),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Notifications List
            Expanded(
              child: ListView.builder(
                itemCount: 10,
                itemBuilder: (context, index) {
                  return _buildNotificationCard(
                    context,
                    isRead: index > 2,
                    title: index == 0
                        ? 'Nouveau rendez-vous'
                        : index == 1
                        ? 'Prescription à récupérer'
                        : index == 2
                        ? 'Résultats de laboratoire disponibles'
                        : 'Rappel de consultation',
                    message: index == 0
                        ? 'Vous avez un rendez-vous demain à 14h30'
                        : index == 1
                        ? 'Votre ordonnance est prête à la pharmacie'
                        : index == 2
                        ? 'Vos analyses sanguines sont disponibles'
                        : 'Consultation de suivi prévue',
                    time: index == 0
                        ? 'Il y a 2 heures'
                        : index == 1
                        ? 'Il y a 5 heures'
                        : index == 2
                        ? 'Hier'
                        : 'Il y a 2 jours',
                    type: index == 0
                        ? 'appointment'
                        : index == 1
                        ? 'prescription'
                        : index == 2
                        ? 'lab_result'
                        : 'reminder',
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFilterChip(BuildContext context, String label, bool isSelected) {
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: FilterChip(
        label: Text(label),
        selected: isSelected,
        onSelected: (selected) {},
        backgroundColor: Colors.grey.shade200,
        selectedColor: Theme.of(context).primaryColor.withValues(alpha: 0.2),
        labelStyle: TextStyle(
          color: isSelected ? Theme.of(context).primaryColor : Colors.black87,
        ),
      ),
    );
  }

  Widget _buildNotificationCard(
    BuildContext context, {
    required bool isRead,
    required String title,
    required String message,
    required String time,
    required String type,
  }) {
    Color iconColor = _getIconColor(type);
    IconData iconData = _getIconData(type);

    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: isRead ? Colors.white : Colors.blue.shade50,
        borderRadius: BorderRadius.circular(AppConstants.borderRadius),
        border: Border.all(
          color: isRead ? Colors.grey.shade200 : Colors.blue.shade200,
          width: 1,
        ),
      ),
      child: ListTile(
        contentPadding: const EdgeInsets.all(16),
        leading: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            color: iconColor.withValues(alpha: 0.1),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(iconData, color: iconColor, size: 20),
        ),
        title: Text(
          title,
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
            fontWeight: isRead ? FontWeight.normal : FontWeight.bold,
            color: isRead ? Colors.black87 : Colors.black,
          ),
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 4),
            Text(
              message,
              style: Theme.of(
                context,
              ).textTheme.bodyMedium?.copyWith(color: Colors.grey.shade600),
            ),
            const SizedBox(height: 4),
            Text(
              time,
              style: Theme.of(
                context,
              ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade500),
            ),
          ],
        ),
        trailing: !isRead
            ? Container(
                width: 8,
                height: 8,
                decoration: const BoxDecoration(
                  color: Colors.blue,
                  shape: BoxShape.circle,
                ),
              )
            : null,
        onTap: () {},
      ),
    );
  }

  Color _getIconColor(String type) {
    switch (type) {
      case 'appointment':
        return Colors.blue;
      case 'prescription':
        return Colors.green;
      case 'lab_result':
        return Colors.orange;
      case 'reminder':
        return Colors.purple;
      default:
        return Colors.grey;
    }
  }

  IconData _getIconData(String type) {
    switch (type) {
      case 'appointment':
        return Icons.calendar_today;
      case 'prescription':
        return Icons.medication;
      case 'lab_result':
        return Icons.science;
      case 'reminder':
        return Icons.notifications;
      default:
        return Icons.info;
    }
  }
}
