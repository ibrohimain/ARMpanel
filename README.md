# Jizzax politexnika instituti — Axborot resurs markazi

Foydalanuvchi tizimi veb va mobil ilovada bir xil bo‘limlardan iborat. Superadmin (`/boshqaruv`) va Big BOS (`/big-bos`) alohida panellar. Superadmin huquqini Big BOS beradi.

**Ball:** bron 1, tashrif 1, xarid 1. Tashrif kelgan/ketgan skaner orqali qayd etiladi (talaba profilida ham ko‘rinadi).

**Inventar (faqat Superadmin):** polka/stol/javon/kiyim ilish/ombor katalogi; har bir jismoniy resursga `ARM-RES:...` QR; nom yoki skaner bo‘yicha joylashuv.

## Tuzilma

```text
shared/geo.json          Davlat, viloyat, tuman va telefon kodi
apps/web                 React + TypeScript. Foydalanuvchi sayti va /boshqaruv
apps/mobile              Flutter. User ilova (Android/iOS) — pastki navigation
apps/admin_mobile        Flutter. Superadmin ilova + QR skaner
```

Veb ichida:

```text
src/pages                Bosh, kutubxona, zallar, ilmiy ko‘mak, murojaat, yangiliklar, profil
src/superadmin           Xodimlar paneli tuzilmasi
src/components           Qobiq, kitob kartochkasi, yuz qadami
```

Ilova ichida `lib/ui/features` shu bo‘limlarni takrorlaydi. `lib/data` va `lib/domain` ma’lumotni ekrandan ajratadi.

## Hozirgi tartib

Hisobsiz ko‘rish mumkin: bosh sahifa, fond kartochkalari, zallar, ilmiy ko‘mak tavsifi, murojaat manzili, yangiliklar.

Profil ochilgach ochiladi: tekin nashrni o‘qish, xarid buyurtmasi, zalga joy so‘rash, ilmiy so‘rov, xat. Profil shu qurilmada saqlanadi. Yuz ko‘rinishi va tiriklik (ko‘z yumib ochish) tasdiqlanmasa profil yozilmaydi.

To‘lov, to‘liq kitob matni va xodimlarning javob berishi keyingi bosqich.

## Vebni ishga tushirish

```powershell
cd apps/web
npm install
npm run dev
```

Brauzer: http://127.0.0.1:5173

- Superadmin: http://127.0.0.1:5173/boshqaruv — login `superadmin` / `ArmAdmin2026`
- Big BOS: http://127.0.0.1:5173/big-bos — login `boss` / `BigBos2026`

Yuz qadami modelni internetdan yuklaydi.

## User ilova

Flutter: `C:\Users\user 3\flutter\bin` (PATH ga qo‘shilmagan bo‘lishi mumkin).

```powershell
cd apps/mobile
& "C:\Users\user 3\flutter\bin\flutter.bat" pub get
& "C:\Users\user 3\flutter\bin\flutter.bat" run -d chrome --web-port=5180
```

## Superadmin ilova

```powershell
cd apps/admin_mobile
& "C:\Users\user 3\flutter\bin\flutter.bat" pub get
& "C:\Users\user 3\flutter\bin\flutter.bat" run -d chrome --web-port=5181
```

Android/iOS da kamera ruxsati QR skaner uchun kerak.

Android telefon yoki emulyator ulansa:

```powershell
& "C:\Users\user 3\flutter\bin\flutter.bat" run -d android
```

Windows’da plaginlar uchun Developer Mode yoqilgan bo‘lsin. Android `minSdk` 24. iOS kamera matni `Info.plist` da bor.
