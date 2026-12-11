class ResourceType {
  const ResourceType(this.id, this.label);
  final String id;
  final String label;
}

const resourceTypes = <ResourceType>[
  ResourceType('darslik', 'Darslik'),
  ResourceType('uslubiy_korsatma', 'Uslubiy ko‘rsatma'),
  ResourceType('oquv_qollanma', 'O‘quv qo‘llanma'),
  ResourceType('uslubiy_qollanma', 'Uslubiy qo‘llanma'),
  ResourceType('oquv_uslubiy_majmua', 'O‘quv-uslubiy majmua'),
  ResourceType('maruzalar', 'Ma’ruzalar to‘plami'),
  ResourceType('badiiy', 'Badiiy adabiyot'),
  ResourceType('lugat', 'Lug‘atlar'),
  ResourceType('malumotnoma', 'Ma’lumotnomalar'),
  ResourceType('ilmiy_maqola', 'Ilmiy maqola'),
  ResourceType('ilmiy_tezis', 'Ilmiy tezis'),
  ResourceType('monografiya', 'Monografiya'),
  ResourceType('msc_dissertatsiya', 'MSc dissertatsiya'),
  ResourceType('phd_dissertatsiya', 'PhD dissertatsiya'),
  ResourceType('dsc_dissertatsiya', 'DSc dissertatsiya'),
  ResourceType('phd_avtoreferat', 'PhD Avtoreferat'),
  ResourceType('dsc_avtoreferat', 'DSc Avtoreferat'),
  ResourceType('jurnal', 'Ilmiy jurnal'),
  ResourceType('gazeta', 'Gazeta'),
  ResourceType('standart', 'Standart / normativ'),
  ResourceType('patent', 'Patent'),
  ResourceType('hisobot', 'Hisobot / tadqiqot'),
  ResourceType('tarjima', 'Tarjima adabiyoti'),
  ResourceType('boshqa', 'Boshqa adabiyotlar'),
];

String resourceTypeLabel(String? id) {
  for (final item in resourceTypes) {
    if (item.id == id) return item.label;
  }
  return 'Boshqa adabiyotlar';
}
