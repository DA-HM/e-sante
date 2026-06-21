import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:fl_chart/fl_chart.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_card.dart';

class HealthMetricsScreen extends StatefulWidget {
  const HealthMetricsScreen({super.key});

  @override
  State<HealthMetricsScreen> createState() => _HealthMetricsScreenState();
}

class _HealthMetricsScreenState extends State<HealthMetricsScreen> {
  String _selectedPeriod = 'week';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Métriques de santé'),
        actions: [
          IconButton(
            icon: const Icon(Icons.medical_services),
            onPressed: () {},
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Period selector
            Row(
              children: ['week', 'month', 'year'].map((period) {
                final isSelected = _selectedPeriod == period;
                return Expanded(
                  child: Padding(
                    padding: EdgeInsets.only(right: period == 'year' ? 0 : 4),
                    child: ChoiceChip(
                      label: Text(_getPeriodLabel(period)),
                      selected: isSelected,
                      onSelected: (_) {
                        setState(() {
                          _selectedPeriod = period;
                        });
                      },
                      selectedColor: AppTheme.primaryColor,
                      labelStyle: TextStyle(
                        color: isSelected ? Colors.white : Colors.black,
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 24),

            // Heart rate
            _buildMetricCard(
              context,
              'Fréquence cardiaque',
              '72 bpm',
              Icons.medical_services,
              Colors.red,
              _buildHeartRateChart(),
            ),
            const SizedBox(height: 16),

            // Blood pressure
            _buildMetricCard(
              context,
              'Tension artérielle',
              '120/80 mmHg',
              Icons.medical_services,
              Colors.purple,
              _buildBloodPressureChart(),
            ),
            const SizedBox(height: 16),

            // Blood sugar
            _buildMetricCard(
              context,
              'Glycémie',
              '95 mg/dL',
              Icons.medical_services,
              Colors.blue,
              _buildBloodSugarChart(),
            ),
            const SizedBox(height: 16),

            // Weight
            _buildMetricCard(
              context,
              'Poids',
              '70 kg',
              Icons.medical_services,
              Colors.green,
              _buildWeightChart(),
            ),
            const SizedBox(height: 16),

            // Sleep
            _buildMetricCard(
              context,
              'Sommeil',
              '7.5 heures',
              Icons.medical_services,
              Colors.indigo,
              _buildSleepChart(),
            ),
            const SizedBox(height: 24),

            // Summary card
            CustomCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Résumé de santé',
                    style: Theme.of(context).textTheme.titleMedium?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                  const SizedBox(height: 16),
                  _buildSummaryItem(
                    context,
                    'Score de santé global',
                    '85/100',
                    Icons.medical_services,
                    Colors.green,
                  ),
                  _buildSummaryItem(
                    context,
                    'Dernière mise à jour',
                    'Il y a 2 heures',
                    Icons.medical_services,
                    Colors.grey,
                  ),
                  _buildSummaryItem(
                    context,
                    'Prochain contrôle',
                    '15 mai 2026',
                    Icons.medical_services,
                    AppTheme.primaryColor,
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMetricCard(
    BuildContext context,
    String title,
    String value,
    IconData icon,
    Color color,
    Widget chart,
  ) {
    return CustomCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: color.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Icon(icon, color: color, size: 20),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                        color: Colors.grey.shade600,
                      ),
                    ),
                    Text(
                      value,
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          SizedBox(height: 120, child: chart),
        ],
      ),
    );
  }

  Widget _buildHeartRateChart() {
    return LineChart(
      LineChartData(
        gridData: const FlGridData(show: false),
        titlesData: const FlTitlesData(show: false),
        borderData: FlBorderData(show: false),
        lineBarsData: [
          LineChartBarData(
            spots: const [
              FlSpot(0, 68),
              FlSpot(1, 72),
              FlSpot(2, 75),
              FlSpot(3, 71),
              FlSpot(4, 74),
              FlSpot(5, 72),
              FlSpot(6, 70),
            ],
            isCurved: true,
            color: Colors.red,
            barWidth: 3,
            dotData: const FlDotData(show: false),
            belowBarData: BarAreaData(
              show: true,
              color: Colors.red.withOpacity(0.1),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBloodPressureChart() {
    return LineChart(
      LineChartData(
        gridData: const FlGridData(show: false),
        titlesData: const FlTitlesData(show: false),
        borderData: FlBorderData(show: false),
        lineBarsData: [
          LineChartBarData(
            spots: const [
              FlSpot(0, 118),
              FlSpot(1, 122),
              FlSpot(2, 120),
              FlSpot(3, 125),
              FlSpot(4, 119),
              FlSpot(5, 121),
              FlSpot(6, 120),
            ],
            isCurved: true,
            color: Colors.purple,
            barWidth: 3,
            dotData: const FlDotData(show: false),
          ),
          LineChartBarData(
            spots: const [
              FlSpot(0, 78),
              FlSpot(1, 82),
              FlSpot(2, 80),
              FlSpot(3, 85),
              FlSpot(4, 79),
              FlSpot(5, 81),
              FlSpot(6, 80),
            ],
            isCurved: true,
            color: Colors.purple.withOpacity(0.5),
            barWidth: 3,
            dotData: const FlDotData(show: false),
          ),
        ],
      ),
    );
  }

  Widget _buildBloodSugarChart() {
    return BarChart(
      BarChartData(
        gridData: const FlGridData(show: false),
        titlesData: const FlTitlesData(show: false),
        borderData: FlBorderData(show: false),
        barGroups: [
          BarChartGroupData(
            x: 0,
            barRods: [BarChartRodData(toY: 95, color: Colors.blue)],
          ),
          BarChartGroupData(
            x: 1,
            barRods: [BarChartRodData(toY: 98, color: Colors.blue)],
          ),
          BarChartGroupData(
            x: 2,
            barRods: [BarChartRodData(toY: 92, color: Colors.blue)],
          ),
          BarChartGroupData(
            x: 3,
            barRods: [BarChartRodData(toY: 96, color: Colors.blue)],
          ),
          BarChartGroupData(
            x: 4,
            barRods: [BarChartRodData(toY: 94, color: Colors.blue)],
          ),
          BarChartGroupData(
            x: 5,
            barRods: [BarChartRodData(toY: 97, color: Colors.blue)],
          ),
          BarChartGroupData(
            x: 6,
            barRods: [BarChartRodData(toY: 95, color: Colors.blue)],
          ),
        ],
      ),
    );
  }

  Widget _buildWeightChart() {
    return LineChart(
      LineChartData(
        gridData: const FlGridData(show: false),
        titlesData: const FlTitlesData(show: false),
        borderData: FlBorderData(show: false),
        lineBarsData: [
          LineChartBarData(
            spots: const [
              FlSpot(0, 71),
              FlSpot(1, 70.5),
              FlSpot(2, 70.2),
              FlSpot(3, 70),
              FlSpot(4, 69.8),
              FlSpot(5, 69.9),
              FlSpot(6, 70),
            ],
            isCurved: true,
            color: Colors.green,
            barWidth: 3,
            dotData: const FlDotData(show: false),
            belowBarData: BarAreaData(
              show: true,
              color: Colors.green.withOpacity(0.1),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSleepChart() {
    return BarChart(
      BarChartData(
        gridData: const FlGridData(show: false),
        titlesData: const FlTitlesData(show: false),
        borderData: FlBorderData(show: false),
        barGroups: [
          BarChartGroupData(
            x: 0,
            barRods: [BarChartRodData(toY: 7, color: Colors.indigo)],
          ),
          BarChartGroupData(
            x: 1,
            barRods: [BarChartRodData(toY: 8, color: Colors.indigo)],
          ),
          BarChartGroupData(
            x: 2,
            barRods: [BarChartRodData(toY: 6.5, color: Colors.indigo)],
          ),
          BarChartGroupData(
            x: 3,
            barRods: [BarChartRodData(toY: 7.5, color: Colors.indigo)],
          ),
          BarChartGroupData(
            x: 4,
            barRods: [BarChartRodData(toY: 8, color: Colors.indigo)],
          ),
          BarChartGroupData(
            x: 5,
            barRods: [BarChartRodData(toY: 7, color: Colors.indigo)],
          ),
          BarChartGroupData(
            x: 6,
            barRods: [BarChartRodData(toY: 7.5, color: Colors.indigo)],
          ),
        ],
      ),
    );
  }

  Widget _buildSummaryItem(
    BuildContext context,
    String label,
    String value,
    IconData icon,
    Color color,
  ) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        children: [
          Icon(icon, color: color, size: 20),
          const SizedBox(width: 12),
          Expanded(
            child: Text(label, style: Theme.of(context).textTheme.bodyMedium),
          ),
          Text(
            value,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              fontWeight: FontWeight.w500,
              color: color,
            ),
          ),
        ],
      ),
    );
  }

  String _getPeriodLabel(String period) {
    switch (period) {
      case 'week':
        return 'Semaine';
      case 'month':
        return 'Mois';
      case 'year':
        return 'Année';
      default:
        return period;
    }
  }
}
