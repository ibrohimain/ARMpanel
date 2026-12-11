import { useMemo, useState } from 'react'
import { resourceTypeGroups, resourceTypes } from '../../data/resourceTypes.ts'
import { emptyBook } from '../adminStore.ts'
import type { AdminBook } from '../adminTypes.ts'
import { fileToDataUrl } from '../media.ts'
import { MetaMediaFields } from '../components/MetaMediaFields.tsx'
import { useAdmin } from '../AdminContext.tsx'

const PAGE_SIZE = 20

export function FondPage() {
  const { state, upsertBook, removeBook } = useAdmin()
  const [draft, setDraft] = useState<AdminBook | null>(null)
  const [page, setPage] = useState(0)

  const pageCount = Math.max(1, Math.ceil(state.books.length / PAGE_SIZE))
  const visible = useMemo(
    () => state.books.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE),
    [state.books, page],
  )

  function edit(book: AdminBook) {
    setDraft({
      ...book,
      publisher: book.publisher ?? '',
      coverImage: book.coverImage ?? '',
      extraInfo: book.extraInfo ?? '',
      resourceType: book.resourceType ?? 'darslik',
      originCountry: book.originCountry ?? 'O‘zbekiston',
      isTranslation: book.isTranslation ?? false,
      translator: book.translator ?? '',
      translationCountry: book.translationCountry ?? '',
      originalAuthor: book.originalAuthor ?? '',
      originalLanguage: book.originalLanguage ?? '',
      pageImages: book.pageImages ?? [],
      contractSigned: book.contractSigned ?? false,
      authorContractSigned: book.authorContractSigned ?? false,
    })
  }

  function create() {
    setDraft(emptyBook())
  }

  function save() {
    if (!draft || !draft.title.trim() || !draft.authors.trim()) return
    if (!draft.contractSigned || !draft.authorContractSigned) {
      window.alert('Muallif va tizim shartnomasi majburiy.')
      return
    }
    if (!(draft.pageImages?.length)) {
      window.alert('Kamida 1 ta sahifa rasmi yuklang (1–4).')
      return
    }
    upsertBook({
      ...draft,
      title: draft.title.trim(),
      authors: draft.authors.trim(),
      publisher: draft.publisher?.trim() || 'Belgilanmagan',
      summary: draft.summary.trim() || draft.extraInfo?.trim() || 'Tavsif keyin to‘ldiriladi.',
      sample: draft.sample.trim() || 'Namuna matn.',
      fileName: draft.fileName || `${draft.id}.pdf`,
      extraInfo: draft.extraInfo?.trim() || '',
      pageImages: (draft.pageImages ?? []).slice(0, 4),
    })
    setDraft(null)
  }

  async function onPageImages(files: FileList | null) {
    if (!draft || !files) return
    const next = [...(draft.pageImages ?? [])]
    for (const file of [...files].slice(0, 4 - next.length)) {
      next.push(await fileToDataUrl(file))
    }
    setDraft({ ...draft, pageImages: next.slice(0, 4) })
  }

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Fond</p>
          <h1>Elektron baza</h1>
        </div>
        <button type="button" className="btn btn-pine" onClick={create}>
          Resurs qo‘shish
        </button>
      </header>
      <p className="admin-sub">
        Published resurslar Elektron kutubxona / Fondga tushadi. Resurs turi, format, mamlakat va tarjima
        ma’lumotlarini to‘ldiring.
      </p>

      {draft ? (
        <section className="admin-panel admin-form">
          <h2>{state.books.some((b) => b.id === draft.id) ? 'Tahrirlash' : 'Yangi resurs'}</h2>
          <MetaMediaFields
            kind="book"
            title={draft.title}
            onTitle={(title) => setDraft({ ...draft, title })}
            authors={draft.authors}
            onAuthors={(authors) => setDraft({ ...draft, authors })}
            publisher={draft.publisher ?? ''}
            onPublisher={(publisher) => setDraft({ ...draft, publisher })}
            year={draft.year}
            onYear={(year) => setDraft({ ...draft, year })}
            extraInfo={draft.extraInfo ?? ''}
            onExtraInfo={(extraInfo) => setDraft({ ...draft, extraInfo })}
            coverImage={draft.coverImage}
            onCoverImage={(coverImage) => setDraft({ ...draft, coverImage })}
            fileName={draft.fileName}
            onFileName={(fileName) => setDraft({ ...draft, fileName })}
          />
          <div className="admin-form-grid">
            <label className="field">
              <span>Yo‘nalish</span>
              <input value={draft.field} onChange={(e) => setDraft({ ...draft, field: e.target.value })} />
            </label>
            <label className="field">
              <span>Sahifa</span>
              <input
                type="number"
                value={draft.pages}
                onChange={(e) => setDraft({ ...draft, pages: Number(e.target.value) || 1 })}
              />
            </label>
            <label className="field">
              <span>Format</span>
              <select
                value={draft.format ?? 'electronic'}
                onChange={(e) => setDraft({ ...draft, format: e.target.value as 'print' | 'electronic' })}
              >
                <option value="electronic">Elektron</option>
                <option value="print">Bosma</option>
              </select>
            </label>
            <label className="field">
              <span>Kirish</span>
              <select
                value={draft.access}
                onChange={(e) => setDraft({ ...draft, access: e.target.value as 'free' | 'sale' })}
              >
                <option value="free">Tekin</option>
                <option value="sale">Pullik</option>
              </select>
            </label>
            {draft.access === 'sale' ? (
              <label className="field">
                <span>Narx</span>
                <input
                  type="number"
                  value={draft.price ?? 0}
                  onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) || 0 })}
                />
              </label>
            ) : null}
            <label className="field">
              <span>Resurs turi</span>
              <select
                value={draft.resourceType ?? 'darslik'}
                onChange={(e) => setDraft({ ...draft, resourceType: e.target.value })}
              >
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
            <label className="field">
              <span>Yozilgan mamlakat</span>
              <input
                value={draft.originCountry ?? ''}
                onChange={(e) => setDraft({ ...draft, originCountry: e.target.value })}
                placeholder="O‘zbekiston"
              />
            </label>
          </div>
          <label className="choice">
            <input
              type="checkbox"
              checked={draft.isTranslation ?? false}
              onChange={(e) => setDraft({ ...draft, isTranslation: e.target.checked })}
            />
            Tarjima adabiyoti
          </label>
          {draft.isTranslation ? (
            <div className="admin-form-grid">
              <label className="field">
                <span>Asl muallif</span>
                <input
                  value={draft.originalAuthor ?? ''}
                  onChange={(e) => setDraft({ ...draft, originalAuthor: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Tarjimon</span>
                <input
                  value={draft.translator ?? ''}
                  onChange={(e) => setDraft({ ...draft, translator: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Asl til</span>
                <input
                  value={draft.originalLanguage ?? ''}
                  onChange={(e) => setDraft({ ...draft, originalLanguage: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Tarjima mamlakati</span>
                <input
                  value={draft.translationCountry ?? ''}
                  onChange={(e) => setDraft({ ...draft, translationCountry: e.target.value })}
                />
              </label>
            </div>
          ) : null}
          <label className="field">
            <span>Qisqa tavsif</span>
            <textarea rows={3} value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} />
          </label>
          <label className="field">
            <span>Sahifa rasmlari (1–4)</span>
            <input type="file" accept="image/*" multiple onChange={(e) => void onPageImages(e.target.files)} />
          </label>
          <div className="page-thumbs">
            {(draft.pageImages ?? []).map((src) => (
              <img key={src.slice(0, 32)} src={src} alt="" />
            ))}
          </div>
          <label className="choice">
            <input
              type="checkbox"
              checked={draft.authorContractSigned ?? false}
              onChange={(e) => setDraft({ ...draft, authorContractSigned: e.target.checked })}
            />
            Muallif shartnomasi (QR / FaceID rozilik)
          </label>
          <label className="choice">
            <input
              type="checkbox"
              checked={draft.contractSigned ?? false}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  contractSigned: e.target.checked,
                  contractQr: e.target.checked
                    ? `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(draft.id)}`
                    : '',
                })
              }
            />
            Tizim (FA admin) shartnomasi
          </label>
          {draft.contractQr ? <img src={draft.contractQr} alt="Shartnoma QR" width={120} height={120} /> : null}
          <label className="choice">
            <input
              type="checkbox"
              checked={draft.published}
              onChange={(e) => setDraft({ ...draft, published: e.target.checked })}
            />
            User panelda ko‘rsatish (integratsiya)
          </label>
          <div className="form-actions">
            <button type="button" className="btn btn-pine" onClick={save}>
              Saqlash
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setDraft(null)}>
              Bekor
            </button>
          </div>
        </section>
      ) : null}

      <section className="admin-panel">
        <div className="admin-panel-head">
          <h2>
            Fond · {state.books.length} ta · sahifa {page + 1}/{pageCount}
          </h2>
        </div>
        <div className="fond-pager" role="navigation" aria-label="Fond sahifalari">
          {Array.from({ length: pageCount }, (_, i) => (
            <button key={i} type="button" className={i === page ? 'is-active' : undefined} onClick={() => setPage(i)}>
              {i + 1}
            </button>
          ))}
        </div>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Muqova</th>
              <th>Nashr</th>
              <th>Tur / format</th>
              <th>Nashriyot / yil</th>
              <th>Kirish</th>
              <th>Holat</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {visible.map((book) => (
              <tr key={book.id}>
                <td>
                  {book.coverImage ? (
                    <img className="table-thumb" src={book.coverImage} alt="" width={48} height={64} />
                  ) : (
                    <span className="table-thumb-fallback" style={{ background: book.tone }}>
                      {book.title.slice(0, 1)}
                    </span>
                  )}
                </td>
                <td>
                  <strong>{book.title}</strong>
                  <div>{book.authors}</div>
                </td>
                <td>
                  {resourceTypes.find((item) => item.id === book.resourceType)?.label ?? '—'}
                  <div>{(book.format ?? 'electronic') === 'print' ? 'Bosma' : 'Elektron'}</div>
                </td>
                <td>
                  {book.publisher || '—'}
                  <div>{book.year}</div>
                </td>
                <td>{book.access === 'free' ? 'Tekin' : `Sotuv · ${book.price ?? 0}`}</td>
                <td>{book.published ? 'Userda ochiq' : 'Yashirin'}</td>
                <td className="admin-table-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => edit(book)}>
                    Tahrir
                  </button>
                  <button type="button" className="btn btn-clay" onClick={() => removeBook(book.id)}>
                    O‘chirish
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
