import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  authorsFromList,
  authorsToList,
  describeLocation,
  emptyLocation,
  emptyResource,
  findResourceByQrOrId,
  loadInventory,
  locateResource,
  locationKindLabel,
  removeLocation,
  removeResource,
  resourceQrImageUrl,
  searchResources,
  upsertLocation,
  upsertResource,
  type InventoryLocation,
  type InventoryResource,
  type LocationKind,
} from '../../lib/inventory.ts'

export function InventoryPage() {
  const [tick, setTick] = useState(0)
  const state = useMemo(() => loadInventory(), [tick])
  const [tab, setTab] = useState<'locations' | 'resources' | 'find'>('find')
  const [locDraft, setLocDraft] = useState<InventoryLocation | null>(null)
  const [resDraft, setResDraft] = useState<InventoryResource | null>(null)
  const [query, setQuery] = useState('')
  const [foundId, setFoundId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [authorDrafts, setAuthorDrafts] = useState<string[]>([''])

  useEffect(() => {
    const refresh = () => setTick((v) => v + 1)
    window.addEventListener('arm-inventory', refresh)
    return () => window.removeEventListener('arm-inventory', refresh)
  }, [])

  const results = searchResources(query)
  const highlighted = foundId
    ? state.resources.find((item) => item.id === foundId)
    : results[0]
  const located = highlighted ? locateResource(highlighted) : null

  function refresh() {
    setTick((v) => v + 1)
  }

  function onFind(event: FormEvent) {
    event.preventDefault()
    const byQr = findResourceByQrOrId(query)
    if (byQr) {
      setFoundId(byQr.id)
      setMessage('')
      return
    }
    const list = searchResources(query)
    setFoundId(list[0]?.id ?? null)
    setMessage(list.length ? '' : 'Resurs topilmadi.')
  }

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Inventar · faqat Superadmin</p>
          <h1>Polka, stol, javon va resurs QR</h1>
        </div>
        <p className="admin-sub">
          Har bir jismoniy joy va kitob katalogga kiritiladi. QR skaner yoki nom bo‘yicha qayerdaligini ko‘rsatadi.
        </p>
      </header>

      <div className="admin-filters">
        <button type="button" className={tab === 'find' ? 'is-active' : ''} onClick={() => setTab('find')}>
          Qidiruv / joylashuv
        </button>
        <button type="button" className={tab === 'resources' ? 'is-active' : ''} onClick={() => setTab('resources')}>
          Resurslar + QR
        </button>
        <button type="button" className={tab === 'locations' ? 'is-active' : ''} onClick={() => setTab('locations')}>
          Joylar katalogi
        </button>
      </div>

      {tab === 'find' ? (
        <section className="admin-panel">
          <form className="admin-chat-form" onSubmit={onFind}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Kitob nomi, inventar № yoki ARM-RES:... QR"
              aria-label="Inventar qidiruv"
            />
            <button type="submit" className="btn btn-gold">
              Topish
            </button>
          </form>
          {message ? <p className="empty">{message}</p> : null}
          {located ? (
            <div className="inventory-locate">
              <img src={resourceQrImageUrl(located.resource.id, 160)} alt="Resurs QR" width={160} height={160} />
              <div>
                <h2>{located.resource.title}</h2>
                <p>
                  {located.resource.authors} · {located.resource.inventoryNo} · {located.resource.status}
                </p>
                <p className="inventory-place">
                  <strong>Joylashuv:</strong> {located.placeText}
                </p>
                <p>{located.guidance}</p>
                {located.resource.holderName ? (
                  <p>
                    <strong>Kimda:</strong> {located.resource.holderName} · {located.resource.holderCard} · muddat{' '}
                    {located.resource.dueAt?.slice(0, 10) || '—'}
                  </p>
                ) : (
                  <p>Hozir berilmagan.</p>
                )}
                <p className="meta">QR: {located.resource.qrCode}</p>
              </div>
            </div>
          ) : (
            <p className="empty">Kitob nomi, inventar № yoki QR ni qo‘lda yozing.</p>
          )}
          {results.length > 1 ? (
            <ul className="admin-list">
              {results.slice(0, 12).map((item) => {
                const place = describeLocation(state.locations.find((loc) => loc.id === item.locationId))
                return (
                  <li key={item.id}>
                    <button type="button" className="btn btn-ghost" onClick={() => setFoundId(item.id)}>
                      <strong>{item.title}</strong>
                      <span>
                        {item.inventoryNo} · {place}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : null}
        </section>
      ) : null}

      {tab === 'locations' ? (
        <>
          <div className="admin-panel-head">
            <h2>Joylar</h2>
            <button type="button" className="btn btn-pine" onClick={() => setLocDraft(emptyLocation())}>
              Joy qo‘shish
            </button>
          </div>
          {locDraft ? (
            <section className="admin-panel admin-form-grid">
              <label>
                Nomi
                <input value={locDraft.name} onChange={(e) => setLocDraft({ ...locDraft, name: e.target.value })} />
              </label>
              <label>
                Turi
                <select
                  value={locDraft.kind}
                  onChange={(e) => setLocDraft({ ...locDraft, kind: e.target.value as LocationKind })}
                >
                  {Object.entries(locationKindLabel).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Zona
                <input value={locDraft.zone} onChange={(e) => setLocDraft({ ...locDraft, zone: e.target.value })} />
              </label>
              <label>
                Qavat
                <input value={locDraft.floor} onChange={(e) => setLocDraft({ ...locDraft, floor: e.target.value })} />
              </label>
              <label>
                Qator
                <input value={locDraft.row ?? ''} onChange={(e) => setLocDraft({ ...locDraft, row: e.target.value })} />
              </label>
              <label>
                Izoh
                <input value={locDraft.note ?? ''} onChange={(e) => setLocDraft({ ...locDraft, note: e.target.value })} />
              </label>
              <div className="admin-table-actions">
                <button
                  type="button"
                  className="btn btn-pine"
                  onClick={() => {
                    if (!locDraft.name.trim()) return
                    upsertLocation(locDraft)
                    setLocDraft(null)
                    refresh()
                  }}
                >
                  Saqlash
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setLocDraft(null)}>
                  Bekor
                </button>
              </div>
            </section>
          ) : null}
          <section className="admin-panel">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Joy</th>
                  <th>Tur</th>
                  <th>Zona</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {state.locations.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                      <div className="meta">
                        {item.floor}
                        {item.row ? ` · ${item.row}` : ''}
                      </div>
                    </td>
                    <td>{locationKindLabel[item.kind]}</td>
                    <td>{item.zone}</td>
                    <td className="admin-table-actions">
                      <button type="button" className="btn btn-ghost" onClick={() => setLocDraft(item)}>
                        Tahrir
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          try {
                            removeLocation(item.id)
                            refresh()
                          } catch (err) {
                            setMessage(err instanceof Error ? err.message : 'O‘chirib bo‘lmadi')
                          }
                        }}
                      >
                        O‘chirish
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      ) : null}

      {tab === 'resources' ? (
        <>
          <div className="admin-panel-head">
            <h2>Resurslar</h2>
            <button
              type="button"
              className="btn btn-pine"
              onClick={() => {
                const draft = emptyResource(state.locations[0]?.id ?? '')
                setResDraft(draft)
                setAuthorDrafts([''])
              }}
            >
              Resurs + QR
            </button>
          </div>
          {resDraft ? (
            <section className="admin-panel">
              <div className="inventory-locate">
                <img src={resourceQrImageUrl(resDraft.id, 160)} alt="Yangi QR" width={160} height={160} />
                <div className="admin-form-grid" style={{ flex: 1 }}>
                  <label>
                    Sarlavha
                    <input value={resDraft.title} onChange={(e) => setResDraft({ ...resDraft, title: e.target.value })} required />
                  </label>
                  <div>
                    <span>Muallif(lar) — ism familiya</span>
                    {authorDrafts.map((name, index) => (
                      <label key={`author-${index}`} style={{ display: 'block', marginTop: '0.35rem' }}>
                        {index + 1}-muallif
                        <input
                          value={name}
                          onChange={(e) => {
                            const next = [...authorDrafts]
                            next[index] = e.target.value
                            setAuthorDrafts(next)
                          }}
                          placeholder="Familiya Ism"
                        />
                      </label>
                    ))}
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ marginTop: '0.4rem' }}
                      onClick={() => setAuthorDrafts([...authorDrafts, ''])}
                    >
                      + Muallif qo‘shish
                    </button>
                  </div>
                  <label>
                    Inventar №
                    <input
                      value={resDraft.inventoryNo}
                      onChange={(e) => setResDraft({ ...resDraft, inventoryNo: e.target.value })}
                    />
                  </label>
                  <label>
                    Joylashuv
                    <select
                      value={resDraft.locationId}
                      onChange={(e) => setResDraft({ ...resDraft, locationId: e.target.value })}
                    >
                      {state.locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {locationKindLabel[loc.kind]} · {loc.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Holat
                    <select
                      value={resDraft.status}
                      onChange={(e) =>
                        setResDraft({
                          ...resDraft,
                          status: e.target.value as InventoryResource['status'],
                        })
                      }
                    >
                      <option value="in_place">Joyida</option>
                      <option value="issued">Berilgan</option>
                      <option value="missing">Yo‘qolgan</option>
                      <option value="repair">Ta’mir</option>
                    </select>
                  </label>
                  <label>
                    Izoh
                    <input value={resDraft.note ?? ''} onChange={(e) => setResDraft({ ...resDraft, note: e.target.value })} />
                  </label>
                </div>
              </div>
              <div className="admin-table-actions">
                <button
                  type="button"
                  className="btn btn-pine"
                  onClick={() => {
                    const authors = authorsFromList(authorDrafts)
                    if (!resDraft.title.trim() || !authors || !resDraft.locationId) {
                      setMessage('Sarlavha, kamida 1 muallif va joylashuv majburiy.')
                      return
                    }
                    upsertResource({ ...resDraft, authors })
                    setResDraft(null)
                    setAuthorDrafts([''])
                    setMessage('')
                    refresh()
                  }}
                >
                  Saqlash
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => { setResDraft(null); setAuthorDrafts(['']) }}>
                  Bekor
                </button>
                <a className="btn btn-ghost" href={resourceQrImageUrl(resDraft.id, 400)} target="_blank" rel="noreferrer">
                  QR ni ochish / chop etish
                </a>
              </div>
            </section>
          ) : null}
          <section className="admin-panel">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>QR</th>
                  <th>Resurs</th>
                  <th>Joy</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {state.resources.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <img className="inventory-qr-thumb" src={resourceQrImageUrl(item.id, 72)} alt="" width={72} height={72} />
                    </td>
                    <td>
                      <strong>{item.title}</strong>
                      <div className="meta">
                        {item.inventoryNo} · {item.status}
                      </div>
                    </td>
                    <td>{describeLocation(state.locations.find((loc) => loc.id === item.locationId))}</td>
                    <td className="admin-table-actions">
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          setResDraft(item)
                          setAuthorDrafts(authorsToList(item.authors).length ? authorsToList(item.authors) : [''])
                        }}
                      >
                        Tahrir
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                          removeResource(item.id)
                          refresh()
                        }}
                      >
                        O‘chirish
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      ) : null}
    </div>
  )
}
