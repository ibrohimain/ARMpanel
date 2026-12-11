class ResourceType {
  const ResourceType(this.id, this.label, this.group);
  final String id;
  final String label;
  final String group;
}

const resourceTypes = <ResourceType>[
  ResourceType('darslik', 'Darslik', 'O‘quv'),
  ResourceType('uslubiy_korsatma', 'Uslubiy ko‘rsatma', 'O‘quv'),
  ResourceType('oquv_qollanma', 'O‘quv qo‘llanma', 'O‘quv'),
  ResourceType('uslubiy_qollanma', 'Uslubiy qo‘llanma', 'O‘quv'),
  ResourceType('oquv_uslubiy_majmua', 'O‘quv-uslubiy majmua', 'O‘quv'),
  ResourceType('maruzalar', 'Ma’ruzalar to‘plami', 'O‘quv'),
  ResourceType('badiiy', 'Badiiy adabiyot', 'Adabiyot'),
  ResourceType('lugat', 'Lug‘atlar', 'Ma’lumot'),
  ResourceType('malumotnoma', 'Ma’lumotnomalar', 'Ma’lumot'),
  ResourceType('ilmiy_maqola', 'Ilmiy maqola', 'Ilmiy'),
  ResourceType('ilmiy_tezis', 'Ilmiy tezis', 'Ilmiy'),
  ResourceType('monografiya', 'Monografiya', 'Ilmiy'),
  ResourceType('msc_dissertatsiya', 'MSc dissertatsiya', 'Dissertatsiya'),
  ResourceType('phd_dissertatsiya', 'PhD dissertatsiya', 'Dissertatsiya'),
  ResourceType('dsc_dissertatsiya', 'DSc dissertatsiya', 'Dissertatsiya'),
  ResourceType('phd_avtoreferat', 'PhD Avtoreferat', 'Dissertatsiya'),
  ResourceType('dsc_avtoreferat', 'DSc Avtoreferat', 'Dissertatsiya'),
  ResourceType('jurnal', 'Ilmiy jurnal', 'Davriy'),
  ResourceType('gazeta', 'Gazeta', 'Davriy'),
  ResourceType('standart', 'Standart / normativ', 'Texnik'),
  ResourceType('patent', 'Patent', 'Texnik'),
  ResourceType('hisobot', 'Hisobot / tadqiqot', 'Texnik'),
  ResourceType('tarjima', 'Tarjima adabiyoti', 'Tarjima'),
  ResourceType('boshqa', 'Boshqa adabiyotlar', 'Boshqa'),
];

String resourceTypeLabel(String? id) {
  for (final item in resourceTypes) {
    if (item.id == id) return item.label;
  }
  return 'Boshqa adabiyotlar';
}
