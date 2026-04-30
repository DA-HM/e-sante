import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';

// Events
abstract class NotificationEvent extends Equatable {
  const NotificationEvent();

  @override
  List<Object> get props => [];
}

class LoadNotifications extends NotificationEvent {}

class MarkNotificationAsRead extends NotificationEvent {
  final String notificationId;

  const MarkNotificationAsRead(this.notificationId);

  @override
  List<Object> get props => [notificationId];
}

class MarkAllNotificationsAsRead extends NotificationEvent {}

class DeleteNotification extends NotificationEvent {
  final String notificationId;

  const DeleteNotification(this.notificationId);

  @override
  List<Object> get props => [notificationId];
}

class RefreshNotifications extends NotificationEvent {}

// States
abstract class NotificationState extends Equatable {
  const NotificationState();

  @override
  List<Object> get props => [];
}

class NotificationInitial extends NotificationState {}

class NotificationLoading extends NotificationState {}

class NotificationLoaded extends NotificationState {
  final List<Map<String, dynamic>> notifications;
  final int unreadCount;

  const NotificationLoaded({
    required this.notifications,
    required this.unreadCount,
  });

  @override
  List<Object> get props => [notifications, unreadCount];
}

class NotificationError extends NotificationState {
  final String message;

  const NotificationError(this.message);

  @override
  List<Object> get props => [message];
}

// BLoC
class NotificationBloc extends Bloc<NotificationEvent, NotificationState> {
  NotificationBloc() : super(NotificationInitial()) {
    on<LoadNotifications>(_onLoadNotifications);
    on<MarkNotificationAsRead>(_onMarkNotificationAsRead);
    on<MarkAllNotificationsAsRead>(_onMarkAllNotificationsAsRead);
    on<DeleteNotification>(_onDeleteNotification);
    on<RefreshNotifications>(_onRefreshNotifications);
  }

  Future<void> _onLoadNotifications(
    LoadNotifications event,
    Emitter<NotificationState> emit,
  ) async {
    emit(NotificationLoading());

    try {
      await Future.delayed(const Duration(seconds: 1));

      final notifications = [
        {
          'id': '1',
          'title': 'Nouveau message',
          'message': 'Patient Alassane a envoyé un message',
          'time': '08:30',
          'date': '2025-04-29',
          'read': false,
          'type': 'message',
        },
        {
          'id': '2',
          'title': 'Rappel de rendez-vous',
          'message': 'Rendez-vous avec Mariam Seydou à 10:30',
          'time': '08:00',
          'date': '2025-04-29',
          'read': false,
          'type': 'appointment',
        },
        {
          'id': '3',
          'title': 'Résultat de laboratoire disponible',
          'message': 'Les résultats de Alassane Diallo sont prêts',
          'time': 'Hier',
          'date': '2025-04-28',
          'read': true,
          'type': 'lab_result',
        },
      ];

      final unreadCount =
          notifications.where((n) => !(n['read'] as bool)).length;

      emit(NotificationLoaded(
        notifications: notifications,
        unreadCount: unreadCount,
      ));
    } catch (e) {
      emit(
          NotificationError('Erreur lors du chargement des notifications: $e'));
    }
  }

  Future<void> _onMarkNotificationAsRead(
    MarkNotificationAsRead event,
    Emitter<NotificationState> emit,
  ) async {
    if (state is NotificationLoaded) {
      final currentState = state as NotificationLoaded;
      final updatedNotifications =
          currentState.notifications.map((notification) {
        if (notification['id'] == event.notificationId) {
          return Map<String, dynamic>.from(notification)..['read'] = true;
        }
        return notification;
      }).toList();

      final unreadCount = updatedNotifications.where((n) => !n['read']).length;

      emit(NotificationLoaded(
        notifications: updatedNotifications,
        unreadCount: unreadCount,
      ));
    }
  }

  Future<void> _onMarkAllNotificationsAsRead(
    MarkAllNotificationsAsRead event,
    Emitter<NotificationState> emit,
  ) async {
    if (state is NotificationLoaded) {
      final currentState = state as NotificationLoaded;
      final updatedNotifications =
          currentState.notifications.map((notification) {
        return Map<String, dynamic>.from(notification)..['read'] = true;
      }).toList();

      emit(NotificationLoaded(
        notifications: updatedNotifications,
        unreadCount: 0,
      ));
    }
  }

  Future<void> _onDeleteNotification(
    DeleteNotification event,
    Emitter<NotificationState> emit,
  ) async {
    if (state is NotificationLoaded) {
      final currentState = state as NotificationLoaded;
      final updatedNotifications = currentState.notifications
          .where((notification) => notification['id'] != event.notificationId)
          .toList();

      final unreadCount = updatedNotifications.where((n) => !n['read']).length;

      emit(NotificationLoaded(
        notifications: updatedNotifications,
        unreadCount: unreadCount,
      ));
    }
  }

  Future<void> _onRefreshNotifications(
    RefreshNotifications event,
    Emitter<NotificationState> emit,
  ) async {
    add(LoadNotifications());
  }
}
