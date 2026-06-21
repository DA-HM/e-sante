import 'dart:async';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:timezone/timezone.dart' as tz;
import 'package:timezone/data/latest.dart' as tz;

import '../config/app_config.dart';
import '../utils/logger.dart';

class NotificationService {
  static final NotificationService _instance = NotificationService._internal();
  factory NotificationService() => _instance;
  NotificationService._internal();

  final FlutterLocalNotificationsPlugin _flutterLocalNotificationsPlugin =
      FlutterLocalNotificationsPlugin();
  final FirebaseMessaging _firebaseMessaging = FirebaseMessaging.instance;
  bool _firebaseMessagingEnabled = false;

  StreamController<RemoteMessage>? _messageStreamController;
  StreamController<NotificationResponse>? _notificationStreamController;

  Stream<RemoteMessage> get onFirebaseMessage {
    _messageStreamController ??= StreamController<RemoteMessage>.broadcast();
    return _messageStreamController!.stream;
  }

  Stream<NotificationResponse> get onNotificationTapped {
    _notificationStreamController ??=
        StreamController<NotificationResponse>.broadcast();
    return _notificationStreamController!.stream;
  }

  Future<void> initialize() async {
    await _initializeLocalNotifications();
    await _initializeFirebaseMessagingSafely();
    await _requestPermissions();
    tz.initializeTimeZones();
    Logger.info('NotificationService initialized');
  }

  Future<void> _initializeLocalNotifications() async {
    const AndroidInitializationSettings initializationSettingsAndroid =
        AndroidInitializationSettings('@mipmap/ic_launcher');

    const DarwinInitializationSettings initializationSettingsIOS =
        DarwinInitializationSettings(
      requestAlertPermission: true,
      requestBadgePermission: true,
      requestSoundPermission: true,
    );

    const InitializationSettings initializationSettings =
        InitializationSettings(
      android: initializationSettingsAndroid,
      iOS: initializationSettingsIOS,
    );

    await _flutterLocalNotificationsPlugin.initialize(
      settings: initializationSettings,
      onDidReceiveNotificationResponse: _onNotificationTapped,
    );

    // Create notification channel
    if (Platform.isAndroid) {
      const AndroidNotificationChannel channel = AndroidNotificationChannel(
        AppConfig.notificationChannelId,
        AppConfig.notificationChannelName,
        description: AppConfig.notificationChannelDescription,
        importance: Importance.high,
        enableLights: true,
        enableVibration: true,
      );

      await _flutterLocalNotificationsPlugin
          .resolvePlatformSpecificImplementation<
              AndroidFlutterLocalNotificationsPlugin>()
          ?.createNotificationChannel(channel);
    }
  }

  Future<void> _initializeFirebaseMessagingSafely() async {
    try {
      await _initializeFirebaseMessaging();
      _firebaseMessagingEnabled = true;
    } catch (e) {
      _firebaseMessagingEnabled = false;
      Logger.warning('Firebase Messaging disabled: $e');
    }
  }

  Future<void> _initializeFirebaseMessaging() async {
    // Request permission for iOS
    await _firebaseMessaging.requestPermission(
      alert: true,
      announcement: false,
      badge: true,
      carPlay: false,
      criticalAlert: false,
      provisional: false,
      sound: true,
    );

    // Get FCM token
    final token = await _firebaseMessaging.getToken();
    Logger.info('FCM Token: $token');

    // Handle foreground messages
    FirebaseMessaging.onMessage.listen(_handleForegroundMessage);

    // Handle background messages
    FirebaseMessaging.onBackgroundMessage(_firebaseMessagingBackgroundHandler);

    // Handle message when app is opened from notification
    FirebaseMessaging.onMessageOpenedApp.listen(_handleMessageOpenedApp);

    // Check for initial message
    final initialMessage = await _firebaseMessaging.getInitialMessage();
    if (initialMessage != null) {
      _handleMessageOpenedApp(initialMessage);
    }
  }

  Future<void> _requestPermissions() async {
    if (Platform.isAndroid) {
      await Permission.notification.request();
    }
  }

  void _onNotificationTapped(NotificationResponse response) {
    _notificationStreamController?.add(response);
    Logger.info('Notification tapped: ${response.payload}');
  }

