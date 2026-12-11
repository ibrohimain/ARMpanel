# JPI ARM — Taqdimot (slaydlar)

> **Loyiha:** Jizzax politexnika instituti — Axborot resurs markazi  
> **Maqsad:** fond, zallar, jamiyat va boshqaruvni bitta raqamli tizimda birlashtirish  
> **Holat:** ishlaydigan prototip (web + 2 Flutter ilova)

---

## Slayd 1. Muammo

- Kitob, zal, tashrif va murojaatlar ko‘pincha **aloqa-aloqa** (qog‘oz / chat / Excel).
- Talaba qayerdan bron qiladi, admin qayerdan tasdiqlaydi — **bir xil oynada emas**.
- Inventar va QR nazorati yo‘q yoki qo‘lda.
- Natija: navbat, yo‘qolgan so‘rovlar, shaffoflik past.

**Savol:** ARM ni bitta raqamli platformaga aylantirish mumkinmi?

---

## Slayd 2. Yechim — JPI ARM

**Uch mijoz, bitta mantiq:**

| Mijoz | Kim uchun | Manzil |
|--------|-----------|--------|
| Web sayt | Talaba / mehmon | `:5173` |
| User ilova | Mobil foydalanuvchi | Flutter `:5180` |
| Superadmin | Kutubxonachi / admin | Web `/boshqaruv` + Flutter `:5181` |
| Big BOS | Rahbariyat | Web `/big-bos` |

**Asosiy va’da:** ko‘rish ochiq → profil → so‘rov → admin tasdiq → xizmat.

---

## Slayd 3. Foydalanuvchi imkoniyatlari

1. Fond katalogi (elektron / bosma)
2. Zal joyi bron (1–2 soat, yashil/qizil, QR)
3. Jamiyat: lenta, like, izoh, PDF→chat
4. Profil: yuz + tiriklik, Instagram-style postlar
5. Yangiliklar, murojaat, ilmiy so‘rov
6. Bildirishnomalar va shaxsiy xabarlar

*Hisobsiz ko‘rish mumkin; kitob/zal/xarid uchun profil majburiy.*

---

## Slayd 4. Superadmin imkoniyatlari

- Dashboard (so‘rovlar, faollik)
- Foydalanuvchilar + profil + chat
- Postlar tekshiruvi
- Fond CRUD (rasm, shartnoma, sahifalash)
- Ruxsatlar grid (tasdiq / rad)
- Zallar boshqaruvi
- Yangiliklar va murojaatlar
- Skaner: tashrif, tarix, qarzdorlik
- Inventar: `ARM-RES:...` QR, joylashuv

---

## Slayd 5. Biznes-oqim (qisqa)

```text
Mehmon → katalog/zal ko‘radi
   ↓
Profil (yuz tekshiruvi) → karta
   ↓
Bron / o‘qish / xarid so‘rovi
   ↓
Superadmin «Ruxsatlar»
   ↓
Tasdiq → xizmat ochiladi
   ↓
Skaner / ball (bron, tashrif, xarid)
```

---

## Slayd 6. Texnik stek

| Qatlam | Texnologiya |
|--------|-------------|
| Web | React 19, TypeScript, Vite |
| User / Admin mobil | Flutter (go_router, provider) |
| Umumiy ma’lumot | `shared/geo.json` |
| Hozirgi saqlash | localStorage / SharedPreferences |
| QR | tashqi QR API + lokal kodlar |
| Yuz | MediaPipe (web) |

---

## Slayd 7. Nima tayyor (MVP)

✅ Uch ilova ishlaydi  
✅ Fond–ruxsat–zal–jamiyat–skaner–inventar zanjiri  
✅ Demo loginlar (superadmin / Big BOS)  
✅ Sticky admin panel, mirror admin_mobile  
✅ UX tuzatishlar (lenta detail, ortga navigatsiya)

---

## Slayd 8. Zaifliklar (ochiq aytish)

| # | Zaiflik | Xavf |
|---|---------|------|
| 1 | Server yo‘q — faqat qurilma xotirasi | Ma’lumot yo‘qoladi, sinxron yo‘q |
| 2 | Demo parollar kodda | Xavfsizlik past |
| 3 | To‘lov yo‘q | Pullik nashr to‘liq emas |
| 4 | Fayl ombori yo‘q | PDF/rasm barqaror emas |
| 5 | Web ↔ mobil 100% sync emas | Turli qurilmada farq |
| 6 | Test / audit kam | Production risk |

**Bu prototip kuchli; production uchun backend majburiy.**

---

## Slayd 9. Texnik vazifalar (keyingi bosqich)

1. **Backend API + DB** (Postgres) — yagona manba
2. **Auth** — JWT/session, parol hash, rollar
3. **Object storage** — kitob, post, yuz rasmi
4. **To‘lov** — xarid oqimini yopish
5. **Real-time** — chat / bildirishnoma
6. **Deploy** — HTTPS, backup, monitoring
7. **E2E test** — profil → ruxsat → skaner
8. **Big BOS** — to‘liq audit va xodim CRUD

---

## Slayd 10. So‘rov / xulosa

**Bugun:** ishlaydigan ARM raqamli prototipi — taqdimot va sinov uchun tayyor.  
**Ertaga:** backend + xavfsizlik + to‘lov → institut production.

**So‘raymiz:** keyingi sprint uchun texnik resurs (server, domen, to‘lov) va muddatni tasdiqlash.

---

## Taqdimot uchun eslatma

- Davomiylik: **7–10 daqiqa** (+ savol-javob 5 daq.)
- Demo tartibi: web user → profil → jamiyat → `/boshqaruv` → skaner/inventar → admin Flutter
- Pitch matni: `docs/pich-doklad.md`
- Batafsil TZ va zaifliklar: `docs/texnik-vazifa-va-zaifliklar.md`
