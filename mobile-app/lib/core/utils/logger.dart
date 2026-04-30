import 'dart:developer' as developer;
import 'package:flutter/foundation.dart';
import '../config/app_config.dart';

class Logger {
  static const String _tag = 'E-Santé';

  static void debug(String message,
      {String? tag, Object? error, StackTrace? stackTrace}) {
    if (AppConfig.enableDebugLogs) {
      _log('DEBUG', message, tag: tag, error: error, stackTrace: stackTrace);
    }
  }

  static void info(String message,
      {String? tag, Object? error, StackTrace? stackTrace}) {
    _log('INFO', message, tag: tag, error: error, stackTrace: stackTrace);
  }

  static void warning(String message,
      {String? tag, Object? error, StackTrace? stackTrace}) {
    _log('WARNING', message, tag: tag, error: error, stackTrace: stackTrace);
  }

  static void error(String message,
      {String? tag, Object? error, StackTrace? stackTrace}) {
    _log('ERROR', message, tag: tag, error: error, stackTrace: stackTrace);
  }

  static void _log(String level, String message,
      {String? tag, Object? error, StackTrace? stackTrace}) {
    final finalTag = tag ?? _tag;
    final logMessage = '[$level] $finalTag: $message';

    if (kDebugMode) {
      developer.log(logMessage,
          time: DateTime.now(), error: error, stackTrace: stackTrace);
    }

    // In production, you might want to send logs to a service
    if (!kDebugMode && level == 'ERROR') {
      // Send error logs to crash reporting service
      // FirebaseCrashlytics.instance.recordError(error, stackTrace);
    }
  }

  static void logApiCall(String method, String endpoint,
      {int? statusCode, dynamic response}) {
    final message =
        'API Call: $method $endpoint${statusCode != null ? ' - Status: $statusCode' : ''}';
    if (statusCode != null && statusCode >= 400) {
      error(message, tag: 'API');
    } else {
      info(message, tag: 'API');
    }

    if (response != null && kDebugMode) {
      debug('Response: $response', tag: 'API');
    }
  }

  static void logUserAction(String action, {Map<String, dynamic>? parameters}) {
    final message =
        'User Action: $action${parameters != null ? ' - Params: $parameters' : ''}';
    info(message, tag: 'USER');
  }

  static void logNavigation(String from, String to) {
    info('Navigation: $from -> $to', tag: 'NAVIGATION');
  }

  static void logBiometricEvent(String event, {bool? success, String? error}) {
    final message =
        'Biometric: $event${success != null ? ' - Success: $success' : ''}${error != null ? ' - Error: $error' : ''}';
    if (success == false) {
      warning(message, tag: 'BIOMETRIC');
    } else {
      info(message, tag: 'BIOMETRIC');
    }
  }

  static void logNotificationEvent(String event,
      {String? type, String? payload}) {
    final message =
        'Notification: $event${type != null ? ' - Type: $type' : ''}${payload != null ? ' - Payload: $payload' : ''}';
    info(message, tag: 'NOTIFICATION');
  }

  static void logStorageEvent(String operation, String key, {bool? success}) {
    final message =
        'Storage: $operation - Key: $key${success != null ? ' - Success: $success' : ''}';
    if (success == false) {
      error(message, tag: 'STORAGE');
    } else {
      debug(message, tag: 'STORAGE');
    }
  }

  static void logMedicalEvent(String event, {String? patientId, String? type}) {
    final message =
        'Medical: $event${patientId != null ? ' - Patient: $patientId' : ''}${type != null ? ' - Type: $type' : ''}';
    info(message, tag: 'MEDICAL');
  }

  static void logPerformance(String operation, Duration duration,
      {Map<String, dynamic>? metadata}) {
    final message =
        'Performance: $operation took ${duration.inMilliseconds}ms${metadata != null ? ' - Metadata: $metadata' : ''}';
    if (duration.inMilliseconds > 1000) {
      warning(message, tag: 'PERFORMANCE');
    } else {
      debug(message, tag: 'PERFORMANCE');
    }
  }

  static void logSecurityEvent(String event,
      {String? userId, String? details}) {
    final message =
        'Security: $event${userId != null ? ' - User: $userId' : ''}${details != null ? ' - Details: $details' : ''}';
    info(message, tag: 'SECURITY');
  }

  static void logCacheEvent(String operation, String key,
      {int? size, bool? hit}) {
    final message =
        'Cache: $operation - Key: $key${size != null ? ' - Size: $size' : ''}${hit != null ? ' - Hit: $hit' : ''}';
    debug(message, tag: 'CACHE');
  }

  static void logSyncEvent(String operation,
      {String? type, int? count, bool? success}) {
    final message =
        'Sync: $operation${type != null ? ' - Type: $type' : ''}${count != null ? ' - Count: $count' : ''}${success != null ? ' - Success: $success' : ''}';
    if (success == false) {
      error(message, tag: 'SYNC');
    } else {
      info(message, tag: 'SYNC');
    }
  }
}
