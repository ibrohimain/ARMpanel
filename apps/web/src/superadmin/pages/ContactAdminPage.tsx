import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fullUserName } from '../adminStore.ts'
import { useAdmin } from '../AdminContext.tsx'

const kindLabel: Record<string, string> = {
  hall: 'Zal / joy',
  science: 'Ilmiy / adabiyot',
  contact: 'Murojaat / fond',
  purchase: 'Xarid',
  other: 'Boshqa',
}

export function ContactAdminPage() {
  const { state, sendMessage, setThreadStatus, updateRequest, ensureUserThread } = useAdmin()
  const [threadId, setThreadId] = useState(state.threads[0]?.id ?? '')
  const [selectedReqId, setSelectedReqId] = useState(state.requests[0]?.id ?? '')
  const [text, setText] = useState('')
  const [adminNote, setAdminNote] = useState('')

  const thread = state.threads.find((item) => item.id === threadId) ?? state.threads[0]
  const user = state.users.find((item) => item.id === thread?.userId)
  const selectedReq = state.requests.find((item) => item.id === selectedReqId) ?? state.requests[0]
  const reqUser = state.users.find((item) => item.id === selectedReq?.userId)
  const messages = useMemo(
    () => state.messages.filter((item) => item.threadId === thread?.id),
    [state.messages, thread?.id],
  )

  function openCollab(userId: string, subject: string) {
    const th = ensureUserThread(userId, subject)
    setThreadId(th.id)
    updateRequest(selectedReq?.id ?? '', { collabOpen: true, status: 'in_progress' })
  }

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Murojaatlar</p>
          <h1>So‘rovlar va hamkorlik</h1>
        </div>
        <p className="admin-sub">
          Har bir so‘rov to‘liq ma’lumot bilan. Superadmin bilan chat orqali birga amalga oshiriladi.
        </p>
      </header>

      <div className="admin-grid-2">
        <section className="admin-panel">
          <h2>Foydalanuvchi so‘rovlari</h2>
          <div className="req-grid">
            {state.requests.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`req-card ${selectedReq?.id === item.id ? 'is-active' : ''}`}
                onClick={() => {
                  setSelectedReqId(item.id)
                  setAdminNote(item.adminNote ?? '')
                }}
              >
                <strong>{item.title}</strong>
                <p>
                  {kindLabel[item.kind] ?? item.kind} · {item.status}
                </p>
                <p>{item.userName}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="admin-panel">
          <h2>Suhbatlar</h2>
          <ul className="admin-people">
            {state.threads.map((item) => {
              const person = state.users.find((u) => u.id === item.userId)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={thread?.id === item.id ? 'is-active' : undefined}
                    onClick={() => setThreadId(item.id)}
                  >
                    <strong>{item.subject}</strong>
                    <span>
                      {person ? fullUserName(person) : item.userId} · {item.status}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      {selectedReq ? (
        <section className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <p className="kicker">So‘rov tafsiloti</p>
              <h2>{selectedReq.title}</h2>
            </div>
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => updateRequest(selectedReq.id, { status: 'in_progress', collabOpen: true })}
              >
                Jarayonda
              </button>
              <button
                type="button"
                className="btn btn-pine"
                onClick={() => updateRequest(selectedReq.id, { status: 'done' })}
              >
                Bajarildi
              </button>
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => openCollab(selectedReq.userId, `So‘rov · ${selectedReq.title}`)}
              >
                Hamkorlik chat
              </button>
              {reqUser ? (
                <Link className="btn btn-ghost" to={`/boshqaruv/foydalanuvchilar/${reqUser.id}`}>
                  Profil
                </Link>
              ) : null}
            </div>
          </div>
          <dl className="facts">
            <div>
              <dt>Foydalanuvchi</dt>
              <dd>{selectedReq.userName}</dd>
            </div>
            <div>
              <dt>Karta</dt>
              <dd>{selectedReq.cardNumber || reqUser?.cardNumber || '—'}</dd>
            </div>
            <div>
              <dt>Telefon</dt>
              <dd>{selectedReq.phone || reqUser?.phone || '—'}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{selectedReq.email || reqUser?.email || '—'}</dd>
            </div>
            <div>
              <dt>Hudud</dt>
              <dd>{selectedReq.region || (reqUser ? `${reqUser.region}, ${reqUser.district}` : '—')}</dd>
            </div>
            <div>
              <dt>Tur</dt>
              <dd>{kindLabel[selectedReq.kind] ?? selectedReq.kind}</dd>
            </div>
            <div>
              <dt>Holat</dt>
              <dd>{selectedReq.status}</dd>
            </div>
            <div>
              <dt>Sana</dt>
              <dd>{new Date(selectedReq.createdAt).toLocaleString('uz-UZ')}</dd>
            </div>
          </dl>
          <p>
            <strong>So‘rov matni:</strong> {selectedReq.detail}
          </p>
          <label className="field">
            <span>Admin izohi / reja</span>
            <textarea
              rows={2}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Hamkorlikda nima qilinadi..."
            />
          </label>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => updateRequest(selectedReq.id, { adminNote, collabOpen: true })}
          >
            Izohni saqlash
          </button>
        </section>
      ) : null}

      {thread ? (
        <section className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>{thread.subject}</h2>
              <p className="meta">
                <span>{user ? fullUserName(user) : thread.userId}</span>
                <span>{thread.status}</span>
              </p>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setThreadStatus(thread.id, 'pending')}>
                Kutilmoqda
              </button>
              <button type="button" className="btn btn-pine" onClick={() => setThreadStatus(thread.id, 'closed')}>
                Yopish
              </button>
            </div>
          </div>
          <div className="admin-chat tall">
            {messages.map((item) => (
              <p key={item.id} className={item.from === 'admin' ? 'from-admin' : 'from-user'}>
                <strong>{item.from === 'admin' ? 'Admin' : 'User'}</strong>
                {item.text}
              </p>
            ))}
          </div>
          <form
            className="admin-chat-form"
            onSubmit={(event) => {
              event.preventDefault()
              sendMessage(thread.id, text)
              setText('')
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Hamkorlik xabari / javob..."
            />
            <button className="btn btn-pine" type="submit">
              Yuborish
            </button>
          </form>
        </section>
      ) : null}
    </div>
  )
}
