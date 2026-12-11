import 'dart:convert';

import 'kv_store.dart';

const inventoryKey = 'jpi-arm-inventory';
const inventoryAlertsKey = 'jpi-arm-inventory-alerts';

class InventoryLocation {
  InventoryLocation({
    required this.id,
    required this.name,
    required this.kind,
    required this.zone,
    required this.floor,
    this.row,
    this.note,
    this.active = true,
  });

  final String id;
  String name;
  String kind;
  String zone;
  String floor;
  String? row;
  String? note;
  bool active;

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'kind': kind,
        'zone': zone,
        'floor': floor,
        'row': row,
        'note': note,
        'active': active,
      };

  factory InventoryLocation.fromJson(Map<String, dynamic> json) => InventoryLocation(
        id: json['id'] as String? ?? '',
        name: json['name'] as String? ?? '',
        kind: json['kind'] as String? ?? 'shelf',
        zone: json['zone'] as String? ?? '',
        floor: json['floor'] as String? ?? '',
        row: json['row'] as String?,
        note: json['note'] as String?,
        active: json['active'] != false,
      );
}

class InventoryResource {
  InventoryResource({
    required this.id,
    required this.qrCode,
    required this.title,
    required this.authors,
    required this.inventoryNo,
    required this.locationId,
    required this.status,
    required this.kind,
    this.note,
    required this.createdAt,
    required this.updatedAt,
    this.holderUserId,
    this.holderName,
    this.holderCard,
    this.holderPhone,
    this.issuedAt,
    this.dueAt,
    this.returnedAt,
    this.lastScanAt,
    this.lastScanBy,
  });

  final String id;
  String qrCode;
  String title;
  String authors;
  String inventoryNo;
  String locationId;
  String status;
  String kind;
  String? note;
  final String createdAt;
  String updatedAt;
  String? holderUserId;
  String? holderName;
  String? holderCard;
  String? holderPhone;
  String? issuedAt;
  String? dueAt;
  String? returnedAt;
  String? lastScanAt;
  String? lastScanBy;

  Map<String, dynamic> toJson() => {
        'id': id,
        'qrCode': qrCode,
        'title': title,
        'authors': authors,
        'inventoryNo': inventoryNo,
        'locationId': locationId,
        'status': status,
        'kind': kind,
        'note': note,
        'createdAt': createdAt,
        'updatedAt': updatedAt,
        'holderUserId': holderUserId,
        'holderName': holderName,
        'holderCard': holderCard,
        'holderPhone': holderPhone,
        'issuedAt': issuedAt,
        'dueAt': dueAt,
        'returnedAt': returnedAt,
        'lastScanAt': lastScanAt,
        'lastScanBy': lastScanBy,
      };

  factory InventoryResource.fromJson(Map<String, dynamic> json) => InventoryResource(
        id: json['id'] as String? ?? '',
        qrCode: json['qrCode'] as String? ?? '',
        title: json['title'] as String? ?? '',
        authors: json['authors'] as String? ?? '',
        inventoryNo: json['inventoryNo'] as String? ?? '',
        locationId: json['locationId'] as String? ?? '',
        status: json['status'] as String? ?? 'in_place',
        kind: json['kind'] as String? ?? 'book',
        note: json['note'] as String?,
        createdAt: json['createdAt'] as String? ?? '',
        updatedAt: json['updatedAt'] as String? ?? '',
        holderUserId: json['holderUserId'] as String?,
        holderName: json['holderName'] as String?,
        holderCard: json['holderCard'] as String?,
        holderPhone: json['holderPhone'] as String?,
        issuedAt: json['issuedAt'] as String?,
        dueAt: json['dueAt'] as String?,
        returnedAt: json['returnedAt'] as String?,
        lastScanAt: json['lastScanAt'] as String?,
        lastScanBy: json['lastScanBy'] as String?,
      );
}

class InventoryAlert {
  InventoryAlert({
    required this.id,
    required this.resourceId,
    required this.title,
    required this.detail,
    required this.createdAt,
    this.read = false,
  });

  final String id;
  final String resourceId;
  final String title;
  final String detail;
  final String createdAt;
  bool read;

  Map<String, dynamic> toJson() => {
        'id': id,
        'resourceId': resourceId,
        'title': title,
        'detail': detail,
        'createdAt': createdAt,
        'read': read,
      };

