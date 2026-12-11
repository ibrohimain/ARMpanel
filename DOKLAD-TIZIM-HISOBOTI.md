# JPI Axborot resurs markazi (ARM) — to‘liq tizim dokladi / hisobot

**Loyiha:** Jizzax politexnika instituti Axborot resurs markazi  
**Maqsad:** Kutubxona, elektron fond, talaba xizmati, xodimlar paneli va yagona Big BOS nazoratini bir tizimda birlashtirish  
**Sana:** 2026-yil 28-noyabr  

---

## 1. Loyiha maqsadi va vazifasi

ARM tizimi uchta asosiy auditoriyaga xizmat qiladi:

1. **Foydalanuvchi (talaba, o‘qituvchi, mehmon)** — fondni ko‘rish, bron/xarid, zal, ilmiy ko‘mak, profil va elektron karta.
2. **Superadmin (kutubxonachi / xodim)** — userlar, fond, so‘rovlar, skaner, tashrif, inventar.
3. **Big BOS** — butun tizim nazorati: xodim huquqlari, roziliklar, tushum va statistik hisobot.

Tizimning asosiy vazifasi: axborot resurslarini raqamli boshqarish, talaba tashrifini qayd etish, jismoniy kitoblar joylashuvini topish va faollikni ball orqali baholash.

---

## 2. Tizim arxitekturasi

| Qism | Texnologiya | Manzil | Vazifa |
|------|-------------|--------|--------|
| Foydalanuvchi veb | React + TypeScript + Vite | http://127.0.0.1:5173 | User sayti |
| Superadmin veb | Shu loyiha ichida `/boshqaruv` | http://127.0.0.1:5173/boshqaruv | Xodimlar paneli |
| Big BOS veb | `/big-bos` | http://127.0.0.1:5173/big-bos | Yuqori nazorat |
| User ilova | Flutter | http://127.0.0.1:5180 | Mobil/user UX |
| Superadmin ilova | Flutter | http://127.0.0.1:5181 | Xodim ilovasi + skaner |

Ma’lumotlar bir brauzerda `localStorage` orqali sinxronlanadi (demo/integratsiya bosqichi). Asosiy kalitlar:

- `jpi-arm-admin-state` — admin holati (userlar, fond, chat, so‘rovlar)
- `jpi-arm-admin-catalog` / `halls` / `news` — user panelga ochiq nashrlar
- `jpi-arm-profile` — joriy profil
- `jpi-arm-card-history` — karta tarixi
- `jpi-arm-visits` / `jpi-arm-activity-points` — tashrif va ball
- `jpi-arm-inventory` — polka/javon va resurs QR
- `jpi-arm-big-bos` — Boss holati va xodim loginlari

---

## 3. Foydalanuvchi tizimi (veb + ilova)

### 3.1. Ochik bo‘limlar (profil shart emas)
- **Bosh sahifa** — markaz haqida, yangiliklar, tavsiya etilgan nashrlar
- **Kutubxona** — katalog, qidiruv, kartochkalar, savat/bron yo‘li
- **Zallar** — o‘rinlar, e’lonlar, bron so‘rovi
- **Ilmiy ko‘mak** — AI yordamchi va video qo‘llanmalar
- **Murojaat / hamjamiyat** — murojaat va jamoa
- **Yangiliklar** — ARM e’lonlari

### 3.2. Profil ochilgach
- Yuz va tiriklik (liveness) tasdiqi bilan ro‘yxat
- Elektron karta + QR
- Tekin nashrni o‘qish, pullik nashr buyurtmasi
- Bronlar, so‘rovlar, bildirishnomalar
- **Karta tarixi** (real-time)
- **Tashriflar** (kelgan/ketgan)
- **Faollik balli**

### 3.3. User ilova (Flutter) navigatsiyasi
Pastki menyu: Bosh · Kutubxona · Zallar · Ilmiy · Profil (va bog‘liq sahifalar). Web bilan bir xil funksiyalar, mobil UX.

---

## 4. Superadmin veb paneli (`/boshqaruv`)

**Kirish (demo):** `superadmin` / `ArmAdmin2026`  
Huquqni Big BOS beradi.

### 4.1. Asosiy bo‘limlar (oldingi tartib)
1. **Bosh sahifa** — jami userlar, bugungi so‘rovlar, ochiq suhbatlar, tekshiruv postlari, nashrlar, bo‘sh o‘rinlar; bugungi so‘rovlar va kelgan xabarlar.
2. **Foydalanuvchilar** — qidiruv, profil, bloklash, chat.
3. **Postlar** — tekshirish, tasdiqlash/rad.
4. **Fond** — resurs yuklash, tahrirlash, nashr/yashirish (user katalogiga sync).
5. **Zallar** — sig‘im, bandlik, e’lon.
6. **Yangiliklar** — tizim xabarlari katalogi.
7. **Murojaatlar** — so‘rovlar va chatlar.

### 4.2. Qo‘shimcha bo‘limlar
8. **Skaner** — talaba kartasi QR/raqam; kelgan/ketgan qayd; bron va tarix; (Superadmin uchun) inventar QR joylashuvi.
9. **Inventar** (faqat Superadmin/Boss) — polka, stol, javon, kiyim ilish, ombor, tashqi joylar; har resursga `ARM-RES:...` QR; nom yoki skaner orqali “qayerda”.
10. **Big BOS** havolasi.

