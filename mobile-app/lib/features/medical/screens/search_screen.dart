import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_text_field.dart';
import '../../../core/widgets/loading_indicator.dart';
import '../bloc/medical_bloc.dart';

class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key});

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedFilter = 'all';

  final List<Map<String, dynamic>> _filters = [
    {'id': 'all', 'label': 'Tout', 'icon': Icons.medical_services},
    {'id': 'doctors', 'label': 'Médecins', 'icon': Icons.medical_services},
    {
      'id': 'specialties',
      'label': 'Spécialités',
      'icon': Icons.medical_services,
    },
    {'id': 'services', 'label': 'Services', 'icon': Icons.medical_services},
  ];

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _onSearchChanged(String query) {
    setState(() {
      _searchQuery = query;
    });
    if (query.length >= 2) {
      context.read<MedicalBloc>().add(
        SearchMedicalData(query: query, filter: _selectedFilter),
      );
    }
  }

  void _onFilterSelected(String filterId) {
    setState(() {
      _selectedFilter = filterId;
    });
    if (_searchQuery.length >= 2) {
      context.read<MedicalBloc>().add(
        SearchMedicalData(query: _searchQuery, filter: filterId),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Recherche'), elevation: 0),
      body: Column(
        children: [
          // Search bar
          Padding(
            padding: const EdgeInsets.all(16.0),
            child: CustomTextField(
              controller: _searchController,
              label: 'Recherche',
              hint: 'Rechercher medecins, specialites, services...',
              prefixIcon: Icons.medical_services,
              onChanged: _onSearchChanged,
              suffixIcon: _searchQuery.isNotEmpty
                  ? IconButton(
                      icon: const Icon(Icons.medical_services),
                      onPressed: () {
                        _searchController.clear();
                        _onSearchChanged('');
                      },
                    )
                  : null,
            ),
          ),

          // Filter chips
          SizedBox(
            height: 50,
            child: ListView.builder(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16.0),
              itemCount: _filters.length,
              itemBuilder: (context, index) {
                final filter = _filters[index];
                final isSelected = _selectedFilter == filter['id'];
                return Padding(
                  padding: const EdgeInsets.only(right: 8.0),
                  child: ChoiceChip(
                    label: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          filter['icon'],
                          size: 16,
                          color: isSelected ? Colors.white : Colors.grey,
                        ),
                        const SizedBox(width: 6),
                        Text(filter['label']),
                      ],
                    ),
                    selected: isSelected,
                    onSelected: (_) => _onFilterSelected(filter['id']),
                    selectedColor: AppTheme.primaryColor,
                    labelStyle: TextStyle(
                      color: isSelected ? Colors.white : Colors.black,
                    ),
                  ),
                );
              },
            ),
          ),

          const SizedBox(height: 16),

          // Search results
          Expanded(
            child: BlocBuilder<MedicalBloc, MedicalState>(
              builder: (context, state) {
                if (state is MedicalSearchLoading) {
                  return const Center(child: LoadingIndicator());
                }

                if (state is MedicalSearchLoaded) {
                  final results = state.results;
                  if (results.isEmpty) {
                    return _buildEmptyState();
                  }
                  return _buildResultsList(results);
                }

                if (state is MedicalError) {
                  return Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(
                          Icons.medical_services,
                          size: 48,
                          color: Colors.red.shade300,
                        ),
                        const SizedBox(height: 16),
                        Text(
                          state.message,
                          style: TextStyle(color: Colors.grey.shade600),
                        ),
                      ],
                    ),
                  );
                }

                // Initial state
                return _buildInitialState();
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInitialState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.medical_services, size: 64, color: Colors.grey.shade300),
          const SizedBox(height: 16),
          Text(
            'Commencez votre recherche',
            style: TextStyle(fontSize: 18, color: Colors.grey.shade600),
          ),
          const SizedBox(height: 8),
          Text(
            'Trouvez des médecins, spécialités ou services',
            style: TextStyle(fontSize: 14, color: Colors.grey.shade500),
          ),
        ],
      ),
    );
  }

  Widget _buildEmptyState() {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(Icons.medical_services, size: 64, color: Colors.grey.shade300),
          const SizedBox(height: 16),
          Text(
            'Aucun résultat trouvé',
            style: TextStyle(fontSize: 18, color: Colors.grey.shade600),
          ),
          const SizedBox(height: 8),
          Text(
            'Essayez avec d\'autres termes',
            style: TextStyle(fontSize: 14, color: Colors.grey.shade500),
          ),
        ],
      ),
    );
  }

  Widget _buildResultsList(List<dynamic> results) {
    return ListView.builder(
      padding: const EdgeInsets.all(16.0),
      itemCount: results.length,
      itemBuilder: (context, index) {
        final item = results[index];
        return Card(
          margin: const EdgeInsets.only(bottom: 12.0),
          child: ListTile(
            leading: CircleAvatar(
              backgroundColor: AppTheme.primaryColor.withOpacity(0.1),
              child: Icon(
                _getIconForType(item['type']),
                color: AppTheme.primaryColor,
              ),
            ),
            title: Text(item['name'] ?? 'Inconnu'),
            subtitle: Text(item['description'] ?? ''),
            trailing: const Icon(Icons.medical_services, size: 16),
            onTap: () => _onItemTap(item),
          ),
        );
      },
    );
  }

  IconData _getIconForType(String? type) {
    switch (type) {
      case 'doctor':
        return Icons.medical_services;
      case 'specialty':
        return Icons.medical_services;
      case 'service':
        return Icons.medical_services;
      default:
        return Icons.medical_services;
    }
  }

  void _onItemTap(Map<String, dynamic> item) {
    switch (item['type']) {
      case 'doctor':
        Navigator.pushNamed(context, '/doctor-details', arguments: item);
        break;
      case 'specialty':
        Navigator.pushNamed(
          context,
          '/doctors',
          arguments: {'specialty': item['id']},
        );
        break;
      case 'service':
        Navigator.pushNamed(context, '/service-details', arguments: item);
        break;
    }
  }
}
