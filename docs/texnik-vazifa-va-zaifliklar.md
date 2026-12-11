# JPI ARM — Texnik vazifa (TZ) va zaifliklar tahlili

**Loyiha:** Jizzax politexnika instituti — Axborot resurs markazi (ARM)  
**Hujjat turi:** Texnik topshiriq + risk/zaiflik reestri + tuzatish rejasi  
**Sana:** 2026-11-28  
**Holat:** MVP prototip tayyor; productionga o‘tish oldida

---

## 1. Loyiha maqsadi

Institut ARM faoliyatini raqamlashtirish:

- elektron/bosma fondni kataloglash va ruxsatlash;
- o‘qish zallarini bron qilish;
- foydalanuvchi jamiyati (post, chat);
- tashrif va inventarni QR orqali nazorat;
- superadmin / Big BOS boshqaruvi.

---

## 2. Tizim tarkibi (asosiy)

| Modul | Tavsif | Holat |
|--------|--------|--------|
| Web user | Katalog, zal, jamiyat, profil, yangilik | ✅ MVP |
| Web superadmin | `/boshqaruv` — to‘liq panel | ✅ MVP |
| Web Big BOS | `/big-bos` — rollar | 🟡 Asosiy |
| User Flutter | Mobil user | ✅ MVP |
| Admin Flutter | Skaner + admin | ✅ MVP |
| Backend API | Markaziy server | ❌ Yo‘q |
| To‘lov | Xarid yopilishi | ❌ Yo‘q |
| Fayl ombori | PDF/rasm/yuz | ❌ Tashqi URL / lokal |

---

## 3. Funksional talablar (TZ)

### 3.1. Foydalanuvchi

| ID | Talab | Holat |
|----|--------|--------|
| F-01 | Hisobsiz katalog/zal/yangilik ko‘rish | ✅ |
| F-02 | Profil: yuz + tiriklik, karta | ✅ |
| F-03 | Kitob bron / o‘qish / xarid so‘rovi | ✅ (to‘lovsiz) |
| F-04 | Zal: 1–2 soat, status, QR, jihoz | ✅ |
| F-05 | Jamiyat: lenta, like, izoh, PDF→chat | ✅ |
| F-06 | Profil grid + post yaratish | ✅ |
| F-07 | DM / bildirishnoma | ✅ (lokal) |
| F-08 | Ball: bron/tashrif/xarid | ✅ (lokal) |

### 3.2. Superadmin

| ID | Talab | Holat |
|----|--------|--------|
| A-01 | Dashboard | ✅ |
| A-02 | Foydalanuvchilar, detail, chat | ✅ |
| A-03 | Postlar moderatsiyasi | ✅ |
| A-04 | Fond CRUD + media + sahifalash | ✅ |
| A-05 | Ruxsatlar grid | ✅ |
| A-06 | Zallar boshqaruvi | ✅ |
| A-07 | Yangiliklar / murojaatlar | ✅ |
| A-08 | Skaner (tashrif, tarix, qarz) | ✅ |
| A-09 | Inventar + `ARM-RES` QR | ✅ |
| A-10 | Sticky nav / rollar | ✅ |

### 3.3. Big BOS

| ID | Talab | Holat |
|----|--------|--------|
| B-01 | Xodimga superadmin huquqi | 🟡 |
| B-02 | To‘liq xodim CRUD + audit log | ❌ Keyingi |

### 3.4. Nomukammallar (production TZ)

| ID | Talab | Holat |
|----|--------|--------|
| P-01 | Markaziy API + DB | ❌ |
| P-02 | Xavfsiz auth (hash, session/JWT) | ❌ |
| P-03 | Object storage | ❌ |
| P-04 | To‘lov gateway | ❌ |
| P-05 | Real-time chat/push | ❌ |
| P-06 | Backup / monitoring / HTTPS | ❌ |
| P-07 | E2E / xavfsizlik testi | ❌ |
| P-08 | Web ↔ mobil yagona sync | ❌ |

---

## 4. Nofunksional talablar

| # | Talab | Hozir | Maqsad |
|---|--------|--------|--------|
| N-1 | Ma’lumot saqlanishi | Qurilma xotirasi | Server DB + backup |
| N-2 | Ko‘p qurilma | Sinxron emas | Bitta account — hammasi |
| N-3 | Xavfsizlik | Demo parol | Hash, HTTPS, RBAC |
| N-4 | Ishonchlilik | Brauzer tozalasa yo‘qoladi | 99%+ uptime maqsadi |
| N-5 | Maxfiylik | Yuz lokal | Shaxsiy ma’lumot siyosati + shifr |
| N-6 | Ishlash tezligi | Lokal — tez | API p95 < 300–500 ms |
| N-7 | Mobil | Chrome/Flutter web | Play/App Store build |

---

## 5. Zaifliklar reestri (tuzatish shart)

### 5.1. Kritik

| Kod | Zaiflik | Ta’sir | Tuzatish |
|-----|---------|--------|----------|
| Z-01 | **Backend yo‘q** — localStorage/SharedPreferences | Ma’lumot yo‘qoladi; qurilmalar o‘rtasida sync yo‘q; «yagona haqiqat» yo‘q | REST/GraphQL API + Postgres (yoki ekvivalent); migratsiya |
| Z-02 | **Demo login/parol** (`superadmin`/`ArmAdmin2026`, `boss`/`BigBos2026`) UI da ko‘rinadi | Ishlab chiqarishda buzilish xavfi | Demo olib tashlash; bcrypt/argon2; rate-limit; 2FA (ixtiyoriy) |
| Z-03 | **Auth sessiyasi zaif** — oddiy client-side gate | URL/panelga «o‘tib ketish» xavfi (server tekshiruvisiz) | Server-side guard; JWT/cookie httpOnly; rollarni API da tekshirish |

