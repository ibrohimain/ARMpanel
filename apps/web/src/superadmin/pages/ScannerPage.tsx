import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { loadReservations } from '../../lib/commerce.ts'
import {
  checkInVisitor,
  checkOutVisitor,
  currentlyInside,
  loadPointEvents,
  openVisitFor,
  scoreForUser,
  todayVisits,
} from '../../lib/activity.ts'
import { historyLabel, loadCardHistory, pushCardHistory } from '../../lib/cardHistory.ts'
import { currentStaffSession } from '../../lib/boss.ts'
import {
  findResourceByQrOrId,
  issueResource,
  loadInventory,
  loadInventoryAlerts,
  locateResource,
  markInventoryAlertRead,
  recordResourceScan,
  resourceQrImageUrl,
  returnResource,
  searchResources,
} from '../../lib/inventory.ts'
import { fullUserName } from '../adminStore.ts'
import { useAdmin } from '../AdminContext.tsx'
import type { AdminUser } from '../adminTypes.ts'

type BarcodeDetectorLike = {
  detect: (source: HTMLVideoElement) => Promise<Array<{ rawValue?: string }>>
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats: string[] }) => BarcodeDetectorLike
  }
}

export function ScannerPage() {
  const { state, updateUser, ensureUserThread, sendMessage } = useAdmin()
  const [query, setQuery] = useState('')
  const [found, setFound] = useState<AdminUser | null>(null)
  const [resourceHit, setResourceHit] = useState<ReturnType<typeof locateResource> | null>(null)
  const [error, setError] = useState('')
  const [cameraOn, setCameraOn] = useState(false)
  const [tick, setTick] = useState(0)
  const [dueAt, setDueAt] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 14)
    return d.toISOString().slice(0, 10)
  })
  const [issueBookId, setIssueBookId] = useState('')
  const [chatText, setChatText] = useState('')
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const lockedRef = useRef(false)
  const staff = currentStaffSession()
  const canInventory = staff?.role === 'superadmin' || staff?.role === 'boss' || staff?.role === 'librarian'
  const staffName = staff?.name ?? 'Superadmin'

  const inside = useMemo(() => currentlyInside(), [tick, found])
  const todays = useMemo(() => todayVisits(), [tick, found])
  const alerts = useMemo(() => loadInventoryAlerts().slice(0, 8), [tick, resourceHit])
  const shelfBooks = useMemo(() => loadInventory().resources.filter((r) => r.status === 'in_place'), [tick])

  useEffect(() => {
    const refresh = () => setTick((v) => v + 1)
    window.addEventListener('arm-visits', refresh)
    window.addEventListener('arm-points', refresh)
    window.addEventListener('arm-card-history', refresh)
    window.addEventListener('arm-inventory', refresh)
    window.addEventListener('arm-inventory-alerts', refresh)
    return () => {
      window.removeEventListener('arm-visits', refresh)
      window.removeEventListener('arm-points', refresh)
      window.removeEventListener('arm-card-history', refresh)
      window.removeEventListener('arm-inventory', refresh)
      window.removeEventListener('arm-inventory-alerts', refresh)
    }
  }, [])

  useEffect(() => {
    return () => stopCamera()
  }, [])

  function resolve(raw: string) {
    const value = raw.trim()
    if (!value || lockedRef.current) return
    lockedRef.current = true

    if (canInventory) {
      const resource = findResourceByQrOrId(value) ?? searchResources(value)[0]
      if (resource && (findResourceByQrOrId(value) || value.length > 2)) {
        const exact = findResourceByQrOrId(value)
        const hit = exact ?? (searchResources(value).length === 1 ? searchResources(value)[0] : null)
        if (hit && (exact || /^ARM-RES:/i.test(value) || hit.inventoryNo.toLowerCase() === value.toLowerCase())) {
          const located = recordResourceScan(hit.id, staffName) ?? locateResource(hit)
          setResourceHit(located)
          setFound(null)
          setError('')
          setQuery(hit.inventoryNo || hit.qrCode)
          setTick((v) => v + 1)
          window.setTimeout(() => {
            lockedRef.current = false
          }, 900)
          return
        }
      }
    }

    const match = state.users.find(
      (user) =>
        user.id === value ||
        user.cardNumber.toLowerCase() === value.toLowerCase() ||
        value.includes(user.id) ||
        value.includes(user.cardNumber),
    )
    if (!match) {
      if (canInventory) {
        const byTitle = searchResources(value)
        if (byTitle.length === 1) {
          const located = locateResource(byTitle[0])
          setResourceHit(located)
          setFound(null)
          setError('')
          setQuery(byTitle[0].inventoryNo)
          window.setTimeout(() => {
            lockedRef.current = false
          }, 900)
          return
        }
        if (byTitle.length > 1) {
          setResourceHit(null)
          setFound(null)
          setError(`Bir nechta resurs: ${byTitle.map((r) => r.inventoryNo).slice(0, 4).join(', ')} — aniqroq yozing.`)
          window.setTimeout(() => {
            lockedRef.current = false
          }, 900)
          return
        }
      }
      setFound(null)
      setResourceHit(null)
      setError(`Topilmadi: ${value}`)
    } else {
      setFound(match)
      setResourceHit(null)
      setError('')
      setQuery(match.cardNumber)
      pushCardHistory({
        userId: match.id,
        cardNumber: match.cardNumber,
        kind: 'visit',
        title: 'Admin skaner',
        detail: `${staffName} kartani o‘qidi`,
      })
    }
    window.setTimeout(() => {
      lockedRef.current = false
    }, 900)
  }

  async function startCamera() {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Kamera mavjud emas — karta / inventar QR ni qo‘lda kiriting.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current = stream
      setCameraOn(true)
      const video = videoRef.current
      if (video) {
        video.srcObject = stream
        await video.play()
      }
      if (window.BarcodeDetector) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13'] })
        const loop = async () => {
          if (!streamRef.current || !videoRef.current) return
          try {
            const codes = await detector.detect(videoRef.current)
            const raw = codes[0]?.rawValue
            if (raw) resolve(raw)
          } catch {
            // ignore frame errors
          }
          if (streamRef.current) requestAnimationFrame(() => void loop())
        }
        void loop()
      } else {
        setError('BarcodeDetector yo‘q — QR / inventar № ni qo‘lda kiriting.')
      }
    } catch {
      setError('Kameraga ruxsat berilmadi.')
      setCameraOn(false)
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCameraOn(false)
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    resolve(query)
  }

  function toggleBlock() {
    if (!found) return
    updateUser(found.id, { blocked: !found.blocked })
    setFound({ ...found, blocked: !found.blocked })
  }

  function markArrive() {
    if (!found) return
    checkInVisitor({
      userId: found.id,
      cardNumber: found.cardNumber,
      userName: fullUserName(found),
      byStaff: staffName,
    })
    setTick((v) => v + 1)
  }

  function markLeave() {
    if (!found) return
    checkOutVisitor(found.id, staffName)
    setTick((v) => v + 1)
  }

  function onIssueBook() {
    if (!found || !issueBookId) return
    try {
      issueResource({
        resourceId: issueBookId,
        userId: found.id,
        userName: fullUserName(found),
        cardNumber: found.cardNumber,
        phone: found.phone,
        dueAt: new Date(dueAt).toISOString(),
        byStaff: staffName,
      })
      pushCardHistory({
        userId: found.id,
        cardNumber: found.cardNumber,
        kind: 'checkout',
        title: 'Kitob berildi',
        detail: `${issueBookId} · muddat ${dueAt}`,
      })
      setIssueBookId('')
      setTick((v) => v + 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Berib bo‘lmadi')
    }
  }

  function onReturnHeld() {
    const held = loadInventory().resources.filter((r) => r.holderUserId === found?.id && r.status === 'issued')
    for (const item of held) {
      returnResource(item.id, staffName)
      if (found) {
        pushCardHistory({
          userId: found.id,
          cardNumber: found.cardNumber,
          kind: 'return',
          title: 'Kitob qaytarildi',
          detail: item.title,
        })
      }
    }
    setTick((v) => v + 1)
  }

  function onSendChat() {
    if (!found || !chatText.trim()) return
    const th = ensureUserThread(found.id, `Skaner · ${fullUserName(found)}`)
    sendMessage(th.id, chatText.trim())
    setChatText('')
  }

  const open = found ? openVisitFor(found.id) : null
  const history = found ? loadCardHistory(found.id, found.cardNumber).slice(0, 10) : []
  const reserves = found ? loadReservations(found.id) : []
  const points = found ? scoreForUser(found.id) : 0
  const recentPoints = found ? loadPointEvents(found.id).slice(0, 5) : []
  const purchases = history.filter((item) => item.kind === 'purchase' || item.kind === 'order')
  const heldBooks = found
    ? loadInventory().resources.filter((r) => r.holderUserId === found.id && r.status === 'issued')
    : []

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Skaner</p>
          <h1>Karta / inventar QR xizmati</h1>
        </div>
        <p className="admin-sub">
          Ro‘yxat, kelgan–ketgan, tarix, xarid, kitob berish/muddat, xabar. Inventar QR — joylashuv va egasi.
        </p>
      </header>

      <div className="admin-grid-2">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Kamera / qo‘lda</h2>
            {cameraOn ? (
              <button type="button" className="btn btn-ghost" onClick={stopCamera}>
                To‘xtatish
              </button>
            ) : (
              <button type="button" className="btn btn-pine" onClick={() => void startCamera()}>
                Kamerani yoqish
              </button>
            )}
          </div>
          <video ref={videoRef} className="admin-scan-video" muted playsInline />
          <form className="admin-chat-form" onSubmit={onSubmit}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Karta, kitob nomi yoki inventar QR / №"
              aria-label="Qidiruv"
            />
            <button type="submit" className="btn btn-gold">
              Topish
            </button>
          </form>
          {error ? <p className="empty">{error}</p> : null}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Hozir zalda</h2>
            <span>{inside.length} kishi</span>
          </div>
          {inside.length === 0 ? (
            <p className="empty">Hozircha hech kim qayd etilmagan.</p>
          ) : (
            <ul className="admin-list">
              {inside.slice(0, 8).map((visit) => (
                <li key={visit.id}>
                  <strong>{visit.userName}</strong>
                  <p>{visit.cardNumber}</p>
                  <span>{new Date(visit.checkInAt).toLocaleTimeString('uz-UZ')}</span>
                </li>
              ))}
            </ul>
          )}
          <h3>Bugungi tashriflar · {todays.length}</h3>
          <h3>Inventar xabarlari</h3>
          {alerts.length === 0 ? (
            <p className="empty">Yangi inventar skani yo‘q.</p>
          ) : (
            <ul className="admin-list">
              {alerts.map((item) => (
                <li key={item.id}>
                  <strong>{item.title}</strong>
                  <p>{item.detail}</p>
                  {!item.read ? (
                    <button type="button" className="btn btn-ghost" onClick={() => { markInventoryAlertRead(item.id); setTick((v) => v + 1) }}>
                      O‘qildi
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {resourceHit && canInventory ? (
        <section className="admin-panel">
          <div className="inventory-locate">
            <img src={resourceQrImageUrl(resourceHit.resource.id, 140)} alt="Resurs QR" width={140} height={140} />
            <div>
              <p className="kicker">Inventar resurs</p>
              <h2>{resourceHit.resource.title}</h2>
              <p>
                {resourceHit.resource.authors} · {resourceHit.resource.inventoryNo} · {resourceHit.resource.status}
              </p>
              <p className="inventory-place">
                <strong>Joylashuv:</strong> {resourceHit.placeText}
              </p>
              <p>{resourceHit.guidance}</p>
              {resourceHit.resource.holderName ? (
                <p>
                  <strong>Kimda:</strong> {resourceHit.resource.holderName} · {resourceHit.resource.holderCard} ·{' '}
                  {resourceHit.resource.holderPhone || '—'} · muddat{' '}
                  {resourceHit.resource.dueAt?.slice(0, 10) || '—'}
                  {resourceHit.resource.holderUserId ? (
                    <>
                      {' '}
                      <Link to={`/boshqaruv/foydalanuvchilar/${resourceHit.resource.holderUserId}`}>Profil</Link>
                    </>
                  ) : null}
                </p>
              ) : (
                <p>Hozir berilmagan — polkada.</p>
              )}
              <p className="meta">
                QR: {resourceHit.resource.qrCode} · oxirgi skan: {resourceHit.resource.lastScanBy || '—'}
              </p>
              <div className="form-actions">
                {resourceHit.resource.status === 'issued' ? (
                  <button
                    type="button"
                    className="btn btn-pine"
                    onClick={() => {
                      returnResource(resourceHit.resource.id, staffName)
                      setResourceHit(locateResource(loadInventory().resources.find((r) => r.id === resourceHit.resource.id)!))
                      setTick((v) => v + 1)
                    }}
                  >
                    Qaytarib olish
                  </button>
                ) : null}
                <Link className="btn btn-ghost" to="/boshqaruv/inventar">
                  Inventar katalogi
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {found ? (
        <section className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>{fullUserName(found)}</h2>
              <p>
                {found.cardNumber} · {found.roleLabel} · {found.blocked ? 'Bloklangan' : 'Faol'} · {points} ball
              </p>
              <p>
                {found.phone} · {found.email} · {found.region}, {found.district}
              </p>
            </div>
            <div className="admin-table-actions">
              {open ? (
                <button type="button" className="btn btn-ghost" onClick={markLeave}>
                  Ketishini qayd etish
                </button>
              ) : (
                <button type="button" className="btn btn-pine" onClick={markArrive}>
                  Kelganini qayd etish
                </button>
              )}
              <button type="button" className="btn btn-ghost" onClick={toggleBlock}>
                {found.blocked ? 'Blokdan chiqarish' : 'Bloklash'}
              </button>
              <Link className="btn btn-ghost" to={`/boshqaruv/foydalanuvchilar/${found.id}/chat`}>
                Chat
              </Link>
            </div>
          </div>

          <div className="admin-grid-2">
            <div>
              <h3>Yangi kitob berish</h3>
              <div className="admin-form-grid">
                <label className="field">
                  <span>Resurs</span>
                  <select value={issueBookId} onChange={(e) => setIssueBookId(e.target.value)}>
                    <option value="">— tanlang —</option>
                    {shelfBooks.map((book) => (
                      <option key={book.id} value={book.id}>
                        {book.title} · {book.inventoryNo}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Muddat</span>
                  <input type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
                </label>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-pine" onClick={onIssueBook} disabled={!issueBookId}>
                  Berish
                </button>
                {heldBooks.length ? (
                  <button type="button" className="btn btn-ghost" onClick={onReturnHeld}>
                    Qaytarib olish ({heldBooks.length})
                  </button>
                ) : null}
              </div>
              {heldBooks.length ? (
                <ul className="admin-list">
                  {heldBooks.map((book) => (
                    <li key={book.id}>
                      <strong>{book.title}</strong>
                      <p>
                        Muddat: {book.dueAt?.slice(0, 10) || '—'} · {book.inventoryNo}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : null}

              <h3>Xabar yuborish</h3>
              <form
                className="admin-chat-form"
                onSubmit={(e) => {
                  e.preventDefault()
                  onSendChat()
                }}
              >
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="Muddat eslatmasi yoki xabar..."
                />
                <button type="submit" className="btn btn-gold">
                  Yuborish
                </button>
              </form>

              <h3>Bronlar</h3>
              {reserves.length === 0 ? (
                <p className="empty">Faol bron yo‘q.</p>
              ) : (
                <ul className="admin-list">
                  {reserves.map((item) => (
                    <li key={item.id}>
                      <strong>{item.bookTitle}</strong>
                      <p>
                        {item.pickupSlot} · {item.status}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <h3>Xaridlar / buyurtmalar</h3>
              {purchases.length === 0 ? (
                <p className="empty">Xarid yozuvi yo‘q.</p>
              ) : (
                <ul className="admin-list">
                  {purchases.map((item) => (
                    <li key={item.id}>
                      <strong>
                        {historyLabel(item.kind)} · {item.title}
                      </strong>
                      <p>{item.detail}</p>
                    </li>
                  ))}
                </ul>
              )}
              <h3>Kutubxona tarixi</h3>
              <ul className="admin-list">
                {history.map((item) => (
                  <li key={item.id}>
                    <strong>
                      {historyLabel(item.kind)} · {item.title}
                    </strong>
                    <p>{item.detail}</p>
                  </li>
                ))}
              </ul>
              <h3>Ball</h3>
              <ul className="admin-list">
                {recentPoints.map((item) => (
                  <li key={item.id}>
                    <strong>
                      +{item.points} · {item.title}
                    </strong>
                    <span>{item.kind}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  )
}
