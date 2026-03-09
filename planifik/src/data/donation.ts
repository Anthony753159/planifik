// Donation-partage and simple donation tax engine
// Abattements renew every 15 years

export interface DonationResult {
  donateur: string
  donataire: string
  type: string // enfant, conjoint, petit-enfant, etc.
  montant: number
  abattement: number
  taxable: number
  droits: number
  tauxEffectif: number
}

export interface DonationSimulation {
  donations: DonationResult[]
  totalDonne: number
  totalDroits: number
  economieVsSuccession: number
}

// Abattements donation (same as succession for most, renew every 15 years)
const ABATTEMENTS_DONATION: Record<string, number> = {
  'conjoint-marie': 80_798,
  'conjoint-pacse': 80_798,
  enfant: 100_000,
  'petit-enfant': 31_865,
  'arriere-petit-enfant': 5_310,
  'frere-soeur': 15_932,
  'neveu-niece': 7_967,
  autre: 1_594,
}

// Don familial exonéré (Sarkozy) — up to 31,865€ per child/grandchild if donateur < 80 ans
const DON_FAMILIAL_EXONERE = 31_865

interface Bracket { limit: number; rate: number }

const BAREME_LIGNE_DIRECTE: Bracket[] = [
  { limit: 8_072, rate: 0.05 },
  { limit: 12_109, rate: 0.10 },
  { limit: 15_932, rate: 0.15 },
  { limit: 552_324, rate: 0.20 },
  { limit: 902_838, rate: 0.30 },
  { limit: 1_805_677, rate: 0.40 },
  { limit: Infinity, rate: 0.45 },
]

const BAREME_CONJOINT: Bracket[] = [
  { limit: 8_072, rate: 0.05 },
  { limit: 15_932, rate: 0.10 },
  { limit: 31_865, rate: 0.15 },
  { limit: 552_324, rate: 0.20 },
  { limit: 902_838, rate: 0.30 },
  { limit: 1_805_677, rate: 0.40 },
  { limit: Infinity, rate: 0.45 },
]

const BAREME_FRERE_SOEUR: Bracket[] = [
  { limit: 24_430, rate: 0.35 },
  { limit: Infinity, rate: 0.45 },
]

const BAREME_AUTRE: Bracket[] = [
  { limit: Infinity, rate: 0.60 },
]

function getBaremeDonation(type: string): Bracket[] {
  if (type === 'enfant' || type === 'petit-enfant' || type === 'arriere-petit-enfant') return BAREME_LIGNE_DIRECTE
  if (type.startsWith('conjoint')) return BAREME_CONJOINT
  if (type === 'frere-soeur') return BAREME_FRERE_SOEUR
  return BAREME_AUTRE
}

function computeTax(taxable: number, bareme: Bracket[]): number {
  if (taxable <= 0) return 0
  let tax = 0
  let remaining = taxable
  let prevLimit = 0
  for (const { limit, rate } of bareme) {
    const tranche = Math.min(remaining, limit - prevLimit)
    if (tranche <= 0) break
    tax += tranche * rate
    remaining -= tranche
    prevLimit = limit
  }
  return Math.round(tax)
}

export function computeDonation(
  montant: number,
  type: string,
  donateur: string,
  donataire: string
): DonationResult {
  const abattement = ABATTEMENTS_DONATION[type] ?? 1_594
  const taxable = Math.max(0, montant - abattement)
  const bareme = getBaremeDonation(type)
  const droits = computeTax(taxable, bareme)
  const tauxEffectif = montant > 0 ? droits / montant : 0

  return { donateur, donataire, type, montant, abattement, taxable, droits, tauxEffectif }
}

export function simulateDonations(
  patrimoine: number,
  heirs: { name: string; type: string }[],
  successionTax: number
): DonationSimulation {
  const donations: DonationResult[] = []
  const eligibleHeirs = heirs.filter(h =>
    ['enfant', 'petit-enfant', 'conjoint-marie', 'conjoint-pacse'].includes(h.type)
  )

  for (const heir of eligibleHeirs) {
    const abattement = ABATTEMENTS_DONATION[heir.type] ?? 1_594
    const suggestedAmount = Math.min(abattement, patrimoine / Math.max(eligibleHeirs.length, 1))
    if (suggestedAmount <= 0) continue
    donations.push(computeDonation(suggestedAmount, heir.type, 'Vous', heir.name))
  }

  const totalDonne = donations.reduce((s, d) => s + d.montant, 0)
  const totalDroits = donations.reduce((s, d) => s + d.droits, 0)
  const economieVsSuccession = Math.max(0, successionTax - totalDroits)

  return { donations, totalDonne, totalDroits, economieVsSuccession }
}

export { DON_FAMILIAL_EXONERE }
