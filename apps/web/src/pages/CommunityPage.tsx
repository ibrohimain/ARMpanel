import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../lib/session.tsx'
import { canMessage, listDmPeers, unreadDmCount } from '../lib/dm.ts'
import {
  activitiesForFollowing,
  followerCount,
  followingCount,
  isFollowing,
  listMembers,
  postKindLabel,
  toggleFollow,
} from '../lib/social.ts'
import { prettyDate } from '../lib/format.ts'
import { usePageTitle } from '../lib/title.ts'

type Tab = 'feed' | 'people' | 'messages'

export function CommunityPage() {
  usePageTitle('Jamiyat / Hamjamiyat')
  const { profile } = useSession()
  const [tab, setTab] = useState<Tab>('feed')
  const [, bump] = useState(0)
  const members = listMembers().filter((item) => item.id !== profile?.id)
  const feed = activitiesForFollowing()
  const dmPeers = profile ? listDmPeers(profile.id) : []
  const unread = profile ? unreadDmCount(profile.id) : 0

  useEffect(() => {
    const refresh = () => bump((value) => value + 1)
    window.addEventListener('arm-social', refresh)
    window.addEventListener('arm-dm', refresh)
    window.addEventListener('arm-admin-sync', refresh)
    return () => {
      window.removeEventListener('arm-social', refresh)
      window.removeEventListener('arm-dm', refresh)
      window.removeEventListener('arm-admin-sync', refresh)
    }
  }, [])

  return (
    <div className="page page-wide community-page">
      <header className="section-head">
        <div>
          <p className="kicker">Jamiyat</p>
          <h1>Hamjamiyat</h1>
        </div>
      </header>
      <p className="lead">
        Foydalanuvchi profillari, obuna, xabarlar. Admin tasdiqlagan yangilik, e’lon va kitoblar rasmi,
        sarlavhasi, annotatsiyasi va muallif profili bilan chiqadi.
      </p>

      <div className="community-tabs" role="tablist">
        <button type="button" className={tab === 'feed' ? 'is-active' : ''} onClick={() => setTab('feed')}>
          Lenta
        </button>
        <button type="button" className={tab === 'people' ? 'is-active' : ''} onClick={() => setTab('people')}>
          A’zolar ({members.length})
        </button>
        <button type="button" className={tab === 'messages' ? 'is-active' : ''} onClick={() => setTab('messages')}>
          Xabarlar{unread ? ` (${unread})` : ''}
        </button>
      </div>

      {tab === 'feed' ? (
        <section className="community-feed">
          {feed.length === 0 ? (
            <p className="empty">Hali e’lon yo‘q. Obuna bo‘ling yoki admin nashrini kuting.</p>
          ) : (
            feed.map((item) => {
              const author = listMembers().find((member) => member.id === item.authorId)
              return (
                <article key={item.id} className="community-card">
                  {item.coverImage ? (
                    <img className="community-card-cover" src={item.coverImage} alt="" width={480} height={360} />
                  ) : (
                    <div className="community-card-cover" aria-hidden="true" />
                  )}
                  <div className="community-card-body">
                    <p className="kicker">{postKindLabel(item.kind)}</p>
                    <h2>{item.title}</h2>
                    <p className="community-annotation">{item.annotation || '\u00a0'}</p>
                    <p>{item.body}</p>
                    <div className="community-card-meta">
                      <Link className="community-author" to={`/foydalanuvchi/${item.authorId}`}>
                        {author?.faceImage ? <img src={author.faceImage} alt="" /> : <span>{author?.firstName.slice(0, 1) ?? '?'}</span>}
                        <span>
                          {author ? `${author.lastName} ${author.firstName}` : 'Muallif'}
                          <small>{author?.roleLabel ?? 'Profil'}</small>
                        </span>
                      </Link>
                      <time dateTime={item.createdAt}>{prettyDate(item.createdAt)}</time>
                    </div>
                    <div className="form-actions">
                      <Link className="btn btn-ghost" to={`/foydalanuvchi/${item.authorId}`}>
                        Profil
                      </Link>
                      {item.bookId ? (
                        <Link className="btn btn-pine" to={`/kutubxona/${item.bookId}`}>
                          Kitob
                        </Link>
                      ) : (
                        <span className="btn-slot" aria-hidden="true">
                          Kitob
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              )
            })
          )}
        </section>
      ) : null}

      {tab === 'people' ? (
        <div className="people-grid">
          {members.map((member) => {
            const following = isFollowing(member.id)
            const mayMessage = profile ? canMessage(profile.id, member.id) : false
            return (
              <article key={member.id} className="person-card">
                <div className="person-avatar" aria-hidden="true">
                  {member.faceImage ? <img src={member.faceImage} alt="" /> : member.firstName.slice(0, 1)}
                </div>
                <p className="kicker">{member.roleLabel}</p>
                <h2>
                  <Link to={`/foydalanuvchi/${member.id}`}>
                    {member.lastName} {member.firstName}
                  </Link>
                </h2>
                <p>{member.bio || member.roleLabel}</p>
                <p className="meta">
                  <span>{followerCount(member.id, profile?.id)} obunachi</span>
                  <span>{followingCount(member.id, profile?.id)} obuna</span>
                </p>
                {profile ? (
                  <div className="form-actions">
                    <button
                      type="button"
                      className={following ? 'btn btn-ghost' : 'btn btn-pine'}
                      onClick={() => {
                        toggleFollow(member, profile.id)
                        bump((value) => value + 1)
                      }}
                    >
                      {following ? 'Obunani bekor qilish' : 'Obuna bo‘lish'}
                    </button>
                    {mayMessage ? (
                      <Link className="btn btn-gold" to={`/xabar/${member.id}`}>
                        Xabar yozish
                      </Link>
                    ) : (
                      <span className="meta">Avval obuna bo‘ling</span>
                    )}
                  </div>
                ) : (
                  <Link className="btn btn-gold" to="/royxat">
                    Obuna uchun profil
                  </Link>
                )}
              </article>
            )
          })}
        </div>
      ) : null}

      {tab === 'messages' ? (
        <section className="community-messages">
          {!profile ? (
            <p className="empty">
              Xabarlar uchun <Link to="/royxat">profil</Link> kerak. Avval obuna, keyin yozishish.
            </p>
          ) : dmPeers.length === 0 ? (
            <p className="empty">Hali suhbat yo‘q. A’zolarga obuna bo‘lib xabar yozing.</p>
          ) : (
            <ul className="admin-list">
              {dmPeers.map(({ peerId, last }) => {
                const peer = listMembers().find((item) => item.id === peerId)
                return (
                  <li key={peerId}>
                    <Link to={`/xabar/${peerId}`}>
                      <strong>
                        {peer ? `${peer.lastName} ${peer.firstName}` : peerId}
                      </strong>
                      <p>{last.text}</p>
                      <time dateTime={last.createdAt}>{prettyDate(last.createdAt)}</time>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
          {profile ? (
            <p className="meta">Faqat obuna bo‘lgan foydalanuvchilarga xabar yoziladi.</p>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
