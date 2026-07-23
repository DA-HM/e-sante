// mobile-app/lib/core/services/api_service.dart
import 'dart:convert';
import 'dart:async';
import 'dart:io';
import 'package:dio/dio.dart';
import 'package:http/http.dart' as http;
import 'package:connectivity_plus/connectivity_plus.dart';

import '../config/app_config.dart';
import '../utils/logger.dart';
import 'storage_service.dart';

class ApiService {
  static final ApiService _instance = ApiService._internal();
  factory ApiService() => _instance;
  ApiService._internal();

  late Dio _dio;
  late http.Client _httpClient;
  final StorageService _storageService = StorageService();

  bool _isInitialized = false;
  bool get isInitialized => _isInitialized;

  static Future<void> initialize() async {
    await _instance._initialize();
    Logger.info('ApiService initialized');
  }

  Future<void> _initialize() async {
    try {
      // Initialize Dio with milliseconds timeouts (safe across versions)
      _dio = Dio(BaseOptions(
        baseUrl: AppConfig.currentBaseUrl,
        connectTimeout: AppConfig.connectionTimeout.inMilliseconds,
        receiveTimeout: AppConfig.apiTimeout.inMilliseconds,
        sendTimeout: AppConfig.apiTimeout.inMilliseconds,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      ));

      // Initialize HTTP client
      _httpClient = http.Client();

      // Add interceptors (Auth interceptor must have access to dio to retry)
      _dio.interceptors.add(_LoggingInterceptor());
      _dio.interceptors.add(_ErrorInterceptor());
      _dio.interceptors.add(_AuthInterceptor(_storageService, _dio));

      _isInitialized = true;
      Logger.info('API services initialized successfully');
    } catch (e) {
      Logger.error('Failed to initialize API service: $e');
      rethrow;
    }
  }

  // HTTP Methods using Dio
  Future<ApiResponse<T>> get<T>(
    String path, {
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      final response = await _dio.get<T>(
        path,
        queryParameters: queryParameters,
        options: options,
      );
      return ApiResponse<T>.success(response.data);
    } catch (e) {
      return _handleError<T>(e);
    }
  }

