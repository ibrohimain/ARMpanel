import { useEffect, useRef, useState } from 'react'

const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm'
const MODEL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

type Phase = 'place' | 'blink' | 'reopen'

function blinkScore(
  categories: { categoryName?: string; score: number }[] | undefined,
  name: string,
) {
  return categories?.find((item) => item.categoryName === name)?.score ?? 0
}

function faceBox(points: { x: number; y: number }[]) {
  let minX = 1
  let maxX = 0
  let minY = 1
  let maxY = 0
  for (const point of points) {
    minX = Math.min(minX, point.x)
    maxX = Math.max(maxX, point.x)
    minY = Math.min(minY, point.y)
    maxY = Math.max(maxY, point.y)
  }
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, width: maxX - minX }
}

function snapshot(video: HTMLVideoElement) {
  const canvas = document.createElement('canvas')
  const scale = 480 / video.videoWidth
  canvas.width = 480
  canvas.height = Math.max(1, Math.round(video.videoHeight * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  ctx.translate(canvas.width, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.72)
}

export function FaceStep({ onVerified }: { onVerified: (image: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const onVerifiedRef = useRef(onVerified)
  const [status, setStatus] = useState('Yuz modeli yuklanmoqda. Bu qadam internet orqali model oladi.')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [passed, setPassed] = useState(false)
  onVerifiedRef.current = onVerified

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let cancelled = false
    let frame = 0
    let lastTs = 0
    let closeLandmarker: (() => void) | null = null
    let stream: MediaStream | null = null
    const phase: { current: Phase } = { current: 'place' }
    let liveText = ''

    const say = (text: string) => {
      if (liveText === text) return
      liveText = text
      setStatus(text)
    }

    const stop = () => {
      cancelled = true
      cancelAnimationFrame(frame)
      stream?.getTracks().forEach((track) => track.stop())
      closeLandmarker?.()
    }

    const run = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Bu brauzer kamerani ocha olmadi. Chrome, Edge yoki Firefoxning yangi nusxasini ishlating.')
        return
      }
      try {
        const vision = await import('@mediapipe/tasks-vision')
        if (cancelled) return
        const fileset = await vision.FilesetResolver.forVisionTasks(WASM)
        const base = {
          runningMode: 'VIDEO' as const,
          numFaces: 2,
          outputFaceBlendshapes: true,
        }
        let landmarker
        try {
          landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
            ...base,
            baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' },
          })
        } catch {
          landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
            ...base,
            baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' },
          })
        }
        if (cancelled) {
          landmarker.close()
          return
        }
        closeLandmarker = () => landmarker.close()
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        })
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        video.srcObject = stream
        await video.play()
        say('Yuzingizni rom ichiga joylang. Yuz to‘liq va yorug‘ ko‘rinsin.')

        const tick = () => {
          if (cancelled) return
          frame = requestAnimationFrame(tick)
          if (video.readyState < 2 || video.videoWidth === 0) return
          let ts = Math.round(performance.now())
          if (ts <= lastTs) ts = lastTs + 1
          lastTs = ts
          let result
          try {
            result = landmarker.detectForVideo(video, ts)
          } catch {
            return
          }
          const faces = result.faceLandmarks
          if (faces.length === 0) {
            phase.current = 'place'
            say('Yuz topilmadi. Kameraga qarating va yorug‘likni oshiring.')
            return
          }
          if (faces.length > 1) {
            phase.current = 'place'
            say('Kadrda bittadan ortiq yuz bor. Tasdiq vaqtida yolg‘iz qoling.')
            return
          }
          const box = faceBox(faces[0])
          const centered = Math.abs(box.cx - 0.5) < 0.16 && Math.abs(box.cy - 0.46) < 0.18
          const sized = box.width > 0.22 && box.width < 0.78
          if (!centered || !sized) {
            phase.current = 'place'
            say(box.width < 0.22 ? 'Biroz yaqinroq keling.' : 'Yuzni rom o‘rtasiga keltiring.')
            return
          }
          const shapes = result.faceBlendshapes[0]?.categories
          const left = blinkScore(shapes, 'eyeBlinkLeft')
          const right = blinkScore(shapes, 'eyeBlinkRight')
          const closed = left > 0.55 && right > 0.55
          const open = left < 0.28 && right < 0.28
          if (phase.current === 'place') {
            if (!open) {
              say('Yuz aniqlandi. Ko‘zlaringizni ochiq tuting.')
              return
            }
            phase.current = 'blink'
            say('Yuz aniqlandi. Endi ko‘zingizni bir marta sekin yumib oching.')
            return
          }
          if (phase.current === 'blink') {
            if (closed) {
              phase.current = 'reopen'
              say('Ko‘z yumilgani aniqlandi. Endi oching.')
            }
            return
          }
          if (open) {
            phase.current = 'place'
            cancelled = true
            cancelAnimationFrame(frame)
            const image = snapshot(video)
            stream?.getTracks().forEach((track) => track.stop())
            setPassed(true)
            say('Yuz va tiriklik tasdiqlandi.')
            if (image) onVerifiedRef.current(image)
          }
        }
        frame = requestAnimationFrame(tick)
      } catch {
        if (!cancelled) {
          setError('Kamera yoki yuz modeli ishlamadi. Ruxsatni tekshiring va internet borligida qayta urining.')
        }
      }
    }

    void run()
    return stop
  }, [attempt])

  return (
    <div className={passed ? 'face-step is-done' : 'face-step'}>
      <div className="face-stage">
        <video ref={videoRef} playsInline muted autoPlay />
        <div className="face-oval" aria-hidden="true" />
      </div>
      <p className="face-status" role="status">
        {error || status}
      </p>
      {error ? (
        <button type="button" className="btn btn-pine" onClick={() => { setError(''); setAttempt((value) => value + 1) }}>
          Qayta urinish
        </button>
      ) : null}
    </div>
  )
}