---

## 5. Superadmin ilova (Flutter, 5181)

Ilova xodimlar uchun qulay navigatsiya:

| Sahifa | Vazifa |
|--------|--------|
| **Bosh** | Statistika, bugungi so‘rovlar, xabarlar, tekshirish kerak bo‘lgan amallar, tashrif ko‘rsatkichlari |
| **Fond** | Resurs qo‘shish/tahrirlash (web fond bilan sync) |
| **Skaner** | Karta/QR; tashrif; inventar resurs joylashuvi |
| **Userlar** | Qidiruv, profil, chat, tarix, ball |
| **Yana** | Inventar, postlar, zallar, yangiliklar, murojaatlar |

Web panel bilan bir xil `localStorage` kalitlari orqali ishlaydi (Chrome da bir origin/sinxron demo).

---

## 6. Big BOS tizimi (`/big-bos`)

**Kirish (demo):** `boss` / `BigBos2026`

Vazifalar:
- Butun tizim statistikasi (userlar, tashrif, tushum, roziliklar)
- **Xodimlar** — Superadmin login/parol berish, faollashtirish/to‘xtatish
- **Roziliklar** — nashr/moliya/xodim tasdiqlari
- **Hisobotlar** — tushum tahlili, faollik reytingi

Superadmin “mualliflik / kirish darajasi” faqat Big BOS orqali beriladi.

---

## 7. Tashrif va faollik ballari

### 7.1. Tashrif (kelgan / ketgan)
- Superadmin skaner orqali qayd etadi
- Talaba profilida ko‘rinadi
- Kutubxonachiga “hozir zalda” ro‘yxati ko‘rinadi

### 7.2. Ball qoidalari
| Amal | Ball |
|------|------|
| Kitob bron qilish | 1 |
| Kutubxonaga kelish (tashrif) | 1 |
| Kitob sotib olish / buyurtma | 1 |

Eng faol kitobxonlar Big BOS reytingida ko‘rinadi. Kelajakda yangi imkoniyatlar shu ball asosida ochilishi mumkin.

---

## 8. Inventar va joylashuv (faqat Superadmin)

1. Kutubxonadagi **polka, stol, javon, kiyim ilish, ombor, tashqi** joylar katalogga kiritiladi.
2. Har bir jismoniy kitob/resurs alohida ro‘yxatga olinadi.
3. Har biriga maxsus QR (`ARM-RES:id`) beriladi / chop etiladi.
4. Keyin nom yozilganda yoki QR skanerlanganda tizim:
   - omborda / tashqi fondda / zal polkasida ekanini,
   - aniq joy nomini,
   - qayerga qo‘yish / qayerdan olish yo‘riqnomasini ko‘rsatadi.
5. Bu funksiya **foydalanuvchi saytida ko‘rinmaydi** — faqat Superadmin (va Boss).

---

## 9. Integratsiya sxemasi (qisqa)

```text
[Talaba veb/ilova]
    ↕ catalog / halls / news / profile / history / visits / points
[Superadmin veb]  ↔  [Superadmin ilova]
    ↕ staff login / approvals / revenue
[Big BOS]
```

- Fondga nashr qo‘shilsa → user katalogiga sync  
- Zal o‘zgarsa → user zallariga sync  
- Tashrif/ball → profil + Boss reyting  
- Inventar → faqat xodim panellari  

---

## 10. Ishga tushirish (joriy sessiyada)

| Servis | URL |
|--------|-----|
| User veb | http://127.0.0.1:5173 |
| Superadmin veb | http://127.0.0.1:5173/boshqaruv |
| Big BOS | http://127.0.0.1:5173/big-bos |
| User ilova | http://127.0.0.1:5180 |
| Superadmin ilova | http://127.0.0.1:5181 |

### Demo loginlar
- Superadmin: `superadmin` / `ArmAdmin2026`
- Big BOS: `boss` / `BigBos2026`

---

## 11. Natija va keyingi bosqich (tavsiya)

**Hozir tayyor:** user sayt/ilova, superadmin veb+ilova, skaner, tashrif, ball, inventar QR, Big BOS nazorati, lokal sinxron integratsiya.

**Keyingi bosqich (tavsiya):**
- Haqiqiy backend (API + DB) va autentifikatsiya
- Onlayn to‘lov va to‘liq elektron matn himoyasi
- Inventar uchun oflayn chop etish / sticker printer
- Mobil native kamera (Android/iOS) skanerini production sinovi
- Hisobotlarni Excel/PDF eksport

---

## 12. Xulosa

JPI ARM loyihasi — institut kutubxonasini **foydalanuvchi xizmati**, **xodim operatsiyasi** va **rahbariyat nazorati** uchun yagona raqamli platformaga aylantirishdir. Talaba kartasi, fond, tashrif, ball va jismoniy inventar bir zanjirda ishlaydi; Superadmin kundalik ishni boshqaradi, Big BOS esa huquq, rozilik va moliyaviy-statistik nazoratni olib boradi.

---

*Hujjat loyiha papkasida: `DOKLAD-TIZIM-HISOBOTI.md`*
