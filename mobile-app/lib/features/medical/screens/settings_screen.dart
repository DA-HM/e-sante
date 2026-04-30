import 'package:flutter/material.dart';
import '../../../shared/constants/app_constants.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Paramètres'),
        backgroundColor: Colors.transparent,
        elevation: 0,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(AppConstants.defaultPadding),
        child: Column(
          children: [
            // Profile Section
            Container(
              padding: const EdgeInsets.all(20),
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
              child: Row(
                children: [
                  const CircleAvatar(
                    radius: 30,
                    backgroundColor: Colors.blue,
                    child: Icon(
                      Icons.person,
                      size: 30,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Dr. Abdoulaye',
                          style: Theme.of(context).textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          'abdoulaye@e-sante.ne',
                          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: Colors.grey.shade600,
                          ),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    icon: const Icon(Icons.edit),
                    onPressed: () {},
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),
            
            // Settings Options
            _buildSettingsSection(
              context,
              title: 'Préférences',
              options: [
                _buildOption(
                  context,
                  icon: Icons.language,
                  title: 'Langue',
                  subtitle: 'Français',
                  onTap: () {},
                ),
                _buildOption(
                  context,
                  icon: Icons.dark_mode,
                  title: 'Thème',
                  subtitle: 'Clair',
                  onTap: () {},
                ),
                _buildOption(
                  context,
                  icon: Icons.notifications,
                  title: 'Notifications',
                  subtitle: 'Activées',
                  onTap: () {},
                ),
              ],
            ),
            const SizedBox(height: 20),
            
            _buildSettingsSection(
              context,
              title: 'Sécurité',
              options: [
                _buildOption(
                  context,
                  icon: Icons.lock,
                  title: 'Mot de passe',
                  subtitle: 'Changer le mot de passe',
                  onTap: () {},
                ),
                _buildOption(
                  context,
                  icon: Icons.fingerprint,
                  title: 'Biométrie',
                  subtitle: 'Activée',
                  onTap: () {},
                ),
                _buildOption(
                  context,
                  icon: Icons.privacy_tip,
                  title: 'Confidentialité',
                  subtitle: 'Gérer les permissions',
                  onTap: () {},
                ),
              ],
            ),
            const SizedBox(height: 20),
            
            _buildSettingsSection(
              context,
              title: 'À propos',
              options: [
                _buildOption(
                  context,
                  icon: Icons.info,
                  title: 'Version',
                  subtitle: '1.0.0',
                  onTap: () {},
                ),
                _buildOption(
                  context,
                  icon: Icons.help,
                  title: 'Aide',
                  subtitle: 'Centre d\'aide',
                  onTap: () {},
                ),
                _buildOption(
                  context,
                  icon: Icons.contact_support,
                  title: 'Support',
                  subtitle: 'Contacter le support',
                  onTap: () {},
                ),
              ],
            ),
            const SizedBox(height: 20),
            
            // Logout Button
            Container(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () {},
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.red,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(AppConstants.borderRadius),
                  ),
                ),
                child: const Text(
                  'Se déconnecter',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSettingsSection(
    BuildContext context, {
    required String title,
    required List<Widget> options,
  }) {
    return Container(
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
          Padding(
            padding: const EdgeInsets.all(16),
            child: Text(
              title,
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.bold,
              ),
            ),
          ),
          ...options,
        ],
      ),
    );
  }

  Widget _buildOption(
    BuildContext context, {
    required IconData icon,
    required String title,
    required String subtitle,
    required VoidCallback onTap,
  }) {
    return ListTile(
      leading: Icon(icon),
      title: Text(title),
      subtitle: Text(subtitle),
      trailing: const Icon(Icons.chevron_right),
      onTap: onTap,
    );
  }
}
