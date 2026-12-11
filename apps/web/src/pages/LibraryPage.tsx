import { useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CoverBook } from '../components/CoverBook.tsx'
import { resourceTypeGroups, resourceTypeLabel, resourceTypes } from '../data/resourceTypes.ts'
import { useLiveBooks } from '../hooks/useAdminSync.ts'
import { bookPeopleLine, bookResourceType, bookSearchHay, inferResourceType } from '../lib/bookMeta.ts'
import { loadCart } from '../lib/commerce.ts'
import { usePageTitle } from '../lib/title.ts'

export function LibraryPage() {
  usePageTitle('Elektron kutubxona')
  const books = useLiveBooks()
  const fields = useMemo(() => ['all', ...new Set(books.map((book) => book.field))], [books])
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const tur = params.get('tur') ?? 'all'
  const format = params.get('format') ?? 'all'
  const soha = params.get('soha') ?? 'all'
  const resurs = params.get('resurs') ?? 'all'
  const mamlakat = params.get('mamlakat') ?? 'all'
  const tarjima = params.get('tarjima') ?? 'all'
  const [draftQ, setDraftQ] = useState(q)
  const cartCount = loadCart().length

  const countries = useMemo(() => {
    const set = new Set<string>()
    for (const book of books) {
      if (book.originCountry) set.add(book.originCountry)
      if (book.translationCountry) set.add(book.translationCountry)
    }
    return ['all', ...set]
  }, [books])

  const visible = books.filter((book) => {
    const hay = bookSearchHay(book)
    const matchesQuery = !q || hay.includes(q.toLowerCase())
    const matchesAccess = tur === 'all' || book.access === tur
    const bookFormat = book.format ?? 'electronic'
    const matchesFormat = format === 'all' || bookFormat === format
    const matchesField = soha === 'all' || book.field === soha
    const typeId = book.resourceType || inferResourceType(book)
    const matchesType = resurs === 'all' || typeId === resurs
    const matchesCountry =
      mamlakat === 'all' || book.originCountry === mamlakat || book.translationCountry === mamlakat
    const matchesTranslation =
      tarjima === 'all' || (tarjima === 'yes' ? book.isTranslation === true : !book.isTranslation)
    return (
      matchesQuery &&
      matchesAccess &&
      matchesFormat &&
      matchesField &&
      matchesType &&
      matchesCountry &&
      matchesTranslation
    )
  })

  const byType = useMemo(() => {
    const map = new Map<string, typeof visible>()
    for (const book of visible) {
      const key = bookResourceType(book)
      const list = map.get(key) ?? []
      list.push(book)
      map.set(key, list)
    }
    return [...map.entries()]
  }, [visible])

  function applyFilters(next: URLSearchParams) {
    setParams(next)
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const next = new URLSearchParams()
    const query = String(data.get('q') ?? '').trim()
    const kind = String(data.get('tur') ?? 'all')
    const fmt = String(data.get('format') ?? 'all')
    const field = String(data.get('soha') ?? 'all')
    const type = String(data.get('resurs') ?? 'all')
    const country = String(data.get('mamlakat') ?? 'all')
    const tr = String(data.get('tarjima') ?? 'all')
    if (query) next.set('q', query)
    if (kind !== 'all') next.set('tur', kind)
    if (fmt !== 'all') next.set('format', fmt)
    if (field !== 'all') next.set('soha', field)
    if (type !== 'all') next.set('resurs', type)
    if (country !== 'all') next.set('mamlakat', country)
    if (tr !== 'all') next.set('tarjima', tr)
    applyFilters(next)
  }

  function chip(param: string, value: string, label: string, current: string) {
    const active = current === value
    return (
      <button
        key={`${param}-${value}`}
        type="button"
        className={active ? 'lib-chip is-active' : 'lib-chip'}
        onClick={() => {
          const next = new URLSearchParams(params)
          if (value === 'all') next.delete(param)
          else next.set(param, value)
          if (draftQ.trim()) next.set('q', draftQ.trim())
          else next.delete('q')
          applyFilters(next)
        }}
      >
        {label}
      </button>
    )
  }

  return (
    <div className="page page-wide library-page">
      <header className="section-head">
        <div>
          <p className="kicker">Fond</p>
          <h1>Elektron kutubxona</h1>
        </div>
        <Link className="btn btn-ghost" to="/savat">
          Savat ({cartCount})
        </Link>
      </header>
      <p className="lead">
        Superadmin tasdiqlagan barcha adabiyotlar shu yerda. Resurs turi, format, mamlakat va tarjima bo‘yicha
        qidiring. Bron/xarid/yuklash admin ruxsatidan keyin ochiladi.
      </p>

      <form className="lib-search-bar" action="/kutubxona" method="get" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="lib-q">
          Qidiruv
        </label>
        <input
          id="lib-q"
          name="q"
          type="search"
          value={draftQ}
          onChange={(e) => setDraftQ(e.target.value)}
          placeholder="Nom, muallif, tarjimon, nashriyot, mamlakat, resurs turi..."
          enterKeyHint="search"
          autoComplete="off"
        />
        <input type="hidden" name="tur" value={tur} />
        <input type="hidden" name="format" value={format} />
        <input type="hidden" name="soha" value={soha} />
        <input type="hidden" name="resurs" value={resurs} />
        <input type="hidden" name="mamlakat" value={mamlakat} />
        <input type="hidden" name="tarjima" value={tarjima} />
        <button className="btn btn-pine" type="submit">
          Izlash
        </button>
      </form>

      <div className="lib-filter-panel">
        <div className="lib-filter-row">
          <span className="lib-filter-label">Narx</span>
          <div className="lib-chips">
            {chip('tur', 'all', 'Barchasi', tur)}
            {chip('tur', 'free', 'Tekin', tur)}
            {chip('tur', 'sale', 'Pullik', tur)}
          </div>
        </div>
        <div className="lib-filter-row">
          <span className="lib-filter-label">Format</span>
          <div className="lib-chips">
            {chip('format', 'all', 'Barchasi', format)}
            {chip('format', 'electronic', 'Elektron', format)}
            {chip('format', 'print', 'Bosma', format)}
          </div>
        </div>
        <div className="lib-filter-row">
          <span className="lib-filter-label">Tarjima</span>
          <div className="lib-chips">
            {chip('tarjima', 'all', 'Barchasi', tarjima)}
            {chip('tarjima', 'yes', 'Tarjima', tarjima)}
            {chip('tarjima', 'no', 'Asl', tarjima)}
          </div>
        </div>
        <div className="lib-filter-grid">
          <label>
            Yo‘nalish
            <select
              value={soha}
              onChange={(e) => {
                const next = new URLSearchParams(params)
                if (e.target.value === 'all') next.delete('soha')
                else next.set('soha', e.target.value)
                applyFilters(next)
              }}
            >
              {fields.map((field) => (
                <option key={field} value={field}>
                  {field === 'all' ? 'Barcha yo‘nalishlar' : field}
                </option>
              ))}
            </select>
          </label>
          <label>
            Resurs turi
            <select
              value={resurs}
              onChange={(e) => {
                const next = new URLSearchParams(params)
                if (e.target.value === 'all') next.delete('resurs')
                else next.set('resurs', e.target.value)
                applyFilters(next)
              }}
            >
              <option value="all">Barcha resurslar</option>
              {resourceTypeGroups.map((group) => (
                <optgroup key={group} label={group}>
                  {resourceTypes
                    .filter((item) => item.group === group)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label>
            Mamlakat
            <select
              value={mamlakat}
              onChange={(e) => {
                const next = new URLSearchParams(params)
                if (e.target.value === 'all') next.delete('mamlakat')
                else next.set('mamlakat', e.target.value)
                applyFilters(next)
              }}
            >
              {countries.map((country) => (
                <option key={country} value={country}>
                  {country === 'all' ? 'Barcha mamlakatlar' : country}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="lib-type-rail" aria-label="Resurs kataloglari">
        {resourceTypes.map((item) => (
          <button
            key={item.id}
            type="button"
            className={resurs === item.id ? 'lib-type is-active' : 'lib-type'}
            onClick={() => {
              const next = new URLSearchParams(params)
              if (resurs === item.id) next.delete('resurs')
              else next.set('resurs', item.id)
              applyFilters(next)
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="meta" role="status">
        {visible.length} ta resurs topildi
        {resurs !== 'all' ? ` · ${resourceTypeLabel(resurs)}` : ''}
      </p>

      {visible.length === 0 ? (
        <p className="empty">Bu filtr bo‘yicha nashr yo‘q. Filtrlarni yumshating.</p>
      ) : (
        <div className="library-sections">
          {byType.map(([type, items]) => (
            <section key={type} className="library-section">
              <div className="library-section-head">
                <h2>{type}</h2>
                <span>{items.length} ta</span>
              </div>
              <div className="cover-grid library-grid">
                {items.map((book) => (
                  <div key={book.id} className="lib-card-wrap">
                    <CoverBook book={book} />
                    <p className="lib-card-meta">{bookPeopleLine(book)}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
