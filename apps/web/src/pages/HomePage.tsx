import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookCarousel } from '../components/BookCarousel.tsx'
import { CoverBook } from '../components/CoverBook.tsx'
import { centerInfo } from '../data/center.ts'
import {
  coveredNews,
  monthlyTop,
  mostViewedBooks,
  newestBooks,
  weeklyTop,
  yearTop,
} from '../data/content.ts'
import { useLiveArticles, useLiveBooks, useLiveHalls } from '../hooks/useAdminSync.ts'
import { useLiveStats } from '../hooks/useLiveStats.ts'
import { prettyDate } from '../lib/format.ts'
import { usePageTitle } from '../lib/title.ts'

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=2000&q=80'

export function HomePage() {
  usePageTitle('Bosh sahifa')
  const navigate = useNavigate()
  const stats = useLiveStats()
  const books = useLiveBooks()
  const halls = useLiveHalls()
  const articles = useLiveArticles()
  const [query, setQuery] = useState('')
  const showcase = books.slice(0, 8)

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const q = query.trim()
    navigate(q ? `/kutubxona?q=${encodeURIComponent(q)}` : '/kutubxona')
  }

  return (
    <div className="home-stack">
      <section className="bleed-hero">
        <img
          className="bleed-hero-image"
          src={HERO_IMAGE}
          alt=""
          width={2000}
          height={1200}
          fetchPriority="high"
          decoding="async"
        />
        <div className="bleed-hero-shade" aria-hidden="true" />
        <div className="bleed-hero-copy">
          <p className="brand-mark">Axborot resurs markazi</p>
          <h1>Bilim ochiq. Kitob profilingiz bilan.</h1>
          <p>
            Jizzax politexnika instituti Axborot resurs markazi. Fondni ko‘ring, zal va yangiliklar bilan
            tanishing. O‘qish va xarid uchun yuzingiz tasdiqlangan profil ochiladi.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-ghost-light" to="/kutubxona">
              Fondni ochish
            </Link>
            <search>
              <form className="hero-search-light" action="/kutubxona" method="get" onSubmit={onSearch}>
                <label className="sr-only" htmlFor="home-q">
                  Nashr qidirish
                </label>
                <input
                  id="home-q"
                  name="q"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="masalan, matematika"
                  enterKeyHint="search"
                  autoComplete="off"
                />
                <button className="btn btn-gold" type="submit">
                  Qidirish
                </button>
              </form>
            </search>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="section-head">
          <div>
            <p className="kicker">Fond</p>
            <h2>Kitoblar</h2>
          </div>
          <Link to="/kutubxona">Barchasi</Link>
        </div>
        <div className="cover-grid">
          {showcase.map((book) => (
            <CoverBook key={book.id} book={book} />
          ))}
        </div>
      </section>

      <section className="band">
        <BookCarousel label="Yangi qo‘shilgan kitoblar">
          {newestBooks(10).map((book) => (
            <CoverBook key={book.id} book={book} />
          ))}
        </BookCarousel>
      </section>

      <section className="band">
        <BookCarousel label="Eng ko‘p ko‘rilgan kitoblar">
          {mostViewedBooks(10).map((book, index) => (
            <CoverBook key={book.id} book={book} rank={index + 1} />
          ))}
        </BookCarousel>
      </section>

      <section className="band">
        <BookCarousel label="Haftaning top 10 kitobi">
          {weeklyTop(10).map((book, index) => (
            <CoverBook key={book.id} book={book} rank={index + 1} />
          ))}
        </BookCarousel>
      </section>

      <section className="band">
        <BookCarousel label="Oyning top 10 kitobi">
          {monthlyTop(10).map((book, index) => (
            <CoverBook key={book.id} book={book} rank={index + 1} />
          ))}
        </BookCarousel>
      </section>

      <section className="band">
        <BookCarousel label="Yilning eng top kitobi">
          {yearTop(8).map((book, index) => (
            <CoverBook key={book.id} book={book} rank={index + 1} />
          ))}
        </BookCarousel>
      </section>

      <section className="band about-band">
        <div className="about-copy">
          <p className="kicker">Biz haqimizda</p>
          <h2>{centerInfo.name}</h2>
          <p>{centerInfo.about}</p>
          <dl className="facts">
            <div>
              <dt>Manzil</dt>
              <dd>
                {centerInfo.address}, {centerInfo.district}
              </dd>
            </div>
            <div>
              <dt>Aloqa</dt>
              <dd>
                {centerInfo.phone} · {centerInfo.email}
              </dd>
            </div>
            <div>
              <dt>Ish vaqti</dt>
              <dd>
                {centerInfo.hours}. {centerInfo.hoursNote}
              </dd>
            </div>
          </dl>
        </div>
        <div className="live-stats" aria-live="polite">
          <article>
            <strong>{stats.books}</strong>
            <span>Tizimdagi kitoblar</span>
          </article>
          <article>
            <strong>{stats.hours}</strong>
            <span>Ish soati</span>
          </article>
          <article>
            <strong>{stats.branches}</strong>
            <span>Filial</span>
          </article>
          <article>
            <strong>{stats.users.toLocaleString('uz-UZ')}</strong>
            <span>Ro‘yxatdan o‘tganlar</span>
          </article>
        </div>
      </section>

      <section className="band split-band">
        <article className="panel">
          <p className="kicker">{halls[0].floor}</p>
          <h2>{halls[0].name}</h2>
          <p>{halls[0].note}</p>
          <p className="meta">
            <span>{halls[0].seats} o‘rin</span>
            <span>{halls[0].hours}</span>
          </p>
          <Link className="btn btn-pine" to="/zallar">
            Zallarni ko‘rish
          </Link>
        </article>
        <article className="panel">
          <p className="kicker">Yangiliklar</p>
          <ul className="home-news">
            {articles.slice(0, 3).map((article) => (
              <li key={article.id}>
                <Link to={`/yangiliklar/${article.id}`}>
                  <time dateTime={article.date}>{prettyDate(article.date)}</time>
                  <strong>{article.title}</strong>
                  <span>{article.lead}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="btn btn-ghost" to="/yangiliklar">
            Barcha yangiliklar
          </Link>
        </article>
      </section>

      <section className="band">
        <div className="section-head">
          <div>
            <p className="kicker">E’lonlar</p>
            <h2>Yangiliklar</h2>
          </div>
          <Link to="/yangiliklar">Barchasi</Link>
        </div>
        <div className="covered-grid">
          {coveredNews.map((item) => (
            <Link key={item.id} className="covered-card" to={item.to}>
              <img src={item.image} alt="" width={800} height={640} loading="lazy" decoding="async" />
              <div>
                <time dateTime={item.date}>
                  {prettyDate(item.date)}
                  {item.time ? ` · ${item.time}` : ''}
                </time>
                <h3>{item.title}</h3>
                <p>{item.lead}</p>
                {item.editorName ? (
                  <p className="meta">
                    Muharrir: {item.editorName}
                    {item.editorRole ? ` · ${item.editorRole}` : ''}
                  </p>
                ) : null}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
