import 'dart:convert';

import 'package:camera/camera.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:image/image.dart' as img;

import '../../../data/services/face_check_service.dart';

class FaceStep extends StatefulWidget {
  const FaceStep({required this.onVerified, super.key});

  final ValueChanged<String> onVerified;

  @override
  State<FaceStep> createState() => _FaceStepState();
}

class _FaceStepState extends State<FaceStep> {
  CameraController? _camera;
  final _checker = FaceCheckService();
  var _status = 'Kamera ochilmoqda…';
  String? _error;
  var _phase = 0;
  var _busy = false;
  final _mobileMl = !kIsWeb &&
      (defaultTargetPlatform == TargetPlatform.android || defaultTargetPlatform == TargetPlatform.iOS);

  @override
  void initState() {
    super.initState();
    _open();
  }

  Future<void> _open() async {
    try {
      final cameras = await availableCameras();
      if (!mounted) return;
      if (cameras.isEmpty) {
        setState(() => _error = 'Kamera topilmadi.');
        return;
      }
      final front = cameras.where((camera) => camera.lensDirection == CameraLensDirection.front);
      final chosen = front.isEmpty ? cameras.first : front.first;
      final controller = CameraController(chosen, ResolutionPreset.medium, enableAudio: false);
      await controller.initialize();
      if (!mounted) {
        await controller.dispose();
        return;
      }
      setState(() {
        _camera = controller;
        _status = _mobileMl
            ? 'Yuzingizni ramkaga joylang. Avval ko‘zlar ochiq surat.'
            : 'Demo: avval ko‘zlar ochiq, keyin yumilgan surat oling. Telefon/Androidda yuz ML to‘liq ishlaydi.';
      });
    } catch (_) {
      if (mounted) setState(() => _error = 'Kameraga ruxsat berilmadi.');
    }
  }

  Future<void> _capture() async {
    final camera = _camera;
    if (camera == null || _busy || !camera.value.isInitialized) return;
    setState(() => _busy = true);
    try {
      final shot = await camera.takePicture();
      final result = await _checker.inspect(shot.path);
      if (!mounted) return;
      if (_mobileMl) {
        if (!result.single) {
          setState(() {
            _busy = false;
            _status = result.count == 0 ? 'Yuz topilmadi. Yorug‘likni oshiring.' : 'Kadrda bitta yuz qolsin.';
          });
          return;
        }
        final eyes = result.eyesOpen;
        if (eyes == null) {
          setState(() {
            _busy = false;
            _status = 'Ko‘z holati o‘lchanmadi. Yorug‘roq joyda qayta oling.';
          });
          return;
        }
        if (_phase == 0) {
          if (eyes < 0.45) {
            setState(() {
              _busy = false;
              _status = 'Ko‘zlaringiz ochiq turgan surat kerak.';
            });
            return;
          }
          setState(() {
            _phase = 1;
            _busy = false;
            _status = 'Yuz aniqlandi. Endi ko‘zingizni yumib suratga oling.';
          });
          return;
        }
        if (eyes > 0.4) {
          setState(() {
            _busy = false;
            _status = 'Ko‘zlar yumilgan surat kerak.';
          });
          return;
        }
      } else if (_phase == 0) {
        setState(() {
          _phase = 1;
          _busy = false;
          _status = 'Endi ko‘zingizni yumib ikkinchi suratni oling.';
        });
        return;
      }

      final bytes = await shot.readAsBytes();
      final decoded = img.decodeImage(bytes);
      final encoded = decoded == null ? bytes : img.encodeJpg(img.copyResize(decoded, width: 480), quality: 72);
      widget.onVerified(base64Encode(encoded));
      setState(() {
        _busy = false;
        _status = 'Yuz va tiriklik tasdiqlandi.';
      });
    } catch (_) {
      if (mounted) {
        setState(() {
          _busy = false;
          _status = 'Surat tekshirilmadi. Qayta urinib ko‘ring.';
        });
      }
    }
  }

  @override
  void dispose() {
    _camera?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final camera = _camera;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        AspectRatio(
          aspectRatio: 3 / 4,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(20),
            child: camera != null && camera.value.isInitialized
                ? CameraPreview(camera)
                : const ColoredBox(color: Color(0xFF17211C), child: Center(child: CircularProgressIndicator())),
          ),
        ),
        const SizedBox(height: 8),
        Text(_error ?? _status),
        const SizedBox(height: 8),
        if (_error == null)
          FilledButton(
            onPressed: _busy ? null : _capture,
            child: Text(_phase == 0 ? 'Ko‘zlar ochiq surat' : 'Ko‘zlar yumilgan surat'),
          ),
      ],
    );
  }
}
