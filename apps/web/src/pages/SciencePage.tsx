import { useMemo, useState, type FormEvent } from 'react'
import { Honeypot } from '../components/Honeypot.tsx'
import { liveBooks, services } from '../data/content.ts'
import { useSession } from '../lib/session.tsx'
import { usePageTitle } from '../lib/title.ts'

type ChatMsg = { from: 'user' | 'ai' | 'admin'; text: string }

const seedVideos = [
  {
    id: 'v1',
    title: 'Adabiyot tanlash asoslari',
    url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    note: 'Kurs ishi uchun manba izlash',
  },
  {
    id: 'v2',
    title: 'Iqtibos va havola',
    url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    note: 'APA / ISO uslubiga kirish',
  },
  {
    id: 'v3',
    title: 'Xorijiy bazalar',
    url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    note: 'Google Scholar va ochiq arxivlar',
  },
]

function aiReply(text: string): string {
  const q = text.toLowerCase()
  const books = liveBooks()
  const hit = books.find(
    (book) =>
      q.includes(book.title.toLowerCase().slice(0, 8)) ||
      q.includes(book.field.toLowerCase()) ||
      book.authors.toLowerCase().split(' ').some((part) => part.length > 3 && q.includes(part)),
  )
  if (hit) {
    return `Tavsiya: «${hit.title}» (${hit.authors}, ${hit.year}). ${hit.summary} Fondda ${hit.access === 'free' ? 'tekin' : 'pullik'} · ${hit.format === 'print' ? 'bosma' : 'elektron'}.`
  }
  if (q.includes('iqtibos') || q.includes('citation')) {
    return 'Iqtibos uchun manbaning muallifi, yili, sahifasi va nashriyotini yozing. Admin video qo‘llanmalarida namuna bor.'
  }
  if (q.includes('bitiruv') || q.includes('kurs')) {
    return 'Kurs/bitiruv ishi uchun avval kalit so‘zlarni ajrating, keyin fond katalogidan 3–5 ta asosiy manba tanlang. Xodimlar bilan suhbat ochishingiz mumkin.'
  }
  return 'Mavzuni qisqa yozing (masalan: “elektrotexnika kitobi”). Men fonddan tavsiya beraman; chuqur yordam uchun adminlarga so‘rov yuboring.'
}

export function SciencePage() {
  usePageTitle("Ilmiy ko'mak")
  const { requestAccess, addRequest } = useSession()
  const [serviceId, setServiceId] = useState<string | null>(null)
  const [sent, setSent] = useState('')
  const [chat, setChat] = useState<ChatMsg[]>([
    { from: 'ai', text: 'Salom! Men ARM AI yordamchisiman. Mavzu yoki kitob sohasini yozing — tavsiya beraman.' },
  ])
  const [input, setInput] = useState('')
  const videos = useMemo(() => {
    try {
      const raw = localStorage.getItem('jpi-arm-admin-videos')
      if (!raw) return seedVideos
      const parsed = JSON.parse(raw) as typeof seedVideos
      return parsed.length ? parsed : seedVideos
    } catch {
      return seedVideos
    }
  }, [])

  function open(id: string, title: string) {
    if (!requestAccess(`${title} bo‘yicha so‘rov uchun tasdiqlangan profil kerak.`)) return
    setSent('')
    setServiceId(id)
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (String(data.get('company') ?? '')) return
    const service = services.find((item) => item.id === serviceId)
    if (!service) return
    addRequest({
      kind: 'science',
      title: service.title,
      detail: `${String(data.get('topic') ?? '').trim()} — ${String(data.get('message') ?? '').trim()}`,
    })
    setServiceId(null)
    setSent('So‘rov saqlandi. Adminlar panelida ko‘rinadi.')
  }

  function sendChat(event: FormEvent) {
    event.preventDefault()
    const text = input.trim()
    if (!text) return
    const reply = aiReply(text)
    setChat((current) => [...current, { from: 'user', text }, { from: 'ai', text: reply }])
    setInput('')
  }

  return (
    <div className="page page-wide">
      <header className="section-head">
        <div>
          <p className="kicker">Maslahat</p>
          <h1>Ilmiy ko‘mak</h1>
        </div>
      </header>
      <p className="lead">
        Adminlar va AI yordamchi kitob tanlashadi, suhbatlashadi, iqtibos va xorijiy bazalar bo‘yicha yo‘l-yo‘riq
        beradi. Video qo‘llanmalar superadmin tomonidan joylanadi.
      </p>

      <section className="admin-panel">
        <h2>AI yordamchi</h2>
        <div className="admin-chat tall">
          {chat.map((item, index) => (
            <p key={index} className={item.from === 'user' ? 'from-user' : 'from-admin'}>
              <strong>{item.from === 'user' ? 'Siz' : item.from === 'ai' ? 'AI' : 'Admin'}</strong>
              {item.text}
            </p>
          ))}
        </div>
        <form className="admin-chat-form" onSubmit={sendChat}>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Mavzu yoki savol..." />
          <button className="btn btn-pine" type="submit">
            Yuborish
          </button>
        </form>
      </section>

      <section>
        <h2>Video qo‘llanmalar</h2>
        <div className="video-grid">
          {videos.map((video) => (
            <article key={video.id} className="panel">
              <h3>{video.title}</h3>
              <p>{video.note}</p>
              <div className="video-frame">
                <iframe title={video.title} src={video.url} loading="lazy" allowFullScreen />
              </div>
            </article>
          ))}
        </div>
      </section>

      {sent ? (
        <p className="status-ok" role="status">
          {sent}
        </p>
      ) : null}
      <div className="service-list">
        {services.map((service) => (
          <article key={service.id} className="panel">
            <h2>{service.title}</h2>
            <p>{service.text}</p>
            <p className="meta">{service.forWhom}</p>
            {serviceId === service.id ? (
              <form className="stack" method="post" action="/ilmiy" onSubmit={onSubmit}>
                <Honeypot />
                <div className="field">
                  <label htmlFor="topic">Mavzu</label>
                  <input id="topic" name="topic" required minLength={3} maxLength={140} />
                </div>
                <div className="field">
                  <label htmlFor="message">Nima kerak</label>
                  <textarea id="message" name="message" required minLength={10} maxLength={800} rows={5} />
                </div>
                <div className="form-actions">
                  <button className="btn btn-gold" type="submit">
                    So‘rovni saqlash
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={() => setServiceId(null)}>
                    Bekor qilish
                  </button>
                </div>
              </form>
            ) : (
              <button type="button" className="btn btn-pine" onClick={() => open(service.id, service.title)}>
                Admin bilan so‘rov
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
