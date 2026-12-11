# -*- coding: utf-8 -*-
"""Generate JPI ARM Word TZ (.docx) and presentation (.pptx)."""
from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from pptx.dml.color import RGBColor as PptRGB
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt as PptPt

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / "assets"
OUT_DOCX = ROOT / "JPI_ARM_Texnik_vazifa.docx"
OUT_PPTX = ROOT / "JPI_ARM_Taqdimot.pptx"

GREEN = RGBColor(0x1B, 0x3F, 0x34)
GOLD = RGBColor(0x8D, 0x64, 0x18)
MUTED = RGBColor(0x4D, 0x5B, 0x53)

P_GREEN = PptRGB(0x1B, 0x3F, 0x34)
P_GOLD = PptRGB(0x8D, 0x64, 0x18)
P_CREAM = PptRGB(0xF3, 0xEC, 0xDF)
P_CARD = PptRGB(0xFF, 0xFA, 0xF2)
P_WHITE = PptRGB(0xFF, 0xFF, 0xFF)
P_MUTED = PptRGB(0x4D, 0x5B, 0x53)


def set_run_font(run, size=11, bold=False, color=None, name="Calibri"):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    run.font.size = Pt(size)
    run.font.bold = bold
    if color is not None:
        run.font.color.rgb = color


def add_heading(doc, text, level=1):
    p = doc.add_heading(text, level=level)
    for run in p.runs:
        run.font.color.rgb = GREEN
    return p


def add_para(doc, text, *, bold=False, size=11, color=None, space_after=8):
    p = doc.add_paragraph()
    run = p.add_run(text)
    set_run_font(run, size=size, bold=bold, color=color or MUTED)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.space_before = Pt(0)
    return p


