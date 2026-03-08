import { type Node, type Edge } from 'reactflow'

/* ══════════════════════════════════════════════
   French income tax & revenue analysis engine
   ══════════════════════════════════════════════ */

// ── Types ──

export type RevenuType = 'salaire' | 'foncier' | 'capitaux' | 'bic' | 'pension' | 'autre'

export interface RevenuSource {
  nodeId: string
  label: string
  itemId: string
  type: RevenuType
  brut: number
  charges: number
  net: number
}

export interface TrancheDetail {
  from: number
  to: number
  rate: number
  amount: number
}

export interface IRResult {
  revenuBrut: number
  revenuNet: number
  revenuImposable: number
  parts: number
  quotientFamilial: number
  tranches: TrancheDetail[]
  impot: number
  tmi: number
  tauxEffectif: number
  csg: number
  netApresImpot: number
}

export interface RetraiteEstimate {
  salaireMoyenBrut: number
  pensionEstimee: number
  tauxRemplacement: number
}

export interface RevenusAnalysis {
  sources: RevenuSource[]
  byType: Record<RevenuType, number>
  ir: IRResult
  retraite: RetraiteEstimate | null
}

// ── Barème IR 2024 (revenus 2023) ──

const TRANCHES_IR = [
  { limit: 11_294, rate: 0 },
  { limit: 28_797, rate: 0.11 },
  { limit: 82_341, rate: 0.30 },
  { limit: 177_106, rate: 0.41 },
  { limit: Infinity, rate: 0.45 },
]

// ── Parsing ──

function parseAmount(s?: string | number): number {
  if (s === undefined || s === null || s === '') return 0
  const str = String(s).replace(/[^\d.,\-]/g, '').replace(',', '.')
  return parseFloat(str) || 0
}

// ── Revenue type mapping ──

const REVENU_TYPE_MAP: Record<string, RevenuType> = {
  'employeur': 'salaire',
  'associe': 'salaire',
  'entreprise': 'bic',
  'client': 'bic',
  'bien-immobilier': 'foncier',
  'placement-financier': 'capitaux',
  'epargne': 'capitaux',
  'cryptomonnaie': 'capitaux',
  'compte-bancaire': 'capitaux',
  'retraite': 'pension',
  'contrat-assurance': 'pension',
  'prevoyance': 'pension',
}

// ── Quotient familial ──

function computeParts(
  hasConjoint: boolean,
  nbEnfants: number,
): number {
  let parts = hasConjoint ? 2 : 1
  const half = Math.min(nbEnfants, 2)
  const full = Math.max(0, nbEnfants - 2)
  parts += half * 0.5 + full * 1
  return parts
}

// ── IR computation ──

function computeIR(revenuImposable: number, parts: number): {
  impot: number
  tmi: number
  tranches: TrancheDetail[]
  quotientFamilial: number
} {
  const qf = revenuImposable / parts
  const tranches: TrancheDetail[] = []
  let prevLimit = 0
  let tmi = 0

  for (const { limit, rate } of TRANCHES_IR) {
    const trancheBase = Math.min(qf, limit) - prevLimit
    if (trancheBase <= 0) break
    const amount = Math.round(trancheBase * rate * parts)
    tranches.push({ from: prevLimit, to: Math.min(qf, limit), rate, amount })
    if (rate > 0) tmi = rate
    prevLimit = limit
  }

  const impot = tranches.reduce((s, t) => s + t.amount, 0)
  return { impot, tmi, tranches, quotientFamilial: Math.round(qf) }
}

// ── CSG/CRDS on salaries ──

const TAUX_CSG_SALAIRE = 0.097
const TAUX_CSG_FONCIER = 0.172
const TAUX_CSG_CAPITAUX = 0.172
const TAUX_CSG_PENSION = 0.092

function csgForType(type: RevenuType): number {
  switch (type) {
    case 'salaire': return TAUX_CSG_SALAIRE
    case 'foncier': return TAUX_CSG_FONCIER
    case 'capitaux': return TAUX_CSG_CAPITAUX
    case 'pension': return TAUX_CSG_PENSION
    default: return 0
  }
}

// ── Retirement estimation ──

function estimateRetraite(salaireBrutAnnuel: number): RetraiteEstimate {
  const tauxRemplacement = 0.55
  const pensionEstimee = Math.round(salaireBrutAnnuel * tauxRemplacement)
  return {
    salaireMoyenBrut: salaireBrutAnnuel,
    pensionEstimee,
    tauxRemplacement,
  }
}

// ── Main analysis ──

