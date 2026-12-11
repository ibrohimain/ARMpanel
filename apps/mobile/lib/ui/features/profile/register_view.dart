import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../data/geo_catalog.dart';
import '../../../domain/models/profile.dart';
import '../../core/geo_scope.dart';
import '../session/session_controller.dart';
import 'face_step.dart';
import 'register_view_model.dart';

class RegisterView extends StatefulWidget {
  const RegisterView({this.returnTo, this.editing = false, super.key});

  final String? returnTo;
  final bool editing;

  @override
  State<RegisterView> createState() => _RegisterViewState();
}

class _RegisterViewState extends State<RegisterView> {
  var _replace = false;

  @override
  void initState() {
    super.initState();
    _replace = widget.editing;
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    if (session.canUse && !_replace) {
      return ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('Profilingiz ochiq', style: Theme.of(context).textTheme.headlineMedium),
          Text(session.profile!.fullName),
          const SizedBox(height: 12),
          FilledButton(onPressed: () => context.go('/profil'), child: const Text('Profilni ko‘rish')),
          const SizedBox(height: 8),
          OutlinedButton(onPressed: () => context.push('/royxat?tahrir=1'), child: const Text('Tahrirlash')),
          const SizedBox(height: 8),
          OutlinedButton(onPressed: () => setState(() => _replace = true), child: const Text('Qaytadan yaratish')),
        ],
      );
    }
    return _RegisterForm(returnTo: widget.returnTo, editing: widget.editing);
  }
}

class _RegisterForm extends StatefulWidget {
  const _RegisterForm({required this.returnTo, this.editing = false});

  final String? returnTo;
  final bool editing;

  @override
  State<_RegisterForm> createState() => _RegisterFormState();
}

class _RegisterFormState extends State<_RegisterForm> {
  final draft = RegisterDraft();
  final lastName = TextEditingController();
  final firstName = TextEditingController();
  final patronymic = TextEditingController();
  final regionText = TextEditingController();
  final districtText = TextEditingController();
  final districtCustom = TextEditingController();
  final dial = TextEditingController(text: '+');
  final phone = TextEditingController();
  final email = TextEditingController();
  final telegram = TextEditingController();
  final institutionName = TextEditingController();
  final classOrGroup = TextEditingController();
  final workplace = TextEditingController();
  final position = TextEditingController();
  final guestNote = TextEditingController();

