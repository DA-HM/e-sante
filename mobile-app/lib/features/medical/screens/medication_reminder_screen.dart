import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_card.dart';
import '../../../core/widgets/custom_button.dart';

class MedicationReminderScreen extends StatefulWidget {
  const MedicationReminderScreen({super.key});

  @override
  State<MedicationReminderScreen> createState() =>
      _MedicationReminderScreenState();
}

class _MedicationReminderScreenState extends State<MedicationReminderScreen> {
  final List<Map<String, dynamic>> _medications = [
    {
      'id': '1',
      'name': 'Paracétamol 500mg',
      'dosage': '1 comprimé',
      'frequency': '3 fois par jour',
      'times': ['08:00', '14:00', '20:00'],
      'nextDose': '20:00',
      'isActive': true,
      'remaining': 7,
    },
    {
      'id': '2',
      'name': 'Amoxicilline 1g',
      'dosage': '1 comprimé',
      'frequency': '2 fois par jour',
      'times': ['09:00', '21:00'],
      'nextDose': '21:00',
      'isActive': true,
      'remaining': 5,
    },
    {
      'id': '3',
      'name': 'Vitamine D',
      'dosage': '1 gélule',
      'frequency': '1 fois par jour',
      'times': ['10:00'],
      'nextDose': '10:00',
      'isActive': false,
      'remaining': 30,
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Rappels médicaments'),
        actions: [
          IconButton(icon: const Icon(Icons.add), onPressed: _addMedication),
        ],
      ),
      body: Column(
        children: [
          // Summary card
          Container(
            margin: const EdgeInsets.all(16.0),
            padding: const EdgeInsets.all(16.0),
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  AppTheme.primaryColor,
                  AppTheme.primaryColor.withOpacity(0.8),
                ],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              children: [
                const Icon(
                  Icons.medical_services,
                  color: Colors.white,
                  size: 40,
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'Prochaine prise',
                        style: TextStyle(color: Colors.white, fontSize: 14),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '20:00 - Paracétamol',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: Colors.white.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Icon(
                    Icons.medical_services,
                    color: Colors.white,
                  ),
                ),
              ],
            ),
          ),

          // Medications list
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 16.0),
              itemCount: _medications.length,
              itemBuilder: (context, index) {
                final medication = _medications[index];
                return _buildMedicationCard(context, medication);
              },
            ),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _addMedication,
        backgroundColor: AppTheme.primaryColor,
        child: const Icon(Icons.add),
      ),
    );
  }

  Widget _buildMedicationCard(
    BuildContext context,
    Map<String, dynamic> medication,
  ) {
    final isActive = medication['isActive'] as bool? ?? false;
    final remaining = medication['remaining'] as int? ?? 0;

    return CustomCard(
      margin: const EdgeInsets.only(bottom: 12.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      medication['name'] ?? 'Médicament',
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    Text(
                      '${medication['dosage'] ?? ''} - ${medication['frequency'] ?? ''}',
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        color: Colors.grey.shade600,
                      ),
                    ),
                  ],
                ),
              ),
              Switch(
                value: isActive,
                onChanged: (value) {
                  setState(() {
                    medication['isActive'] = value;
                  });
                },
                activeThumbColor: AppTheme.primaryColor,
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Times
          if (medication['times'] != null) ...[
            Row(
              children: [
                const Icon(
                  Icons.medical_services,
                  size: 16,
                  color: AppTheme.primaryColor,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Wrap(
                    spacing: 8,
                    children:
                        (medication['times'] as List<dynamic>?)
                            ?.map(
                              (time) => Chip(
                                label: Text(time.toString()),
                                backgroundColor: AppTheme.primaryColor
                                    .withOpacity(0.1),
                                labelStyle: TextStyle(
                                  color: AppTheme.primaryColor,
                                  fontSize: 12,
                                ),
                              ),
                            )
                            .toList() ??
                        [],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
          ],

          // Next dose and remaining
          Row(
            children: [
              Expanded(
                child: _buildInfoItem(
                  context,
                  'Prochaine prise',
                  medication['nextDose'] ?? '--:--',
                  Icons.medical_services,
                ),
              ),
              Expanded(
                child: _buildInfoItem(
                  context,
                  'Restant',
                  '$remaining jours',
                  Icons.medical_services,
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),

          // Actions
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () => _editMedication(medication),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: AppTheme.primaryColor),
                  ),
                  child: const Text('Modifier'),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: OutlinedButton(
                  onPressed: () => _markAsTaken(medication),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: Colors.green),
                  ),
                  child: const Text('Pris'),
                ),
              ),
              const SizedBox(width: 8),
              IconButton(
                icon: const Icon(Icons.medical_services),
                onPressed: () => _deleteMedication(medication),
                color: Colors.red,
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildInfoItem(
    BuildContext context,
    String label,
    String value,
    IconData icon,
  ) {
    return Row(
      children: [
        Icon(icon, size: 16, color: Colors.grey.shade600),
        const SizedBox(width: 6),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              label,
              style: Theme.of(
                context,
              ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade600),
            ),
            Text(
              value,
              style: Theme.of(
                context,
              ).textTheme.bodySmall?.copyWith(fontWeight: FontWeight.w500),
            ),
          ],
        ),
      ],
    );
  }

  void _addMedication() {
    // Show dialog to add new medication
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Ajouter un médicament'),
        content: const Text('Formulaire d\'ajout de médicament'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Annuler'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Ajouter'),
          ),
        ],
      ),
    );
  }

  void _editMedication(Map<String, dynamic> medication) {
    // Show dialog to edit medication
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Modifier le médicament'),
        content: Text('Modifier: ${medication['name']}'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Annuler'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Sauvegarder'),
          ),
        ],
      ),
    );
  }

  void _markAsTaken(Map<String, dynamic> medication) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text('${medication['name']} marqué comme pris'),
        backgroundColor: Colors.green,
      ),
    );
  }

  void _deleteMedication(Map<String, dynamic> medication) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Supprimer le médicament'),
        content: Text(
          'Êtes-vous sûr de vouloir supprimer ${medication['name']}?',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Annuler'),
          ),
          ElevatedButton(
            onPressed: () {
              setState(() {
                _medications.removeWhere(
                  (med) => med['id'] == medication['id'],
                );
              });
              Navigator.pop(context);
              ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(
                  content: Text('Médicament supprimé'),
                  backgroundColor: Colors.red,
                ),
              );
            },
            style: ElevatedButton.styleFrom(backgroundColor: Colors.red),
            child: const Text('Supprimer'),
          ),
        ],
      ),
    );
  }
}
