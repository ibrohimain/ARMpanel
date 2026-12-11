import '../../../data/geo_catalog.dart';
import '../../../domain/models/profile.dart';

class RegisterDraft {
  int step = 0;
  String countryId = 'uz';
  String region = '';
  String district = '';
  String districtCustom = '';
  String dialCustom = '+';
  Occupation? occupation;
  InstitutionKind? institutionKind;
  String faceImage = '';
  bool faceOk = false;
  String? message;

  static final _name = RegExp(r"^[\p{L}][\p{L}\s'’`ʻ.\-]{1,59}$", unicode: true);

  String districtName() => district == 'boshqa' ? districtCustom.trim() : district.trim();

  String dial(GeoCountry country) {
    if (!country.dialEditable) return country.dial;
    final value = dialCustom.trim();
    return value.startsWith('+') ? value : '+$value';
  }

  bool advance({
    required GeoCountry country,
    required String lastName,
    required String firstName,
    required String patronymic,
    required String phone,
    required String email,
    required String telegram,
    required String institutionName,
    required String classOrGroup,
    required String workplace,
    required String position,
    required String guestNote,
  }) {
    message = _check(
      country: country,
      lastName: lastName,
      firstName: firstName,
      patronymic: patronymic,
      phone: phone,
      email: email,
      telegram: telegram,
      institutionName: institutionName,
      classOrGroup: classOrGroup,
      workplace: workplace,
      position: position,
      guestNote: guestNote,
    );
    if (message != null) return false;
    if (step < 5) {
      step += 1;
      return false;
    }
    return true;
  }

  Profile toProfile({
    required GeoCountry country,
    required String lastName,
    required String firstName,
    required String patronymic,
    required String phone,
    required String email,
    required String telegram,
    required String institutionName,
    required String classOrGroup,
    required String workplace,
    required String position,
    required String guestNote,
    Profile? existing,
  }) {
    final handle = telegram.trim().startsWith('@') ? telegram.trim() : '@${telegram.trim()}';
    final year = DateTime.now().year;
    final tail = 100000 + DateTime.now().microsecond % 900000;
    return Profile(
      id: existing?.id ?? DateTime.now().microsecondsSinceEpoch.toString(),
      cardNumber: existing?.cardNumber ?? 'ARM-$year-$tail',
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      patronymic: patronymic.trim(),
      countryId: country.id,
      countryName: country.name,
      region: region.trim(),
      district: districtName(),
      dialCode: dial(country),
      phone: phone.replaceAll(RegExp(r'\D'), ''),
      email: email.trim().toLowerCase(),
      telegram: handle,
      occupation: occupation ?? Occupation.guest,
      institutionKind: occupation == Occupation.study ? institutionKind : null,
      institutionName: occupation == Occupation.study ? institutionName.trim() : null,
      classOrGroup: occupation == Occupation.study ? classOrGroup.trim() : null,
      workplace: occupation == Occupation.work ? workplace.trim() : null,
      position: occupation == Occupation.work ? position.trim() : null,
      guestNote: occupation == Occupation.guest ? guestNote.trim() : null,
      faceVerified: true,
      livenessVerified: true,
      faceImage: faceImage,
      createdAt: existing?.createdAt ?? DateTime.now().toIso8601String(),
      roleLabel: existing?.roleLabel ?? 'Kitobxon',
      bio: existing?.bio,
    );
  }

  String? _check({
    required GeoCountry country,
    required String lastName,
    required String firstName,
    required String patronymic,
    required String phone,
    required String email,
    required String telegram,
    required String institutionName,
    required String classOrGroup,
    required String workplace,
    required String position,
    required String guestNote,
  }) {
    if (step == 0) {
      if (!_name.hasMatch(lastName.trim())) return 'Familya harflardan iborat bo‘lsin.';
      if (!_name.hasMatch(firstName.trim())) return 'Ism harflardan iborat bo‘lsin.';
      if (!_name.hasMatch(patronymic.trim())) return 'Otasining ismi harflardan iborat bo‘lsin.';
    }
    if (step == 1) {
      if (country.dialEditable && !RegExp(r'^\+\d{1,4}$').hasMatch(dial(country))) {
        return 'Davlat kodi + va raqamlardan iborat bo‘lsin.';
      }
      if (region.trim().isEmpty) return 'Viloyat yoki mintaqa kerak.';
      if (districtName().length < 2) return 'Tuman yoki shahar kerak.';
      final digits = phone.replaceAll(RegExp(r'\D'), '');
      if (digits.length < country.minDigits || digits.length > country.digits) {
        return 'Telefon ${country.minDigits}–${country.digits} ta raqamdan iborat bo‘lsin.';
      }
    }
    if (step == 2) {
      if (!RegExp(r'^[^@\s]+@(gmail|googlemail)\.com$').hasMatch(email.trim().toLowerCase())) {
        return 'Google pochta kiriting: nom@gmail.com.';
      }
      final handle = telegram.trim().startsWith('@') ? telegram.trim() : '@${telegram.trim()}';
      if (!RegExp(r'^@[A-Za-z][A-Za-z0-9_]{4,31}$').hasMatch(handle)) {
        return 'Telegram nomi @ bilan, 5–32 belgi.';
      }
    }
    if (step == 3) {
      if (occupation == null) return 'Mashg‘ulot turini tanlang.';
      if (occupation == Occupation.study) {
        if (institutionKind == null) return 'O‘qish joyi turini tanlang.';
        if (institutionName.trim().length < 2) return 'Muassasa nomini yozing.';
        if (classOrGroup.trim().isEmpty) return 'Sinf yoki guruh raqamini yozing.';
      }
      if (occupation == Occupation.work) {
        if (workplace.trim().length < 3) return 'Ish manzilini yozing.';
        if (position.trim().length < 2) return 'Lavozimni yozing.';
      }
      if (occupation == Occupation.guest && guestNote.trim().length < 3) {
        return 'Tashrif maqsadini yozing.';
      }
    }
    if (step == 4 && !faceOk) return 'Yuz va ko‘z holati tasdiqlanishi kerak.';
    return null;
  }
}
