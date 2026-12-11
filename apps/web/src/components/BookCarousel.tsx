import { Children, useEffect, useId, useRef, useState, type ReactNode } from 'react'

type Props = {
  label: string
  children: ReactNode
  autoPlay?: boolean
}

export function BookCarousel({ label, children, autoPlay = true }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)
  const statusId = useId()
  const [status, setStatus] = useState('1-qator ko‘rinmoqda')
  const [paused, setPaused] = useState(false)
  const items = Children.toArray(children)
  const total = items.length

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const update = () => {
      const slides = [...track.children] as HTMLElement[]
      if (!slides.length) return
      const center = track.scrollLeft + track.clientWidth / 2
      let best = 0
      let bestDist = Number.POSITIVE_INFINITY
      slides.forEach((slide, index) => {
        const mid = slide.offsetLeft + slide.offsetWidth / 2
        const dist = Math.abs(mid - center)
        if (dist < bestDist) {
          bestDist = dist
          best = index
        }
      })
      setStatus(`${best + 1} / ${slides.length}`)
      const markers = track.parentElement?.querySelectorAll<HTMLButtonElement>('[data-marker]')
      markers?.forEach((marker, index) => {
        if (index === best) marker.setAttribute('aria-current', 'true')
        else marker.removeAttribute('aria-current')
      })
    }

    update()
    track.addEventListener('scroll', update, { passive: true })
    return () => track.removeEventListener('scroll', update)
  }, [total])

  useEffect(() => {
    if (!autoPlay || paused || total < 2) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      const track = trackRef.current
      if (!track) return
      const slide = track.children[0] as HTMLElement | undefined
      const amount = slide ? slide.offsetWidth + 12 : 144
      const max = track.scrollWidth - track.clientWidth
      let next = track.scrollLeft + amount
      if (next > max + 4) next = 0
      track.scrollTo({
        left: next,
        behavior: matchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'auto',
      })
    }, 3200)
    return () => window.clearInterval(id)
  }, [autoPlay, paused, total])

  function move(direction: -1 | 1) {
    const track = trackRef.current
    if (!track) return
    const slide = track.children[0] as HTMLElement | undefined
    const amount = slide ? slide.offsetWidth + 12 : Math.max(160, Math.floor(track.clientWidth * 0.35))
    const max = track.scrollWidth - track.clientWidth
    let next = track.scrollLeft + direction * amount
    if (next > max + 4) next = 0
    if (next < -4) next = max
    track.scrollTo({
      left: next,
      behavior: matchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'auto',
    })
  }

  function goTo(index: number) {
    const track = trackRef.current
    const slide = track?.children[index] as HTMLElement | undefined
    if (!track || !slide) return
    track.scrollTo({
      left: slide.offsetLeft - 8,
      behavior: matchMedia('(prefers-reduced-motion: no-preference)').matches ? 'smooth' : 'auto',
    })
  }

  return (
    <section
      className="carousel-card"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false)
      }}
    >
      <div className="carousel-head">
        <h2>{label}</h2>
        <div className="carousel-controls">
          <button type="button" aria-label="Oldingi" onClick={() => move(-1)}>
            ‹
          </button>
          <button type="button" aria-label="Keyingi" onClick={() => move(1)}>
            ›
          </button>
        </div>
      </div>
      <div
        ref={trackRef}
        className="carousel-track hide-scroll"
        tabIndex={0}
        role="group"
        aria-label="Slaydlar"
        aria-describedby={statusId}
      >
        {items.map((child, index) => (
          <div
            key={index}
            className="carousel-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} / ${total}`}
          >
            {child}
          </div>
        ))}
      </div>
      <p id={statusId} className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
      <nav className="carousel-markers" aria-label="Slayd tanlash">
        {items.map((_, index) => (
          <button
            key={index}
            type="button"
            data-marker
            aria-label={`${index + 1}-slaydga o‘tish`}
            {...(index === 0 ? { 'aria-current': 'true' as const } : {})}
            onClick={() => goTo(index)}
          />
        ))}
      </nav>
    </section>
  )
}