def add_table(doc, headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr[i].text = ""
        p = hdr[i].paragraphs[0]
        run = p.add_run(h)
        set_run_font(run, size=10, bold=True, color=GREEN)
    for r_i, row in enumerate(rows):
        cells = table.rows[r_i + 1].cells
        for c_i, val in enumerate(row):
            cells[c_i].text = ""
            p = cells[c_i].paragraphs[0]
            run = p.add_run(str(val))
            set_run_font(run, size=10, color=MUTED)
    doc.add_paragraph()
    return table


def build_docx():
    doc = Document()
    section = doc.sections[0]
    section.top_margin = Cm(2)
    section.bottom_margin = Cm(2)
    section.left_margin = Cm(2.2)
    section.right_margin = Cm(2.2)

    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = title.add_run("TEXNIK VAZIFA (TZ)")
    set_run_font(r, size=18, bold=True, color=GREEN)

    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = sub.add_run(
        "Jizzax politexnika instituti\nAxborot resurs markazi — JPI ARM raqamli tizimi"
    )
    set_run_font(r, size=13, bold=True, color=GOLD)

    meta = doc.add_paragraph()
    meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = meta.add_run(
        "Hujjat turi: Texnik topshiriq · Zaifliklar tahlili · Tuzatish rejasi\n"
        "Sana: 28.11.2026 · Holat: MVP prototip tayyor"
    )
    set_run_font(r, size=10, color=MUTED)

    add_heading(doc, "1. Loyiha maqsadi", 1)
    add_para(
        doc,
        "Ushbu texnik vazifa Jizzax politexnika instituti Axborot resurs markazi (ARM) "
        "faoliyatini raqamlashtirish uchun JPI ARM platformasini yaratish, sinash va "
        "productionga tayyorlash bo‘yicha talablarni belgilaydi.",
    )
    add_para(doc, "Asosiy maqsadlar:", bold=True, color=GREEN)
    for item in [
        "elektron va bosma fondni kataloglash hamda ruxsatlash;",
        "o‘qish zallarini bron qilish va QR nazorat;",
        "foydalanuvchi jamiyati (post, like, izoh, chat);",
        "tashrif va inventarni skaner orqali qayd etish;",
        "superadmin va Big BOS boshqaruv panellari.",
    ]:
        p = doc.add_paragraph(style="List Bullet")
        run = p.add_run(item)
        set_run_font(run, size=11, color=MUTED)

    add_heading(doc, "2. Tizim tarkibi", 1)
    add_table(
        doc,
        ["Modul", "Tavsif", "Holat"],
        [
            ["Web user", "Katalog, zal, jamiyat, profil, yangilik", "MVP tayyor"],
            ["Web superadmin", "/boshqaruv — to‘liq panel", "MVP tayyor"],
            ["Web Big BOS", "/big-bos — rollar", "Asosiy / kengaytiriladi"],
            ["User Flutter", "Mobil foydalanuvchi ilova", "MVP tayyor"],
            ["Admin Flutter", "Skaner + admin panel", "MVP tayyor"],
            ["Backend API", "Markaziy server", "Rejalashtirilgan"],
            ["To‘lov", "Xarid oqimini yopish", "Rejalashtirilgan"],
            ["Fayl ombori", "PDF, rasm, yuz", "Rejalashtirilgan"],
        ],
    )

    add_heading(doc, "3. Funksional talablar", 1)
    add_heading(doc, "3.1. Foydalanuvchi moduli", 2)
    add_table(
        doc,
        ["ID", "Talab", "Holat"],
        [
            ["F-01", "Hisobsiz katalog / zal / yangilik ko‘rish", "Bajarilgan"],
            ["F-02", "Profil: yuz + tiriklik, karta", "Bajarilgan"],
            ["F-03", "Kitob bron / o‘qish / xarid so‘rovi", "Bajarilgan (to‘lovsiz)"],
            ["F-04", "Zal: 1–2 soat, status, QR, jihoz", "Bajarilgan"],
            ["F-05", "Jamiyat: lenta, like, izoh, PDF→chat", "Bajarilgan"],
            ["F-06", "Profil grid + post yaratish", "Bajarilgan"],
            ["F-07", "DM / bildirishnoma", "Bajarilgan (lokal)"],
            ["F-08", "Ball: bron / tashrif / xarid", "Bajarilgan (lokal)"],
        ],
    )

    add_heading(doc, "3.2. Superadmin moduli", 2)
    add_table(
        doc,
        ["ID", "Talab", "Holat"],
        [
            ["A-01", "Dashboard", "Bajarilgan"],
            ["A-02", "Foydalanuvchilar, detail, chat", "Bajarilgan"],
            ["A-03", "Postlar moderatsiyasi", "Bajarilgan"],
            ["A-04", "Fond CRUD + media + sahifalash", "Bajarilgan"],
            ["A-05", "Ruxsatlar grid", "Bajarilgan"],
            ["A-06", "Zallar boshqaruvi", "Bajarilgan"],
            ["A-07", "Yangiliklar / murojaatlar", "Bajarilgan"],
            ["A-08", "Skaner (tashrif, tarix, qarz)", "Bajarilgan"],
            ["A-09", "Inventar + ARM-RES QR", "Bajarilgan"],
            ["A-10", "Sticky nav / rollar", "Bajarilgan"],
        ],
    )

    add_heading(doc, "3.3. Big BOS va production talablari", 2)
    add_table(
        doc,
        ["ID", "Talab", "Holat"],
        [
            ["B-01", "Xodimga superadmin huquqi", "Qisman"],
            ["B-02", "Xodim CRUD + audit log", "Keyingi bosqich"],
            ["P-01", "Markaziy API + DB", "Keyingi"],
            ["P-02", "Xavfsiz auth (hash, JWT/session)", "Keyingi"],
            ["P-03", "Object storage", "Keyingi"],
            ["P-04", "To‘lov gateway", "Keyingi"],
            ["P-05", "Real-time chat / push", "Keyingi"],
            ["P-06", "Backup / monitoring / HTTPS", "Keyingi"],
            ["P-07", "E2E / xavfsizlik testi", "Keyingi"],
            ["P-08", "Web ↔ mobil yagona sync", "Keyingi"],
        ],
    )

    add_heading(doc, "4. Nofunksional talablar", 1)
    add_table(
        doc,
        ["#", "Talab", "Hozir", "Maqsad"],
        [
            ["N-1", "Ma’lumot saqlanishi", "Qurilma xotirasi", "Server DB + backup"],
            ["N-2", "Ko‘p qurilma", "Sinxron emas", "Bitta account — hammasi"],
            ["N-3", "Xavfsizlik", "Demo parol", "Hash, HTTPS, RBAC"],
            ["N-4", "Ishonchlilik", "Brauzer tozalasa yo‘qoladi", "99%+ uptime"],
            ["N-5", "Maxfiylik", "Yuz lokal", "Siyosat + shifr"],
            ["N-6", "Tezlik", "Lokal — tez", "API p95 < 300–500 ms"],
            ["N-7", "Mobil", "Chrome / Flutter web", "Play / App Store"],
        ],
    )

    add_heading(doc, "5. Texnik stek", 1)
    add_table(
        doc,
        ["Qatlam", "Texnologiya"],
        [
            ["Web", "React 19, TypeScript, Vite"],
            ["User / Admin mobil", "Flutter (go_router, provider)"],
            ["Umumiy ma’lumot", "shared/geo.json"],
            ["Hozirgi saqlash", "localStorage / SharedPreferences"],
            ["QR", "Tashqi QR API + lokal kodlar"],
            ["Yuz tekshiruvi", "MediaPipe (web)"],
        ],
    )

    add_heading(doc, "6. Biznes-oqim", 1)
    add_para(
        doc,
        "Mehmon → katalog/zal ko‘radi → Profil (yuz tekshiruvi) → Karta → "
        "Bron / o‘qish / xarid so‘rovi → Superadmin «Ruxsatlar» → Tasdiq → "
        "Xizmat ochiladi → Skaner / ball (bron, tashrif, xarid).",
    )

    add_heading(doc, "7. Zaifliklar reestri", 1)
    add_para(doc, "7.1. Kritik", bold=True, color=GREEN)
    add_table(
        doc,
        ["Kod", "Zaiflik", "Ta’sir", "Tuzatish"],
        [
            [
                "Z-01",
                "Backend yo‘q (localStorage)",
                "Ma’lumot yo‘qoladi, sync yo‘q",
                "API + Postgres",
            ],
            [
                "Z-02",
                "Demo login/parollar UI da",
                "Xavfsizlik past",
                "Hash, rate-limit, demo olib tashlash",
            ],
            [
                "Z-03",
                "Client-side auth gate",
                "Server tekshiruvisiz kirish xavfi",
                "JWT/cookie, server RBAC",
            ],
        ],
    )
    add_para(doc, "7.2. Yuqori", bold=True, color=GREEN)
    add_table(
        doc,
        ["Kod", "Zaiflik", "Tuzatish"],
        [
            ["Z-04", "Fayl ombori yo‘q", "S3-compatible storage"],
            ["Z-05", "To‘lov yo‘q", "To‘lov provideri + webhook"],
            ["Z-06", "QR tashqi API bog‘liqligi", "Lokal QR generatsiya"],
            ["Z-07", "Yuz ma’lumoti qurilmada", "Shifr + server policy"],
        ],
    )
    add_para(doc, "7.3. O‘rta / UX", bold=True, color=GREEN)
    add_table(
        doc,
        ["Kod", "Zaiflik", "Tuzatish"],
        [
            ["Z-08", "Web ↔ Flutter store farqi", "Yagona API schema"],
            ["Z-09", "Ba’zi aksiya faqat snackbar", "Haqiqiy persist"],
            ["Z-10", "Big BOS audit yo‘q", "Audit log"],
            ["Z-11", "Test coverage past", "Unit + E2E"],
            ["Z-12", "Monitoring yo‘q", "Sentry / ekvivalent"],
        ],
    )

    add_heading(doc, "8. Tuzatish yo‘l xaritasi (sprintlar)", 1)
    for title_s, body in [
        (
            "Sprint A — Backend yadro",
            "API (auth, users, books, halls, posts, access, visits, inventory); "
            "Postgres schema; web va Flutter ni API ga ulash.",
        ),
        (
            "Sprint B — Xavfsizlik",
            "Parol hash, session/JWT, RBAC; demo credentiallarni olib tashlash; "
            "shaxsiy ma’lumot siyosati.",
        ),
        (
            "Sprint C — Media va to‘lov",
            "Object storage; lokal QR; to‘lov + chek.",
        ),
        (
            "Sprint D — Operatsiya",
            "Audit log, monitoring, backup, HTTPS deploy; E2E oqimlar.",
        ),
        (
            "Sprint E — Mahsulot silliqlash",
            "Qadash, Big BOS CRUD, UX polish, store release.",
        ),
    ]:
        add_para(doc, title_s, bold=True, color=GREEN, space_after=2)
        add_para(doc, body)

    add_heading(doc, "9. Qabul mezonlari (production)", 1)
    for i, item in enumerate(
        [
            "Barcha kritik ma’lumot serverda saqlanadi va backup bor.",
            "Auth serverda tekshiriladi; demo parol yo‘q.",
            "Rollar (user / librarian / superadmin / boss) API da ishlaydi.",
            "Fayllar object storageda.",
            "Asosiy oqimlar E2E dan o‘tgan.",
            "HTTPS va monitoring yoqilgan.",
        ],
        start=1,
    ):
        p = doc.add_paragraph(style="List Number")
        run = p.add_run(item)
        set_run_font(run, size=11, color=MUTED)

    add_heading(doc, "10. Ishga tushirish (prototip)", 1)
    add_table(
        doc,
        ["Servis", "Manzil"],
        [
            ["Web", "http://127.0.0.1:5173"],
            ["Superadmin web", "http://127.0.0.1:5173/boshqaruv"],
            ["Big BOS", "http://127.0.0.1:5173/big-bos"],
            ["User Flutter", "http://127.0.0.1:5180"],
            ["Admin Flutter", "http://127.0.0.1:5181"],
        ],
    )
    add_para(
        doc,
        "Demo (faqat sinov, productionda o‘chiriladi): superadmin / ArmAdmin2026; "
        "boss / BigBos2026.",
        size=10,
    )

    add_heading(doc, "11. Xulosa", 1)
    add_para(
        doc,
        "JPI ARM — ishlaydigan MVP: uch mijoz va asosiy ARM oqimlari tayyor. "
        "Asosiy zaiflik — infratuzilma va xavfsizlik qatlami (backend, auth, storage, to‘lov). "
        "Keyingi missiya: Sprint A–B ni birinchi navbatda yopish.",
    )

    footer = doc.add_paragraph()
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = footer.add_run("— JPI ARM · Texnik vazifa · 2026 —")
    set_run_font(r, size=9, color=GOLD)

    doc.save(OUT_DOCX)
    print(f"DOCX: {OUT_DOCX}")


def make_banner(path: Path, title: str, subtitle: str, bg_img: Path | None = None):
    w, h = 1920, 1080
    if bg_img and bg_img.exists():
        base = Image.open(bg_img).convert("RGB").resize((w, h))
    else:
        base = Image.new("RGB", (w, h), (27, 63, 52))
    overlay = Image.new("RGBA", (w, h), (27, 63, 52, 170))
    base = base.convert("RGBA")
    base = Image.alpha_composite(base, overlay)
    draw = ImageDraw.Draw(base)
    try:
        font_lg = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 72)
        font_sm = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 36)
        font_xs = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 24)
    except OSError:
        font_lg = font_sm = font_xs = ImageFont.load_default()
    draw.rectangle([0, 0, 18, h], fill=(141, 100, 24, 255))
    draw.text((80, 360), title, font=font_lg, fill=(255, 250, 242, 255))
    draw.text((80, 470), subtitle, font=font_sm, fill=(243, 236, 223, 230))
    draw.text((80, 980), "Jizzax politexnika instituti · ARM", font=font_xs, fill=(196, 163, 90, 255))
    base.convert("RGB").save(path, quality=92)


