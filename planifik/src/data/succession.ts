import { type Node, type Edge } from 'reactflow'

// ── Types ──

export interface HeirResult {
  nodeId: string
  name: string
  type: string
  ordre: number
  share: number
  shareAmount: number
  abattement: number
  taxableAmount: number
  tax: number
  effectiveRate: number
}

export interface SuccessionResult {
  patrimoineBrut: number
  assuranceVie: number
  actifSuccessoral: number
  reserveHereditaire: number
  quotiteDisponible: number
  heirs: HeirResult[]
  totalTax: number
  effectiveRate: number
}

// ── Parsing ──

function parseAmount(s?: string): number {
  if (!s) return 0
  const cleaned = s.replace(/[^\d.,]/g, '').replace(',', '.')
  return parseFloat(cleaned) || 0
}

// ── Abattements (2024) ──

const ABATTEMENTS: Record<string, number> = {
  conjoint: Infinity,
  enfant: 100_000,
  parent: 100_000,
  'petit-enfant': 1_594,
  'frere-soeur': 15_932,
  'neveu-niece': 7_967,
  ami: 1_594,
  'autre-membre': 1_594,
}

// ── Barèmes ──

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

const BAREME_FRERE_SOEUR: Bracket[] = [
  { limit: 24_430, rate: 0.35 },
  { limit: Infinity, rate: 0.45 },
]

const BAREME_NEVEU_NIECE: Bracket[] = [
  { limit: Infinity, rate: 0.55 },
]

const BAREME_AUTRE: Bracket[] = [
  { limit: Infinity, rate: 0.60 },
]

function getBareme(type: string): Bracket[] {
  switch (type) {
    case 'conjoint': return [] // exonéré
    case 'enfant':
    case 'parent':
    case 'petit-enfant':
      return BAREME_LIGNE_DIRECTE
    case 'frere-soeur':
      return BAREME_FRERE_SOEUR
    case 'neveu-niece':
      return BAREME_NEVEU_NIECE
    default:
      return BAREME_AUTRE
  }
}

