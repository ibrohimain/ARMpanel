import 'face_check_service_stub.dart'
    if (dart.library.io) 'face_check_service_io.dart' as impl;

class FaceShot {
  const FaceShot({required this.count, this.eyesOpen});

  final int count;
  final double? eyesOpen;

  bool get single => count == 1;
}

class FaceCheckService {
  Future<FaceShot> inspect(String path) => impl.inspectFace(path);
}
