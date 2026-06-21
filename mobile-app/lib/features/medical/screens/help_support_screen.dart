import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_card.dart';
import '../../../core/widgets/custom_button.dart';

class HelpSupportScreen extends StatefulWidget {
  const HelpSupportScreen({super.key});

  @override
  State<HelpSupportScreen> createState() => _HelpSupportScreenState();
}

class _HelpSupportScreenState extends State<HelpSupportScreen> {
  final TextEditingController _searchController = TextEditingController();
  final List<Map<String, dynamic>> _faqItems = [
    {
      'question': 'Comment prendre un rendez-vous?',
      'answer':
          'Vous pouvez prendre un rendez-vous depuis l\'onglet Appointments en sélectionnant un médecin et une date disponible.',
      'category': 'Rendez-vous',
      'expanded': false,
    },
    {
      'question': 'Comment consulter mes résultats de laboratoire?',
      'answer':
          'Accédez à l\'onglet Lab Results pour voir tous vos résultats d\'analyses. Vous pouvez télécharger les PDF si nécessaire.',
      'category': 'Résultats',
      'expanded': false,
    },
    {
      'question': 'Puis-je parler directement avec un médecin?',
      'answer':
          'Oui, utilisez la fonction de chat ou d\'appel vidéo pour communiquer directement avec les médecins disponibles.',
      'category': 'Communication',
      'expanded': false,
    },
    {
      'question': 'Comment renouveler une ordonnance?',
      'answer':
          'Depuis la section Prescriptions, sélectionnez l\'ordonnance à renouveler et cliquez sur le bouton "Renouveler".',
      'category': 'Ordonnances',
      'expanded': false,
    },
    {
      'question': 'Mes données sont-elles sécurisées?',
      'answer':
          'Oui, toutes vos données sont cryptées et protégées conformément aux normes RGPD et HIPAA.',
      'category': 'Sécurité',
      'expanded': false,
    },
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _toggleFAQ(int index) {
    setState(() {
      _faqItems[index]['expanded'] = !_faqItems[index]['expanded'];
    });
  }

  void _contactSupport() {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Contacter le support'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.medical_services),
              title: const Text('Téléphone'),
              subtitle: const Text('+227 20 20 20 20'),
              onTap: () {},
            ),
            ListTile(
              leading: const Icon(Icons.medical_services),
              title: const Text('Email'),
              subtitle: const Text('support@e-sante.ne'),
              onTap: () {},
            ),
            ListTile(
              leading: const Icon(Icons.medical_services),
              title: const Text('Chat en direct'),
              subtitle: const Text('Disponible 24/7'),
              onTap: () {},
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Fermer'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Aide & Support')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Quick help cards
            Row(
              children: [
                Expanded(
                  child: _buildQuickHelpCard(
                    context,
                    'Guide rapide',
                    Icons.medical_services,
                    Colors.blue,
                    () {},
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _buildQuickHelpCard(
                    context,
                    'Tutoriels vidéo',
                    Icons.medical_services,
                    Colors.red,
                    () {},
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: _buildQuickHelpCard(
                    context,
                    'FAQ',
                    Icons.medical_services,
                    Colors.green,
                    () {},
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: _buildQuickHelpCard(
                    context,
                    'Contact',
                    Icons.medical_services,
                    Colors.orange,
                    _contactSupport,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Search
            TextField(
              controller: _searchController,
              decoration: InputDecoration(
                hintText: 'Rechercher dans l\'aide...',
                prefixIcon: const Icon(Icons.medical_services),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                ),
              ),
              onChanged: (value) {
                // Implement search functionality
              },
            ),
            const SizedBox(height: 24),

            // FAQ Section
            Text(
              'Questions fréquentes',
              style: Theme.of(
                context,
              ).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 16),
            ..._faqItems.asMap().entries.map((entry) {
              final index = entry.key;
              final item = entry.value;
              return _buildFAQItem(context, item, index);
            }),
            const SizedBox(height: 24),

            // Contact support
            CustomCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Besoin d\'aide supplémentaire?',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'Notre équipe de support est disponible 24/7 pour vous aider.',
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Expanded(
                        child: CustomButton(
                          text: 'Chat en direct',
                          onPressed: _contactSupport,
                          icon: Icon(Icons.message),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: CustomButton(
                          text: 'Appeler',
                          onPressed: _contactSupport,
                          icon: Icon(Icons.phone),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // App info
            CustomCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Informations sur l\'application',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 12),
                  _buildInfoRow('Version', '1.0.0'),
                  _buildInfoRow('Dernière mise à jour', '30/04/2026'),
                  _buildInfoRow('Développeur', 'E-Santé Niger'),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () {},
                          style: OutlinedButton.styleFrom(
                            side: const BorderSide(
                              color: AppTheme.primaryColor,
                            ),
                          ),
                          child: const Text('Politique de confidentialité'),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () {},
                          style: OutlinedButton.styleFrom(
                            side: const BorderSide(
                              color: AppTheme.primaryColor,
                            ),
                          ),
                          child: const Text('Conditions d\'utilisation'),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildQuickHelpCard(
    BuildContext context,
    String title,
    IconData icon,
    Color color,
    VoidCallback onTap,
  ) {
    return InkWell(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(16.0),
        decoration: BoxDecoration(
          color: color.withOpacity(0.1),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: color.withOpacity(0.3)),
        ),
        child: Column(
          children: [
            Icon(icon, color: color, size: 32),
            const SizedBox(height: 8),
            Text(
              title,
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                fontWeight: FontWeight.w500,
                color: color,
              ),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFAQItem(
    BuildContext context,
    Map<String, dynamic> item,
    int index,
  ) {
    final isExpanded = item['expanded'] as bool? ?? false;

    return CustomCard(
      margin: const EdgeInsets.only(bottom: 8.0),
      child: Column(
        children: [
          InkWell(
            onTap: () => _toggleFAQ(index),
            child: Padding(
              padding: const EdgeInsets.all(12.0),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          item['question'] ?? 'Question',
                          style: Theme.of(context).textTheme.bodyLarge
                              ?.copyWith(fontWeight: FontWeight.w500),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          item['category'] ?? 'Catégorie',
                          style: Theme.of(context).textTheme.bodySmall
                              ?.copyWith(color: Colors.grey.shade600),
                        ),
                      ],
                    ),
                  ),
                  Icon(
                    isExpanded
                        ? Icons.medical_services
                        : Icons.medical_services,
                    color: AppTheme.primaryColor,
                  ),
                ],
              ),
            ),
          ),
          if (isExpanded) ...[
            const Divider(),
            Padding(
              padding: const EdgeInsets.all(12.0),
              child: Text(
                item['answer'] ?? 'Réponse',
                style: Theme.of(context).textTheme.bodyMedium,
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 4),
      child: Row(
        children: [
          Text('$label: ', style: const TextStyle(fontWeight: FontWeight.w500)),
          Text(value),
        ],
      ),
    );
  }
}
