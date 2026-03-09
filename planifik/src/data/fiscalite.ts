import { type Node, type Edge } from 'reactflow'

/* ══════════════════════════════════════════════
   French income tax & revenue analysis engine
   ══════════════════════════════════════════════ */

// ── Types ──

export type RevenuType = 'salaire' | 'foncier' | 'capitaux' | 'bic' | 'pension' | 'autre'

export type StatutPro = 'salarie' | 'tns-artisan' | 'tns-liberal' | 'tns-auto' | ''
export type SousTypeCapital = 'dividendes' | 'interets' | 'plus-values' | ''

export interface RevenuSource {
  nodeId: string
  label: string
  itemId: string
  type: RevenuType
  statutPro: StatutPro
  sousTypeCapital: SousTypeCapital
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

export interface RetraiteRegime {
  label: string
  type: 'salarie' | 'tns-ssi' | 'tns-cipav' | 'tns-auto'
  revenus: number
  tauxRemplacement: number
  pensionEstimee: number
}

export interface RetraiteEstimate {
  regimes: RetraiteRegime[]
  totalPension: number
  totalRevenus: number
  tauxGlobal: number
}

export interface PFUComparison {
  totalCapitaux: number
  dividendes: number
  interets: number
  plusValues: number
  pfuTotal: number
  baremeTotal: number
  meilleurOption: 'pfu' | 'bareme'
  economie: number
}

export interface RevenusAnalysis {
  sources: RevenuSource[]
  byType: Record<RevenuType, number>
  ir: IRResult
  retraite: RetraiteEstimate | null
  pfu: PFUComparison | null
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

// ── Dynamic revenue type resolution ──

function resolveRevenuType(itemId: string, statutPro?: string): RevenuType | null {
  if (itemId === 'employeur') return 'salaire'

  if (itemId === 'entreprise' || itemId === 'associe') {
    if (statutPro === 'salarie') return 'salaire'
    return 'bic'
  }

  if (itemId === 'client') return 'bic'
  if (itemId === 'bien-immobilier') return 'foncier'
  if (itemId === 'placement-financier') return 'capitaux'
  if (itemId === 'epargne') return 'capitaux'
  if (itemId === 'cryptomonnaie') return 'capitaux'
  if (itemId === 'compte-bancaire') return 'capitaux'
  if (itemId === 'retraite') return 'pension'
  if (itemId === 'contrat-assurance') return 'pension'
  if (itemId === 'prevoyance') return 'pension'

  return null
}

// ── Quotient familial ──

function computeParts(hasConjoint: boolean, nbEnfants: number): number {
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

// ── CSG/CRDS rates ──

const TAUX_CSG_SALAIRE = 0.097
const TAUX_CSG_FONCIER = 0.172
const TAUX_CSG_CAPITAUX = 0.172
const TAUX_CSG_PENSION = 0.092

function csgForType(type: RevenuType, statutPro: StatutPro): number {
  switch (type) {
    case 'salaire': return TAUX_CSG_SALAIRE
    case 'foncier': return TAUX_CSG_FONCIER
    case 'capitaux': return TAUX_CSG_CAPITAUX
    case 'pension': return TAUX_CSG_PENSION
    case 'bic':
      // TNS CSG is typically included in the cotisations sociales (charges field)
      // but if statut is not set, apply a default rate
      if (!statutPro) return 0.097
      return 0 // included in charges for TNS
    default: return 0
  }
}

// ── Retirement estimation by regime ──

const TAUX_RETRAITE: Record<string, { taux: number; label: string; type: RetraiteRegime['type'] }> = {
  'salarie':     { taux: 0.55,  label: 'Salarié — CNAV + AGIRC-ARRCO',       type: 'salarie' },
  'tns-artisan': { taux: 0.40,  label: 'TNS — SSI (artisan / commerçant)',     type: 'tns-ssi' },
  'tns-liberal': { taux: 0.35,  label: 'TNS — CIPAV / CNAVPL (libéral)',       type: 'tns-cipav' },
  'tns-auto':    { taux: 0.30,  label: 'TNS — Auto-entrepreneur',              type: 'tns-auto' },
}

function estimateRetraite(sources: RevenuSource[]): RetraiteEstimate | null {
  const buckets = new Map<string, number>()

  for (const src of sources) {
    let regime: string
    if (src.type === 'salaire') {
      regime = 'salarie'
    } else if (src.type === 'bic') {
      regime = src.statutPro || 'tns-artisan'
    } else {
      continue // pensions, capitaux, foncier don't contribute to retirement
    }

    buckets.set(regime, (buckets.get(regime) || 0) + src.brut)
  }

  if (buckets.size === 0) return null

  const regimes: RetraiteRegime[] = []
  for (const [key, revenus] of buckets) {
    const cfg = TAUX_RETRAITE[key]
    if (!cfg) continue
    regimes.push({
      label: cfg.label,
      type: cfg.type,
      revenus,
      tauxRemplacement: cfg.taux,
      pensionEstimee: Math.round(revenus * cfg.taux),
    })
  }

  const totalPension = regimes.reduce((s, r) => s + r.pensionEstimee, 0)
  const totalRevenus = regimes.reduce((s, r) => s + r.revenus, 0)
  const tauxGlobal = totalRevenus > 0 ? totalPension / totalRevenus : 0

  return { regimes, totalPension, totalRevenus, tauxGlobal }
}

// ── PFU vs Barème comparison ──

function computePFU(sources: RevenuSource[], tmi: number): PFUComparison | null {
  const caps = sources.filter((s) => s.type === 'capitaux')
  if (caps.length === 0) return null

  const dividendes = caps.filter((s) => s.sousTypeCapital === 'dividendes').reduce((s, r) => s + r.net, 0)
  const interets = caps.filter((s) => s.sousTypeCapital === 'interets').reduce((s, r) => s + r.net, 0)
  // plus-values + unspecified sources
  const plusValues = caps.filter((s) => s.sousTypeCapital !== 'dividendes' && s.sousTypeCapital !== 'interets').reduce((s, r) => s + r.net, 0)
  const total = dividendes + interets + plusValues

  if (total <= 0) return null

  // PFU: 12.8% IR + 17.2% social = 30%
  const pfuTotal = Math.round(total * 0.30)

  // Barème: TMI applied, with 40% abatement on dividends, + 17.2% social
  const baremeIRDiv = Math.round(dividendes * 0.60 * tmi) // 40% abatement
  const baremeIRAutre = Math.round((interets + plusValues) * tmi)
  const baremeSocial = Math.round(total * 0.172)
  const baremeTotal = baremeIRDiv + baremeIRAutre + baremeSocial

  return {
    totalCapitaux: total,
    dividendes,
    interets,
    plusValues,
    pfuTotal,
    baremeTotal,
    meilleurOption: pfuTotal <= baremeTotal ? 'pfu' : 'bareme',
    economie: Math.abs(pfuTotal - baremeTotal),
  }
}

// ── Main analysis ──

export function analyseRevenus(nodes: Node[], edges: Edge[]): RevenusAnalysis {
  const moiNode = nodes.find((n) => n.data?.itemId === 'moi')

  const sources: RevenuSource[] = []

  for (const node of nodes) {
    if (node.data?.itemId === 'moi') continue
    const itemId = node.data?.itemId as string
    const statutPro = (node.data?.statutPro as StatutPro) || ''
    const sousTypeCapital = (node.data?.sousTypeCapital as SousTypeCapital) || ''

    const revType = resolveRevenuType(itemId, statutPro)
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
      statutPro,
      sousTypeCapital,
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

  // 10% deduction on salaires for IR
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
    totalCsg += Math.round(s.brut * csgForType(s.type, s.statutPro))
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

  // Retirement estimate — per regime
  const retraite = estimateRetraite(sources)

  // PFU vs Barème comparison
  const pfu = computePFU(sources, tmi)

  return { sources, byType, ir, retraite, pfu }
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

export const STATUT_PRO_LABELS: Record<string, string> = {
  'salarie': 'Salarié',
  'tns-artisan': 'TNS — Artisan / Commerçant',
  'tns-liberal': 'TNS — Profession libérale',
  'tns-auto': 'TNS — Auto-entrepreneur',
}

export const SOUS_TYPE_CAPITAL_LABELS: Record<string, string> = {
  'dividendes': 'Dividendes',
  'interets': 'Intérêts',
  'plus-values': 'Plus-values mobilières',
}

// ── Revenue field config per item type ──

export interface RevenuFieldConfig {
  label: string
  placeholder: string
  type: RevenuType
  chargesLabel?: string
  chargesPlaceholder?: string
  hasStatutPro?: boolean
  hasSousTypeCapital?: boolean
}

export const REVENU_FIELDS: Record<string, RevenuFieldConfig> = {
  'employeur': { label: 'Salaire brut annuel', placeholder: 'ex: 45 000 €', type: 'salaire' },
  'associe': {
    label: 'Rémunération annuelle', placeholder: 'ex: 30 000 €', type: 'salaire',
    chargesLabel: 'Charges sociales / an', chargesPlaceholder: 'ex: 8 000 €',
    hasStatutPro: true,
  },
  'client': { label: 'CA annuel client', placeholder: 'ex: 15 000 €', type: 'bic' },
  'bien-immobilier': {
    label: 'Revenus locatifs annuels', placeholder: 'ex: 12 000 €', type: 'foncier',
    chargesLabel: 'Charges annuelles (taxe, copro...)', chargesPlaceholder: 'ex: 3 000 €',
  },
  'placement-financier': {
    label: 'Revenus annuels', placeholder: 'ex: 3 000 €', type: 'capitaux',
    hasSousTypeCapital: true,
  },
  'epargne': { label: 'Intérêts annuels', placeholder: 'ex: 500 €', type: 'capitaux' },
  'cryptomonnaie': { label: 'Plus-values réalisées / an', placeholder: 'ex: 2 000 €', type: 'capitaux' },
  'entreprise': {
    label: 'Rémunération annuelle', placeholder: 'ex: 60 000 €', type: 'bic',
    chargesLabel: 'Charges sociales / an', chargesPlaceholder: 'ex: 15 000 €',
    hasStatutPro: true,
  },
  'compte-bancaire': { label: 'Intérêts annuels', placeholder: 'ex: 200 €', type: 'capitaux' },
  'retraite': { label: 'Pension annuelle', placeholder: 'ex: 18 000 €', type: 'pension' },
  'contrat-assurance': { label: 'Rente annuelle', placeholder: 'ex: 6 000 €', type: 'pension' },
  'prevoyance': { label: 'Revenus prévoyance / an', placeholder: 'ex: 12 000 €', type: 'pension' },
}
