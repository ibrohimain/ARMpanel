import raw from '@shared/geo.json' with { type: 'json' }

export type Region = {
  name: string
  districts: string[]
}

export type Country = {
  id: string
  name: string
  dial: string
  dialEditable: boolean
  minDigits: number
  digits: number
  regions: Region[] | null
}

export const countries = raw.countries as Country[]

export function findCountry(id: string): Country {
  return countries.find((country) => country.id === id) ?? countries[0]
}

export function findRegion(country: Country, regionName: string): Region | null {
  return country.regions?.find((region) => region.name === regionName) ?? null
}
