export function Honeypot() {
  return (
    <div className="hp" aria-hidden="true">
      <label htmlFor="company">Tashkilot</label>
      <input id="company" name="company" tabIndex={-1} autoComplete="off" />
    </div>
  )
}
