import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_card.dart';

class TermsOfServiceScreen extends StatelessWidget {
  const TermsOfServiceScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Conditions d\'utilisation')),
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
                        Icons.description,
                        color: AppTheme.primaryColor,
                        size: 32,
                      ),
                      const SizedBox(width: 12),
                      Text(
                        'Conditions générales',
                        style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.bold,
                          color: AppTheme.primaryColor,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Text(
                    'Bienvenue sur E-Santé. En utilisant notre plateforme, vous acceptez les conditions suivantes.',
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Acceptance of Terms
            _buildSection(
              context,
              'Acceptation des conditions',
              Icons.check_circle,
              'L\'utilisation de la plateforme E-Santé constitue votre acceptation des présentes conditions d\'utilisation. Si vous n\'acceptez pas ces conditions, veuillez ne pas utiliser nos services.',
            ),

            // Service Description
            _buildSection(
              context,
              'Description du service',
              Icons.medical_services,
              'E-Santé est une plateforme numérique de santé qui facilite la connexion entre les patients et les professionnels de santé au Niger. Nos services incluent la prise de rendez-vous, les consultations en ligne, la gestion des dossiers médicaux et plus encore.',
            ),

            // User Responsibilities
            _buildSection(
              context,
              'Responsabilités de l\'utilisateur',
              Icons.person,
              'Vous êtes responsable de:\n\n• Fournir des informations exactes et à jour\n• Maintenir la confidentialité de vos identifiants\n• Utiliser le service de manière responsable et légale\n• Respecter les professionnels de santé et autres utilisateurs\n• Ne pas utiliser la plateforme pour des urgences médicales vitales',
            ),

            // Medical Disclaimer
            _buildSection(
              context,
              'Avertissement médical',
              Icons.warning,
              'E-Santé ne fournit pas de diagnostics médicaux ou de traitements urgents. Pour toute urgence médicale, contactez immédiatement les services d\'urgence locaux. Les informations fournies sur la plateforme ne remplacent pas les conseils médicaux professionnels.',
            ),

            // Privacy
            _buildSection(
              context,
              'Confidentialité',
              Icons.lock,
              'Nous nous engageons à protéger votre vie privée conformément à notre politique de confidentialité. Vos données médicales sont traitées avec le plus grand soin et ne sont partagées qu\'avec votre consentement.',
            ),

            // Intellectual Property
            _buildSection(
              context,
              'Propriété intellectuelle',
              Icons.copyright,
              'Tout le contenu de la plateforme E-Santé, y compris les textes, images, logos et logiciels, est protégé par les lois sur la propriété intellectuelle. Vous ne pouvez pas utiliser notre contenu sans autorisation préalable.',
            ),

            // Limitation of Liability
            _buildSection(
              context,
              'Limitation de responsabilité',
              Icons.shield,
              'E-Santé ne peut être tenue responsable des dommages directs ou indirects résultant de l\'utilisation de notre plateforme. Notre responsabilité est limitée au montant maximum autorisé par la loi applicable.',
            ),

            // Service Availability
            _buildSection(
              context,
              'Disponibilité du service',
              Icons.dns,
              'Nous nous efforçons de maintenir la plateforme disponible 24/7, mais nous ne garantissons pas une disponibilité ininterrompue. Des maintenances planifiées peuvent être nécessaires.',
            ),

            // Modifications
            _buildSection(
              context,
              'Modifications des conditions',
              Icons.edit,
              'Nous nous réservons le droit de modifier ces conditions d\'utilisation à tout moment. Les modifications prendront effet dès leur publication sur la plateforme.',
            ),

            // Termination
            _buildSection(
              context,
              'Résiliation',
              Icons.block,
              'Nous nous réservons le droit de suspendre ou de résilier votre accès à la plateforme en cas de violation de ces conditions. Vous pouvez également résilier votre compte à tout moment.',
            ),

            // Governing Law
            _buildSection(
              context,
              'Droit applicable',
              Icons.gavel,
              'Les présentes conditions sont régies par les lois du Niger. Tout litige sera soumis à la compétence des tribunaux nigériens.',
            ),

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
                    'legal@e-sante.ne',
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
    String content,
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
          child: Text(content, style: Theme.of(context).textTheme.bodyMedium),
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
