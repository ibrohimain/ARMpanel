import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { CardHistoryItem, InstitutionKind } from '../domain/types.ts'
import { useLiveArticles } from '../hooks/useAdminSync.ts'
import { loadVisits, scoreForUser } from '../lib/activity.ts'
import { historyLabel, loadCardHistory } from '../lib/cardHistory.ts'
import { loadReservations } from '../lib/commerce.ts'
import { fullName, groupPhone, prettyDate } from '../lib/format.ts'
import { useSession } from '../lib/session.tsx'
import {
  cardQrUrl,
  followerCount,
  followingCount,
  listMembers,
  loadActivities,
  loadFollowing,
  upsertDirectory,
} from '../lib/social.ts'
import { usePageTitle } from '../lib/title.ts'

const kindLabel: Record<InstitutionKind, string> = {
  maktab: 'Maktab',
  kollej: 'Kollej',
  institut: 'Institut',
  universitet: 'Universitet',
}

const requestLabel = {
  hall: 'Zal',
  science: 'Ilmiy ko‘mak',
  contact: 'Murojaat',
  purchase: 'Xarid',
} as const

export function ProfilePage() {
  usePageTitle('Profil')
  const { profile, requests, signOut } = useSession()
  const articles = useLiveArticles()
  const [leaving, setLeaving] = useState(false)
  const [, bump] = useState(0)
  const [history, setHistory] = useState<CardHistoryItem[]>([])

  useEffect(() => {
    if (profile) upsertDirectory(profile)
    const refresh = () => {
      bump((value) => value + 1)
      if (profile) setHistory(loadCardHistory(profile.id, profile.cardNumber))
    }
    refresh()
    window.addEventListener('arm-social', refresh)
    window.addEventListener('arm-card-history', refresh)
    window.addEventListener('arm-reservations', refresh)
    window.addEventListener('arm-visits', refresh)
    window.addEventListener('arm-points', refresh)
    return () => {
      window.removeEventListener('arm-social', refresh)
      window.removeEventListener('arm-card-history', refresh)
      window.removeEventListener('arm-reservations', refresh)
      window.removeEventListener('arm-visits', refresh)
      window.removeEventListener('arm-points', refresh)
    }
  }, [profile])

  if (!profile) {
    return (
      <div className="page">
        <p className="kicker">Profil</p>
        <h1>Hali profil yo‘q</h1>
        <p className="lead">Sahifalarni ko‘rish ochiq. Kitob va so‘rovlar uchun profil yarating.</p>
        <Link className="btn btn-gold" to="/royxat">
          Profil yaratish
        </Link>
      </div>
    )
  }

  const followingIds = loadFollowing()
  const followingPeople = listMembers().filter((item) => followingIds.includes(item.id))
  const reservations = loadReservations(profile.id)
  const visits = loadVisits(profile.id).slice(0, 8)
  const points = scoreForUser(profile.id)
  const inside = visits.find((item) => item.status === 'inside')
  const feed = loadActivities().slice(0, 6)

  return (
    <div className="page profile-layout">
      <section className="portrait">
        <img src={profile.faceImage} alt={`${fullName(profile)} yuz surati`} width={280} height={360} />
        <p className="pill pill-free">Yuz va tiriklik tasdiqlangan</p>
        <article className="e-card">
          <p className="kicker">Elektron karta</p>
          <strong>{profile.cardNumber}</strong>
          <img src={cardQrUrl(profile.id)} alt="Elektron kartangiz QR kodi" width={180} height={180} />
          <p>QR kodni skanerlab, barcha ma’lumotlaringizni ko‘rish mumkin.</p>
          <Link className="btn btn-ghost" to={`/karta/${profile.id}`}>
            Kartani ochish
          </Link>
        </article>
      </section>
      <section>
        <p className="kicker">Shaxsiy kabinet</p>
        <h1>{fullName(profile)}</h1>
        <p className="meta">
          <span>{followerCount(profile.id, profile.id)} obunachi</span>
          <span>{followingCount(profile.id, profile.id)} obuna</span>
        </p>
        <div className="form-actions">
          <Link className="btn btn-pine" to="/royxat?tahrir=1">
            Profilni tahrirlash
          </Link>
          <Link className="btn btn-ghost" to="/hamjamiyat">
            Hamjamiyat
          </Link>
          <Link className="btn btn-ghost" to="/bildirishnomalar">
            Bildirishnomalar
          </Link>
        </div>
        <dl className="facts">
          <div>
            <dt>Karta raqami</dt>
            <dd>{profile.cardNumber}</dd>
          </div>
          <div>
            <dt>Manzil</dt>
            <dd>
              {profile.countryName}, {profile.region}, {profile.district}
            </dd>
          </div>
          <div>
            <dt>Telefon</dt>
            <dd>
              {profile.dialCode} {groupPhone(profile.phone, profile.countryId)}
            </dd>
          </div>
          <div>
            <dt>Google pochta</dt>
            <dd>{profile.email}</dd>
          </div>
          <div>
            <dt>Telegram</dt>
            <dd>{profile.telegram}</dd>
          </div>
          <div>
            <dt>Mashg‘ulot</dt>
            <dd>
              {profile.occupation === 'study'
                ? `${profile.institutionKind ? kindLabel[profile.institutionKind] : ''}, ${profile.institutionName}, ${profile.classOrGroup}`
                : profile.occupation === 'work'
                  ? `${profile.position}, ${profile.workplace}`
                  : profile.guestNote}
            </dd>
          </div>
          <div>
            <dt>Ochilgan sana</dt>
            <dd>{prettyDate(profile.createdAt)}</dd>
          </div>
          <div>
            <dt>Faollik balli</dt>
            <dd>
              {points} ball {inside ? '· hozir kutubxonada' : ''}
            </dd>
          </div>
        </dl>

        <h2>Kutubxona tashriflari</h2>
        {visits.length === 0 ? (
          <p className="empty">Hali tashrif yo‘q. Superadmin skaner orqali kelgan/ketgan qayd etadi.</p>
        ) : (
          <ul className="request-list">
            {visits.map((item) => (
              <li key={item.id}>
                <span className="pill">{item.status === 'inside' ? 'Ichida' : 'Chiqgan'}</span>
                <strong>{prettyDate(item.checkInAt)}</strong>
                <p>
                  Kirish: {new Date(item.checkInAt).toLocaleTimeString('uz-UZ')}
                  {item.checkOutAt ? ` · Chiqish: ${new Date(item.checkOutAt).toLocaleTimeString('uz-UZ')}` : ''}
                </p>
              </li>
            ))}
          </ul>
        )}

        <h2>Karta tarixi (real-time)</h2>
        {history.length === 0 ? (
          <p className="empty">Hali yozuv yo‘q. Xarid, bron, zal va tashriflar shu yerda yig‘iladi.</p>
        ) : (
          <ul className="request-list">
            {history.map((item) => (
              <li key={item.id}>
                <span className="pill">{historyLabel(item.kind)}</span>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
                <time dateTime={item.createdAt}>{prettyDate(item.createdAt)}</time>
              </li>
            ))}
          </ul>
        )}

        <h2>Bronlar</h2>
        {reservations.length === 0 ? (
          <p className="empty">Faol bron yo‘q.</p>
        ) : (
          <ul className="request-list">
            {reservations.map((item) => (
              <li key={item.id}>
                <strong>{item.bookTitle}</strong>
                <p>
                  {item.pickupSlot} · {item.status}
                </p>
              </li>
            ))}
          </ul>
        )}

        <h2>Kutubxona yangiliklari va postlar</h2>
        <ul className="feed-list">
          {articles.slice(0, 4).map((article) => (
            <li key={article.id}>
              <Link to={`/yangiliklar/${article.id}`}>
                <strong>{article.title}</strong>
              </Link>
              <p>{article.lead}</p>
            </li>
          ))}
          {feed.map((item) => (
            <li key={item.id}>
              <strong>{item.title}</strong>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>

        <h2>Obunalaringiz</h2>
        {followingPeople.length === 0 ? (
          <p className="empty">Hali hech kimga obuna emassiz. Hamjamiyatdan tanlang.</p>
        ) : (
          <ul className="request-list">
            {followingPeople.map((person) => (
              <li key={person.id}>
                <Link to={`/foydalanuvchi/${person.id}`}>
                  <strong>
                    {person.lastName} {person.firstName}
                  </strong>
                </Link>
                <p>
                  {person.roleLabel} · {followerCount(person.id, profile.id)} obunachi
                </p>
              </li>
            ))}
          </ul>
        )}

        <h2>So‘rovlar</h2>
        {requests.length === 0 ? (
          <p className="empty">Hali so‘rov yo‘q. Zal, ilmiy ko‘mak, murojaat yoki xarid shu yerda turadi.</p>
        ) : (
          <ul className="request-list">
            {requests.map((item) => (
              <li key={item.id}>
                <span className="pill">{requestLabel[item.kind]}</span>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
                <time dateTime={item.createdAt}>{prettyDate(item.createdAt)}</time>
              </li>
            ))}
          </ul>
        )}
        {leaving ? (
          <div className="form-actions">
            <button type="button" className="btn btn-clay" onClick={signOut}>
              Ha, mehmon rejimiga qaytish
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setLeaving(false)}>
              Qolish
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={() => setLeaving(true)}>
            Profildan chiqish
          </button>
        )}
      </section>
    </div>
  )
}
