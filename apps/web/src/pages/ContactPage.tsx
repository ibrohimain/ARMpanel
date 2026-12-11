import { useEffect, useState, type FormEvent } from 'react'
import { Honeypot } from '../components/Honeypot.tsx'
import { useSession } from '../lib/session.tsx'
import { usePageTitle } from '../lib/title.ts'

type Msg = { id: string; from: 'user' | 'admin' | 'ai'; text: string; at: string }

const THREAD_KEY = 'jpi-arm-user-threads'

function loadThread(userId: string): Msg[] {
  try {
    const raw = localStorage.getItem(THREAD_KEY)
    if (!raw) return []
    const map = JSON.parse(raw) as Record<string, Msg[]>
    return map[userId] ?? []
  } catch {
    return []
  }
}

function saveThread(userId: string, messages: Msg[]) {
  try {
    const raw = localStorage.getItem(THREAD_KEY)
    const map = raw ? (JSON.parse(raw) as Record<string, Msg[]>) : {}
    map[userId] = messages.slice(-80)
    localStorage.setItem(THREAD_KEY, JSON.stringify(map))
  } catch {
    // ignore
  }
}

function aiHelp(text: string) {
  const q = text.toLowerCase()
  if (q.includes('zal') || q.includes('o‘rin') || q.includes('orin')) {
    return 'Zallar sahifasidan bo‘sh o‘rinni bron qiling. Kartangizda zal yozuvi avtomatik paydo bo‘ladi.'
  }
  if (q.includes('kitob') || q.includes('bron')) {
    return 'Fonddan nashrni oching: elektron tekin — o‘qish; bosma tekin — bron; pullik — savat/buyurtma.'
  }
  return 'Savolingiz qabul qilindi. AI qisqa yo‘l-yo‘riq beradi; adminlar shu chatda javob qaytaradi.'
}

export function ContactPage() {
  usePageTitle('Murojaat')
  const { profile, requestAccess, addRequest } = useSession()
  const [sent, setSent] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([])
  const [text, setText] = useState('')

  useEffect(() => {
    if (profile) setMessages(loadThread(profile.id))
  }, [profile])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!requestAccess('Murojaat yuborish uchun tasdiqlangan profil kerak.')) return
    const data = new FormData(event.currentTarget)
    if (String(data.get('company') ?? '')) return
    addRequest({
      kind: 'contact',
      title: String(data.get('subject') ?? '').trim(),
      detail: String(data.get('message') ?? '').trim(),
    })
    setSent(true)
  }

  function sendChat(event: FormEvent) {
    event.preventDefault()
    if (!profile || !requestAccess('Chat uchun profil kerak.')) return
    const value = text.trim()
    if (!value) return
    const userMsg: Msg = { id: crypto.randomUUID(), from: 'user', text: value, at: new Date().toISOString() }
    const aiMsg: Msg = {
      id: crypto.randomUUID(),
      from: 'ai',
      text: aiHelp(value),
      at: new Date().toISOString(),
    }
    const next = [...messages, userMsg, aiMsg]
    setMessages(next)
    saveThread(profile.id, next)
    addRequest({ kind: 'contact', title: 'Chat murojaat', detail: value })
    setText('')
  }

  return (
    <div className="page contact-layout page-wide">
      <section>
        <p className="kicker">Aloqa</p>
        <h1>Murojaat</h1>
        <p className="lead">
          Har bir foydalanuvchi uchun alohida chat. Adminlar yordam beradi, AI esa tezkor maslahat beradi.
        </p>
        <dl className="facts">
          <div>
            <dt>Manzil</dt>
            <dd>Jizzax politexnika instituti kampusi, Jizzax shahri</dd>
          </div>
          <div>
            <dt>Kimlar uchun</dt>
            <dd>Talaba, tashqi mehmon va istalgan shaxs</dd>
          </div>
        </dl>

        <h2>Shaxsiy chat</h2>
        {!profile ? (
          <p className="empty">Chat uchun profil oching.</p>
        ) : (
          <>
            <div className="admin-chat tall">
              {messages.length === 0 ? <p className="hint">Hali xabar yo‘q. Savolingizni yozing.</p> : null}
              {messages.map((item) => (
                <p key={item.id} className={item.from === 'user' ? 'from-user' : 'from-admin'}>
                  <strong>{item.from === 'user' ? 'Siz' : item.from === 'ai' ? 'AI' : 'Admin'}</strong>
                  {item.text}
                </p>
              ))}
            </div>
            <form className="admin-chat-form" onSubmit={sendChat}>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Admin / AI ga yozing..." />
              <button className="btn btn-pine" type="submit">
                Yuborish
              </button>
            </form>
          </>
        )}
      </section>
      <section className="panel">
        <h2>Rasmiy xat</h2>
        {sent ? (
          <p className="status-ok" role="status">
            Xatingiz saqlandi. Profil va karta tarixida ko‘rinadi.
          </p>
        ) : (
          <form className="stack" method="post" action="/murojaat" onSubmit={onSubmit}>
            <Honeypot />
            {profile ? <p className="hint">Yuboruvchi: {profile.email}</p> : <p className="hint">Yuborishdan oldin profil so‘raladi.</p>}
            <div className="field">
              <label htmlFor="subject">Mavzu</label>
              <input id="subject" name="subject" required minLength={3} maxLength={120} />
            </div>
            <div className="field">
              <label htmlFor="message">Xabar</label>
              <textarea id="message" name="message" required minLength={10} maxLength={1200} rows={6} />
            </div>
            <button className="btn btn-gold" type="submit">
              Yuborish
            </button>
          </form>
        )}
      </section>
    </div>
  )
}