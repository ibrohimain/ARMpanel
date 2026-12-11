import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { canMessage, loadThread, markThreadRead, sendDm, type DmMessage } from '../lib/dm.ts'
import { fullName, prettyDate } from '../lib/format.ts'
import { useSession } from '../lib/session.tsx'
import { findMember, isFollowing, toggleFollow } from '../lib/social.ts'
import { usePageTitle } from '../lib/title.ts'

export function DmPage() {
  const { userId = '' } = useParams()
  const { profile, requestAccess } = useSession()
  const peer = findMember(userId)
  const [messages, setMessages] = useState<DmMessage[]>([])
  const [text, setText] = useState('')
  const [, bump] = useState(0)
  usePageTitle(peer ? `Xabar · ${peer.firstName}` : 'Xabar')

  useEffect(() => {
    if (!profile || !peer) return
    setMessages(loadThread(profile.id, peer.id))
    markThreadRead(profile.id, peer.id)
    const refresh = () => {
      setMessages(loadThread(profile.id, peer.id))
      bump((v) => v + 1)
    }
    window.addEventListener('arm-dm', refresh)
    window.addEventListener('arm-social', refresh)
    return () => {
      window.removeEventListener('arm-dm', refresh)
      window.removeEventListener('arm-social', refresh)
    }
  }, [profile, peer])

  if (!peer) {
    return (
      <div className="page">
        <h1>Foydalanuvchi topilmadi</h1>
        <Link to="/hamjamiyat">Jamiyatga qaytish</Link>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="page">
        <h1>Xabar yozish</h1>
        <p className="lead">Avval profil oching, keyin obuna bo‘lib yozing.</p>
        <Link
          className="btn btn-pine"
          to="/royxat"
          onClick={() => requestAccess('Xabar uchun profil kerak.')}
        >
          Profil ochish
        </Link>
      </div>
    )
  }

  const following = isFollowing(peer.id)
  const allowed = canMessage(profile.id, peer.id)

  function onSend(event: FormEvent) {
    event.preventDefault()
    if (!allowed) return
    const item = sendDm({
      fromId: profile!.id,
      toId: peer!.id,
      text,
      fromName: fullName(profile!),
    })
    if (item) {
      setText('')
      setMessages(loadThread(profile!.id, peer!.id))
    }
  }

  return (
    <div className="page dm-page">
      <header className="section-head">
        <div>
          <p className="kicker">Xabar</p>
          <h1>
            {peer.lastName} {peer.firstName}
          </h1>
        </div>
        <Link className="btn btn-ghost" to={`/foydalanuvchi/${peer.id}`}>
          Profil
        </Link>
      </header>

      {!following ? (
        <div className="band-lite">
          <p>Xabar yozish uchun avval obuna bo‘ling.</p>
          <button
            type="button"
            className="btn btn-pine"
            onClick={() => {
              toggleFollow(peer, profile.id)
              bump((v) => v + 1)
            }}
          >
            Obuna bo‘lish
          </button>
        </div>
      ) : null}

      <div className="admin-chat tall dm-chat">
        {messages.length === 0 ? <p className="hint">Hali xabar yo‘q.</p> : null}
        {messages.map((item) => (
          <div key={item.id} className={item.fromId === profile.id ? 'chat-bubble is-self' : 'chat-bubble'}>
            <p>{item.text}</p>
            <time dateTime={item.createdAt}>{prettyDate(item.createdAt)}</time>
          </div>
        ))}
      </div>

      {allowed ? (
        <form className="admin-chat-form" onSubmit={onSend}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Xabar yozing..."
            maxLength={1000}
            required
          />
          <button className="btn btn-pine" type="submit">
            Yuborish
          </button>
        </form>
      ) : (
        <p className="meta">Obuna bo‘lgach yozishingiz mumkin.</p>
      )}

      <p>
        <Link to="/hamjamiyat">← Jamiyat / Hamjamiyat</Link>
      </p>
    </div>
  )
}
