import 'dart:convert';

class GeoRegion {
  const GeoRegion({required this.name, required this.districts});

  final String name;
  final List<String> districts;

  factory GeoRegion.fromJson(Map<String, dynamic> json) {
    return GeoRegion(
      name: json['name'] as String,
      districts: (json['districts'] as List).cast<String>(),
    );
  }
}

class GeoCountry {
  const GeoCountry({
    required this.id,
    required this.name,
    required this.dial,
    required this.dialEditable,
    required this.minDigits,
    required this.digits,
    required this.regions,
  });

  final String id;
  final String name;
  final String dial;
  final bool dialEditable;
  final int minDigits;
  final int digits;
  final List<GeoRegion>? regions;

  factory GeoCountry.fromJson(Map<String, dynamic> json) {
    final raw = json['regions'];
    return GeoCountry(
      id: json['id'] as String,
      name: json['name'] as String,
      dial: json['dial'] as String,
      dialEditable: json['dialEditable'] == true,
      minDigits: json['minDigits'] as int,
      digits: json['digits'] as int,
      regions: raw == null
          ? null
          : (raw as List).map((item) => GeoRegion.fromJson(item as Map<String, dynamic>)).toList(),
    );
  }
}

class GeoCatalog {
  const GeoCatalog(this.countries);

  final List<GeoCountry> countries;

  factory GeoCatalog.parse(String raw) {
    final json = jsonDecode(raw) as Map<String, dynamic>;
    final list = (json['countries'] as List).map((item) => GeoCountry.fromJson(item as Map<String, dynamic>)).toList();
    return GeoCatalog(list);
  }

  GeoCountry byId(String id) {
    return countries.firstWhere((country) => country.id == id, orElse: () => countries.first);
  }
}
