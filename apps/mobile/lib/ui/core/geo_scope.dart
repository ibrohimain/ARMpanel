import 'package:flutter/widgets.dart';

import '../../data/geo_catalog.dart';

class GeoScope extends InheritedWidget {
  const GeoScope({required this.catalog, required super.child, super.key});

  final GeoCatalog catalog;

  static GeoCatalog of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<GeoScope>();
    assert(scope != null, 'GeoScope topilmadi');
    return scope!.catalog;
  }

  @override
  bool updateShouldNotify(GeoScope oldWidget) => false;
}
