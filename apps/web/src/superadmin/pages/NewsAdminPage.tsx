import { useState } from 'react'
import { emptyNews } from '../adminStore.ts'
import type { AdminNews } from '../adminTypes.ts'
import { fileToDataUrl } from '../media.ts'
import { MetaMediaFields } from '../components/MetaMediaFields.tsx'
import { useAdmin } from '../AdminContext.tsx'

const catalogs = ['Tizim', 'Fond', 'Zallar', 'Ilmiy', 'E’lon']

export function NewsAdminPage() {
  const { state, upsertNews, removeNews } = useAdmin()
  const [draft, setDraft] = useState<AdminNews | null>(null)
  const [catalogFilter, setCatalogFilter] = useState('all')

  const visible =
    catalogFilter === 'all' ? state.news : state.news.filter((item) => item.catalog === catalogFilter)

  function save(asStatus?: AdminNews['status']) {
    if (!draft || !draft.title.trim()) return
    const images = draft.images ?? []
    const cover = draft.coverImage || images[0] || ''
    const status = asStatus ?? draft.status
    if ((status === 'published' || status === 'pending') && !cover && images.length === 0) {
      window.alert('Yangilik uchun kamida 1 ta rasm yuklang.')
      return
    }
    if (status === 'published' && !draft.reviewed && draft.status !== 'published') {
      window.alert('Avval tekshiruvdan o‘tkazing (maqullash).')
      return
    }
    upsertNews({
      ...draft,
      title: draft.title.trim(),
      author: draft.author?.trim() || 'ARM',
      publisher: draft.publisher?.trim() || 'JPI ARM',
      year: draft.year || Number(draft.date.slice(0, 4)),
      lead: draft.lead.trim() || draft.extraInfo?.trim() || 'Qisqa matn',
      body: draft.body.trim() || draft.lead.trim() || 'To‘liq matn',
      extraInfo: draft.extraInfo?.trim() || '',
      coverImage: cover,
      images,
      status,
      reviewed: status === 'published' ? true : draft.reviewed,
    })
    setDraft(null)
  }

  async function onImages(files: FileList | null) {
    if (!draft || !files) return
    const next = [...(draft.images ?? [])]
    for (const file of [...files].slice(0, 6 - next.length)) {
      next.push(await fileToDataUrl(file))
    }
    setDraft({
      ...draft,
      images: next.slice(0, 6),
      coverImage: draft.coverImage || next[0] || '',
    })
  }

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Yangiliklar</p>
          <h1>Tizim xabarlari</h1>
        </div>
        <button type="button" className="btn btn-pine" onClick={() => setDraft(emptyNews())}>
          Yangi xabar
        </button>
      </header>
      <p className="admin-sub">
        Rasm(lar) majburiy. Tekshiruvdan o‘tgach nashr. Kartalar ekranga qarab 2–8 ta joylashadi.
      </p>

      <div className="admin-filters">
        <button type="button" className={catalogFilter === 'all' ? 'is-active' : undefined} onClick={() => setCatalogFilter('all')}>
          Barchasi
        </button>
        {catalogs.map((item) => (
          <button
            key={item}
            type="button"
            className={catalogFilter === item ? 'is-active' : undefined}
            onClick={() => setCatalogFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {draft ? (
        <section className="admin-panel admin-form">
          <h2>{state.news.some((item) => item.id === draft.id) ? 'Tahrirlash' : 'Yangi xabar'}</h2>
          <MetaMediaFields
            kind="news"
            title={draft.title}
            onTitle={(title) => setDraft({ ...draft, title })}
            authors={draft.author ?? ''}
            onAuthors={(author) => setDraft({ ...draft, author })}
            publisher={draft.publisher ?? ''}
            onPublisher={(publisher) => setDraft({ ...draft, publisher })}
            year={draft.year ?? new Date().getFullYear()}
            onYear={(year) => setDraft({ ...draft, year })}
            extraInfo={draft.extraInfo ?? ''}
            onExtraInfo={(extraInfo) => setDraft({ ...draft, extraInfo })}
            coverImage={draft.coverImage}
            onCoverImage={(coverImage) => setDraft({ ...draft, coverImage })}
          />
          <label className="field">
            <span>Qo‘shimcha rasmlar (1–6)</span>
            <input type="file" accept="image/*" multiple onChange={(e) => void onImages(e.target.files)} />
          </label>
          <div className="page-thumbs">
            {(draft.images ?? []).map((src) => (
              <img key={src.slice(0, 40)} src={src} alt="" />
            ))}
          </div>
          <label className="field">
            <span>Qisqa matn</span>
            <textarea rows={2} value={draft.lead} onChange={(e) => setDraft({ ...draft, lead: e.target.value })} />
          </label>
          <label className="field">
            <span>To‘liq matn</span>
            <textarea rows={5} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          </label>
          <div className="admin-form-grid">
            <label className="field">
              <span>Katalog</span>
              <select value={draft.catalog} onChange={(e) => setDraft({ ...draft, catalog: e.target.value })}>
                {catalogs.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Sana</span>
              <input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
            </label>
            <label className="field">
              <span>Holat</span>
              <select
                value={draft.status}
                onChange={(e) => setDraft({ ...draft, status: e.target.value as AdminNews['status'] })}
              >
                <option value="draft">Qoralama</option>
                <option value="pending">Tekshiruvda</option>
                <option value="published">Nashr</option>
                <option value="archived">Arxiv</option>
              </select>
            </label>
          </div>
          <label className="field">
            <span>Tekshiruv izohi</span>
            <input
              value={draft.reviewNote ?? ''}
              onChange={(e) => setDraft({ ...draft, reviewNote: e.target.value })}
              placeholder="Masalan: matn va rasm mos"
            />
          </label>
          <label className="choice">
            <input
              type="checkbox"
              checked={draft.reviewed ?? false}
              onChange={(e) => setDraft({ ...draft, reviewed: e.target.checked })}
            />
            Tekshiruvdan o‘tdi / maqullandi
          </label>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => save('pending')}>
              Tekshiruvga
            </button>
            <button type="button" className="btn btn-pine" onClick={() => save('published')}>
              Nashr
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => save()}>
              Saqlash
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>
              Bekor
            </button>
          </div>
        </section>
      ) : null}

      <section className="admin-panel">
        <div className="news-admin-grid">
          {visible.map((item) => (
            <article key={item.id} className="news-admin-card">
              {item.coverImage || item.images?.[0] ? (
                <img src={item.coverImage || item.images?.[0]} alt="" />
              ) : (
                <div className="news-admin-card-fallback">Rasm yo‘q</div>
              )}
              <div className="news-admin-card-body">
                <strong>{item.title}</strong>
                <p>
                  {item.author || '—'} · {item.catalog} · {item.status}
                  {item.reviewed ? ' · ✓' : ''}
                </p>
                <span>{item.lead}</span>
                <div className="form-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setDraft({ ...item, images: item.images ?? [] })}>
                    Tahrir
                  </button>
                  <button
                    type="button"
                    className="btn btn-pine"
                    onClick={() =>
                      upsertNews({
                        ...item,
                        reviewed: true,
                        status: item.coverImage || item.images?.length ? 'published' : item.status,
                      })
                    }
                  >
                    Maqullash
                  </button>
                  <button type="button" className="btn btn-clay" onClick={() => removeNews(item.id)}>
                    O‘chirish
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