### 5.2. Yuqori

| Kod | Zaiflik | Ta’sir | Tuzatish |
|-----|---------|--------|----------|
| Z-04 | **Fayl ombori yo‘q** — tashqi URL / base64 | Havola uzilishi; katta base64; maxfiylik | S3-compatible storage; imzolangan URL |
| Z-05 | **To‘lov yo‘q** | Pullik nashr oqimi yopilmagan | To‘lov provideri + webhook + chek |
| Z-06 | **QR tashqi API** (`api.qrserver.com`) | Tashqi bog‘liqlik; offline zaif | Lokal QR generatsiya (qr package) |
| Z-07 | **Yuz ma’lumoti qurilmada** | Qurilma yo‘qolsa / boshqa foydalanuvchi | Shifrlangan saqlash; server policy; o‘chirish huquqi |

### 5.3. O‘rta

| Kod | Zaiflik | Ta’sir | Tuzatish |
|-----|---------|--------|----------|
| Z-08 | Web va Flutter store kalitlari farq qilishi mumkin | Admin/user farqli holat ko‘radi | Yagona API; bir xil schema |
| Z-09 | «Qadash» / ba’zi snackbar-aksiyalar saqlamaydi | UX ishonchsiz | Haqiqiy persist + UI ro‘yxat |
| Z-10 | Big BOS to‘liq audit yo‘q | Kim nima o‘zgartirdi — noma’lum | Audit log jadvali |
| Z-11 | Test coverage past | Regressiya | Unit + E2E (Playwright/integration) |
| Z-12 | Xatolik monitoring yo‘q | Productionda «jim» nosozlik | Sentry (yoki ekvivalent) |

### 5.4. Past / UX

| Kod | Zaiflik | Tuzatish |
|-----|---------|----------|
| Z-13 | User `:5180` sessiyasi ba’zan yopiladi | Stabil run script / CI preview |
| Z-14 | Ba’zi sahifalarda ortga navigatsiya chalkashligi | Shell `canPop` + bir xil AppBar |
| Z-15 | Kontent seed (Unsplash) — demo | O‘z media banki |

---

## 6. Tuzatish yo‘l xaritasi (sprintlar)

### Sprint A — Backend yadro (Z-01, Z-03, Z-08)
- API loyihasi (auth, users, books, halls, posts, access, visits, inventory)
- Postgres schema + migratsiya
- Web va Flutter ni API ga ulash

### Sprint B — Xavfsizlik (Z-02, Z-07)
- Parol hash, session/JWT, RBAC
- Demo credentiallarni olib tashlash
- Shaxsiy ma’lumot siyosati (yuz o‘chirish)

### Sprint C — Media va to‘lov (Z-04, Z-05, Z-06)
- Object storage
- Lokal QR
- To‘lov + chek

### Sprint D — Operatsiya (Z-10…Z-12)
- Audit log, monitoring, backup, HTTPS deploy
- E2E: profil → ruxsat → skaner → inventar

### Sprint E — Mahsulot silliqlash (Z-09, Z-13…Z-15, B-02)
- Qadash, Big BOS CRUD, UX polish

---

## 7. Qabul mezonlari (production «tayyor»)

Tizim production deb hisoblanadi, agar:

1. Barcha kritik ma’lumot serverda saqlansa va backup bo‘lsa.  
2. Auth serverda tekshirilsa; demo parol bo‘lmasa.  
3. Rollar (user / librarian / superadmin / boss) API da ishlasa.  
4. Fayllar omborda bo‘lsa.  
5. Asosiy oqimlar E2E dan o‘tsa.  
6. HTTPS + monitoring yoqilgan bo‘lsa.

---

## 8. Demo loginlar (faqat sinov — productionda o‘chiriladi)

| Rol | Login | Parol | Yo‘l |
|-----|--------|--------|------|
| Superadmin | `superadmin` | `ArmAdmin2026` | `/boshqaruv` |
| Big BOS | `boss` | `BigBos2026` | `/big-bos` |

⚠️ Bu ma’lumotlar **faqat lokal demo** uchun. Ishlab chiqarishda Z-02 bo‘yicha almashtiriladi.

---

## 9. Ishga tushirish (hozirgi prototip)

```text
Web:            http://127.0.0.1:5173
Superadmin web: http://127.0.0.1:5173/boshqaruv
Big BOS:        http://127.0.0.1:5173/big-bos
User Flutter:   http://127.0.0.1:5180
Admin Flutter:  http://127.0.0.1:5181
```

Batafsil: ildiz `README.md`.

---

## 10. Xulosa

**Yaratilgan:** to‘liq funksional MVP — uch mijoz, asosiy ARM oqimlari.  
**Zaiflik:** infratuzilma va xavfsizlik qatlami (backend, auth, storage, to‘lov).  
**Keyingi missiya:** Sprint A–B ni birinchi navbatda yopish — shundan keyin tizim institut miqyosida ishonchli ishlaydi.

**Bog‘liq hujjatlar**
- Taqdimot slaydlari: `docs/taqdimot.md`
- Pitch doklad: `docs/pich-doklad.md`
- Interaktiv slaydlar: `docs/taqdimot.html`
