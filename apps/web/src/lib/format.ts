export function money(value: number) {
  return `${new Intl.NumberFormat('uz-UZ').format(value)} so'm`
}

export function prettyDate(iso: string) {
  return new Intl.DateTimeFormat('uz-UZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(iso))
}

export function groupPhone(digits: string, countryId: string) {
  if (countryId === 'uz' && digits.length === 9) {
    return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7)}`
  }
  return digits
}

export function fullName(parts: { lastName: string; firstName: string; patronymic: string }) {
  return `${parts.lastName} ${parts.firstName} ${parts.patronymic}`.trim()
}
