import type { ChangeEvent } from 'react'
import { fileToDataUrl } from '../media.ts'

type Props = {
  kind: 'book' | 'news' | 'post'
  title: string
  onTitle: (value: string) => void
  authors: string
  onAuthors: (value: string) => void
  publisher: string
  onPublisher: (value: string) => void
  year: string | number
  onYear: (value: number) => void
  extraInfo: string
  onExtraInfo: (value: string) => void
  coverImage?: string
  onCoverImage: (value: string) => void
  /** Kitob uchun qo‘shimcha fayl */
  fileName?: string
  onFileName?: (value: string) => void
}

export function MetaMediaFields({
  kind,
  title,
  onTitle,
  authors,
  onAuthors,
  publisher,
  onPublisher,
  year,
  onYear,
  extraInfo,
  onExtraInfo,
  coverImage,
  onCoverImage,
  fileName,
  onFileName,
}: Props) {
  async function onImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const data = await fileToDataUrl(file)
      onCoverImage(data)
    } catch {
      // ignore invalid
    }
  }

  return (
    <div className="meta-media">
      <div className="admin-form-grid">
        <label className="field">
          <span>Sarlavha</span>
          <input value={title} onChange={(e) => onTitle(e.target.value)} required />
        </label>
        <label className="field">
          <span>{kind === 'news' ? 'Muallif / manba' : 'Muallif'}</span>
          <input value={authors} onChange={(e) => onAuthors(e.target.value)} placeholder="F.I.Sh yoki tahririyat" />
        </label>
        <label className="field">
          <span>Nashriyot</span>
          <input value={publisher} onChange={(e) => onPublisher(e.target.value)} placeholder="Masalan, JPI nashriyoti" />
        </label>
        <label className="field">
          <span>{kind === 'book' ? 'Chop yili' : 'Yil'}</span>
          <input
            type="number"
            value={year}
            onChange={(e) => onYear(Number(e.target.value) || new Date().getFullYear())}
          />
        </label>
      </div>

      <label className="field">
        <span>Qo‘shimcha ma’lumot</span>
        <textarea
          rows={3}
          value={extraInfo}
          onChange={(e) => onExtraInfo(e.target.value)}
          placeholder="Qisqa izoh, seriya, ISBN, til va boshqalar"
        />
      </label>

      <div className="admin-form-grid">
        <label className="field">
          <span>Rasm / muqova</span>
          <input type="file" accept="image/*" onChange={onImage} />
        </label>
        {kind === 'book' && onFileName ? (
          <label className="field">
            <span>Resurs fayli</span>
            <input
              type="file"
              accept=".pdf,.epub,.doc,.docx"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onFileName(file.name)
              }}
            />
            {fileName ? <span className="hint">Tanlangan: {fileName}</span> : null}
          </label>
        ) : null}
      </div>

      {coverImage ? (
        <div className="cover-preview">
          <img src={coverImage} alt="Yuklangan rasm" width={160} height={220} />
          <button type="button" className="btn btn-ghost" onClick={() => onCoverImage('')}>
            Rasmni olib tashlash
          </button>
        </div>
      ) : null}
    </div>
  )
}
