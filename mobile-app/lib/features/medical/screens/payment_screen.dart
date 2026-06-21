import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_card.dart';
import '../../../core/widgets/custom_button.dart';

class PaymentScreen extends StatefulWidget {
  final Map<String, dynamic>? appointment;

  const PaymentScreen({super.key, this.appointment});

  @override
  State<PaymentScreen> createState() => _PaymentScreenState();
}

class _PaymentScreenState extends State<PaymentScreen> {
  String _selectedPaymentMethod = 'card';
  bool _savePaymentMethod = false;

  final List<Map<String, dynamic>> _paymentMethods = [
    {
      'id': 'card',
      'name': 'Carte bancaire',
      'icon': Icons.medical_services,
      'description': 'Visa, Mastercard, etc.',
    },
    {
      'id': 'mobile',
      'name': 'Mobile Money',
      'icon': Icons.medical_services,
      'description': 'Orange Money, MTN, etc.',
    },
    {
      'id': 'cash',
      'name': 'Espèces',
      'icon': Icons.medical_services,
      'description': 'Paiement sur place',
    },
    {
      'id': 'insurance',
      'name': 'Assurance',
      'icon': Icons.medical_services,
      'description': 'CNAM, AXA, etc.',
    },
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Paiement')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Appointment summary
            if (widget.appointment != null) ...[
              CustomCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Résumé du rendez-vous',
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 12),
                    _buildSummaryRow(
                      context,
                      'Médecin',
                      widget.appointment?['doctorName'] ?? 'Dr. Marie Dupont',
                      Icons.medical_services,
                    ),
                    _buildSummaryRow(
                      context,
                      'Date',
                      widget.appointment?['date'] ?? '30/04/2026',
                      Icons.medical_services,
                    ),
                    _buildSummaryRow(
                      context,
                      'Heure',
                      widget.appointment?['time'] ?? '14:00',
                      Icons.medical_services,
                    ),
                    _buildSummaryRow(
                      context,
                      'Type',
                      widget.appointment?['type'] ?? 'Consultation générale',
                      Icons.medical_services,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
            ],

            // Amount
            CustomCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Montant à payer',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Consultation',
                        style: Theme.of(context).textTheme.bodyMedium,
                      ),
                      Text(
                        '${widget.appointment?['price'] ?? '15,000'} XOF',
                        style: Theme.of(context).textTheme.bodyMedium,
                      ),
                    ],
                  ),
                  const Divider(),
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        'Total',
                        style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      Text(
                        '${widget.appointment?['price'] ?? '15,000'} XOF',
                        style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.bold,
                          color: AppTheme.primaryColor,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Payment methods
            Text(
              'Méthode de paiement',
              style: Theme.of(
                context,
              ).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 12),
            ..._paymentMethods.map((method) {
              return _buildPaymentMethod(context, method);
            }),

            const SizedBox(height: 24),

            // Save payment method checkbox
            Row(
              children: [
                Checkbox(
                  value: _savePaymentMethod,
                  onChanged: (value) {
                    setState(() {
                      _savePaymentMethod = value ?? false;
                    });
                  },
                  activeColor: AppTheme.primaryColor,
                ),
                Expanded(
                  child: Text(
                    'Enregistrer cette méthode pour les prochains paiements',
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Pay button
            CustomButton(
              text: 'Payer ${widget.appointment?['price'] ?? '15,000'} XOF',
              onPressed: _processPayment,
              icon: Icon(Icons.credit_card),
            ),
            const SizedBox(height: 16),

            // Security notice
            Text(
              'Paiement sécurisé via SSL. Vos informations sont cryptées.',
              style: Theme.of(
                context,
              ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade600),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSummaryRow(
    BuildContext context,
    String label,
    String value,
    IconData icon,
  ) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        children: [
          Icon(icon, size: 16, color: Colors.grey.shade600),
          const SizedBox(width: 12),
          Text(
            '$label: ',
            style: Theme.of(
              context,
            ).textTheme.bodyMedium?.copyWith(color: Colors.grey.shade600),
          ),
          Expanded(
            child: Text(
              value,
              style: Theme.of(
                context,
              ).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w500),
              textAlign: TextAlign.right,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPaymentMethod(
    BuildContext context,
    Map<String, dynamic> method,
  ) {
    final isSelected = _selectedPaymentMethod == method['id'];

    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      child: InkWell(
        onTap: () {
          setState(() {
            _selectedPaymentMethod = method['id'];
          });
        },
        child: CustomCard(
          color: isSelected ? AppTheme.primaryColor.withOpacity(0.1) : null,
          child: Row(
            children: [
              Icon(
                method['icon'],
                color: isSelected
                    ? AppTheme.primaryColor
                    : Colors.grey.shade600,
                size: 24,
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      method['name'],
                      style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                        fontWeight: FontWeight.w500,
                        color: isSelected ? AppTheme.primaryColor : null,
                      ),
                    ),
                    Text(
                      method['description'],
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: Colors.grey.shade600,
                      ),
                    ),
                  ],
                ),
              ),
              Radio<String>(
                value: method['id'],
                groupValue: _selectedPaymentMethod,
                onChanged: (value) {
                  setState(() {
                    _selectedPaymentMethod = value!;
                  });
                },
                activeColor: AppTheme.primaryColor,
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _processPayment() {
    // Show loading dialog
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => const AlertDialog(
        content: Row(
          children: [
            CircularProgressIndicator(),
            SizedBox(width: 16),
            Text('Traitement du paiement...'),
          ],
        ),
      ),
    );

    // Simulate payment processing
    Future.delayed(const Duration(seconds: 3), () {
      Navigator.pop(context); // Close loading dialog

      // Show success dialog
      showDialog(
        context: context,
        builder: (context) => AlertDialog(
          title: const Row(
            children: [
              Icon(Icons.medical_services, color: Colors.green),
              SizedBox(width: 8),
              Text('Paiement réussi'),
            ],
          ),
          content: const Text(
            'Votre paiement a été traité avec succès. Un reçu vous a été envoyé par email.',
          ),
          actions: [
            ElevatedButton(
              onPressed: () {
                Navigator.pop(context); // Close success dialog
                Navigator.pop(context); // Go back to previous screen
              },
              style: ElevatedButton.styleFrom(
                backgroundColor: AppTheme.primaryColor,
              ),
              child: const Text('OK'),
            ),
          ],
        ),
      );
    });
  }
}
