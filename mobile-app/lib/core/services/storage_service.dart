// mobile-app/lib/core/services/storage_service.dart
import 'dart:convert';
import 'dart:async';
import 'package:hive/hive.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../config/app_config.dart';
import '../utils/logger.dart';

class StorageService {
  static final StorageService _instance = StorageService._internal();
  factory StorageService() => _instance;
  StorageService._internal();

  final FlutterSecureStorage _secureStorage = const FlutterSecureStorage();
  SharedPreferences? _prefs;
  Box? _userBox;
  Box? _settingsBox;
  Box? _cacheBox;

  bool _isInitialized = false;
  bool get isInitialized => _isInitialized;

  // Ensure only one initialization runs at once
  Completer<void>? _initCompleter;

  static Future<void> initialize() async {
    await _instance._ensureInitialized();
    Logger.info('StorageService initialized');
  }

  Future<void> _ensureInitialized() async {
    if (_isInitialized) return;
    if (_initCompleter != null) {
      // Already initializing — wait
      return _initCompleter!.future;
    }

    _initCompleter = Completer<void>();
    try {
      await _initialize();
      _initCompleter?.complete();
    } catch (e) {
      _initCompleter?.completeError(e);
      rethrow;
    } finally {
      _initCompleter = null;
    }
  }

  Future<void> _initialize() async {
    try {
      // Initialize SharedPreferences
      _prefs = await SharedPreferences.getInstance();

      // Initialize Hive boxes (names kept consistent across methods)
      _userBox = await Hive.openBox('userBox');
      _settingsBox = await Hive.openBox('settingsBox');
      _cacheBox = await Hive.openBox('cacheBox');

      _isInitialized = true;
      Logger.info('Storage services initialized successfully');
    } catch (e) {
      Logger.error('Failed to initialize storage service: $e');
      rethrow;
    }
  }

  String _normalizeBoxName(String boxName) {
    // Accept both 'user' and 'userBox' style inputs and normalize to actual box names.
    switch (boxName) {
      case 'user':
      case 'userBox':
        return 'userBox';
      case 'settings':
      case 'settingsBox':
        return 'settingsBox';
      case 'cache':
      case 'cacheBox':
        return 'cacheBox';
      default:
        return boxName;
    }
  }

  Future<Box> _getBox(String boxName) async {
    await _ensureInitialized();
    final normalized = _normalizeBoxName(boxName);
    switch (normalized) {
      case 'userBox':
        return _userBox!;
      case 'settingsBox':
        return _settingsBox!;
      case 'cacheBox':
        return _cacheBox!;
      default:
        // If unknown, open and return
        return await Hive.openBox(normalized);
    }
  }

  // Secure Storage Methods (for sensitive data)
  Future<void> setSecureString(String key, String value) async {
    await _ensureInitialized();
    try {
      await _secureStorage.write(key: key, value: value);
      Logger.logStorageEvent('set_secure', key, success: true);
    } catch (e) {
      Logger.error('Failed to store secure string: $e');
      Logger.logStorageEvent('set_secure', key, success: false);
      rethrow;
    }
  }

  Future<String?> getSecureString(String key) async {
    await _ensureInitialized();
    try {
      final value = await _secureStorage.read(key: key);
      Logger.logStorageEvent('get_secure', key, success: value != null);
      return value;
    } catch (e) {
      Logger.error('Failed to retrieve secure string: $e');
      Logger.logStorageEvent('get_secure', key, success: false);
      return null;
    }
  }

  Future<void> removeSecure(String key) async {
    await _ensureInitialized();
    try {
      await _secureStorage.delete(key: key);
      Logger.logStorageEvent('remove_secure', key, success: true);
    } catch (e) {
      Logger.error('Failed to remove secure data: $e');
      Logger.logStorageEvent('remove_secure', key, success: false);
    }
  }

  Future<void> clearSecureStorage() async {
    await _ensureInitialized();
    try {
      await _secureStorage.deleteAll();
      Logger.info('Secure storage cleared');
    } catch (e) {
      Logger.error('Failed to clear secure storage: $e');
    }
  }

  // SharedPreferences Methods (for app settings)
  Future<bool> setBool(String key, bool value) async {
    await _ensureInitialized();
    try {
      final success = await _prefs?.setBool(key, value) ?? false;
      Logger.logStorageEvent('set_bool', key, success: success);
      return success;
    } catch (e) {
      Logger.error('Failed to set bool: $e');
      Logger.logStorageEvent('set_bool', key, success: false);
      return false;
    }
  }

  Future<bool?> getBool(String key, {bool? defaultValue}) async {
    await _ensureInitialized();
    try {
      final value = _prefs?.getBool(key) ?? defaultValue;
      Logger.logStorageEvent('get_bool', key, success: true);
      return value;
    } catch (e) {
      Logger.error('Failed to get bool: $e');
      Logger.logStorageEvent('get_bool', key, success: false);
      return defaultValue;
    }
  }

