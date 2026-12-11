import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { InstitutionKind } from '../domain/types.ts'
import { canMessage } from '../lib/dm.ts'
import { groupPhone, prettyDate } from '../lib/format.ts'
import { useSession } from '../lib/session.tsx'
import {
  activitiesForAuthor,
  findMember,
  followerCount,
  followingCount,
  isFollowing,
  postKindLabel,
  toggleFollow,
} from '../lib/social.ts'
import { usePageTitle } from '../lib/title.ts'

const kindLabel: Record<InstitutionKind, string> = {
  maktab: 'Maktab',
  kollej: 'Kollej',
  institut: 'Institut',
  universitet: 'Universitet',
}

export function PublicProfilePage() {
  const { userId = '' } = useParams()
  const { profile } = useSession()
  const member = findMember(userId)
  const [, bump] = useState(0)
  usePageTitle(member ? `${member.lastName} ${member.firstName}` : 'Profil')

  if (!member) {
    return (
      <div className="page">
        <h1>Foydalanuvchi topilmadi</h1>
        <Link to="/hamjamiyat">Hamjamiyatga qaytish</Link>
      </div>
    )
  }

  const work =
    member.occupation === 'study'
      ? `${member.institutionKind ? kindLabel[member.institutionKind] : ''}, ${member.institutionName}, ${member.classOrGroup}`
      : member.occupation === 'work'
        ? `${member.position}, ${member.workplace}`
        : member.guestNote

  const following = isFollowing(member.id)
  const feed = activitiesForAuthor(member.id)
  const mayMessage = profile ? canMessage(profile.id, member.id) : false

  return (
    <div className="page page-wide profile-layout">
      <section className="portrait">
        {member.faceImage ? (
          <img src={member.faceImage} alt="" width={280} height={360} />
        ) : (
          <div className="avatar-fallback">{member.firstName.slice(0, 1)}</div>
        )}
        <p className="pill pill-free">{member.roleLabel}</p>
      </section>
      <section>
        <p className="kicker">{member.cardNumber}</p>
        <h1>
          {member.lastName} {member.firstName} {member.patronymic}
        </h1>
        <p className="lead">{member.bio}</p>
        <p className="meta">
          <span>{followerCount(member.id, profile?.id)} obunachi</span>
          <span>{followingCount(member.id, profile?.id)} obuna</span>
        </p>
        <dl className="facts">
          <div>
            <dt>Manzil</dt>
            <dd>
              {member.countryName}, {member.region}, {member.district}
            </dd>
          </div>
          <div>
            <dt>Telefon</dt>
            <dd>
              {member.dialCode} {groupPhone(member.phone, 'uz')}
            </dd>
          </div>
          <div>
            <dt>Pochta</dt>
            <dd>{member.email}</dd>
          </div>
          <div>
            <dt>Telegram</dt>
            <dd>{member.telegram}</dd>
          </div>
          <div>
            <dt>Mashg‘ulot</dt>
            <dd>{work}</dd>
          </div>
          <div>
            <dt>A’zo</dt>
            <dd>{prettyDate(member.createdAt)}</dd>
          </div>
        </dl>
        {profile && profile.id !== member.id ? (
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
              <span className="meta">Xabar uchun avval obuna bo‘ling</span>
            )}
          </div>
        ) : null}

        <h2>Yangiliklari / e’lonlari</h2>
        {feed.length === 0 ? (
          <p className="empty">Hozircha e’lon yo‘q.</p>
        ) : (
          <div className="community-feed community-feed-profile">
            {feed.map((item) => (
              <article key={item.id} className="community-card">
                {item.coverImage ? (
                  <img className="community-card-cover" src={item.coverImage} alt="" width={480} height={360} />
                ) : (
                  <div className="community-card-cover" aria-hidden="true" />
                )}
                <div className="community-card-body">
                  <p className="kicker">{postKindLabel(item.kind)}</p>
                  <h3>{item.title}</h3>
                  <p className="community-annotation">{item.annotation || '\u00a0'}</p>
                  <p>{item.body}</p>
                  <div className="community-card-meta">
                    <time dateTime={item.createdAt}>{prettyDate(item.createdAt)}</time>
                  </div>
                  <div className="form-actions">
                    <Link className="btn btn-ghost" to={`/foydalanuvchi/${member.id}`}>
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
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
