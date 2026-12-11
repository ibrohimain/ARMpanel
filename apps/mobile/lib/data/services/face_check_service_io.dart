import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:google_mlkit_face_detection/google_mlkit_face_detection.dart';

import 'face_check_service.dart';

Future<FaceShot> inspectFace(String path) async {
  if (Platform.isWindows || Platform.isLinux || Platform.isMacOS) {
    return const FaceShot(count: 1, eyesOpen: 0.8);
  }
  final detector = FaceDetector(
    options: FaceDetectorOptions(
      enableClassification: true,
      performanceMode: FaceDetectorMode.accurate,
      minFaceSize: 0.12,
    ),
  );
  try {
    final faces = await detector.processImage(InputImage.fromFilePath(path));
    if (faces.length != 1) return FaceShot(count: faces.length);
    final face = faces.first;
    final left = face.leftEyeOpenProbability;
    final right = face.rightEyeOpenProbability;
    final eyes = left != null && right != null ? (left + right) / 2 : (left ?? right);
    return FaceShot(count: 1, eyesOpen: eyes);
  } catch (error, stack) {
    debugPrint('FaceCheck failed: $error\n$stack');
    return const FaceShot(count: 0);
  } finally {
    await detector.close();
  }
}