  Future<bool> setString(String key, String value) async {
    await _ensureInitialized();
    try {
      final success = await _prefs?.setString(key, value) ?? false;
      Logger.logStorageEvent('set_string', key, success: success);
      return success;
    } catch (e) {
      Logger.error('Failed to set string: $e');
      Logger.logStorageEvent('set_string', key, success: false);
      return false;
    }
  }

  Future<String?> getString(String key, {String? defaultValue}) async {
    await _ensureInitialized();
    try {
      final value = _prefs?.getString(key) ?? defaultValue;
      Logger.logStorageEvent('get_string', key, success: value != null);
      return value;
    } catch (e) {
      Logger.error('Failed to get string: $e');
      Logger.logStorageEvent('get_string', key, success: false);
      return defaultValue;
    }
  }

  Future<bool> setInt(String key, int value) async {
    await _ensureInitialized();
    try {
      final success = await _prefs?.setInt(key, value) ?? false;
      Logger.logStorageEvent('set_int', key, success: success);
      return success;
    } catch (e) {
      Logger.error('Failed to set int: $e');
      Logger.logStorageEvent('set_int', key, success: false);
      return false;
    }
  }

  Future<int?> getInt(String key, {int? defaultValue}) async {
    await _ensureInitialized();
    try {
      final value = _prefs?.getInt(key) ?? defaultValue;
      Logger.logStorageEvent('get_int', key, success: true);
      return value;
    } catch (e) {
      Logger.error('Failed to get int: $e');
      Logger.logStorageEvent('get_int', key, success: false);
      return defaultValue;
    }
  }

  Future<bool> setDouble(String key, double value) async {
    await _ensureInitialized();
    try {
      final success = await _prefs?.setDouble(key, value) ?? false;
      Logger.logStorageEvent('set_double', key, success: success);
      return success;
    } catch (e) {
      Logger.error('Failed to set double: $e');
      Logger.logStorageEvent('set_double', key, success: false);
      return false;
    }
  }

  Future<double?> getDouble(String key, {double? defaultValue}) async {
    await _ensureInitialized();
    try {
      final value = _prefs?.getDouble(key) ?? defaultValue;
      Logger.logStorageEvent('get_double', key, success: true);
      return value;
    } catch (e) {
      Logger.error('Failed to get double: $e');
      Logger.logStorageEvent('get_double', key, success: false);
      return defaultValue;
    }
  }

  Future<bool> setStringList(String key, List<String> value) async {
    await _ensureInitialized();
    try {
      final success = await _prefs?.setStringList(key, value) ?? false;
      Logger.logStorageEvent('set_string_list', key, success: success);
      return success;
    } catch (e) {
      Logger.error('Failed to set string list: $e');
      Logger.logStorageEvent('set_string_list', key, success: false);
      return false;
    }
  }

  Future<List<String>?> getStringList(String key,
      {List<String>? defaultValue}) async {
    await _ensureInitialized();
    try {
      final value = _prefs?.getStringList(key) ?? defaultValue;
      Logger.logStorageEvent('get_string_list', key, success: value != null);
      return value;
    } catch (e) {
      Logger.error('Failed to get string list: $e');
      Logger.logStorageEvent('get_string_list', key, success: false);
      return defaultValue;
    }
  }

  Future<bool> remove(String key) async {
    await _ensureInitialized();
    try {
      final success = await _prefs?.remove(key) ?? false;
      Logger.logStorageEvent('remove', key, success: success);
      return success;
    } catch (e) {
      Logger.error('Failed to remove key: $e');
      Logger.logStorageEvent('remove', key, success: false);
      return false;
    }
  }

  Future<bool> clear() async {
    await _ensureInitialized();
    try {
      final success = await _prefs?.clear() ?? false;
      Logger.info('SharedPreferences cleared');
      return success;
    } catch (e) {
      Logger.error('Failed to clear SharedPreferences: $e');
      return false;
    }
  }

  // Hive Box Methods (for complex data and caching)
  Future<void> setBoxValue(String boxName, String key, dynamic value) async {
    final box = await _getBox(boxName);
    try {
      await box.put(key, value);
      Logger.logStorageEvent('set_box', '${box.name}.$key', success: true);
    } catch (e) {
      Logger.error('Failed to set box value: $e');
      Logger.logStorageEvent('set_box', '${box.name}.$key', success: false);
      rethrow;
    }
  }

  Future<T?> getBoxValue<T>(String boxName, String key) async {
    final box = await _getBox(boxName);
    try {
      final value = box.get(key);
      Logger.logStorageEvent('get_box', '${box.name}.$key', success: value != null);
      return value as T?;
    } catch (e) {
      Logger.error('Failed to get box value: $e');
      Logger.logStorageEvent('get_box', '${box.name}.$key', success: false);
      return null;
    }
  }

  Future<void> removeBoxValue(String boxName, String key) async {
    final box = await _getBox(boxName);
    try {
      await box.delete(key);
      Logger.logStorageEvent('remove_box', '${box.name}.$key', success: true);
    } catch (e) {
      Logger.error('Failed to remove box value: $e');
      Logger.logStorageEvent('remove_box', '${box.name}.$key', success: false);
    }
  }

