import { Link, useParams } from 'react-router-dom'
import type { InstitutionKind } from '../domain/types.ts'
import { groupPhone, prettyDate } from '../lib/format.ts'
import { cardQrUrl, findMember } from '../lib/social.ts'
import { usePageTitle } from '../lib/title.ts'

const kindLabel: Record<InstitutionKind, string> = {
  maktab: 'Maktab',
  kollej: 'Kollej',
  institut: 'Institut',
  universitet: 'Universitet',
}

export function CardPage() {
  const { cardId = '' } = useParams()
  const member = findMember(cardId)
  usePageTitle(member ? `Karta · ${member.cardNumber}` : 'Elektron karta')

  if (!member) {
    return (
      <div className="page">
        <h1>Karta topilmadi</h1>
        <p className="lead">QR koddagi havola noto‘g‘ri yoki foydalanuvchi o‘chirilgan.</p>
        <Link className="btn btn-pine" to="/">
          Bosh sahifa
        </Link>
      </div>
    )
  }

  const work =
    member.occupation === 'study'
      ? `${member.institutionKind ? kindLabel[member.institutionKind] : ''}, ${member.institutionName}, ${member.classOrGroup}`
      : member.occupation === 'work'
        ? `${member.position}, ${member.workplace}`
        : member.guestNote

  return (
    <div className="page card-scan">
      <article className="e-card e-card-large">
        <div className="e-card-top">
          <div>
            <p className="kicker">JPI ARM elektron karta</p>
            <h1>
              {member.lastName} {member.firstName} {member.patronymic}
            </h1>
            <p>{member.cardNumber}</p>
          </div>
          <img src={cardQrUrl(member.id)} alt="Elektron karta QR kodi" width={160} height={160} />
        </div>
        <dl className="facts">
          <div>
            <dt>Manzil</dt>
            <dd>
              {member.countryName}, {member.region}, {member.district}
            </dd>
          </div>
          <div>
            <dt>Telefon</dt>
            <dd>
              {member.dialCode} {groupPhone(member.phone, 'uz')}
            </dd>
          </div>
          <div>
            <dt>Pochta</dt>
            <dd>{member.email}</dd>
          </div>
          <div>
            <dt>Telegram</dt>
            <dd>{member.telegram}</dd>
          </div>
          <div>
            <dt>Mashg‘ulot</dt>
            <dd>{work}</dd>
          </div>
          <div>
            <dt>Rol</dt>
            <dd>{member.roleLabel}</dd>
          </div>
          <div>
            <dt>A’zo bo‘lgan sana</dt>
            <dd>{prettyDate(member.createdAt)}</dd>
          </div>
        </dl>
        <Link className="btn btn-pine" to={`/foydalanuvchi/${member.id}`}>
          Ochiq profil
        </Link>
      </article>
    </div>
  )
}