def set_slide_bg(slide, color: PptRGB):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_text_box(slide, left, top, width, height, text, *, size=18, bold=False, color=P_GREEN, align=PP_ALIGN.LEFT):
    box = slide.shapes.add_textbox(left, top, width, height)
    tf = box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = PptPt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    run.font.name = "Calibri"
    return box


def add_bullets(slide, left, top, width, height, items, *, size=18, color=P_MUTED):
    box = slide.shapes.add_textbox(left, top, width, height)
    tf = box.text_frame
    tf.word_wrap = True
    for i, item in enumerate(items):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = item
        p.level = 0
        p.font.size = PptPt(size)
        p.font.color.rgb = color
        p.font.name = "Calibri"
        p.space_after = PptPt(10)
    return box


def picture_fit(slide, path: Path, left, top, width, height):
    if not path.exists():
        return None
    return slide.shapes.add_picture(str(path), left, top, width=width, height=height)


def build_pptx():
    # Pre-render banners
    make_banner(
        ASSETS / "banner-title.jpg",
        "JPI ARM",
        "Axborot resurs markazi — raqamli platforma",
        ASSETS / "hero-library.jpg",
    )
    make_banner(
        ASSETS / "banner-end.jpg",
        "Rahmat!",
        "Savollarga ochiqmiz · Keyingi qadam — production",
        ASSETS / "campus.jpg",
    )
    make_banner(
        ASSETS / "banner-risk.jpg",
        "Zaifliklar",
        "Ochiq tahlil · Aniq tuzatish rejasi",
        ASSETS / "digital.jpg",
    )

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]

    # 1 Title
    s = prs.slides.add_slide(blank)
    picture_fit(s, ASSETS / "banner-title.jpg", 0, 0, prs.slide_width, prs.slide_height)

    # 2 Muammo
    s = prs.slides.add_slide(blank)
    set_slide_bg(s, P_CREAM)
    picture_fit(s, ASSETS / "reading.jpg", Inches(7.2), Inches(0), Inches(6.2), Inches(7.5))
    add_text_box(s, Inches(0.6), Inches(0.5), Inches(6), Inches(0.4), "MUAMMO", size=14, bold=True, color=P_GOLD)
    add_text_box(s, Inches(0.6), Inches(1.0), Inches(6.2), Inches(1.2), "Bugungi holat noqulay", size=32, bold=True, color=P_GREEN)
    add_bullets(
        s,
        Inches(0.6),
        Inches(2.4),
        Inches(6),
        Inches(4),
        [
            "• Kitob, zal, tashrif — turli kanallarda",
            "• Admin tasdiqi va talaba so‘rovi ajralgan",
            "• Inventar / QR nazorati qo‘lda",
            "• Natija: kechikish va past shaffoflik",
        ],
        size=20,
    )

    # 3 Yechim
    s = prs.slides.add_slide(blank)
    set_slide_bg(s, P_CARD)
    add_text_box(s, Inches(0.6), Inches(0.4), Inches(12), Inches(0.4), "YECHIM", size=14, bold=True, color=P_GOLD)
    add_text_box(s, Inches(0.6), Inches(0.85), Inches(12), Inches(0.8), "Bitta mantiq — uch mijoz", size=30, bold=True, color=P_GREEN)
    cards = [
        ("Web", "Talaba / mehmon", ":5173", ASSETS / "campus.jpg"),
        ("User Flutter", "Mobil ilova", ":5180", ASSETS / "students.jpg"),
        ("Superadmin", "Kutubxonachi", "/boshqaruv + :5181", ASSETS / "books.jpg"),
    ]
    for i, (title, who, addr, img) in enumerate(cards):
        left = Inches(0.6 + i * 4.15)
        top = Inches(2.0)
        picture_fit(s, img, left, top, Inches(3.9), Inches(2.6))
        # dark bar under image area via text boxes
        add_text_box(s, left, Inches(4.75), Inches(3.9), Inches(0.45), title, size=20, bold=True, color=P_GREEN)
        add_text_box(s, left, Inches(5.2), Inches(3.9), Inches(0.4), who, size=14, color=P_MUTED)
        add_text_box(s, left, Inches(5.55), Inches(3.9), Inches(0.4), addr, size=13, bold=True, color=P_GOLD)

    # 4 Foydalanuvchi
    s = prs.slides.add_slide(blank)
    set_slide_bg(s, P_CREAM)
    picture_fit(s, ASSETS / "students.jpg", Inches(0), Inches(0), Inches(5.8), Inches(7.5))
    add_text_box(s, Inches(6.2), Inches(0.5), Inches(6.5), Inches(0.4), "FOYDALANUVCHI", size=14, bold=True, color=P_GOLD)
    add_text_box(s, Inches(6.2), Inches(1.0), Inches(6.5), Inches(1), "Nima qila oladi", size=30, bold=True, color=P_GREEN)
    add_bullets(
        s,
        Inches(6.2),
        Inches(2.3),
        Inches(6.5),
        Inches(4.5),
        [
            "• Fond katalogi (elektron / bosma)",
            "• Zal bron: 1–2 soat, yashil/qizil, QR",
            "• Jamiyat: lenta, like, izoh, PDF→chat",
            "• Profil: yuz tekshiruvi, postlar",
            "• Yangilik, murojaat, bildirishnoma",
            "• Ball: bron, tashrif, xarid",
        ],
        size=19,
    )

    # 5 Superadmin
    s = prs.slides.add_slide(blank)
    set_slide_bg(s, P_CARD)
    picture_fit(s, ASSETS / "books.jpg", Inches(7.4), Inches(0), Inches(6), Inches(7.5))
    add_text_box(s, Inches(0.6), Inches(0.5), Inches(6.5), Inches(0.4), "SUPERADMIN", size=14, bold=True, color=P_GOLD)
    add_text_box(s, Inches(0.6), Inches(1.0), Inches(6.5), Inches(1), "Boshqaruv paneli", size=30, bold=True, color=P_GREEN)
    add_bullets(
        s,
        Inches(0.6),
        Inches(2.3),
        Inches(6.5),
        Inches(4.5),
        [
            "• Foydalanuvchilar, postlar, fond",
            "• Ruxsatlar grid (tasdiq / rad)",
            "• Zallar, yangiliklar, murojaatlar",
            "• Skaner: tashrif, tarix, qarzdorlik",
            "• Inventar: ARM-RES QR, joylashuv",
            "• Big BOS: xodim huquqlari",
        ],
        size=19,
    )

    # 6 Oqim
    s = prs.slides.add_slide(blank)
    set_slide_bg(s, P_GREEN)
    add_text_box(s, Inches(0.7), Inches(0.5), Inches(12), Inches(0.4), "BIZNES-OQIM", size=14, bold=True, color=P_GOLD)
    add_text_box(s, Inches(0.7), Inches(1.0), Inches(12), Inches(0.8), "Qanday ishlaydi", size=32, bold=True, color=P_WHITE)
    steps = [
        ("1", "Ko‘rish"),
        ("2", "Profil"),
        ("3", "So‘rov"),
        ("4", "Tasdiq"),
        ("5", "Xizmat"),
        ("6", "Skaner"),
    ]
    for i, (num, label) in enumerate(steps):
        left = Inches(0.7 + i * 2.05)
        shape = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, Inches(3.0), Inches(1.85), Inches(1.85))
        shape.fill.solid()
        shape.fill.fore_color.rgb = PptRGB(0x24, 0x52, 0x44)
        shape.line.fill.background()
        add_text_box(s, left, Inches(3.25), Inches(1.85), Inches(0.5), num, size=28, bold=True, color=P_GOLD, align=PP_ALIGN.CENTER)
        add_text_box(s, left, Inches(3.9), Inches(1.85), Inches(0.6), label, size=16, bold=True, color=P_WHITE, align=PP_ALIGN.CENTER)
    add_text_box(
        s,
        Inches(0.7),
        Inches(5.4),
        Inches(12),
        Inches(1),
        "Mehmon katalogni ko‘radi → profil ochiladi → admin ruxsat beradi → xizmat ochiladi",
        size=16,
        color=P_CREAM,
    )

    # 7 MVP
    s = prs.slides.add_slide(blank)
    set_slide_bg(s, P_CREAM)
    picture_fit(s, ASSETS / "digital.jpg", Inches(0), Inches(3.6), Inches(13.333), Inches(3.9))
    add_text_box(s, Inches(0.6), Inches(0.4), Inches(12), Inches(0.4), "MVP HOLATI", size=14, bold=True, color=P_GOLD)
    add_text_box(s, Inches(0.6), Inches(0.9), Inches(12), Inches(0.7), "Nima tayyor", size=30, bold=True, color=P_GREEN)
    cols = [
        ["✓ Uch ilova ishlaydi", "✓ Fond–ruxsat–zal zanjiri"],
        ["✓ Jamiyat + profil UX", "✓ Skaner va inventar"],
        ["✓ Demo loginlar", "✓ Admin Flutter mirror"],
    ]
    for i, col in enumerate(cols):
        left = Inches(0.6 + i * 4.15)
        add_bullets(s, left, Inches(1.8), Inches(3.9), Inches(1.6), [f"  {x}" for x in col], size=18, color=P_GREEN)

    # 8 Zaifliklar
    s = prs.slides.add_slide(blank)
    picture_fit(s, ASSETS / "banner-risk.jpg", 0, 0, prs.slide_width, prs.slide_height)
    # content cards on dark
    risks = [
        ("Z-01", "Backend yo‘q", "Ma’lumot yo‘qoladi"),
        ("Z-02", "Demo parollar", "Xavfsizlik past"),
        ("Z-04", "Fayl ombori yo‘q", "Media barqaror emas"),
        ("Z-05", "To‘lov yo‘q", "Xarid yopilmagan"),
    ]
    for i, (code, title, desc) in enumerate(risks):
        left = Inches(0.6 + (i % 4) * 3.15)
        top = Inches(3.3)
        shape = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, Inches(3.0), Inches(2.4))
        shape.fill.solid()
        shape.fill.fore_color.rgb = PptRGB(0xFF, 0xFA, 0xF2)
        shape.line.fill.background()
        add_text_box(s, left + Inches(0.15), top + Inches(0.25), Inches(2.7), Inches(0.4), code, size=14, bold=True, color=P_GOLD)
        add_text_box(s, left + Inches(0.15), top + Inches(0.75), Inches(2.7), Inches(0.7), title, size=18, bold=True, color=P_GREEN)
        add_text_box(s, left + Inches(0.15), top + Inches(1.5), Inches(2.7), Inches(0.6), desc, size=14, color=P_MUTED)

    # 9 Sprintlar
    s = prs.slides.add_slide(blank)
    set_slide_bg(s, P_CARD)
    add_text_box(s, Inches(0.6), Inches(0.4), Inches(12), Inches(0.4), "TEXNIK VAZIFA", size=14, bold=True, color=P_GOLD)
    add_text_box(s, Inches(0.6), Inches(0.9), Inches(12), Inches(0.7), "Keyingi sprintlar", size=30, bold=True, color=P_GREEN)
    sprints = [
        ("A", "Backend", "API + Postgres"),
        ("B", "Xavfsizlik", "Auth + RBAC"),
        ("C", "Media / to‘lov", "Storage + pay"),
        ("D", "Operatsiya", "Deploy + E2E"),
        ("E", "Silliqlash", "UX + Big BOS"),
    ]
    for i, (letter, title, desc) in enumerate(sprints):
        left = Inches(0.55 + i * 2.5)
        shape = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, Inches(2.2), Inches(2.35), Inches(3.8))
        shape.fill.solid()
        shape.fill.fore_color.rgb = P_GREEN if i % 2 == 0 else PptRGB(0x24, 0x52, 0x44)
        shape.line.fill.background()
        add_text_box(s, left, Inches(2.5), Inches(2.35), Inches(0.6), letter, size=36, bold=True, color=P_GOLD, align=PP_ALIGN.CENTER)
        add_text_box(s, left + Inches(0.1), Inches(3.4), Inches(2.15), Inches(0.8), title, size=18, bold=True, color=P_WHITE, align=PP_ALIGN.CENTER)
        add_text_box(s, left + Inches(0.1), Inches(4.3), Inches(2.15), Inches(1), desc, size=14, color=P_CREAM, align=PP_ALIGN.CENTER)

    # 10 Stek
    s = prs.slides.add_slide(blank)
    set_slide_bg(s, P_CREAM)
    picture_fit(s, ASSETS / "hero-library.jpg", Inches(7.3), Inches(1.5), Inches(5.5), Inches(4.5))
    add_text_box(s, Inches(0.6), Inches(0.5), Inches(6.5), Inches(0.4), "TEXNOLOGIYA", size=14, bold=True, color=P_GOLD)
    add_text_box(s, Inches(0.6), Inches(1.0), Inches(6.5), Inches(0.8), "Texnik stek", size=30, bold=True, color=P_GREEN)
    add_bullets(
        s,
        Inches(0.6),
        Inches(2.1),
        Inches(6.5),
        Inches(4.5),
        [
            "• Web: React 19 + TypeScript + Vite",
            "• Mobil: Flutter (user + admin)",
            "• Hozir: localStorage / SharedPreferences",
            "• Yuz: MediaPipe · QR: kod + API",
            "• Keyingi: Postgres + API + storage",
        ],
        size=18,
    )

    # 11 Chaqiriq / end
    s = prs.slides.add_slide(blank)
    picture_fit(s, ASSETS / "banner-end.jpg", 0, 0, prs.slide_width, prs.slide_height)
    add_text_box(
        s,
        Inches(0.8),
        Inches(5.5),
        Inches(11.5),
        Inches(0.8),
        "Kerak: server / domen · muddat · mas’ul tasdig‘i",
        size=18,
        bold=True,
        color=P_CREAM,
    )

    prs.save(OUT_PPTX)
    print(f"PPTX: {OUT_PPTX}")


if __name__ == "__main__":
    build_docx()
    build_pptx()
    print("Done.")