  Future<void> clearBox(String boxName) async {
    final box = await _getBox(boxName);
    try {
      await box.clear();
      Logger.info('Box ${box.name} cleared');
    } catch (e) {
      Logger.error('Failed to clear box ${box.name}: $e');
    }
  }

  Future<List<String>> getBoxKeys(String boxName) async {
    final box = await _getBox(boxName);
    try {
      return box.keys.cast<String>().toList();
    } catch (e) {
      Logger.error('Failed to get box keys: $e');
      return [];
    }
  }

  // JSON serialization helpers
  Future<void> setJson(String boxName, String key, Map<String, dynamic> json) async {
    final jsonString = jsonEncode(json);
    await setBoxValue(boxName, key, jsonString);
  }

  Future<Map<String, dynamic>?> getJson(String boxName, String key) async {
    final jsonString = await getBoxValue<String>(boxName, key);
    if (jsonString == null) return null;
    try {
      return jsonDecode(jsonString) as Map<String, dynamic>;
    } catch (e) {
      Logger.error('Failed to decode JSON from box $boxName key $key: $e');
      return null;
    }
  }

  // Cache management
  Future<void> setCache(String key, dynamic value, {Duration? expiration}) async {
    final cacheData = {
      'value': value,
      'timestamp': DateTime.now().millisecondsSinceEpoch,
      'expiration': expiration?.inMilliseconds,
    };
    await setBoxValue('cacheBox', key, cacheData);
    Logger.logCacheEvent('set', key, size: _calculateSize(value));
  }

  Future<T?> getCache<T>(String key) async {
    final cacheData = await getBoxValue<Map>('cacheBox', key);
    if (cacheData == null) {
      Logger.logCacheEvent('get', key, hit: false);
      return null;
    }

    final timestamp = cacheData['timestamp'] as int;
    final expiration = cacheData['expiration'] as int?;

    if (expiration != null && DateTime.now().millisecondsSinceEpoch > expiration) {
      await removeBoxValue('cacheBox', key);
      Logger.logCacheEvent('get', key, hit: false);
      return null;
    }

    Logger.logCacheEvent('get', key, hit: true);
    return cacheData['value'] as T?;
  }

  Future<void> clearExpiredCache() async {
    try {
      final keys = await getBoxKeys('cacheBox');
      final now = DateTime.now().millisecondsSinceEpoch;

      for (final key in keys) {
        final cacheData = await getBoxValue<Map>('cacheBox', key);
        if (cacheData != null) {
          final expiration = cacheData['expiration'] as int?;
          if (expiration != null && now > expiration) {
            await removeBoxValue('cacheBox', key);
          }
        }
      }

      Logger.info('Expired cache cleared');
    } catch (e) {
      Logger.error('Failed to clear expired cache: $e');
    }
  }

  int _calculateSize(dynamic value) {
    if (value is String) {
      return value.length;
    } else if (value is Map || value is List) {
      return jsonEncode(value).length;
    }
    return 0;
  }

  // Authentication helpers
  Future<void> saveAuthToken(String token) async {
    await setSecureString(AppConfig.tokenKey, token);
  }

  Future<String?> getAuthToken() async {
    return await getSecureString(AppConfig.tokenKey);
  }

  Future<void> saveRefreshToken(String refreshToken) async {
    await setSecureString(AppConfig.refreshTokenKey, refreshToken);
  }

  Future<String?> getRefreshToken() async {
    return await getSecureString(AppConfig.refreshTokenKey);
  }

  Future<void> clearAuthTokens() async {
    await removeSecure(AppConfig.tokenKey);
    await removeSecure(AppConfig.refreshTokenKey);
  }

  Future<void> saveUserData(Map<String, dynamic> userData) async {
    await setJson('userBox', AppConfig.userKey, userData);
  }

  Future<Map<String, dynamic>?> getUserData() async {
    return await getJson('userBox', AppConfig.userKey);
  }

  Future<void> clearUserData() async {
    await removeBoxValue('userBox', AppConfig.userKey);
  }

  // Settings helpers
  Future<void> setLanguage(String language) async {
    await setString(AppConfig.languageKey, language);
  }

  Future<String> getLanguage() async {
    return await getString(AppConfig.languageKey) ?? 'fr';
  }

  Future<void> setTheme(String theme) async {
    await setString(AppConfig.themeKey, theme);
  }

  Future<String> getTheme() async {
    return await getString(AppConfig.themeKey) ?? 'system';
  }

  Future<void> setNotificationsEnabled(bool enabled) async {
    await setBool(AppConfig.notificationsKey, enabled);
  }

  Future<bool> getNotificationsEnabled() async {
    return await getBool(AppConfig.notificationsKey) ?? true;
  }

  // Cleanup methods
  Future<void> cleanup() async {
    try {
      await clearExpiredCache();
      await clearSecureStorage();
      Logger.info('Storage cleanup completed');
    } catch (e) {
      Logger.error('Storage cleanup failed: $e');
    }
  }

  Future<void> dispose() async {
    try {
      await _userBox?.close();
      await _settingsBox?.close();
      await _cacheBox?.close();
      Logger.info('StorageService disposed');
    } catch (e) {
      Logger.error('Failed to dispose StorageService: $e');
    }
  }
}
