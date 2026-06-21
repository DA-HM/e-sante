import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:form_builder_validators/form_builder_validators.dart';

import '../../../core/config/app_config.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_text_field.dart';
import '../../../core/widgets/custom_button.dart';
import '../../../core/widgets/loading_indicator.dart';
import '../../../core/utils/logger.dart';
import '../bloc/auth_bloc.dart';
import '../bloc/auth_event.dart';
import '../bloc/auth_state.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _obscurePassword = true;
  bool _rememberMe = false;

  @override
  void initState() {
    super.initState();
    _checkBiometricAvailability();
  }

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _checkBiometricAvailability() async {
    if (AppConfig.enableBiometrics) {
      final authBloc = context.read<AuthBloc>();
      authBloc.add(CheckBiometricAvailability());
    }
  }

  void _onLoginPressed() {
    if (_formKey.currentState?.validate() ?? false) {
      final authBloc = context.read<AuthBloc>();
      authBloc.add(
        LoginRequested(
          email: _emailController.text.trim(),
          password: _passwordController.text,
          rememberMe: _rememberMe,
        ),
      );
    }
  }

  void _onBiometricLogin() {
    final authBloc = context.read<AuthBloc>();
    authBloc.add(BiometricLoginRequested());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: BlocConsumer<AuthBloc, AuthState>(
          listener: (context, state) {
            if (state is AuthFailure) {
              _showErrorSnackBar(state.message);
            } else if (state is Authenticated) {
              // Navigation will be handled by the router
            }
          },
          builder: (context, state) {
            return _buildBody(context, state);
          },
        ),
      ),
    );
  }

  Widget _buildBody(BuildContext context, AuthState state) {
    if (state is AuthLoading) {
      return const LoadingIndicator(message: 'Connexion en cours...');
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.all(AppConfig.defaultPadding),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const SizedBox(height: 40),

          // App Logo and Title
          _buildHeader(),

          const SizedBox(height: 40),

          // Login Form
          _buildLoginForm(state),

          const SizedBox(height: 24),

          // Remember Me and Forgot Password
          _buildFormActions(),

          const SizedBox(height: 32),

          // Login Button
          CustomButton(
            text: 'Se connecter',
            onPressed: _onLoginPressed,
            isLoading: state is AuthLoading,
            height: AppConfig.buttonHeight,
          ),

          const SizedBox(height: 24),

          // Biometric Login
          if (AppConfig.enableBiometrics) ...[
            CustomButton(
              text: 'Connexion biométrique',
              onPressed: _onBiometricLogin,
              isLoading: state is AuthLoading,
              icon: const Icon(Icons.fingerprint),
              height: AppConfig.buttonHeight,
              isOutlined: true,
            ),
            const SizedBox(height: 24),
          ],

          // Register Link
          _buildRegisterLink(),

          const SizedBox(height: 40),

          // Emergency Contact
          _buildEmergencyContact(),
        ],
      ),
    );
  }

  Widget _buildHeader() {
    return Column(
      children: [
        // App Logo
        Container(
          width: 120,
          height: 120,
          decoration: BoxDecoration(
            color: Theme.of(context).primaryColor.withOpacity(0.1),
            shape: BoxShape.circle,
          ),
          child: Icon(
            Icons.medical_services as IconData,
            size: 60,
            color: Theme.of(context).primaryColor,
          ),
        ),

        const SizedBox(height: 24),

        // App Name
        Text(
          AppConfig.appName,
          style: Theme.of(context).textTheme.headlineMedium?.copyWith(
            fontWeight: FontWeight.bold,
            color: Theme.of(context).primaryColor,
          ),
        ),

        const SizedBox(height: 8),

        // App Description
        Text(
          'Votre santé, notre priorité',
          style: Theme.of(
            context,
          ).textTheme.bodyMedium?.copyWith(color: Colors.grey.shade600),
        ),
      ],
    );
  }

  Widget _buildLoginForm(AuthState state) {
    return Form(
      key: _formKey,
      child: Column(
        children: [
          // Email Field
          CustomTextField(
            controller: _emailController,
            label: 'Email',
            hint: 'votre.email@exemple.com',
            keyboardType: TextInputType.emailAddress,
            prefixIcon: Icons.email,
            validator: FormBuilderValidators.compose([
              FormBuilderValidators.required(errorText: 'L\'email est requis'),
              FormBuilderValidators.email(errorText: 'Email invalide'),
            ]),
            enabled: state is! AuthLoading,
          ),

          const SizedBox(height: 16),

          // Password Field
          CustomTextField(
            controller: _passwordController,
            label: 'Mot de passe',
            hint: '••••••••',
            obscureText: _obscurePassword,
            prefixIcon: Icons.lock,
            suffixIcon: IconButton(
              icon: Icon(
                _obscurePassword ? Icons.visibility : Icons.visibility_off,
                color: Colors.grey.shade600,
              ),
              onPressed: () {
                setState(() {
                  _obscurePassword = !_obscurePassword;
                });
              },
            ),
            validator: FormBuilderValidators.compose([
              FormBuilderValidators.required(
                errorText: 'Le mot de passe est requis',
              ),
              FormBuilderValidators.minLength(
                AppConfig.minPasswordLength,
                errorText:
                    'Le mot de passe doit contenir au moins ${AppConfig.minPasswordLength} caractères',
              ),
            ]),
            enabled: state is! AuthLoading,
          ),
        ],
      ),
    );
  }

  Widget _buildFormActions() {
    return Row(
      children: [
        // Remember Me Checkbox
        Expanded(
          child: Row(
            children: [
              Checkbox(
                value: _rememberMe,
                onChanged: (value) {
                  setState(() {
                    _rememberMe = value ?? false;
                  });
                },
                activeColor: Theme.of(context).primaryColor,
              ),
              Expanded(
                child: Text(
                  'Se souvenir de moi',
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
              ),
            ],
          ),
        ),

        // Forgot Password Button
        TextButton(
          onPressed: () {
            // Navigate to forgot password
            // context.go('/forgot-password');
          },
          child: Text(
            'Mot de passe oublié?',
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              color: Theme.of(context).primaryColor,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildRegisterLink() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Text(
          'Pas encore de compte ? ',
          style: Theme.of(
            context,
          ).textTheme.bodyMedium?.copyWith(color: Colors.grey.shade600),
        ),
        TextButton(
          onPressed: () {
            // Navigate to registration
            // context.go('/register');
          },
          child: Text(
            'S\'inscrire',
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              color: Theme.of(context).primaryColor,
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildEmergencyContact() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.red.shade50,
        borderRadius: BorderRadius.circular(AppConfig.borderRadius),
        border: Border.all(color: Colors.red.shade200),
      ),
      child: Column(
        children: [
          Icon(Icons.medical_services, color: Colors.red.shade600, size: 24),
          const SizedBox(height: 8),
          Text(
            'Urgence Médicale',
            style: Theme.of(context).textTheme.titleSmall?.copyWith(
              color: Colors.red.shade600,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            AppConfig.emergencyNumber,
            style: Theme.of(context).textTheme.bodyLarge?.copyWith(
              color: Colors.red.shade600,
              fontWeight: FontWeight.bold,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Disponible 24/7',
            style: Theme.of(
              context,
            ).textTheme.bodySmall?.copyWith(color: Colors.grey.shade600),
          ),
        ],
      ),
    );
  }

  void _showErrorSnackBar(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(message),
        backgroundColor: Theme.of(context).colorScheme.error,
        duration: const Duration(seconds: 5),
        action: SnackBarAction(
          label: 'OK',
          onPressed: () {
            ScaffoldMessenger.of(context).hideCurrentSnackBar();
          },
        ),
      ),
    );
  }
}