  factory InventoryAlert.fromJson(Map<String, dynamic> json) => InventoryAlert(
        id: json['id'] as String? ?? '',
        resourceId: json['resourceId'] as String? ?? '',
        title: json['title'] as String? ?? '',
        detail: json['detail'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
        read: json['read'] == true,
      );
}

class InventoryState {
  InventoryState({required this.locations, required this.resources});
  List<InventoryLocation> locations;
  List<InventoryResource> resources;
}

String resourceQrPayload(String id) => 'ARM-RES:$id';

String resourceQrImageUrl(String id) {
  final data = Uri.encodeComponent(resourceQrPayload(id));
  return 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=$data';
}

String locationKindLabel(String kind) {
  switch (kind) {
    case 'shelf':
      return 'Polka';
    case 'table':
      return 'Stol';
    case 'rack':
      return 'Javon';
    case 'coat':
      return 'Kiyim ilish';
    case 'warehouse':
      return 'Ombor';
    case 'external':
      return 'Tashqi resurs';
    default:
      return 'Boshqa';
  }
}

InventoryState loadInventory() {
  final raw = kvGet(inventoryKey);
  if (raw == null || raw.isEmpty) {
    final seeded = _seed();
    saveInventory(seeded);
    return seeded;
  }
  try {
    final json = jsonDecode(raw) as Map<String, dynamic>;
    return InventoryState(
      locations: (json['locations'] as List? ?? [])
          .whereType<Map>()
          .map((e) => InventoryLocation.fromJson(Map<String, dynamic>.from(e)))
          .toList(),
      resources: (json['resources'] as List? ?? [])
          .whereType<Map>()
          .map((e) => InventoryResource.fromJson(Map<String, dynamic>.from(e)))
          .toList(),
    );
  } catch (_) {
    final seeded = _seed();
    saveInventory(seeded);
    return seeded;
  }
}

void saveInventory(InventoryState state) {
  kvSet(
    inventoryKey,
    jsonEncode({
      'locations': state.locations.map((e) => e.toJson()).toList(),
      'resources': state.resources.map((e) => e.toJson()).toList(),
    }),
  );
}

InventoryState _seed() {
  return InventoryState(
    locations: [
      InventoryLocation(id: 'loc-a1', name: 'A-1 polka', kind: 'shelf', zone: 'Asosiy zal', floor: '1-qavat', row: 'A'),
      InventoryLocation(id: 'loc-wh', name: 'Ombor 1', kind: 'warehouse', zone: 'Ombor', floor: 'podval'),
      InventoryLocation(id: 'loc-ext', name: 'Tashqi fond', kind: 'external', zone: 'Tashqi', floor: '—'),
    ],
    resources: [
      InventoryResource(
        id: 'res-math-01',
        qrCode: resourceQrPayload('res-math-01'),
        title: 'Muhandislik matematikasi',
        authors: 'ARM',
        inventoryNo: 'INV-2026-0001',
        locationId: 'loc-a1',
        status: 'in_place',
        kind: 'book',
        createdAt: DateTime.now().toIso8601String(),
        updatedAt: DateTime.now().toIso8601String(),
      ),
    ],
  );
}

String describeLocation(InventoryLocation? location) {
  if (location == null) return 'Joy belgilanmagan';
  final parts = [
    locationKindLabel(location.kind),
    location.name,
    location.zone,
    location.floor,
    if (location.row != null && location.row!.isNotEmpty) 'qator ${location.row}',
    if (location.note != null && location.note!.isNotEmpty) location.note!,
  ];
  return parts.join(' · ');
}

InventoryResource? findResource(String raw) {
  final value = raw.trim();
  final match = RegExp(r'ARM-RES:([^\s/?#]+)', caseSensitive: false).firstMatch(value);
  final key = Uri.decodeComponent(match?.group(1) ?? value);
  final state = loadInventory();
  for (final item in state.resources) {
    if (item.id == key || item.qrCode == value || item.inventoryNo.toLowerCase() == key.toLowerCase()) {
      return item;
    }
  }
  return null;
}

List<InventoryResource> searchResources(String query) {
  final q = query.trim().toLowerCase();
  final all = loadInventory().resources;
  if (q.isEmpty) return all;
  return all
      .where(
        (item) =>
            item.title.toLowerCase().contains(q) ||
            item.authors.toLowerCase().contains(q) ||
            item.inventoryNo.toLowerCase().contains(q),
      )
      .toList();
}

void upsertLocation(InventoryLocation location) {
  final state = loadInventory();
  final exists = state.locations.any((e) => e.id == location.id);
  state.locations = exists
      ? state.locations.map((e) => e.id == location.id ? location : e).toList()
      : [location, ...state.locations];
  saveInventory(state);
}

void upsertResource(InventoryResource resource) {
  final state = loadInventory();
  resource.qrCode = resourceQrPayload(resource.id);
  resource.updatedAt = DateTime.now().toIso8601String();
  final exists = state.resources.any((e) => e.id == resource.id);
  state.resources = exists
      ? state.resources.map((e) => e.id == resource.id ? resource : e).toList()
      : [resource, ...state.resources];
  saveInventory(state);
}

void removeResource(String id) {
  final state = loadInventory();
  state.resources = state.resources.where((e) => e.id != id).toList();
  saveInventory(state);
}

List<InventoryAlert> loadInventoryAlerts() {
  final raw = kvGet(inventoryAlertsKey);
  if (raw == null || raw.isEmpty) return [];
  try {
    final list = jsonDecode(raw) as List;
    return list.whereType<Map>().map((e) => InventoryAlert.fromJson(Map<String, dynamic>.from(e))).toList();
  } catch (_) {
    return [];
  }
}

void pushInventoryAlert({required String resourceId, required String title, required String detail}) {
  final item = InventoryAlert(
    id: 'ia-${DateTime.now().microsecondsSinceEpoch}',
    resourceId: resourceId,
    title: title,
    detail: detail,
    createdAt: DateTime.now().toIso8601String(),
  );
  final next = [item, ...loadInventoryAlerts()].take(80).toList();
  kvSet(inventoryAlertsKey, jsonEncode(next.map((e) => e.toJson()).toList()));
}

InventoryResource? issueResource({
  required String resourceId,
  required String userId,
  required String userName,
  required String cardNumber,
  String? phone,
  required String dueAt,
  required String byStaff,
}) {
  final state = loadInventory();
  InventoryResource? resource;
  for (final item in state.resources) {
    if (item.id == resourceId) resource = item;
  }
  if (resource == null) return null;
  resource.status = 'issued';
  resource.holderUserId = userId;
  resource.holderName = userName;
  resource.holderCard = cardNumber;
  resource.holderPhone = phone;
  resource.issuedAt = DateTime.now().toIso8601String();
  resource.dueAt = dueAt;
  resource.returnedAt = null;
  resource.lastScanAt = DateTime.now().toIso8601String();
  resource.lastScanBy = byStaff;
  upsertResource(resource);
  pushInventoryAlert(
    resourceId: resource.id,
    title: 'Kitob berildi: ${resource.title}',
    detail: '$userName · $cardNumber · muddat ${dueAt.substring(0, 10)} · $byStaff',
  );
  return resource;
}

InventoryResource? returnResource(String resourceId, String byStaff) {
  final state = loadInventory();
  InventoryResource? resource;
  for (final item in state.resources) {
    if (item.id == resourceId) resource = item;
  }
  if (resource == null) return null;
  final prevHolder = resource.holderName;
  resource.status = 'in_place';
  resource.returnedAt = DateTime.now().toIso8601String();
  resource.holderUserId = null;
  resource.holderName = null;
  resource.holderCard = null;
  resource.holderPhone = null;
  resource.issuedAt = null;
  resource.dueAt = null;
  resource.lastScanAt = DateTime.now().toIso8601String();
  resource.lastScanBy = byStaff;
  upsertResource(resource);
  pushInventoryAlert(
    resourceId: resource.id,
    title: 'Qaytarildi: ${resource.title}',
    detail: 'Topshirdi: ${prevHolder ?? "—"} · qabul: $byStaff',
  );
  return resource;
}

void recordResourceScan(InventoryResource resource, String byStaff) {
  resource.lastScanAt = DateTime.now().toIso8601String();
  resource.lastScanBy = byStaff;
  upsertResource(resource);
  InventoryLocation? location;
  for (final loc in loadInventory().locations) {
    if (loc.id == resource.locationId) location = loc;
  }
  final holder = resource.holderName == null
      ? 'Hozir polkada'
      : 'Hozir: ${resource.holderName} (${resource.holderCard ?? "—"})';
  pushInventoryAlert(
    resourceId: resource.id,
    title: 'QR skan: ${resource.title}',
    detail: '${describeLocation(location)}. $holder. Skaner: $byStaff',
  );
}
