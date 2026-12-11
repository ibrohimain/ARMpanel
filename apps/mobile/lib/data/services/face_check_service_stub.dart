import 'face_check_service.dart';

Future<FaceShot> inspectFace(String path) async {
  // Brauzer va desktopda ML Kit yo'q. Ikki bosqichli surat oqimi FaceStep ichida saqlanadi.
  return const FaceShot(count: 1, eyesOpen: 0.8);
}
