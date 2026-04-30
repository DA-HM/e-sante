import 'dart:developer' as developer;

class Logger {
  static const String _tag = 'E-Santé';

  static void debug(String message, {String? tag}) {
    developer.log(
      'DEBUG: $message',
      name: tag ?? _tag,
      level: 500,
    );
  }

  static void info(String message, {String? tag}) {
    developer.log(
      'INFO: $message',
      name: tag ?? _tag,
      level: 800,
    );
  }

  static void warning(String message, {String? tag}) {
    developer.log(
      'WARNING: $message',
      name: tag ?? _tag,
      level: 900,
    );
  }

  static void error(String message, {Object? error, StackTrace? stackTrace, String? tag}) {
    developer.log(
      'ERROR: $message',
      name: tag ?? _tag,
      level: 1000,
      error: error,
      stackTrace: stackTrace,
    );
  }

  static void verbose(String message, {String? tag}) {
    developer.log(
      'VERBOSE: $message',
      name: tag ?? _tag,
      level: 0,
    );
  }
}
