# JPI ARM — Pitch / og‘zaki doklad

> **Davomiylik:** 5–7 daqiqa (to‘liq versiya ~8–9 daq.)  
> **Auditoriya:** rahbariyat, kafedra, investor / hay’at  
> **Maqsad:** prototipni ko‘rsatish, qiymatni tushuntirish, keyingi bosqichga ruxsat olish

---

## 0. Kirish (30 soniya)

Assalomu alaykum.

Bugun sizga **Jizzax politexnika instituti Axborot resurs markazi** uchun yaratilgan raqamli tizim — **JPI ARM** ni taqdim etaman.

Bu oddiy «sayt» emas. Bu — talaba, kutubxonachi va rahbariyatni **bitta jarayonga** bog‘laydigan platforma: fond, zallar, jamiyat, ruxsatlar, skaner va inventar.

---

## 1. Muammo (45 soniya)

Hozirgi amaliyotda kitob bron qilish, zalga joy so‘rash, tashrifni qayd etish va murojaatlarga javob berish ko‘pincha **turli kanallarda** yuradi. Natijada:

- so‘rovlar yo‘qoladi yoki kechikadi;
- admin qayerda tasdiqlashni bilmaydi;
- inventar va joylashuv nazorati qo‘lda;
- talaba uchun tajriba noaniq.

Bizning savolimiz oddiy edi: **ARM ni bitta raqamli tizim sifatida ishlatib bo‘ladimi?**

---

## 2. Yechim (1 daqiqa)

Javob — ha. Biz **uchta mijoz** qurdik:

1. **Web** — talaba va mehmon uchun to‘liq sayt.  
2. **User Flutter ilova** — mobil tajriba: fond, zallar, jamiyat, profil.  
3. **Superadmin** — web panel (`/boshqaruv`) va alohida Flutter ilova (skaner bilan).

Qo‘shimcha: **Big BOS** paneli — xodim huquqlarini berish uchun.

Mantiq zanjiri shunday:  
**ko‘rish ochiq → profil ochiladi → so‘rov yuboriladi → admin tasdiqlaydi → xizmat ochiladi.**

---

## 3. Nima ishlaydi (1.5 daqiqa) — demo gapirish

**Talaba tomonda:**  
katalogni ko‘radi, zalda joy tanlaydi (yashil/qizil, 1–2 soat, QR), jamiyatda postlarga like/izoh qoldiradi, PDF ni chatga oladi, Instagram uslubidagi profil orqali kontent chiqaradi. Profil yuz va tiriklik tekshiruvidan o‘tadi.

**Admin tomonda:**  
foydalanuvchilar, postlar tekshiruvi, fond (rasm, shartnoma), ruxsatlar paneli, zallar, yangiliklar, murojaatlar, skaner (tashrif, tarix, qarzdorlik) va inventar (`ARM-RES` QR).

**Ball tizimi:** bron, tashrif, xarid — faollikni o‘lchash uchun.

Bu — **ishlaydigan MVP**: taqdimot va ichki sinov uchun tayyor.

---

## 4. Texnik jihat (45 soniya)

Texnologiyalar: **React + TypeScript** (web), **Flutter** (ikki ilova).  
Hozircha ma’lumot **qurilma xotirasida** saqlanadi — bu tez prototiplash uchun qulay, lekin production uchun yetarli emas.

Bu yerda ochiq gapiramiz: prototip kuchli, lekin **server, xavfsiz autentifikatsiya va fayl ombori** keyingi bosqichning asosiy vazifasi.

---

## 5. Zaifliklar — nima tuzatiladi (1 daqiqa)

Biz zaifliklarni yashirmaymiz — aksincha, ular rejamizning asosi:

1. **Markaziy backend yo‘q** — ma’lumot sinxron emas, qurilma tozalansa yo‘qoladi.  
2. **Demo login/parollar** — haqiqiy auth va hash kerak.  
3. **To‘lov integratsiyasi yo‘q** — pullik nashr oqimi yopilmagan.  
4. **Fayllar barqaror saqlanmaydi** — PDF/rasm uchun object storage.  
5. **Web va mobil 100% bir xil sync emas.**  
6. **Avtomatik test va xavfsizlik auditi hali kam.**

Bular «tizim yomon» degani emas — **prototipdan productionga o‘tish ro‘yxati**.

---

## 6. So‘rov / chaqiriq (45 soniya)

Keyingi missiya aniq:

- Postgres (yoki ekvivalent) + API;
- xavfsiz auth va rollar;
- fayl ombori;
- to‘lov;
- HTTPS deploy, backup, monitoring.

**So‘raymiz:**  
keyingi sprint uchun texnik resurs (server/domen), muddat va mas’ulni tasdiqlang.  
Biz esa ishlaydigan ARM raqamli yadro bilan kelganmiz — endi uni institut miqyosida mustahkamlash vaqti.

Rahmat. Savollaringizga tayyormiz.

---

## Qisqa versiya (90 soniya — lift pitch)

JPI ARM — institut kutubxonasi uchun raqamli platforma. Talaba web yoki mobil orqali fond, zal va jamiyatni ishlatadi; admin ruxsat, skaner va inventarni boshqaradi. Prototip tayyor: uch ilova, to‘liq oqim. Keyingi qadam — server, xavfsizlik va to‘lov. Sizdan muddat va infratuzilma tasdig‘ini so‘raymiz.

---

## Savol-javob uchun tayyor javoblar

**Q: Ma’lumotlar qayerda?**  
A: Hozir lokal (demo). Productionda markaziy DB + backup.

**Q: Xavfsizlik?**  
A: Demo parollar faqat sinov uchun. Keyingi bosqichda hash, session/JWT, HTTPS.

**Q: Telefonlarda ishlaydimi?**  
A: Flutter Android/iOS ga chiqarishga tayyor; skaner uchun kamera ruxsati kerak.

**Q: Qancha vaqt production?**  
A: Backend + auth + storage asosiy sprintlari bilan bosqichma-bosqich; aniq muddat jamoa hajmiga bog‘liq (taxminiy 1.5–3 oy — to‘liq TZ bo‘yicha).
