import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:fl_chart/fl_chart.dart';
import '../../../shared/widgets/icon_widget.dart';
import '../../../shared/constants/app_constants.dart';

class HealthStatsWidget extends StatelessWidget {
  final Map<String, dynamic> healthData;
  final VoidCallback? onTap;

  const HealthStatsWidget({
    Key? key,
    required this.healthData,
    this.onTap,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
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
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Statistiques Santé',
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.bold,
                    ),
              ),
              if (onTap != null)
                IconButton(
                  onPressed: onTap,
                  icon: IconWidget.fa(FontAwesomeIcons.expand as IconData),
                  iconSize: 20,
                ),
            ],
          ),
          const SizedBox(height: 16),
          _buildStatsGrid(context),
          const SizedBox(height: 20),
          _buildHealthChart(context),
        ],
      ),
    );
  }

  Widget _buildStatsGrid(BuildContext context) {
    final stats = [
      {
        'label': 'Patients',
        'value': healthData['totalPatients'] ?? 0,
        'icon': FontAwesomeIcons.users,
        'color': Colors.blue,
        'change': '+12%',
        'isPositive': true,
      },
      {
        'label': 'RDV Aujourd\'hui',
        'value': healthData['appointmentsToday'] ?? 0,
        'icon': FontAwesomeIcons.calendarCheck,
        'color': Colors.green,
        'change': '+5%',
        'isPositive': true,
      },
      {
        'label': 'Rapports',
        'value': healthData['pendingReports'] ?? 0,
        'icon': FontAwesomeIcons.fileMedical,
        'color': Colors.orange,
        'change': '-3%',
        'isPositive': false,
      },
      {
        'label': 'Urgences',
        'value': healthData['urgentCases'] ?? 0,
        'icon': FontAwesomeIcons.truckMedical,
        'color': Colors.red,
        'change': '0%',
        'isPositive': true,
      },
    ];

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        childAspectRatio: 1.5,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
      ),
      itemCount: stats.length,
      itemBuilder: (context, index) {
        final stat = stats[index];
        return _StatCard(
          label: stat['label'] as String,
          value: stat['value'] as int,
          icon: stat['icon'] as IconData,
          color: stat['color'] as Color,
          change: stat['change'] as String,
          isPositive: stat['isPositive'] as bool,
        );
      },
    );
  }

  Widget _buildHealthChart(BuildContext context) {
    return Container(
      height: 200,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.grey.shade50,
        borderRadius: BorderRadius.circular(AppConstants.borderRadius),
        border: Border.all(
          color: Colors.grey.shade200,
          width: 1,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Activité cette semaine',
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
          ),
          const SizedBox(height: 16),
          Expanded(
            child: LineChart(
              LineChartData(
                gridData: const FlGridData(show: false),
                titlesData: const FlTitlesData(show: false),
                borderData: FlBorderData(show: false),
                lineBarsData: [
                  LineChartBarData(
                    spots: _getWeeklyData(),
                    isCurved: true,
                    color: Theme.of(context).primaryColor,
                    barWidth: 3,
                    isStrokeCapRound: true,
                    dotData: const FlDotData(show: false),
                    belowBarData: BarAreaData(
                      show: true,
                      color:
                          Theme.of(context).primaryColor.withValues(alpha: 0.1),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  List<FlSpot> _getWeeklyData() {
    return const [
      FlSpot(0, 20),
      FlSpot(1, 35),
      FlSpot(2, 28),
      FlSpot(3, 42),
      FlSpot(4, 38),
      FlSpot(5, 45),
      FlSpot(6, 32),
    ];
  }
}

class _StatCard extends StatelessWidget {
  final String label;
  final int value;
  final Widget icon;
  final Color color;
  final String change;
  final bool isPositive;

  const _StatCard({
    Key? key,
    required this.label,
    required this.value,
    required this.icon,
    required this.color,
    required this.change,
    required this.isPositive,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.05),
        borderRadius: BorderRadius.circular(AppConstants.borderRadius),
        border: Border.all(
          color: color.withValues(alpha: 0.2),
          width: 1,
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 32,
                height: 32,
                decoration: BoxDecoration(
                  color: color.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: IconWidget.fa(
                  icon,
                  size: 16,
                  color: color,
                ),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(
                  color: (isPositive ? Colors.green : Colors.red)
                      .withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    IconWidget.fa(
                      isPositive
                          ? FontAwesomeIcons.arrowUp
                          : FontAwesomeIcons.arrowDown,
                      size: 10,
                      color: isPositive ? Colors.green : Colors.red,
                    ),
                    const SizedBox(width: 2),
                    Text(
                      change,
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: isPositive ? Colors.green : Colors.red,
                            fontWeight: FontWeight.w600,
                          ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            value.toString(),
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                  fontWeight: FontWeight.bold,
                  color: color,
                ),
          ),
          Text(
            label,
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  color: Colors.grey.shade600,
                ),
          ),
        ],
      ),
    );
  }
}
