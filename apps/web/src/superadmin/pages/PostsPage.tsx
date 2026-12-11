import { useState } from 'react'
import { listMembers } from '../../lib/social.ts'
import { fileToDataUrl } from '../media.ts'
import { createId } from '../adminStore.ts'
import type { UserPost } from '../adminTypes.ts'
import { MetaMediaFields } from '../components/MetaMediaFields.tsx'
import { useAdmin } from '../AdminContext.tsx'

export function PostsPage() {
  const { state, updatePost, upsertPost } = useAdmin()
  const [selectedId, setSelectedId] = useState(state.posts[0]?.id ?? '')
  const selected = state.posts.find((item) => item.id === selectedId) ?? state.posts[0]
  const members = listMembers()

  function createPost() {
    const post: UserPost = {
      id: createId('post'),
      authorId: '',
      authorName: '',
      title: 'Yangi e’lon',
      body: '',
      annotation: '',
      kind: 'announce',
      createdAt: new Date().toISOString(),
      status: 'pending',
      coverImage: '',
      publisher: 'JPI ARM',
      year: new Date().getFullYear(),
      source: 'admin',
      pdfReady: false,
      contractSigned: false,
      pageImages: [],
    }
    upsertPost(post)
    setSelectedId(post.id)
  }

  function publishSelected() {
    if (!selected) return
    if (selected.source === 'user' && (!selected.pdfReady || !selected.contractSigned)) {
      window.alert('User postida PDF va shartnoma (QR / FaceID) majburiy.')
      return
    }
    if (!selected.authorName.trim()) {
      window.alert('Muallif ismini qo‘lda kiriting yoki keyin tahrirlang.')
      return
    }
    if (!selected.contractSigned) {
      window.alert('Nashr uchun FA admin shartnomasi / rozilik kerak.')
      return
    }
    updatePost(selected.id, { status: 'published' })
  }

  async function onPageImages(files: FileList | null) {
    if (!selected || !files) return
    const current = selected.pageImages ?? []
    const next = [...current]
    for (const file of [...files].slice(0, 4 - next.length)) {
      next.push(await fileToDataUrl(file))
    }
    updatePost(selected.id, { pageImages: next.slice(0, 4) })
  }

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Jamiyat</p>
          <h1>Postlar / e’lonlar / kitoblar</h1>
        </div>
        <button type="button" className="btn btn-pine" onClick={createPost}>
          Yangi post
        </button>
      </header>
      <p className="admin-sub">
        Muallifni qo‘lda yozing — profil tanlash shart emas. User yuklagan postlar PDF + shartnoma bilan
        tekshiriladi, ma’qullansa chiqadi.
      </p>

      <div className="admin-split">
        <section className="admin-panel">
          <ul className="admin-list clickable">
            {state.posts.map((post) => (
              <li key={post.id}>
                <button type="button" onClick={() => setSelectedId(post.id)}>
                  <strong>{post.title}</strong>
                  <p>
                    {post.authorName || 'Muallif kiritilmagan'} · {post.kind ?? 'message'} · {post.status}
                    {post.source === 'user' ? ' · user' : ''}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {selected ? (
          <section className="admin-panel">
            <MetaMediaFields
              kind="post"
              title={selected.title}
              onTitle={(title) => updatePost(selected.id, { title })}
              authors={selected.authorName}
              onAuthors={(authorName) => updatePost(selected.id, { authorName, authorId: selected.authorId || '' })}
              publisher={selected.publisher ?? ''}
              onPublisher={(publisher) => updatePost(selected.id, { publisher })}
              year={selected.year ?? new Date().getFullYear()}
              onYear={(year) => updatePost(selected.id, { year })}
              extraInfo={selected.extraInfo ?? ''}
              onExtraInfo={(extraInfo) => updatePost(selected.id, { extraInfo })}
              coverImage={selected.coverImage}
              onCoverImage={(coverImage) => updatePost(selected.id, { coverImage })}
            />
            <div className="admin-form-grid">
              <label className="field">
                <span>Tur</span>
                <select
                  value={selected.kind ?? 'announce'}
                  onChange={(e) => updatePost(selected.id, { kind: e.target.value as UserPost['kind'] })}
                >
                  <option value="news">Yangilik</option>
                  <option value="announce">E’lon</option>
                  <option value="book">Kitob</option>
                  <option value="message">Xabar</option>
                </select>
              </label>
              <label className="field">
                <span>Muallif profili (ixtiyoriy)</span>
                <select
                  value={selected.authorId || ''}
                  onChange={(e) => {
                    const member = members.find((item) => item.id === e.target.value)
                    updatePost(selected.id, {
                      authorId: e.target.value,
                      authorName: member
                        ? `${member.lastName} ${member.firstName}`
                        : selected.authorName,
                    })
                  }}
                >
                  <option value="">— Qo‘lda / keyin —</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.lastName} {member.firstName}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Kitob ID</span>
                <input
                  value={selected.bookId ?? ''}
                  onChange={(e) => updatePost(selected.id, { bookId: e.target.value || undefined })}
                />
              </label>
            </div>
            <label className="field">
              <span>Annotatsiya</span>
              <input
                value={selected.annotation ?? ''}
                onChange={(e) => updatePost(selected.id, { annotation: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Matn</span>
              <textarea
                rows={5}
                value={selected.body}
                onChange={(e) => updatePost(selected.id, { body: e.target.value })}
              />
            </label>
            <label className="field">
              <span>Sahifa rasmlari (1–4)</span>
              <input type="file" accept="image/*" multiple onChange={(e) => void onPageImages(e.target.files)} />
            </label>
            <div className="page-thumbs">
              {(selected.pageImages ?? []).map((src) => (
                <img key={src.slice(0, 40)} src={src} alt="" />
              ))}
            </div>
            <label className="choice">
              <input
                type="checkbox"
                checked={selected.pdfReady ?? false}
                onChange={(e) => updatePost(selected.id, { pdfReady: e.target.checked })}
              />
              PDF / fayllar to‘liq yuklangan
            </label>
            <label className="choice">
              <input
                type="checkbox"
                checked={selected.contractSigned ?? false}
                onChange={(e) =>
                  updatePost(selected.id, {
                    contractSigned: e.target.checked,
                    contractQr: e.target.checked
                      ? `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(selected.id)}`
                      : undefined,
                  })
                }
              />
              FA admin shartnomasi / QR + FaceID rozilik
            </label>
            {selected.contractQr ? <img src={selected.contractQr} alt="Shartnoma QR" width={120} height={120} /> : null}
            <div className="form-actions">
              <button type="button" className="btn btn-pine" onClick={publishSelected}>
                Nashr (Jamiyat)
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => updatePost(selected.id, { status: 'pending' })}>
                Tekshiruv
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => updatePost(selected.id, { status: 'hidden' })}>
                Yashirish
              </button>
              <button type="button" className="btn btn-clay" onClick={() => updatePost(selected.id, { status: 'rejected' })}>
                Rad
              </button>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