  var _prefilled = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_prefilled || !widget.editing) return;
    final existing = context.read<SessionController>().profile;
    if (existing == null) return;
    _prefilled = true;
    lastName.text = existing.lastName;
    firstName.text = existing.firstName;
    patronymic.text = existing.patronymic;
    draft.countryId = existing.countryId;
    draft.region = existing.region;
    regionText.text = existing.region;
    draft.district = existing.district;
    districtText.text = existing.district;
    dial.text = existing.dialCode;
    phone.text = existing.phone;
    email.text = existing.email;
    telegram.text = existing.telegram;
    draft.occupation = existing.occupation;
    draft.institutionKind = existing.institutionKind;
    institutionName.text = existing.institutionName ?? '';
    classOrGroup.text = existing.classOrGroup ?? '';
    workplace.text = existing.workplace ?? '';
    position.text = existing.position ?? '';
    guestNote.text = existing.guestNote ?? '';
    draft.faceImage = existing.faceImage;
    draft.faceOk = existing.faceVerified && existing.livenessVerified;
  }

  @override
  void dispose() {
    for (final controller in [
      lastName, firstName, patronymic, regionText, districtText, districtCustom, dial, phone, email, telegram,
      institutionName, classOrGroup, workplace, position, guestNote,
    ]) {
      controller.dispose();
    }
    super.dispose();
  }

  Future<void> _submit(GeoCountry country) async {
    if (country.regions == null) draft.region = regionText.text;
    if (country.regions == null || (draft.region.isNotEmpty && _districts(country).isEmpty)) {
      draft.district = districtText.text;
    }
    draft.districtCustom = districtCustom.text;
    draft.dialCustom = dial.text;
    final ready = draft.advance(
      country: country,
      lastName: lastName.text,
      firstName: firstName.text,
      patronymic: patronymic.text,
      phone: phone.text,
      email: email.text,
      telegram: telegram.text,
      institutionName: institutionName.text,
      classOrGroup: classOrGroup.text,
      workplace: workplace.text,
      position: position.text,
      guestNote: guestNote.text,
    );
    setState(() {});
    if (!ready) return;
    final existing = widget.editing ? context.read<SessionController>().profile : null;
    final profile = draft.toProfile(
      country: country,
      lastName: lastName.text,
      firstName: firstName.text,
      patronymic: patronymic.text,
      phone: phone.text,
      email: email.text,
      telegram: telegram.text,
      institutionName: institutionName.text,
      classOrGroup: classOrGroup.text,
      workplace: workplace.text,
      position: position.text,
      guestNote: guestNote.text,
      existing: existing,
    );
    await context.read<SessionController>().commit(profile);
    if (!mounted) return;
    final target = widget.returnTo;
    if (target != null && target.startsWith('/') && !target.startsWith('//')) {
      context.go(target);
    } else {
      context.go('/profil');
    }
  }

  List<String> _districts(GeoCountry country) {
    final regions = country.regions;
    if (regions == null) return const [];
    for (final region in regions) {
      if (region.name == draft.region) return region.districts;
    }
    return const [];
  }

  @override
  Widget build(BuildContext context) {
    final country = GeoScope.of(context).byId(draft.countryId);
    final districts = _districts(country);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Shaxsiy profil', style: Theme.of(context).textTheme.headlineMedium),
        Text('Qadam ${draft.step + 1} / 6. Profil yuz va ko‘z holati tasdiqlangach ochiladi.'),
        const SizedBox(height: 8),
        Wrap(
          spacing: 6,
          children: [
            for (var i = 0; i < 6; i++)
              ChoiceChip(
                label: Text('${i + 1}'),
                selected: draft.step == i,
                onSelected: i < draft.step ? (_) => setState(() => draft.step = i) : null,
              ),
          ],
        ),
        if (draft.message != null) ...[
          const SizedBox(height: 8),
          Text(draft.message!, style: const TextStyle(color: Color(0xFF8D3B2C), fontWeight: FontWeight.w700)),
        ],
        const SizedBox(height: 12),
        ..._step(country, districts),
        const SizedBox(height: 16),
        FilledButton(
          onPressed: () => _submit(country),
          child: Text(draft.step == 5 ? 'Profilni ochish' : 'Davom etish'),
        ),
        if (draft.step > 0)
          TextButton(onPressed: () => setState(() => draft.step -= 1), child: const Text('Orqaga')),
      ],
    );
  }

  List<Widget> _step(GeoCountry country, List<String> districts) {
    switch (draft.step) {
      case 0:
        return [
          _box(lastName, 'Familya', textCapitalization: TextCapitalization.words),
          _box(firstName, 'Ism', textCapitalization: TextCapitalization.words),
          _box(patronymic, 'Otasining ismi (otchestvo)', textCapitalization: TextCapitalization.words),
        ];
      case 1:
        return [
          DropdownButtonFormField<String>(
            initialValue: draft.countryId,
            decoration: const InputDecoration(labelText: 'Davlat'),
            items: GeoScope.of(context).countries.map((item) => DropdownMenuItem(value: item.id, child: Text(item.name))).toList(),
            onChanged: (value) => setState(() {
              draft.countryId = value ?? 'uz';
              draft.region = '';
              draft.district = '';
              regionText.clear();
              districtText.clear();
            }),
          ),
          if (country.dialEditable) _box(dial, 'Davlat kodi'),
          if (country.regions != null)
            DropdownButtonFormField<String>(
              key: ValueKey(draft.countryId),
              initialValue: draft.region.isEmpty ? null : draft.region,
              decoration: const InputDecoration(labelText: 'Viloyat yoki mintaqa'),
              items: country.regions!.map((item) => DropdownMenuItem(value: item.name, child: Text(item.name))).toList(),
              onChanged: (value) => setState(() {
                draft.region = value ?? '';
                draft.district = '';
              }),
            )
          else
            _box(regionText, 'Viloyat yoki mintaqa'),
          if (districts.isNotEmpty)
            DropdownButtonFormField<String>(
              key: ValueKey('${draft.countryId}-${draft.region}'),
              initialValue: draft.district.isEmpty ? null : draft.district,
              decoration: const InputDecoration(labelText: 'Tuman yoki shahar'),
              items: [
                ...districts.map((item) => DropdownMenuItem(value: item, child: Text(item))),
                const DropdownMenuItem(value: 'boshqa', child: Text('Boshqa')),
              ],
              onChanged: (value) => setState(() => draft.district = value ?? ''),
            )
          else
            _box(districtText, 'Tuman yoki shahar'),
          if (draft.district == 'boshqa') _box(districtCustom, 'Tuman nomi'),
          _box(phone, 'Telefon, ${country.dial} dan keyin', keyboard: TextInputType.phone, digits: true),
        ];
      case 2:
        return [
          _box(email, 'Google pochta', keyboard: TextInputType.emailAddress),
          _box(telegram, 'Telegram nomi'),
        ];
      case 3:
        return [
          _choice<Occupation>('Mashg‘ulot', [
            (Occupation.study, 'O‘qiyman'),
            (Occupation.work, 'Ishlayman'),
            (Occupation.guest, 'Tashqi mehmonman'),
          ], draft.occupation, (value) => setState(() => draft.occupation = value)),
          if (draft.occupation == Occupation.study) ...[
            _choice<InstitutionKind>('O‘qish joyi', [
              (InstitutionKind.maktab, 'Maktab'),
              (InstitutionKind.kollej, 'Kollej'),
              (InstitutionKind.institut, 'Institut'),
              (InstitutionKind.universitet, 'Universitet'),
            ], draft.institutionKind, (value) => setState(() => draft.institutionKind = value)),
            _box(institutionName, 'Muassasa nomi'),
            _box(classOrGroup, 'Sinf yoki guruh raqami'),
          ],
          if (draft.occupation == Occupation.work) ...[
            _box(workplace, 'Ish manzili', lines: 3),
            _box(position, 'Lavozim'),
          ],
          if (draft.occupation == Occupation.guest) _box(guestNote, 'Tashrif maqsadi', lines: 3),
        ];
      case 4:
        return [
          const Text('Bitta yuz ko‘rinsin. Avval ko‘z ochiq, keyin yumilgan surat. Ikkalasi ham tasdiqlansa profil ochiladi.'),
          const SizedBox(height: 8),
          if (draft.faceOk)
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ClipRRect(
                  borderRadius: BorderRadius.circular(16),
                  child: Image.memory(base64Decode(draft.faceImage), height: 220, fit: BoxFit.cover),
                ),
                const Text('Yuz va tiriklik tasdiqlandi.'),
                TextButton(
                  onPressed: () => setState(() {
                    draft.faceOk = false;
                    draft.faceImage = '';
                  }),
                  child: const Text('Qayta tekshirish'),
                ),
              ],
            )
          else
            FaceStep(onVerified: (image) => setState(() {
                  draft.faceImage = image;
                  draft.faceOk = true;
                })),
        ];
      default:
        return [
          Text('${lastName.text} ${firstName.text} ${patronymic.text}'),
          Text('${country.name}, ${draft.region}, ${draft.districtName()}'),
          Text('${draft.dial(country)} ${phone.text}'),
          Text(email.text),
          Text(telegram.text),
          Text(draft.occupation?.name ?? ''),
        ];
    }
  }

  Widget _box(
    TextEditingController controller,
    String label, {
    TextInputType? keyboard,
    bool digits = false,
    int lines = 1,
    TextCapitalization textCapitalization = TextCapitalization.none,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: TextField(
        controller: controller,
        keyboardType: keyboard,
        minLines: lines,
        maxLines: lines,
        textCapitalization: textCapitalization,
        inputFormatters: digits ? [FilteringTextInputFormatter.digitsOnly] : null,
        decoration: InputDecoration(labelText: label, border: const OutlineInputBorder(), filled: true, fillColor: const Color(0xFFFFFAF2)),
      ),
    );
  }

  Widget _choice<T>(String title, List<(T, String)> options, T? current, ValueChanged<T> onChanged) {
    return RadioGroup<T>(
      groupValue: current,
      onChanged: (value) {
        if (value != null) onChanged(value);
      },
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
          for (final option in options)
            RadioListTile<T>(
              value: option.$1,
              title: Text(option.$2),
            ),
        ],
      ),
    );
  }
}