  Future<ApiResponse<T>> post<T>(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      final response = await _dio.post<T>(
        path,
        data: data,
        queryParameters: queryParameters,
        options: options,
      );
      return ApiResponse<T>.success(response.data);
    } catch (e) {
      return _handleError<T>(e);
    }
  }

  Future<ApiResponse<T>> put<T>(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      final response = await _dio.put<T>(
        path,
        data: data,
        queryParameters: queryParameters,
        options: options,
      );
      return ApiResponse<T>.success(response.data);
    } catch (e) {
      return _handleError<T>(e);
    }
  }

  Future<ApiResponse<T>> patch<T>(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      final response = await _dio.patch<T>(
        path,
        data: data,
        queryParameters: queryParameters,
        options: options,
      );
      return ApiResponse<T>.success(response.data);
    } catch (e) {
      return _handleError<T>(e);
    }
  }

  Future<ApiResponse<T>> delete<T>(
    String path, {
    dynamic data,
    Map<String, dynamic>? queryParameters,
    Options? options,
  }) async {
    try {
      final response = await _dio.delete<T>(
        path,
        data: data,
        queryParameters: queryParameters,
        options: options,
      );
      return ApiResponse<T>.success(response.data);
    } catch (e) {
      return _handleError<T>(e);
    }
  }

  // HTTP Methods using HTTP client (for file uploads, etc.)
  Future<ApiResponse<T>> getWithHttp<T>(
    String path, {
    Map<String, String>? headers,
  }) async {
    try {
      final uri = Uri.parse('${AppConfig.currentBaseUrl}$path');
      final response = await _httpClient.get(uri, headers: headers);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body) as T;
        return ApiResponse<T>.success(data);
      } else {
        return ApiResponse<T>.error(
          'HTTP Error: ${response.statusCode}',
          statusCode: response.statusCode,
        );
      }
    } catch (e) {
      return _handleError<T>(e);
    }
  }

  Future<ApiResponse<T>> postWithHttp<T>(
    String path, {
    Map<String, String>? headers,
    dynamic body,
  }) async {
    try {
      final uri = Uri.parse('${AppConfig.currentBaseUrl}$path');
      final response = await _httpClient.post(
        uri,
        headers: headers,
        body: body,
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        final data = jsonDecode(response.body) as T;
        return ApiResponse<T>.success(data);
      } else {
        return ApiResponse<T>.error(
          'HTTP Error: ${response.statusCode}',
          statusCode: response.statusCode,
        );
      }
    } catch (e) {
      return _handleError<T>(e);
    }
  }

  // File upload
  Future<ApiResponse<Map<String, dynamic>>> uploadFile(
    String path,
    File file, {
    Map<String, String>? fields,
    ProgressCallback? onSendProgress,
  }) async {
    try {
      final fileName = file.path.split('/').last;
      final formData = FormData.fromMap({
        'file': await MultipartFile.fromFile(file.path, filename: fileName),
        ...?fields,
      });

      final response = await _dio.post<Map<String, dynamic>>(
        path,
        data: formData,
        onSendProgress: onSendProgress,
      );

      return ApiResponse<Map<String, dynamic>>.success(response.data!);
    } catch (e) {
      return _handleError<Map<String, dynamic>>(e);
    }
  }

  // Multiple file upload
  Future<ApiResponse<Map<String, dynamic>>> uploadMultipleFiles(
    String path,
    List<File> files, {
    Map<String, String>? fields,
    ProgressCallback? onSendProgress,
  }) async {
    try {
      final Map<String, dynamic> formDataMap = {};

      for (int i = 0; i < files.length; i++) {
        final fileName = files[i].path.split('/').last;
        formDataMap['files[$i]'] = await MultipartFile.fromFile(
          files[i].path,
          filename: fileName,
        );
      }

      if (fields != null) {
        formDataMap.addAll(fields);
      }

      final formData = FormData.fromMap(formDataMap);

      final response = await _dio.post<Map<String, dynamic>>(
        path,
        data: formData,
        onSendProgress: onSendProgress,
      );

      return ApiResponse<Map<String, dynamic>>.success(response.data!);
    } catch (e) {
      return _handleError<Map<String, dynamic>>(e);
    }
  }

  // Download file
  Future<void> downloadFile(
    String url,
    String savePath, {
    ProgressCallback? onReceiveProgress,
    Map<String, dynamic>? queryParameters,
  }) async {
    try {
      await _dio.download(
        url,
        savePath,
        onReceiveProgress: onReceiveProgress,
        queryParameters: queryParameters,
      );
      Logger.info('File downloaded successfully: $savePath');
    } catch (e) {
      Logger.error('Failed to download file: $e');
      rethrow;
    }
  }

  // Check connectivity
  Future<bool> isConnected() async {
    try {
      final connectivityResult = await Connectivity().checkConnectivity();
      return connectivityResult != ConnectivityResult.none;
    } catch (e) {
      Logger.error('Failed to check connectivity: $e');
      return false;
    }
  }

  // Health check
  Future<ApiResponse<Map<String, dynamic>>> healthCheck() async {
    try {
      final response = await get<Map<String, dynamic>>('/health');
      return response;
    } catch (e) {
      return ApiResponse<Map<String, dynamic>>.error('Health check failed');
    }
  }

  ApiResponse<T> _handleError<T>(dynamic error) {
    if (error is DioException) {
      Logger.logApiCall(
        error.requestOptions.method,
        error.requestOptions.path,
        statusCode: error.response?.statusCode,
      );

      switch (error.type) {
        case DioExceptionType.connectionTimeout:
        case DioExceptionType.sendTimeout:
        case DioExceptionType.receiveTimeout:
          return ApiResponse<T>.error('Délai d\'attente dépassé');
        case DioExceptionType.badResponse:
          final statusCode = error.response?.statusCode;
          final message = _getErrorMessage(statusCode, error.response?.data);
          return ApiResponse<T>.error(message, statusCode: statusCode);
        case DioExceptionType.cancel:
          return ApiResponse<T>.error('Requête annulée');
        case DioExceptionType.connectionError:
          return ApiResponse<T>.error('Erreur de connexion');
        case DioExceptionType.badCertificate:
          return ApiResponse<T>.error('Erreur de certificat SSL');
        case DioExceptionType.unknown:
        default:
          return ApiResponse<T>.error('Erreur réseau inconnue');
      }
    } else {
      Logger.error('Unexpected API error: $error');
      return ApiResponse<T>.error('Erreur inattendue');
    }
  }

  String _getErrorMessage(int? statusCode, dynamic responseData) {
    if (responseData != null && responseData is Map<String, dynamic>) {
      final message = responseData['message'] as String?;
      if (message != null) return message;

      final errors = responseData['errors'] as List?;
      if (errors != null && errors.isNotEmpty) {
        return errors.join(', ');
      }
    }

    switch (statusCode) {
      case 400:
        return 'Requête invalide';
      case 401:
        return 'Non authentifié';
      case 403:
        return 'Accès refusé';
      case 404:
        return 'Ressource non trouvée';
      case 409:
        return 'Conflit de données';
      case 422:
        return 'Données invalides';
      case 429:
        return 'Trop de requêtes';
      case 500:
        return 'Erreur serveur interne';
      case 502:
        return 'Erreur de passerelle';
      case 503:
        return 'Service indisponible';
      case 504:
        return 'Délai d\'attente de la passerelle dépassé';
      default:
        return 'Erreur HTTP: $statusCode';
    }
  }

  void dispose() {
    _dio.close();
    _httpClient.close();
    Logger.info('ApiService disposed');
  }
}

