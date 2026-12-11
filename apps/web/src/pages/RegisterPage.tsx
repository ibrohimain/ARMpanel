import { cloneElement, isValidElement, useEffect, useState, type FormEvent, type ReactElement, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { FaceStep } from '../components/FaceStep.tsx'
import { countries, findCountry, findRegion } from '../data/geo.ts'
import { emptyDraft, type Draft, type InstitutionKind } from '../domain/types.ts'
import { fullName, groupPhone } from '../lib/format.ts'
import { loadDraft, saveDraft } from '../lib/storage.ts'
import { useSession } from '../lib/session.tsx'
import { usePageTitle } from '../lib/title.ts'
import {
  digitsOnly,
  normalizeTelegram,
  profileToDraft,
  resolvedDial,
  resolvedDistrict,
  toProfile,
  validateStep,
} from '../lib/validate.ts'

const steps = [
  { id: 'shaxs', label: 'Shaxs' },
  { id: 'manzil', label: 'Manzil' },
  { id: 'aloqa', label: 'Aloqa' },
  { id: 'mashgulot', label: 'Mashg‘ulot' },
  { id: 'yuz', label: 'Yuz' },
  { id: 'tasdiq', label: 'Tasdiq' },
] as const

const kinds: { id: InstitutionKind; label: string }[] = [
  { id: 'maktab', label: 'Maktab' },
  { id: 'kollej', label: 'Kollej' },
  { id: 'institut', label: 'Institut' },
  { id: 'universitet', label: 'Universitet' },
]

export function RegisterPage() {
  const { profile, commitProfile } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const editing = params.get('tahrir') === '1' && Boolean(profile)
  usePageTitle(editing ? 'Profilni tahrirlash' : 'Profil yaratish')
  const [rebuilding, setRebuilding] = useState(editing)
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<Draft>(() => (editing && profile ? profileToDraft(profile) : loadDraft()))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const from = (location.state as { from?: string } | null)?.from

  useEffect(() => {
    if (editing && profile) {
      setRebuilding(true)
      setDraft(profileToDraft(profile))
      setStep(0)
    }
  }, [editing, profile])

  useEffect(() => {
    saveDraft(draft)
  }, [draft])

  useEffect(() => {
    document.getElementById('step-title')?.focus()
  }, [step])

  if (profile && !rebuilding) {
    return (
      <div className="page">
        <p className="kicker">Profil</p>
        <h1>Profilingiz ochiq</h1>
        <p className="lead">{fullName(profile)} uchun yuz tasdig‘i saqlangan.</p>
        <div className="form-actions">
          <Link className="btn btn-pine" to="/profil">
            Profilni ko‘rish
          </Link>
          <Link className="btn btn-ghost" to="/royxat?tahrir=1">
            Tahrirlash
          </Link>
          <button type="button" className="btn btn-ghost" onClick={() => setRebuilding(true)}>
            Qaytadan yaratish
          </button>
        </div>
      </div>
    )
  }

  function patch(partial: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...partial }))
    setErrors((current) => {
      const next = { ...current }
      for (const key of Object.keys(partial)) delete next[key]
      if ('districtCustom' in partial) delete next.district
      return next
    })
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateStep(step, draft)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      const firstId = Object.keys(nextErrors)[0]
      document.getElementById(firstId)?.focus()
      return
    }
    if (step < steps.length - 1) {
      setStep((value) => value + 1)
      return
    }
    const ready = toProfile(draft, editing ? profile : null)
    if (!ready) return
    commitProfile(ready)
    const target = editing
      ? '/profil'
      : from && from.startsWith('/') && !from.startsWith('//')
        ? from
        : '/profil'
    navigate(target)
  }

  const country = findCountry(draft.countryId)
  const region = findRegion(country, draft.region)
  const districtIsList = Boolean(region && region.districts.length > 0)

  return (
    <div className="page wizard">
      <div>
        <p className="kicker">{editing ? 'Tahrir' : 'Ro‘yxat'}</p>
        <h1>{editing ? 'Profilni yangilash' : 'Shaxsiy profil'}</h1>
        <p className="lead">
          {editing
            ? 'Ma’lumotlarni o‘zgartiring. Elektron karta raqami saqlanib qoladi.'
            : 'Maydonlar shu qurilmada saqlanadi. Profil yuz ko‘rinib, ko‘z bir marta yumib ochilganda ochiladi.'}
        </p>
        <ol className="progress" aria-label="Qadamlar">
          {steps.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                aria-current={index === step ? 'step' : undefined}
                disabled={index > step}
                onClick={() => {
                  if (index < step) setStep(index)
                }}
              >
                <span>{index + 1}</span>
                {item.label}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <form className="wizard-card" method="post" action="/royxat" noValidate onSubmit={onSubmit}>
        <h2 id="step-title" tabIndex={-1}>
          {steps[step].label}
        </h2>
        {Object.keys(errors).length > 0 ? (
          <p className="error-summary" role="alert">
            Belgilangan joylarni to‘g‘rilang, so‘ng davom eting.
          </p>
        ) : null}

        {step === 0 ? (
          <>
            <Field id="lastName" label="Familya" error={errors.lastName}>
              <input
                id="lastName"
                name="lastName"
                autoComplete="family-name"
                required
                maxLength={60}
                enterKeyHint="next"
                value={draft.lastName}
                aria-invalid={errors.lastName ? true : undefined}
                onChange={(event) => patch({ lastName: event.target.value })}
              />
            </Field>
            <Field id="firstName" label="Ism" error={errors.firstName}>
              <input
                id="firstName"
                name="firstName"
                autoComplete="given-name"
                required
                maxLength={60}
                enterKeyHint="next"
                value={draft.firstName}
                aria-invalid={errors.firstName ? true : undefined}
                onChange={(event) => patch({ firstName: event.target.value })}
              />
            </Field>
            <Field id="patronymic" label="Otasining ismi (otchestvo)" error={errors.patronymic}>
              <input
                id="patronymic"
                name="patronymic"
                autoComplete="additional-name"
                required
                maxLength={60}
                enterKeyHint="next"
                value={draft.patronymic}
                aria-invalid={errors.patronymic ? true : undefined}
                onChange={(event) => patch({ patronymic: event.target.value })}
              />
            </Field>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <Field id="countryId" label="Davlat" error={errors.countryId}>
              <select
                id="countryId"
                name="countryId"
                autoComplete="country-name"
                value={draft.countryId}
                onChange={(event) => patch({ countryId: event.target.value, region: '', district: '', districtCustom: '' })}
              >
                {countries.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>
            {country.dialEditable ? (
              <Field id="dialCustom" label="Davlat kodi" hint="Masalan +1" error={errors.dialCustom}>
                <input
                  id="dialCustom"
                  name="dialCustom"
                  inputMode="tel"
                  autoComplete="tel-country-code"
                  value={draft.dialCustom}
                  aria-invalid={errors.dialCustom ? true : undefined}
                  onChange={(event) => patch({ dialCustom: event.target.value })}
                />
              </Field>
            ) : null}
            <Field id="region" label="Viloyat yoki mintaqa" error={errors.region}>
              {country.regions ? (
                <select
                  id="region"
                  name="region"
                  autoComplete="address-level1"
                  required
                  value={draft.region}
                  aria-invalid={errors.region ? true : undefined}
                  onChange={(event) => patch({ region: event.target.value, district: '', districtCustom: '' })}
                >
                  <option value="">Tanlang</option>
                  {country.regions.map((item) => (
                    <option key={item.name} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="region"
                  name="region"
                  autoComplete="address-level1"
                  required
                  value={draft.region}
                  aria-invalid={errors.region ? true : undefined}
                  onChange={(event) => patch({ region: event.target.value })}
                />
              )}
            </Field>
            <Field id="district" label="Tuman yoki shahar" error={errors.district}>
              {districtIsList ? (
                <select
                  id="district"
                  name="district"
                  autoComplete="address-level2"
                  required
                  value={draft.district}
                  aria-invalid={errors.district ? true : undefined}
                  onChange={(event) => patch({ district: event.target.value })}
                >
                  <option value="">Tanlang</option>
                  {region?.districts.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                  <option value="boshqa">Boshqa</option>
                </select>
              ) : (
                <input
                  id="district"
                  name="district"
                  autoComplete="address-level2"
                  required
                  disabled={Boolean(country.regions) && !draft.region}
                  value={draft.district}
                  aria-invalid={errors.district ? true : undefined}
                  onChange={(event) => patch({ district: event.target.value })}
                />
              )}
            </Field>
            {districtIsList && draft.district === 'boshqa' ? (
              <Field id="districtCustom" label="Tuman nomi" error={errors.districtCustom}>
                <input
                  id="districtCustom"
                  name="districtCustom"
                  required
                  value={draft.districtCustom}
                  aria-invalid={errors.districtCustom ? true : undefined}
                  onChange={(event) => patch({ districtCustom: event.target.value })}
                />
              </Field>
            ) : null}
            <Field
              id="phone"
              label="Telefon raqam"
              hint={`${resolvedDial(draft)} dan keyin ${country.minDigits === country.digits ? `${country.digits} ta` : `${country.minDigits}–${country.digits} ta`} raqam.`}
              error={errors.phone}
            >
              <div className="phone-row">
                <span className="dial-fixed">{resolvedDial(draft)}</span>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  required
                  value={draft.phone}
                  aria-invalid={errors.phone ? true : undefined}
                  aria-describedby={errors.phone ? 'phone-hint phone-error' : 'phone-hint'}
                  onChange={(event) => patch({ phone: digitsOnly(event.target.value).slice(0, country.digits) })}
                />
              </div>
            </Field>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Field id="email" label="Google pochta" hint="nom@gmail.com" error={errors.email}>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                inputMode="email"
                enterKeyHint="next"
                value={draft.email}
                aria-invalid={errors.email ? true : undefined}
                onChange={(event) => patch({ email: event.target.value })}
              />
            </Field>
            <Field id="telegram" label="Telegram nomi" hint="@ bilan, 5–32 belgi" error={errors.telegram}>
              <input
                id="telegram"
                name="telegram"
                autoComplete="nickname"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                enterKeyHint="next"
                value={draft.telegram}
                aria-invalid={errors.telegram ? true : undefined}
                onChange={(event) => patch({ telegram: event.target.value })}
              />
            </Field>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <fieldset id="occupation" tabIndex={-1}>
              <legend>Mashg‘ulot</legend>
              {(
                [
                  ['study', 'O‘qiyman'],
                  ['work', 'Ishlayman'],
                  ['guest', 'Tashqi mehmonman'],
                ] as const
              ).map(([value, label]) => (
                <label key={value} className="choice">
                  <input
                    type="radio"
                    name="occupation"
                    value={value}
                    checked={draft.occupation === value}
                    onChange={() => patch({ occupation: value })}
                  />
                  {label}
                </label>
              ))}
              {errors.occupation ? <p className="error">{errors.occupation}</p> : null}
            </fieldset>
            {draft.occupation === 'study' ? (
              <>
                <fieldset id="institutionKind" tabIndex={-1}>
                  <legend>O‘qish joyi</legend>
                  {kinds.map((kind) => (
                    <label key={kind.id} className="choice">
                      <input
                        type="radio"
                        name="institutionKind"
                        value={kind.id}
                        checked={draft.institutionKind === kind.id}
                        onChange={() => patch({ institutionKind: kind.id })}
                      />
                      {kind.label}
                    </label>
                  ))}
                  {errors.institutionKind ? <p className="error">{errors.institutionKind}</p> : null}
                </fieldset>
                <Field id="institutionName" label="Muassasa nomi" error={errors.institutionName}>
                  <input
                    id="institutionName"
                    name="institutionName"
                    autoComplete="organization"
                    required
                    value={draft.institutionName}
                    aria-invalid={errors.institutionName ? true : undefined}
                    onChange={(event) => patch({ institutionName: event.target.value })}
                  />
                </Field>
                <Field id="classOrGroup" label="Sinf yoki guruh raqami" error={errors.classOrGroup}>
                  <input
                    id="classOrGroup"
                    name="classOrGroup"
                    required
                    value={draft.classOrGroup}
                    aria-invalid={errors.classOrGroup ? true : undefined}
                    onChange={(event) => patch({ classOrGroup: event.target.value })}
                  />
                </Field>
              </>
            ) : null}
            {draft.occupation === 'work' ? (
              <>
                <Field id="workplace" label="Ish manzili" error={errors.workplace}>
                  <textarea
                    id="workplace"
                    name="workplace"
                    autoComplete="street-address"
                    required
                    rows={3}
                    value={draft.workplace}
                    aria-invalid={errors.workplace ? true : undefined}
                    onChange={(event) => patch({ workplace: event.target.value })}
                  />
                </Field>
                <Field id="position" label="Lavozim" error={errors.position}>
                  <input
                    id="position"
                    name="position"
                    autoComplete="organization-title"
                    required
                    value={draft.position}
                    aria-invalid={errors.position ? true : undefined}
                    onChange={(event) => patch({ position: event.target.value })}
                  />
                </Field>
              </>
            ) : null}
            {draft.occupation === 'guest' ? (
              <Field id="guestNote" label="Tashrif maqsadi" error={errors.guestNote}>
                <textarea
                  id="guestNote"
                  name="guestNote"
                  required
                  rows={3}
                  value={draft.guestNote}
                  aria-invalid={errors.guestNote ? true : undefined}
                  onChange={(event) => patch({ guestNote: event.target.value })}
                />
              </Field>
            ) : null}
          </>
        ) : null}

        {step === 4 ? (
          <div>
            <p id="face-hint" className="hint">
              Kamerada bitta yuz ko‘rinsin. So‘ng ko‘zingizni bir marta sekin yumib oching. Shunda tiriklik ham qayd etiladi.
            </p>
            {draft.faceVerified && draft.faceImage ? (
              <div className="face-done">
                <img src={draft.faceImage} alt="Tasdiqlangan yuz surati" width={240} height={320} />
                <p className="status-ok" role="status">
                  Yuz va tiriklik tasdiqlandi.
                </p>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => patch({ faceImage: '', faceVerified: false, livenessVerified: false })}
                >
                  Qayta tekshirish
                </button>
              </div>
            ) : (
              <FaceStep
                onVerified={(image) => patch({ faceImage: image, faceVerified: true, livenessVerified: true })}
              />
            )}
            {errors.face ? (
              <p id="face" tabIndex={-1} className="error" role="alert">
                {errors.face}
              </p>
            ) : null}
          </div>
        ) : null}

        {step === 5 ? (
          <dl className="facts">
            <div>
              <dt>F.I.Sh.</dt>
              <dd>{fullName(draft)}</dd>
            </div>
            <div>
              <dt>Manzil</dt>
              <dd>
                {country.name}, {draft.region}, {resolvedDistrict(draft)}
              </dd>
            </div>
            <div>
              <dt>Telefon</dt>
              <dd>
                {resolvedDial(draft)} {groupPhone(draft.phone, country.id)}
              </dd>
            </div>
            <div>
              <dt>Google pochta</dt>
              <dd>{draft.email.trim().toLowerCase()}</dd>
            </div>
            <div>
              <dt>Telegram</dt>
              <dd>{normalizeTelegram(draft.telegram)}</dd>
            </div>
            <div>
              <dt>Mashg‘ulot</dt>
              <dd>{occupationLine(draft)}</dd>
            </div>
            <div>
              <dt>Yuz</dt>
              <dd>{draft.faceVerified && draft.livenessVerified ? 'Tasdiqlangan' : 'Tasdiqlanmagan'}</dd>
            </div>
          </dl>
        ) : null}

        <div className="form-actions">
          {step > 0 ? (
            <button type="button" className="btn btn-ghost" onClick={() => setStep((value) => value - 1)}>
              Orqaga
            </button>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={() => { setDraft(emptyDraft()); setStep(0) }}>
              Tozalash
            </button>
          )}
          <button className="btn btn-gold" type="submit" enterKeyHint={step === steps.length - 1 ? 'done' : 'next'}>
            {step === steps.length - 1 ? 'Profilni ochish' : 'Davom etish'}
          </button>
        </div>
      </form>
    </div>
  )
}

function occupationLine(draft: Draft) {
  if (draft.occupation === 'study') {
    const kind = kinds.find((item) => item.id === draft.institutionKind)?.label ?? ''
    return `${kind}, ${draft.institutionName}, ${draft.classOrGroup}`.replace(/^, /, '')
  }
  if (draft.occupation === 'work') return `${draft.position}, ${draft.workplace}`
  if (draft.occupation === 'guest') return draft.guestNote
  return ''
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  const described = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ')
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        <span aria-hidden="true"> *</span>
        <span className="sr-only"> majburiy</span>
      </label>
      <Described id={id} described={described}>
        {children}
      </Described>
      {hint ? (
        <p id={`${id}-hint`} className="hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="error">
          {error}
        </p>
      ) : null}
    </div>
  )
}

function Described({
  id,
  described,
  children,
}: {
  id: string
  described: string
  children: ReactNode
}) {
  if (id === 'phone' || !described || !isValidElement(children)) return children
  const type = (children as ReactElement).type
  if (type !== 'input' && type !== 'select' && type !== 'textarea') return children
  return cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, {
    'aria-describedby': described,
  })
}