export function analyseRevenus(nodes: Node[], edges: Edge[]): RevenusAnalysis {
  const moiNode = nodes.find((n) => n.data?.itemId === 'moi')

  const sources: RevenuSource[] = []

  for (const node of nodes) {
    if (node.data?.itemId === 'moi') continue
    const itemId = node.data?.itemId as string
    const revType = REVENU_TYPE_MAP[itemId]
    if (!revType) continue

    const revenu = parseAmount(node.data?.revenu)
    if (revenu <= 0) continue

    const isConnected = !moiNode || edges.some((e) =>
      (e.source === moiNode.id && e.target === node.id) ||
      (e.target === moiNode.id && e.source === node.id) ||
      nodes.some((mid) =>
        mid.data?.categoryId === 'patrimoine' &&
        edges.some((e2) =>
          ((e2.source === mid.id && e2.target === node.id) || (e2.target === mid.id && e2.source === node.id)) &&
          ((e.source === mid.id && e.target === moiNode.id) || (e.target === mid.id && e.source === moiNode.id))
        )
      )
    )

    if (!isConnected && moiNode) continue

    const charges = parseAmount(node.data?.charges)
    const net = revenu - charges
    const displayName = node.data?.nom
      ? (node.data?.prenom ? `${node.data.prenom} ${node.data.nom}` : node.data.nom)
      : node.data?.label || itemId

    sources.push({
      nodeId: node.id,
      label: displayName,
      itemId,
      type: revType,
      brut: revenu,
      charges,
      net: Math.max(0, net),
    })
  }

  // Aggregate by type
  const byType: Record<RevenuType, number> = {
    salaire: 0, foncier: 0, capitaux: 0, bic: 0, pension: 0, autre: 0,
  }
  for (const s of sources) byType[s.type] += s.net

  const revenuBrut = sources.reduce((s, r) => s + r.brut, 0)
  const totalCharges = sources.reduce((s, r) => s + r.charges, 0)
  const revenuNet = revenuBrut - totalCharges

  // Deduction forfaitaire 10% on salaires for IR
  const abattementSalaires = Math.min(byType.salaire * 0.1, 14_171)
  const revenuImposable = Math.max(0, revenuNet - abattementSalaires)

  // Determine parts from canvas
  const procheNodes = nodes.filter((n) => n.data?.categoryId === 'proche' && n.data?.itemId !== 'moi')
  const hasConjoint = procheNodes.some((n) => n.data?.itemId === 'conjoint')
  const nbEnfants = procheNodes.filter((n) => n.data?.itemId === 'enfant').length
  const parts = computeParts(hasConjoint, nbEnfants)

  const { impot, tmi, tranches, quotientFamilial } = computeIR(revenuImposable, parts)

  // CSG/CRDS
  let totalCsg = 0
  for (const s of sources) {
    totalCsg += Math.round(s.brut * csgForType(s.type))
  }

  const tauxEffectif = revenuNet > 0 ? impot / revenuNet : 0
  const netApresImpot = Math.max(0, revenuNet - impot - totalCsg)

  const ir: IRResult = {
    revenuBrut,
    revenuNet,
    revenuImposable,
    parts,
    quotientFamilial,
    tranches,
    impot,
    tmi,
    tauxEffectif,
    csg: totalCsg,
    netApresImpot,
  }

  // Retirement estimate (from salary income)
  let retraite: RetraiteEstimate | null = null
  if (byType.salaire > 0) {
    retraite = estimateRetraite(byType.salaire)
  }

  return { sources, byType, ir, retraite }
}

// ── Formatters ──

export function formatEuro(n: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
  }).format(n)
}

export function formatPercent(n: number): string {
  return (n * 100).toFixed(1) + ' %'
}

export const REVENU_TYPE_LABELS: Record<RevenuType, string> = {
  salaire: 'Salaires & traitements',
  foncier: 'Revenus fonciers',
  capitaux: 'Revenus de capitaux mobiliers',
  bic: 'BIC / BNC',
  pension: 'Pensions & retraites',
  autre: 'Autres revenus',
}

export const REVENU_TYPE_COLORS: Record<RevenuType, string> = {
  salaire: '#6366f1',
  foncier: '#8b5cf6',
  capitaux: '#10b981',
  bic: '#f59e0b',
  pension: '#3b82f6',
  autre: '#94a3b8',
}

// ── Revenue field config per item type ──

export interface RevenuFieldConfig {
  label: string
  placeholder: string
  type: RevenuType
  chargesLabel?: string
  chargesPlaceholder?: string
}

export const REVENU_FIELDS: Record<string, RevenuFieldConfig> = {
  'employeur': { label: 'Salaire brut annuel', placeholder: 'ex: 45 000 €', type: 'salaire' },
  'associe': { label: 'Revenus annuels', placeholder: 'ex: 30 000 €', type: 'salaire' },
  'client': { label: 'CA annuel client', placeholder: 'ex: 15 000 €', type: 'bic' },
  'bien-immobilier': {
    label: 'Revenus locatifs annuels', placeholder: 'ex: 12 000 €', type: 'foncier',
    chargesLabel: 'Charges annuelles (taxe, copro...)', chargesPlaceholder: 'ex: 3 000 €',
  },
  'placement-financier': { label: 'Revenus annuels (dividendes, +values)', placeholder: 'ex: 3 000 €', type: 'capitaux' },
  'epargne': { label: 'Intérêts annuels', placeholder: 'ex: 500 €', type: 'capitaux' },
  'cryptomonnaie': { label: 'Plus-values réalisées / an', placeholder: 'ex: 2 000 €', type: 'capitaux' },
  'entreprise': {
    label: 'Rémunération annuelle', placeholder: 'ex: 60 000 €', type: 'bic',
    chargesLabel: 'Charges sociales / an', chargesPlaceholder: 'ex: 15 000 €',
  },
  'compte-bancaire': { label: 'Intérêts annuels', placeholder: 'ex: 200 €', type: 'capitaux' },
  'retraite': { label: 'Pension annuelle', placeholder: 'ex: 18 000 €', type: 'pension' },
  'contrat-assurance': { label: 'Rente annuelle', placeholder: 'ex: 6 000 €', type: 'pension' },
  'prevoyance': { label: 'Revenus prévoyance / an', placeholder: 'ex: 12 000 €', type: 'pension' },
}