class ApiResponse<T> {
  final bool success;
  final T? data;
  final String? error;
  final int? statusCode;

  ApiResponse._({
    required this.success,
    this.data,
    this.error,
    this.statusCode,
  });

  factory ApiResponse.success(T? data) {
    return ApiResponse._(success: true, data: data);
  }

  factory ApiResponse.error(String error, {int? statusCode}) {
    return ApiResponse._(
      success: false,
      error: error,
      statusCode: statusCode,
    );
  }

  @override
  String toString() {
    return 'ApiResponse(success: $success, data: $data, error: $error, statusCode: $statusCode)';
  }
}

class _AuthInterceptor extends Interceptor {
  final StorageService _storageService;
  final Dio _dio;

  _AuthInterceptor(this._storageService, [Dio? dio]) : _dio = dio ?? Dio();

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    _storage_service.getAuthToken().then((token) {
      if (token != null) {
        options.headers['Authorization'] = 'Bearer $token';
      }
      handler.next(options);
    }).catchError((Object error) {
      Logger.warning('Failed to attach auth token: $error');
      handler.next(options);
    });
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    if (err.response?.statusCode == 401) {
      _refreshToken().then((success) async {
        if (success) {
          try {
            final RequestOptions options = err.requestOptions;
            final token = await _storage_service.getAuthToken();
            if (token != null) {
              options.headers['Authorization'] = 'Bearer $token';
            }
            final Response retryResponse = await _dio.fetch(options);
            handler.resolve(retryResponse);
          } catch (retryError) {
            Logger.warning('Retry after token refresh failed: $retryError');
            handler.next(err);
          }
        } else {
          handler.next(err);
        }
      }).catchError((Object error) {
        Logger.warning('Token refresh failed: $error');
        handler.next(err);
      });
    } else {
      handler.next(err);
    }
  }

  Future<bool> _refreshToken() async {
    try {
      final refreshToken = await _storage_service.getRefreshToken();
      if (refreshToken == null) return false;

      final dio = Dio();
      final response = await dio.post(
        '${AppConfig.currentBaseUrl}/auth/refresh',
        data: {'refreshToken': refreshToken},
      );

      if (response.statusCode == 200) {
        final newToken = response.data['accessToken'] as String?;
        final newRefreshToken = response.data['refreshToken'] as String?;

        if (newToken != null) {
          await _storage_service.saveAuthToken(newToken);
          if (newRefreshToken != null) {
            await _storage_service.saveRefreshToken(newRefreshToken);
          }
          return true;
        }
      }
    } catch (e) {
      Logger.error('Failed to refresh token: $e');
    }

    return false;
  }
}

class _LoggingInterceptor extends Interceptor {
  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    Logger.logApiCall(options.method, options.path);
    handler.next(options);
  }

  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    Logger.logApiCall(
      response.requestOptions.method,
      response.requestOptions.path,
      statusCode: response.statusCode,
    );
    handler.next(response);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    Logger.logApiCall(
      err.requestOptions.method,
      err.requestOptions.path,
      statusCode: err.response?.statusCode,
    );
    handler.next(err);
  }
}

class _ErrorInterceptor extends Interceptor {
  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    Logger.error('API Error: ${err.type} - ${err.message}');
    if (err.response?.data != null) {
      Logger.error('Error response: ${err.response?.data}');
    }

    handler.next(err);
  }
}