  void _handleForegroundMessage(RemoteMessage message) {
    if (!_firebaseMessagingEnabled) return;
    Logger.info('Received foreground message: ${message.messageId}');
    _messageStreamController?.add(message);

    // Show local notification for foreground messages
    if (message.notification != null) {
      showNotification(
        title: message.notification!.title ?? 'Nouvelle notification',
        body: message.notification!.body ?? '',
        payload: message.data.toString(),
      );
    }
  }

  void _handleMessageOpenedApp(RemoteMessage message) {
    Logger.info('App opened from notification: ${message.messageId}');
    _messageStreamController?.add(message);
  }

  static Future<void> _firebaseMessagingBackgroundHandler(
      RemoteMessage message) async {
    Logger.info('Handling background message: ${message.messageId}');
  }

  static Future<void> showNotification({
    required String title,
    required String body,
    String? payload,
    int id = 0,
  }) async {
    const NotificationDetails notificationDetails = NotificationDetails(
      android: AndroidNotificationDetails(
        AppConfig.notificationChannelId,
        AppConfig.notificationChannelName,
        channelDescription: AppConfig.notificationChannelDescription,
        importance: Importance.high,
        priority: Priority.high,
        enableLights: true,
        enableVibration: true,
        icon: '@mipmap/ic_launcher',
      ),
      iOS: DarwinNotificationDetails(
        presentAlert: true,
        presentBadge: true,
        presentSound: true,
      ),
    );

    await _instance._flutterLocalNotificationsPlugin.show(
      id: id,
      title: title,
      body: body,
      notificationDetails: notificationDetails,
      payload: payload,
    );
  }

  static Future<void> scheduleNotification({
    required String title,
    required String body,
    required DateTime scheduledTime,
    String? payload,
    int id = 0,
  }) async {
    const NotificationDetails notificationDetails = NotificationDetails(
      android: AndroidNotificationDetails(
        AppConfig.notificationChannelId,
        AppConfig.notificationChannelName,
        channelDescription: AppConfig.notificationChannelDescription,
        importance: Importance.high,
        priority: Priority.high,
      ),
      iOS: DarwinNotificationDetails(
        presentAlert: true,
        presentBadge: true,
        presentSound: true,
      ),
    );

    await _instance._flutterLocalNotificationsPlugin.zonedSchedule(
      id: id,
      title: title,
      body: body,
      scheduledDate: tz.TZDateTime.from(scheduledTime, tz.local),
      notificationDetails: notificationDetails,
      androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
      payload: payload,
    );
  }

  static Future<void> cancelNotification(int id) async {
    await _instance._flutterLocalNotificationsPlugin.cancel(id: id);
  }

  static Future<void> cancelAllNotifications() async {
    await _instance._flutterLocalNotificationsPlugin.cancelAll();
  }

  static Future<List<PendingNotificationRequest>>
      getPendingNotifications() async {
    return await _instance._flutterLocalNotificationsPlugin
        .pendingNotificationRequests();
  }

  static Future<void> showAppointmentReminder({
    required String doctorName,
    required DateTime appointmentTime,
    required String location,
  }) async {
    await showNotification(
      title: 'Rappel de rendez-vous',
      body:
          'Rendez-vous avec Dr. $doctorName à ${appointmentTime.hour}:${appointmentTime.minute.toString().padLeft(2, '0')} - $location',
      payload: 'appointment_reminder',
      id: DateTime.now().millisecondsSinceEpoch % 100000,
    );
  }

  static Future<void> showMedicationReminder({
    required String medicationName,
    required String dosage,
    required String time,
  }) async {
    await showNotification(
      title: 'Rappel de médicament',
      body: 'Prendre $dosage de $medicationName à $time',
      payload: 'medication_reminder',
      id: DateTime.now().millisecondsSinceEpoch % 100000,
    );
  }

  static Future<void> showLabResultAvailable({
    required String testName,
    required DateTime resultDate,
  }) async {
    await showNotification(
      title: 'Résultat de laboratoire disponible',
      body:
          'Les résultats de votre test $testName du ${resultDate.day}/${resultDate.month}/${resultDate.year} sont disponibles',
      payload: 'lab_result_available',
      id: DateTime.now().millisecondsSinceEpoch % 100000,
    );
  }

  static Future<void> showEmergencyAlert({
    required String message,
    required String location,
  }) async {
    await showNotification(
      title: 'ALERTE MÉDICALE',
      body: '$message - $location',
      payload: 'emergency_alert',
      id: 999999, // Special ID for emergency alerts
    );
  }

  void dispose() {
    _messageStreamController?.close();
    _notificationStreamController?.close();
  }
}
