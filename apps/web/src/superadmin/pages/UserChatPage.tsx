import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fullUserName } from '../adminStore.ts'
import { useAdmin } from '../AdminContext.tsx'

export function UserChatPage() {
  const { userId = '' } = useParams()
  const { state, sendMessage, setThreadStatus, ensureUserThread } = useAdmin()
  const [text, setText] = useState('')
  const user = state.users.find((item) => item.id === userId)
  const thread = state.threads.find((item) => item.userId === userId)

  useEffect(() => {
    if (!user) return
    if (!state.threads.some((item) => item.userId === userId)) {
      ensureUserThread(userId, `Chat · ${fullUserName(user)}`)
    }
  }, [user, userId, state.threads, ensureUserThread])

  if (!user) {
    return (
      <div className="admin-page">
        <h1>Foydalanuvchi topilmadi</h1>
        <Link to="/boshqaruv/foydalanuvchilar">Orqaga</Link>
      </div>
    )
  }

  const messages = state.messages.filter((item) => item.threadId === thread?.id)

  function onSend(event: FormEvent) {
    event.preventDefault()
    if (!user) return
    const th = thread ?? ensureUserThread(userId, `Chat · ${fullUserName(user)}`)
    sendMessage(th.id, text)
    setText('')
  }

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Xabarlar</p>
          <h1>{fullUserName(user)} — chat</h1>
        </div>
        <div className="admin-table-actions">
          <Link className="btn btn-ghost" to={`/boshqaruv/foydalanuvchilar/${user.id}`}>
            Profil
          </Link>
          <Link className="btn btn-ghost" to="/boshqaruv/foydalanuvchilar">
            Ro‘yxat
          </Link>
          {thread ? (
            <button type="button" className="btn btn-ghost" onClick={() => setThreadStatus(thread.id, 'closed')}>
              Yopish
            </button>
          ) : null}
        </div>
      </header>

      <section className="admin-panel">
        <div className="admin-chat tall">
          {messages.length === 0 ? <p className="hint">Hali xabar yo‘q. Yozing.</p> : null}
          {messages.map((item) => (
            <p key={item.id} className={item.from === 'user' ? 'from-user' : 'from-admin'}>
              <strong>{item.from === 'user' ? 'User' : 'Admin'}</strong>
              <span>{item.text}</span>
            </p>
          ))}
        </div>
        <form className="admin-chat-form" onSubmit={onSend}>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Javob yozing..."
            required
            maxLength={1200}
          />
          <button className="btn btn-pine" type="submit">
            Yuborish
          </button>
        </form>
      </section>
    </div>
  )
}
