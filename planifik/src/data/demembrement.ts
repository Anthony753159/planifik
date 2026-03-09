// Barème article 669 CGI: value of usufruit/nue-propriété based on usufructuary's age
// Returns the percentage of full ownership value for nue-propriété

export interface DemembrementResult {
  ageUsufruitier: number
  valeurTotale: number
  valeurUsufruit: number
  valeurNuePropriete: number
  pctUsufruit: number
  pctNuePropriete: number
}

// Barème fiscal article 669 CGI
const BAREME_669: { maxAge: number; pctUsufruit: number }[] = [
  { maxAge: 20, pctUsufruit: 0.90 },
  { maxAge: 30, pctUsufruit: 0.80 },
  { maxAge: 40, pctUsufruit: 0.70 },
  { maxAge: 50, pctUsufruit: 0.60 },
  { maxAge: 60, pctUsufruit: 0.50 },
  { maxAge: 70, pctUsufruit: 0.40 },
  { maxAge: 80, pctUsufruit: 0.30 },
  { maxAge: 90, pctUsufruit: 0.20 },
  { maxAge: Infinity, pctUsufruit: 0.10 },
]

export function getPctUsufruit(age: number): number {
  for (const b of BAREME_669) {
    if (age <= b.maxAge) return b.pctUsufruit
  }
  return 0.10
}

export function computeDemembrement(valeurTotale: number, ageUsufruitier: number): DemembrementResult {
  const pctUsufruit = getPctUsufruit(ageUsufruitier)
  const pctNuePropriete = 1 - pctUsufruit
  return {
    ageUsufruitier,
    valeurTotale,
    valeurUsufruit: Math.round(valeurTotale * pctUsufruit),
    valeurNuePropriete: Math.round(valeurTotale * pctNuePropriete),
    pctUsufruit,
    pctNuePropriete,
  }
}
