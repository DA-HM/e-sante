import 'package:flutter/material.dart';
import 'package:font_awesome_flutter/font_awesome_flutter.dart';

import '../../../core/theme/app_theme.dart';
import '../../../core/widgets/custom_text_field.dart';
import '../../../core/widgets/custom_button.dart';

class ChatScreen extends StatefulWidget {
  final Map<String, dynamic>? doctor;

  const ChatScreen({super.key, this.doctor});

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final TextEditingController _messageController = TextEditingController();
  final ScrollController _scrollController = ScrollController();

  final List<Map<String, dynamic>> _messages = [
    {
      'id': '1',
      'text': 'Bonjour, comment vous sentez-vous aujourd\'hui?',
      'sender': 'doctor',
      'timestamp': '09:00',
      'senderName': 'Dr. Marie Dupont',
    },
    {
      'id': '2',
      'text': 'Bonjour Docteur, je me sens mieux. La fièvre a baissé.',
      'sender': 'patient',
      'timestamp': '09:05',
    },
    {
      'id': '3',
      'text':
          'C\'est une excellente nouvelle! Continuez à prendre le traitement comme prescrit.',
      'sender': 'doctor',
      'timestamp': '09:07',
      'senderName': 'Dr. Marie Dupont',
    },
  ];

  @override
  void dispose() {
    _messageController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  void _sendMessage() {
    if (_messageController.text.trim().isEmpty) return;

    setState(() {
      _messages.add({
        'id': DateTime.now().millisecondsSinceEpoch.toString(),
        'text': _messageController.text,
        'sender': 'patient',
        'timestamp': DateTime.now().toString().substring(11, 16),
      });
    });

    _messageController.clear();
    _scrollToBottom();

    // Simulate doctor response
    Future.delayed(const Duration(seconds: 2), () {
      setState(() {
        _messages.add({
          'id': (DateTime.now().millisecondsSinceEpoch + 1).toString(),
          'text':
              'Merci pour votre message. Je vais examiner cela et vous répondre rapidement.',
          'sender': 'doctor',
          'timestamp': DateTime.now().toString().substring(11, 16),
          'senderName': widget.doctor?['name'] ?? 'Dr. Marie Dupont',
        });
      });
      _scrollToBottom();
    });
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  void _startVideoCall() {
    Navigator.pushNamed(context, '/video-call', arguments: widget.doctor);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            CircleAvatar(
              radius: 16,
              backgroundColor: AppTheme.primaryColor.withOpacity(0.1),
              child: const Icon(
                Icons.medical_services,
                color: AppTheme.primaryColor,
                size: 16,
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    widget.doctor?['name'] ?? 'Dr. Marie Dupont',
                    style: Theme.of(context).textTheme.titleSmall,
                  ),
                  Text(
                    'En ligne',
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: Colors.green,
                      fontSize: 11,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          IconButton(icon: const Icon(Icons.phone), onPressed: () {}),
          IconButton(
            icon: const Icon(Icons.videocam),
            onPressed: _startVideoCall,
          ),
        ],
      ),
      body: Column(
        children: [
          // Messages list
          Expanded(
            child: ListView.builder(
              controller: _scrollController,
              padding: const EdgeInsets.all(16.0),
              itemCount: _messages.length,
              itemBuilder: (context, index) {
                final message = _messages[index];
                final isDoctor = message['sender'] == 'doctor';

                return Padding(
                  padding: const EdgeInsets.only(bottom: 12.0),
                  child: Row(
                    mainAxisAlignment: isDoctor
                        ? MainAxisAlignment.start
                        : MainAxisAlignment.end,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (isDoctor) ...[
                        CircleAvatar(
                          radius: 16,
                          backgroundColor: AppTheme.primaryColor.withOpacity(
                            0.1,
                          ),
                          child: const Icon(
                            Icons.medical_services,
                            color: AppTheme.primaryColor,
                            size: 16,
                          ),
                        ),
                        const SizedBox(width: 8),
                      ],
                      Flexible(
                        child: Column(
                          crossAxisAlignment: isDoctor
                              ? CrossAxisAlignment.start
                              : CrossAxisAlignment.end,
                          children: [
                            if (isDoctor && message['senderName'] != null)
                              Padding(
                                padding: const EdgeInsets.only(bottom: 2),
                                child: Text(
                                  message['senderName'],
                                  style: Theme.of(context).textTheme.bodySmall
                                      ?.copyWith(
                                        fontWeight: FontWeight.w500,
                                        color: Colors.grey.shade600,
                                      ),
                                ),
                              ),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 16,
                                vertical: 10,
                              ),
                              decoration: BoxDecoration(
                                color: isDoctor
                                    ? Colors.grey.shade100
                                    : AppTheme.primaryColor,
                                borderRadius: BorderRadius.circular(20),
                              ),
                              child: Text(
                                message['text'] ?? '',
                                style: Theme.of(context).textTheme.bodyMedium
                                    ?.copyWith(
                                      color: isDoctor
                                          ? Colors.black87
                                          : Colors.white,
                                    ),
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              message['timestamp'] ?? '',
                              style: Theme.of(context).textTheme.bodySmall
                                  ?.copyWith(
                                    color: Colors.grey.shade500,
                                    fontSize: 11,
                                  ),
                            ),
                          ],
                        ),
                      ),
                      if (!isDoctor) ...[
                        const SizedBox(width: 8),
                        CircleAvatar(
                          radius: 16,
                          backgroundColor: AppTheme.primaryColor.withOpacity(
                            0.1,
                          ),
                          child: const Icon(
                            Icons.medical_services,
                            color: AppTheme.primaryColor,
                            size: 16,
                          ),
                        ),
                      ],
                    ],
                  ),
                );
              },
            ),
          ),

          // Message input
          Container(
            padding: const EdgeInsets.all(16.0),
            decoration: BoxDecoration(
              color: Colors.white,
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.1),
                  blurRadius: 10,
                  offset: const Offset(0, -2),
                ),
              ],
            ),
            child: Row(
              children: [
                IconButton(
                  icon: const Icon(Icons.medical_services),
                  onPressed: () {},
                ),
                Expanded(
                  child: CustomTextField(
                    controller: _messageController,
                    label: 'Message',
                    hint: 'Tapez votre message...',
                    onSubmitted: (_) => _sendMessage(),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton(
                  icon: const Icon(Icons.medical_services),
                  onPressed: () {},
                ),
                const SizedBox(width: 8),
                CustomButton(
                  text: 'Envoyer',
                  onPressed: _sendMessage,
                  icon: Icon(Icons.send),
                  height: 40,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
