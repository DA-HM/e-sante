import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_card.dart';
import '../../../core/widgets/custom_button.dart';

class MedicalRecordDetailsScreen extends StatelessWidget {
  final Map<String, dynamic> medicalRecord;

  const MedicalRecordDetailsScreen({super.key, required this.medicalRecord});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Dossier médical'),
        actions: [
          IconButton(icon: const Icon(Icons.download), onPressed: () {}),
          IconButton(icon: const Icon(Icons.share), onPressed: () {}),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Patient info
            CustomCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      CircleAvatar(
                        radius: 30,
                        backgroundColor: AppTheme.primaryColor.withOpacity(0.1),
                        child: const Icon(
                          Icons.medical_services,
                          color: AppTheme.primaryColor,
                          size: 30,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              medicalRecord['patientName'] ?? 'Patient',
                              style: Theme.of(context).textTheme.titleLarge
                                  ?.copyWith(fontWeight: FontWeight.bold),
                            ),
                            Text(
                              'ID: ${medicalRecord['patientId'] ?? 'PAT-12345'}',
                              style: Theme.of(context).textTheme.bodyMedium
                                  ?.copyWith(color: Colors.grey.shade600),
                            ),
                            Text(
                              'Né(e) le: ${medicalRecord['birthDate'] ?? '15/03/1985'}',
                              style: Theme.of(context).textTheme.bodyMedium
                                  ?.copyWith(color: Colors.grey.shade600),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: _buildInfoChip(
                          context,
                          'Groupe sanguin',
                          medicalRecord['bloodType'] ?? 'O+',
                          Icons.medical_services,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: _buildInfoChip(
                          context,
                          'Taille',
                          '${medicalRecord['height'] ?? '175'} cm',
                          Icons.medical_services,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: _buildInfoChip(
                          context,
                          'Poids',
                          '${medicalRecord['weight'] ?? '70'} kg',
                          Icons.medical_services,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Medical history
            CustomCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Antécédents médicaux',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 12),
                  ...(medicalRecord['medicalHistory'] as List<dynamic>?)
                          ?.map(
                            (history) => _buildHistoryItem(context, history),
                          )
                          .toList() ??
                      [
                        _buildHistoryItem(context, {
                          'type': 'allergies',
                          'description': 'Pénicilline, Arachides',
                          'date': 'Diagnostiqué en 2010',
                        }),
                        _buildHistoryItem(context, {
                          'type': 'surgeries',
                          'description': 'Appendicectomie (2015)',
                          'date': 'Chirurgie réussie',
                        }),
                        _buildHistoryItem(context, {
                          'type': 'chronic',
                          'description': 'Hypertension légère',
                          'date': 'Sous traitement',
                        }),
                      ],
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Current medications
            if (medicalRecord['currentMedications'] != null) ...[
              CustomCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Médicaments actuels',
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 12),
                    ...(medicalRecord['currentMedications'] as List<dynamic>?)
                            ?.map((med) => _buildMedicationItem(context, med))
                            .toList() ??
                        [
                          _buildMedicationItem(context, {
                            'name': 'Lisinopril 10mg',
                            'dosage': '1 comprimé par jour',
                            'purpose': 'Hypertension',
                          }),
                        ],
                  ],
                ),
              ),
              const SizedBox(height: 16),
            ],

            // Vaccinations
            CustomCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Vaccinations',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 12),
                  ...(medicalRecord['vaccinations'] as List<dynamic>?)
                          ?.map(
                            (vaccine) => _buildVaccineItem(context, vaccine),
                          )
                          .toList() ??
                      [
                        _buildVaccineItem(context, {
                          'name': 'COVID-19',
                          'date': '15/01/2024',
                          'dose': '3ème dose',
                        }),
                        _buildVaccineItem(context, {
                          'name': 'Tétanos',
                          'date': '10/03/2023',
                          'dose': 'Rappel',
                        }),
                        _buildVaccineItem(context, {
                          'name': 'Hépatite B',
                          'date': '20/06/2022',
                          'dose': 'Complété',
                        }),
                      ],
                ],
              ),
            ),
            const SizedBox(height: 16),

            // Recent visits
            CustomCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Visites récentes',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 12),
                  ...(medicalRecord['recentVisits'] as List<dynamic>?)
                          ?.map((visit) => _buildVisitItem(context, visit))
                          .toList() ??
                      [
                        _buildVisitItem(context, {
                          'date': '15/04/2026',
                          'doctor': 'Dr. Marie Dupont',
                          'reason': 'Consultation générale',
                          'diagnosis': 'État de santé stable',
                        }),
                        _buildVisitItem(context, {
                          'date': '10/03/2026',
                          'doctor': 'Dr. Ibrahim Konaté',
                          'reason': 'Contrôle tension',
                          'diagnosis': 'Hypertension contrôlée',
                        }),
                      ],
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Action buttons
            Row(
              children: [
                Expanded(
                  child: CustomButton(
                    text: 'Exporter',
                    onPressed: () {},
                    icon: Icon(Icons.download),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: CustomButton(
                    text: 'Partager',
                    onPressed: () {},
                    icon: Icon(Icons.share),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoChip(
    BuildContext context,
    String label,
    String value,
    IconData icon,
  ) {
    return Container(
      padding: const EdgeInsets.all(8),
      decoration: BoxDecoration(
        color: AppTheme.primaryColor.withOpacity(0.1),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(
        children: [
          Icon(icon, color: AppTheme.primaryColor, size: 20),
          const SizedBox(height: 4),
          Text(
            label,
            style: Theme.of(
              context,
            ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade600),
            textAlign: TextAlign.center,
          ),
          Text(
            value,
            style: Theme.of(
              context,
            ).textTheme.bodySmall?.copyWith(fontWeight: FontWeight.bold),
            textAlign: TextAlign.center,
          ),
        ],
      ),
    );
  }

  Widget _buildHistoryItem(BuildContext context, Map<String, dynamic> history) {
    IconData icon;
    Color color;

    switch (history['type']) {
      case 'allergies':
        icon = Icons.medical_services;
        color = Colors.red;
        break;
      case 'surgeries':
        icon = Icons.medical_services;
        color = Colors.blue;
        break;
      case 'chronic':
        icon = Icons.medical_services;
        color = Colors.orange;
        break;
      default:
        icon = Icons.medical_services;
        color = Colors.grey;
    }

    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        border: Border.all(color: Colors.grey.shade200),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        children: [
          Icon(icon, color: color, size: 20),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  history['description'] ?? 'Non spécifié',
                  style: Theme.of(
                    context,
                  ).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500),
                ),
                Text(
                  history['date'] ?? 'Non spécifié',
                  style: Theme.of(
                    context,
                  ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade600),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildMedicationItem(
    BuildContext context,
    Map<String, dynamic> medication,
  ) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        border: Border.all(color: Colors.grey.shade200),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            medication['name'] ?? 'Médicament',
            style: Theme.of(
              context,
            ).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500),
          ),
          const SizedBox(height: 4),
          Text(
            '${medication['dosage'] ?? 'Non spécifié'} - ${medication['purpose'] ?? 'Non spécifié'}',
            style: Theme.of(
              context,
            ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade600),
          ),
        ],
      ),
    );
  }

  Widget _buildVaccineItem(BuildContext context, Map<String, dynamic> vaccine) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        border: Border.all(color: Colors.grey.shade200),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        children: [
          const Icon(
            Icons.medical_services,
            color: AppTheme.primaryColor,
            size: 20,
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  vaccine['name'] ?? 'Vaccin',
                  style: Theme.of(
                    context,
                  ).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500),
                ),
                Text(
                  '${vaccine['date'] ?? 'Non spécifié'} - ${vaccine['dose'] ?? 'Non spécifié'}',
                  style: Theme.of(
                    context,
                  ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade600),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildVisitItem(BuildContext context, Map<String, dynamic> visit) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        border: Border.all(color: Colors.grey.shade200),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(
                Icons.medical_services,
                color: AppTheme.primaryColor,
                size: 16,
              ),
              const SizedBox(width: 8),
              Text(
                visit['date'] ?? 'Non spécifié',
                style: Theme.of(
                  context,
                ).textTheme.bodySmall?.copyWith(fontWeight: FontWeight.w500),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(
            visit['doctor'] ?? 'Non spécifié',
            style: Theme.of(
              context,
            ).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500),
          ),
          Text(
            'Raison: ${visit['reason'] ?? 'Non spécifié'}',
            style: Theme.of(
              context,
            ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade600),
          ),
          Text(
            'Diagnostic: ${visit['diagnosis'] ?? 'Non spécifié'}',
            style: Theme.of(
              context,
            ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade600),
          ),
        ],
      ),
    );
  }
}
