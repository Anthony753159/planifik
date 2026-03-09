// IFI — Impôt sur la Fortune Immobilière
// Applies when net real estate patrimony > 1.3M€

export interface IFIResult {
  patrimoineImmobilierBrut: number
  dettes: number
  patrimoineNet: number
  isAssujetti: boolean
  montantIFI: number
  tranches: { from: number; to: number; rate: number; amount: number }[]
}

// Barème IFI 2024
const TRANCHES_IFI = [
  { limit: 800_000, rate: 0 },
  { limit: 1_300_000, rate: 0.005 },
  { limit: 2_570_000, rate: 0.007 },
  { limit: 5_000_000, rate: 0.01 },
  { limit: 10_000_000, rate: 0.0125 },
  { limit: Infinity, rate: 0.015 },
]

// Abattement 30% sur la résidence principale
const ABATTEMENT_RP = 0.30

export function computeIFI(
  biensImmobiliers: { valeur: number; isResidencePrincipale: boolean; quotite: number }[],
  dettes: number = 0
): IFIResult {
  let brut = 0
  for (const bien of biensImmobiliers) {
    const valeurAjustee = bien.isResidencePrincipale
      ? bien.valeur * (1 - ABATTEMENT_RP) * (bien.quotite / 100)
      : bien.valeur * (bien.quotite / 100)
    brut += valeurAjustee
  }

  const patrimoineNet = Math.max(0, brut - dettes)
  const isAssujetti = patrimoineNet > 1_300_000

  if (!isAssujetti) {
    return { patrimoineImmobilierBrut: brut, dettes, patrimoineNet, isAssujetti, montantIFI: 0, tranches: [] }
  }

  const tranches: { from: number; to: number; rate: number; amount: number }[] = []
  let remaining = patrimoineNet
  let prevLimit = 0

  for (const { limit, rate } of TRANCHES_IFI) {
    const tranche = Math.min(remaining, limit - prevLimit)
    if (tranche <= 0) break
    const amount = Math.round(tranche * rate)
    if (rate > 0) {
      tranches.push({ from: prevLimit, to: prevLimit + tranche, rate, amount })
    }
    remaining -= tranche
    prevLimit = limit
  }

  const montantIFI = tranches.reduce((s, t) => s + t.amount, 0)

  return { patrimoineImmobilierBrut: brut, dettes, patrimoineNet, isAssujetti, montantIFI, tranches }
}