function computeTaxFromBareme(taxable: number, bareme: Bracket[]): number {
  if (taxable <= 0 || bareme.length === 0) return 0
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

// ── Ordre de succession ──

function getOrdre(type: string): number {
  switch (type) {
    case 'enfant':
    case 'petit-enfant':
      return 1
    case 'parent':
      return 2
    case 'frere-soeur':
      return 3
    case 'neveu-niece':
      return 4
    case 'ami':
    case 'autre-membre':
      return 5
    default:
      return 6
  }
}

// ── Dévolution légale ──

interface HeirDraft {
  nodeId: string
  name: string
  type: string
  ordre: number
  share: number
}

function computeLegalShares(drafts: HeirDraft[]): void {
  const conjoint = drafts.find((h) => h.type === 'conjoint')
  const enfants = drafts.filter((h) => h.type === 'enfant')
  const petitsEnfants = drafts.filter((h) => h.type === 'petit-enfant')
  const parents = drafts.filter((h) => h.type === 'parent')
  const siblings = drafts.filter((h) => h.type === 'frere-soeur')
  const neveuxNieces = drafts.filter((h) => h.type === 'neveu-niece')
  const autres = drafts.filter((h) => !['conjoint', 'enfant', 'petit-enfant', 'parent', 'frere-soeur', 'neveu-niece'].includes(h.type))

  // Descendants (enfants + petits-enfants par représentation)
  const descendants = [...enfants, ...petitsEnfants]

  if (descendants.length > 0) {
    if (conjoint) {
      // Conjoint: 1/4 en pleine propriété (option classique)
      conjoint.share = 0.25
      const remaining = 0.75
      descendants.forEach((d) => (d.share = remaining / descendants.length))
    } else {
      descendants.forEach((d) => (d.share = 1 / descendants.length))
    }
    return
  }

  // Pas de descendants
  if (conjoint) {
    if (parents.length === 2) {
      parents.forEach((p) => (p.share = 0.25))
      conjoint.share = 0.50
    } else if (parents.length === 1) {
      parents[0].share = 0.25
      conjoint.share = 0.75
    } else {
      conjoint.share = 1.0
    }
    return
  }

  // Ni descendants, ni conjoint
  if (parents.length > 0) {
    if (siblings.length > 0) {
      parents.forEach((p) => (p.share = 0.25))
      const rest = 1 - parents.length * 0.25
      siblings.forEach((s) => (s.share = rest / siblings.length))
    } else {
      parents.forEach((p) => (p.share = 1 / parents.length))
    }
    return
  }

  // Ni descendants, ni conjoint, ni parents
  if (siblings.length > 0) {
    siblings.forEach((s) => (s.share = 1 / siblings.length))
    return
  }

  if (neveuxNieces.length > 0) {
    neveuxNieces.forEach((n) => (n.share = 1 / neveuxNieces.length))
    return
  }

  if (autres.length > 0) {
    autres.forEach((a) => (a.share = 1 / autres.length))
  }
}

// ── Réserve héréditaire ──

function computeReserve(nbEnfants: number): number {
  if (nbEnfants === 0) return 0
  if (nbEnfants === 1) return 0.5
  if (nbEnfants === 2) return 2 / 3
  return 0.75 // 3+
}

// ── Main computation ──

export function computeSuccession(nodes: Node[], edges: Edge[]): SuccessionResult {
  // 1. Compute patrimoine (applying quotité for co-owned assets)
  const patrimoineNodes = nodes.filter((n) => n.data?.categoryId === 'patrimoine')
  const assuranceVieNodes = nodes.filter((n) => n.data?.itemId === 'contrat-assurance')

  let patrimoineBrut = 0
  for (const n of patrimoineNodes) {
    const brut = parseAmount(n.data?.valeur)
    const regime = n.data?.regime as string | undefined
    const quotiteRaw = n.data?.quotite as string | number | undefined
    const quotitePct = regime && regime !== 'pleine-propriete' && quotiteRaw
      ? Math.max(0, Math.min(100, parseFloat(String(quotiteRaw)) || 100))
      : 100
    patrimoineBrut += brut * (quotitePct / 100)
  }

  let assuranceVie = 0
  for (const n of assuranceVieNodes) {
    const brut = parseAmount(n.data?.valeur)
    const regime = n.data?.regime as string | undefined
    const quotiteRaw = n.data?.quotite as string | number | undefined
    const quotitePct = regime && regime !== 'pleine-propriete' && quotiteRaw
      ? Math.max(0, Math.min(100, parseFloat(String(quotiteRaw)) || 100))
      : 100
    assuranceVie += brut * (quotitePct / 100)
  }

  // Assurance vie transmitted hors succession
  const actifSuccessoral = Math.max(0, patrimoineBrut)

  if (actifSuccessoral === 0) {
    return {
      patrimoineBrut,
      assuranceVie,
      actifSuccessoral,
      reserveHereditaire: 0,
      quotiteDisponible: 0,
      heirs: [],
      totalTax: 0,
      effectiveRate: 0,
    }
  }

  // 2. Identify heirs from proche nodes connected to "moi" or patrimoine
  const moiNode = nodes.find((n) => n.data?.itemId === 'moi')
  const procheNodes = nodes.filter((n) => n.data?.categoryId === 'proche' && n.data?.itemId !== 'moi')

  // Filter to those actually connected (directly or via patrimoine)
  const connectedProches = procheNodes.filter((proche) => {
    return edges.some((e) => {
      const isDirectlyConnected =
        (e.source === moiNode?.id && e.target === proche.id) ||
        (e.target === moiNode?.id && e.source === proche.id)

      const isConnectedViaPatrimoine = patrimoineNodes.some((pn) =>
        (e.source === pn.id && e.target === proche.id) ||
        (e.target === pn.id && e.source === proche.id)
      )

      return isDirectlyConnected || isConnectedViaPatrimoine
    })
  })

  // If no connected proches, use all proches as potential heirs
  const heirSources = connectedProches.length > 0 ? connectedProches : procheNodes

  // 3. Build heir drafts
  const drafts: HeirDraft[] = heirSources.map((n) => ({
    nodeId: n.id,
    name: n.data?.nom
      ? (n.data?.prenom ? `${n.data.prenom} ${n.data.nom}` : n.data.nom)
      : n.data?.label || 'Inconnu',
    type: n.data?.itemId || 'autre-membre',
    ordre: getOrdre(n.data?.itemId || ''),
    share: 0,
  }))

  if (drafts.length === 0) {
    return {
      patrimoineBrut,
      assuranceVie,
      actifSuccessoral,
      reserveHereditaire: 0,
      quotiteDisponible: actifSuccessoral,
      heirs: [],
      totalTax: 0,
      effectiveRate: 0,
    }
  }

  // 4. Compute legal shares
  computeLegalShares(drafts)

  // 5. Réserve héréditaire
  const nbEnfants = drafts.filter((d) => d.type === 'enfant' || d.type === 'petit-enfant').length
  const reservePct = computeReserve(nbEnfants)
  const reserveHereditaire = actifSuccessoral * reservePct
  const quotiteDisponible = actifSuccessoral * (1 - reservePct)

  // 6. Compute tax per heir
  const heirs: HeirResult[] = drafts
    .filter((d) => d.share > 0)
    .map((d) => {
      const shareAmount = Math.round(actifSuccessoral * d.share)
      const abattement = ABATTEMENTS[d.type] ?? 1_594
      const taxableAmount = Math.max(0, shareAmount - abattement)
      const bareme = getBareme(d.type)
      const tax = computeTaxFromBareme(taxableAmount, bareme)
      const effectiveRate = shareAmount > 0 ? tax / shareAmount : 0

      return {
        nodeId: d.nodeId,
        name: d.name,
        type: d.type,
        ordre: d.ordre,
        share: d.share,
        shareAmount,
        abattement: Math.min(abattement, shareAmount),
        taxableAmount,
        tax,
        effectiveRate,
      }
    })
    .sort((a, b) => a.ordre - b.ordre)

  const totalTax = heirs.reduce((sum, h) => sum + h.tax, 0)
  const effectiveRate = actifSuccessoral > 0 ? totalTax / actifSuccessoral : 0

  return {
    patrimoineBrut,
    assuranceVie,
    actifSuccessoral,
    reserveHereditaire,
    quotiteDisponible,
    heirs,
    totalTax,
    effectiveRate,
  }
}

// ── Bracket detail for UI ──

export interface TaxBracketDetail {
  from: number
  to: number
  rate: number
  base: number
  amount: number
}

export function computeTaxBracketDetails(taxable: number, type: string): TaxBracketDetail[] {
  const bareme = getBareme(type)
  if (taxable <= 0 || bareme.length === 0) return []

  const details: TaxBracketDetail[] = []
  let remaining = taxable
  let prevLimit = 0

  for (const { limit, rate } of bareme) {
    const tranche = Math.min(remaining, limit - prevLimit)
    if (tranche <= 0) break
    details.push({
      from: prevLimit,
      to: prevLimit + tranche,
      rate,
      base: tranche,
      amount: Math.round(tranche * rate),
    })
    remaining -= tranche
    prevLimit = limit
  }

  return details
}

// ── Formatters ──

export function formatEuro(n: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
}

export function formatPercent(n: number): string {
  return (n * 100).toFixed(1) + ' %'
}

export function heirTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    conjoint: 'Conjoint(e)',
    enfant: 'Enfant',
    parent: 'Parent',
    'frere-soeur': 'Frère/Sœur',
    'petit-enfant': 'Petit-enfant',
    'neveu-niece': 'Neveu/Nièce',
    ami: 'Ami',
    'autre-membre': 'Autre',
  }
  return labels[type] || type
}
