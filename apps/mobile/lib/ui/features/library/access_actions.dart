import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../data/access_store.dart';
import '../../../domain/models/catalog.dart';
import '../../core/widgets.dart';
import '../session/session_controller.dart';

Future<bool> ensureResourceApproved(
  BuildContext context, {
  required Book book,
  required String action,
  String detail = '',
}) async {
  if (!ensureAccount(context, 'Amallar uchun profil kerak.')) return false;
  final profile = context.read<SessionController>().profile!;
  if (await hasApproved(profile.id, book.id, action)) return true;

  final existing = await requestAccessMobile(
    AccessRequest(
      id: 'acc-${DateTime.now().millisecondsSinceEpoch}',
      bookId: book.id,
      bookTitle: book.title,
      action: action,
      userId: profile.id,
      userName: profile.fullName,
      cardNumber: profile.cardNumber,
      phone: '${profile.dialCode} ${profile.phone}',
      email: profile.email,
      detail: detail.isEmpty ? action : detail,
      status: 'pending',
      createdAt: DateTime.now().toIso8601String(),
    ),
  );

  if (!context.mounted) return false;
  if (existing.status == 'approved') return true;
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(
      content: Text(
        existing.status == 'pending'
            ? 'So‘rov adminlarga yuborildi. Ma’lumotlaringiz tekshirilgach ruxsat beriladi.'
            : 'So‘rovingiz admin tekshiruvida.',
      ),
    ),
  );
  return false;
}

String actionLabelUz(String action) {
  switch (action) {
    case 'purchase':
      return 'Sotib olish';
    case 'download':
      return 'Yuklab olish';
    default:
      return 'Bron';
  }
}
