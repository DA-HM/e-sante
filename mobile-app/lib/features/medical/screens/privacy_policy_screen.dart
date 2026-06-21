import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_card.dart';

class PrivacyPolicyScreen extends StatelessWidget {
  const PrivacyPolicyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Politique de confidentialité')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            CustomCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(
                        Icons.medical_services,
                        color: AppTheme.primaryColor,
                        size: 32,
                      ),
                      const SizedBox(width: 12),
                      Text(
                        'Votre vie privée compte',
                        style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.bold,
                          color: AppTheme.primaryColor,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'Chez E-Santé, nous nous engageons à protéger vos données personnelles et à garantir leur confidentialité.',
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Data Collection
            _buildSection(
              context,
              'Collecte des données',
              Icons.medical_services,
              [
                'Informations personnelles (nom, prénom, date de naissance)',
                'Coordonnées (email, numéro de téléphone)',
                'Données médicales (historique, traitements, allergies)',
                'Données de connexion et d\'utilisation',
              ],
            ),

            // Data Usage
            _buildSection(
              context,
              'Utilisation des données',
              Icons.medical_services,
              [
                'Fournir des services de santé personnalisés',
                'Faciliter la communication avec les professionnels de santé',
                'Améliorer nos services et fonctionnalités',
                'Assurer la sécurité et la fiabilité de la plateforme',
              ],
            ),

            // Data Protection
            _buildSection(
              context,
              'Protection des données',
              Icons.medical_services,
              [
                'Cryptage de bout en bout de toutes les données',
                'Serveurs sécurisés et conformes aux normes RGPD',
                'Accès restreint au personnel autorisé uniquement',
                'Sauvegardes régulières et protégées',
              ],
            ),

            // Data Sharing
            _buildSection(
              context,
              'Partage des données',
              Icons.medical_services,
              [
                'Uniquement avec votre consentement explicite',
                'Avec les professionnels de santé que vous autorisez',
                'En cas d\'obligation légale ou médicale urgente',
                'Jamais à des tiers à des fins commerciales',
              ],
            ),

            // Your Rights
            _buildSection(context, 'Vos droits', Icons.medical_services, [
              'Accès à vos données personnelles',
              'Modification de vos informations',
              'Suppression de votre compte et données',
              'Portabilité de vos données',
              'Opposition au traitement',
            ]),

            // Contact
            CustomCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Contactez-nous',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 12),
                  _buildContactItem(
                    context,
                    'Email',
                    'privacy@e-sante.ne',
                    Icons.email,
                  ),
                  _buildContactItem(
                    context,
                    'Téléphone',
                    '+227 20 20 20 20',
                    Icons.phone,
                  ),
                  _buildContactItem(
                    context,
                    'Adresse',
                    'Niamey, Niger',
                    Icons.location_on,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Last updated
            Center(
              child: Text(
                'Dernière mise à jour: 30 avril 2026',
                style: Theme.of(
                  context,
                ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade600),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSection(
    BuildContext context,
    String title,
    IconData icon,
    List<String> items,
  ) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Icon(icon, color: AppTheme.primaryColor, size: 24),
            const SizedBox(width: 12),
            Text(
              title,
              style: Theme.of(
                context,
              ).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
            ),
          ],
        ),
        const SizedBox(height: 12),
        CustomCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: items
                .map(
                  (item) => Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          margin: const EdgeInsets.only(top: 6),
                          width: 6,
                          height: 6,
                          decoration: BoxDecoration(
                            color: AppTheme.primaryColor,
                            shape: BoxShape.circle,
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            item,
                            style: Theme.of(context).textTheme.bodyMedium,
                          ),
                        ),
                      ],
                    ),
                  ),
                )
                .toList(),
          ),
        ),
        const SizedBox(height: 24),
      ],
    );
  }

  Widget _buildContactItem(
    BuildContext context,
    String label,
    String value,
    IconData icon,
  ) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        children: [
          Icon(icon, color: AppTheme.primaryColor, size: 20),
          const SizedBox(width: 12),
          Text(
            '$label: ',
            style: Theme.of(
              context,
            ).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500),
          ),
          Expanded(
            child: Text(value, style: Theme.of(context).textTheme.bodyMedium),
          ),
        ],
      ),
    );
  }
}
