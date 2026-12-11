/** Rasmni data URL ga aylantiradi (ixtiyoriy siqish). */
export function fileToDataUrl(file: File, maxEdge = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Faqat rasm fayli'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Fayl o‘qilmadi'))
    reader.onload = () => {
      const raw = String(reader.result ?? '')
      const image = new Image()
      image.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(image.width, image.height))
        const width = Math.max(1, Math.round(image.width * scale))
        const height = Math.max(1, Math.round(image.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(raw)
          return
        }
        ctx.drawImage(image, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      image.onerror = () => resolve(raw)
      image.src = raw
    }
    reader.readAsDataURL(file)
  })
}
