import { type Node, type Edge } from 'reactflow'

// ── Types ──

export interface HeirResult {
  nodeId: string
  name: string
  type: string
  fiscalType: string
  ordre: number
  share: number
  shareAmount: number
  abattement: number
  taxableAmount: number
  tax: number
  effectiveRate: number
  needsTestament: boolean
  hasTestament: boolean
  warning?: string
}

export interface AssuranceVieDetail {
  nodeName: string
  capitalTotal: number
  primesAvant70: number
  primesApres70: number
  beneficiaries: { name: string; part: number; abattement990I: number; taxable990I: number; tax990I: number; taxable757B: number; tax757B: number; totalTax: number }[]
  totalTax: number
}

export interface SuccessionResult {
  patrimoineBrut: number
  partCommunaute: number
  assuranceVie: number
  actifSuccessoral: number
  reserveHereditaire: number
  quotiteDisponible: number
  heirs: HeirResult[]
  excludedPartners: ExcludedPartner[]
  totalTax: number
  effectiveRate: number
  deshérence: boolean
  assuranceVieDetails: AssuranceVieDetail[]
}

export interface ExcludedPartner {
  name: string
  fiscalType: string
  reason: string
}

// ── Parsing ──

function parseAmount(s?: string): number {
  if (!s) return 0
  const cleaned = s.replace(/[^\d.,]/g, '').replace(',', '.')
  return parseFloat(cleaned) || 0
}

// ── Fiscal type resolution for conjoint ──

function resolveFiscalType(itemType: string, regimeMatrimonial?: string): string {
  if (itemType !== 'conjoint') return itemType

  if (!regimeMatrimonial) return 'conjoint-marie'

  if (regimeMatrimonial.startsWith('marie')) return 'conjoint-marie'
  if (regimeMatrimonial === 'pacse') return 'conjoint-pacse'
  if (regimeMatrimonial === 'concubin') return 'conjoint-concubin'
  if (regimeMatrimonial === 'union-libre') return 'conjoint-concubin'

  return 'conjoint-marie'
}

// ── Testament check ──

function checkTestamentProtection(
  heirNodeId: string,
  moiNodeId: string | undefined,
  nodes: Node[],
  edges: Edge[]
): boolean {
  const testamentNodes = nodes.filter((n) => n.data?.itemId === 'testament')
  if (testamentNodes.length === 0) return false

  return testamentNodes.some((tn) =>
    edges.some((e) => {
      const connectedToHeir =
        (e.source === tn.id && e.target === heirNodeId) ||
        (e.target === tn.id && e.source === heirNodeId)
      const connectedToMoi = moiNodeId && (
        (e.source === tn.id && e.target === moiNodeId) ||
        (e.target === tn.id && e.source === moiNodeId)
      )
      return connectedToHeir || connectedToMoi
    })
  )
}

// ── Abattements (2024) ──

const ABATTEMENTS: Record<string, number> = {
  'conjoint-marie': Infinity,
  'conjoint-pacse': Infinity,
  'conjoint-concubin': 1_594,
  enfant: 100_000,
  parent: 100_000,
  'petit-enfant': 31_865,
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

function getBareme(fiscalType: string): Bracket[] {
  switch (fiscalType) {
    case 'conjoint-marie':
    case 'conjoint-pacse':
      return []
    case 'conjoint-concubin':
      return BAREME_AUTRE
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
  fiscalType: string
  regimeMatrimonial: string
  ordre: number
  share: number
  hasTestament: boolean
  excluded: boolean
}

function computeLegalShares(drafts: HeirDraft[]): void {
  const activeDrafts = drafts.filter((d) => !d.excluded)

  const conjoint = activeDrafts.find((h) => h.type === 'conjoint')
  const enfants = activeDrafts.filter((h) => h.type === 'enfant')
  const petitsEnfants = activeDrafts.filter((h) => h.type === 'petit-enfant')
  const parents = activeDrafts.filter((h) => h.type === 'parent')
  const siblings = activeDrafts.filter((h) => h.type === 'frere-soeur')
  const neveuxNieces = activeDrafts.filter((h) => h.type === 'neveu-niece')
  const autres = activeDrafts.filter((h) => !['conjoint', 'enfant', 'petit-enfant', 'parent', 'frere-soeur', 'neveu-niece'].includes(h.type))

  const isLegalHeir = conjoint && conjoint.fiscalType === 'conjoint-marie'
  const descendants = [...enfants, ...petitsEnfants]

  if (descendants.length > 0) {
    if (conjoint && isLegalHeir) {
      conjoint.share = 0.25
      const remaining = 0.75
      descendants.forEach((d) => (d.share = remaining / descendants.length))
    } else if (conjoint) {
      // Pacsé/concubin WITH testament: quotité disponible only
      const nbDesc = descendants.length
      const reserve = nbDesc === 1 ? 0.5 : nbDesc === 2 ? 2 / 3 : 0.75
      conjoint.share = 1 - reserve
      descendants.forEach((d) => (d.share = reserve / nbDesc))
    } else {
      descendants.forEach((d) => (d.share = 1 / descendants.length))
    }
    return
  }

  if (conjoint) {
    if (isLegalHeir) {
      if (parents.length === 2) {
        parents.forEach((p) => (p.share = 0.25))
        conjoint.share = 0.50
      } else if (parents.length === 1) {
        parents[0].share = 0.25
        conjoint.share = 0.75
      } else {
        conjoint.share = 1.0
      }
    } else {
      // Pacsé/concubin with testament, no descendants — can receive everything
      conjoint.share = 1.0
    }
    return
  }

  // No conjoint (or excluded) — standard legal order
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
  return 0.75
}

// ── Main computation ──

function computeAV990ITax(taxable: number): number {
  if (taxable <= 0) return 0
  const tranche1 = Math.min(taxable, 700_000)
  const tranche2 = Math.max(0, taxable - 700_000)
  return Math.round(tranche1 * 0.20 + tranche2 * 0.3125)
}

export function computeSuccession(nodes: Node[], edges: Edge[]): SuccessionResult {
  const patrimoineNodes = nodes.filter((n) => n.data?.categoryId === 'patrimoine')
  const assuranceVieNodes = nodes.filter((n) => n.data?.itemId === 'contrat-assurance')

  // Detect conjoint and régime for communauté
  const conjointNode = nodes.find((n) => n.data?.itemId === 'conjoint')
  const regimeMatrimonial = (conjointNode?.data?.regimeMatrimonial as string) || ''
  const isCommunaute = regimeMatrimonial === 'marie-communaute-reduite' ||
    regimeMatrimonial === 'marie-communaute-universelle'

  let patrimoineBrut = 0
  let partCommunaute = 0
  for (const n of patrimoineNodes) {
    const brut = parseAmount(n.data?.valeur)
    const regime = n.data?.regime as string | undefined
    const quotiteRaw = n.data?.quotite as string | number | undefined
    const quotitePct = regime && regime !== 'pleine-propriete' && quotiteRaw
      ? Math.max(0, Math.min(100, parseFloat(String(quotiteRaw)) || 100))
      : 100
    let montant = brut * (quotitePct / 100)

    // Biens communs: only 50% enters the estate
    const natureBien = (n.data?.natureBien as string) || 'propre'
    if (isCommunaute && natureBien === 'commun') {
      partCommunaute += montant * 0.5
      montant = montant * 0.5
    }

    patrimoineBrut += montant
  }

  let assuranceVie = 0
  for (const n of assuranceVieNodes) {
    assuranceVie += parseAmount(n.data?.capitalAssure) || parseAmount(n.data?.valeur)
  }

  const actifSuccessoral = Math.max(0, patrimoineBrut)

  const emptyResult: SuccessionResult = {
    patrimoineBrut,
    partCommunaute,
    assuranceVie,
    actifSuccessoral,
    reserveHereditaire: 0,
    quotiteDisponible: actifSuccessoral,
    heirs: [],
    excludedPartners: [],
    totalTax: 0,
    effectiveRate: 0,
    deshérence: false,
    assuranceVieDetails: [],
  }

  if (actifSuccessoral === 0) return emptyResult

  const moiNode = nodes.find((n) => n.data?.itemId === 'moi')
  const procheNodes = nodes.filter((n) => n.data?.categoryId === 'proche' && n.data?.itemId !== 'moi')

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

  const heirSources = connectedProches.length > 0 ? connectedProches : procheNodes

  if (heirSources.length === 0) {
    return { ...emptyResult, deshérence: true, assuranceVieDetails: [] }
  }

  // Build heir drafts with fiscal type + testament check
  const excludedPartners: ExcludedPartner[] = []

  const drafts: HeirDraft[] = heirSources.map((n) => {
    const itemType = n.data?.itemId || 'autre-membre'
    const regimeMatrimonial = (n.data?.regimeMatrimonial as string) || ''
    const fiscalType = resolveFiscalType(itemType, regimeMatrimonial)

    const needsTestament = fiscalType === 'conjoint-pacse' || fiscalType === 'conjoint-concubin'
    const hasTestament = needsTestament
      ? checkTestamentProtection(n.id, moiNode?.id, nodes, edges)
      : true

    // Exclude concubin/pacsé without testament
    const excluded = needsTestament && !hasTestament

    if (excluded) {
      const name = n.data?.nom
        ? (n.data?.prenom ? `${n.data.prenom} ${n.data.nom}` : n.data.nom)
        : n.data?.label || 'Inconnu'
      excludedPartners.push({
        name,
        fiscalType,
        reason: fiscalType === 'conjoint-pacse'
          ? `${name} (pacsé·e) n'est pas héritier·ère légal·e. Sans testament connecté, il/elle n'hérite de rien.`
          : `${name} (concubin·e) n'est pas héritier·ère légal·e. Sans testament connecté, il/elle n'hérite de rien et serait taxé·e à 60%.`,
      })
    }

    return {
      nodeId: n.id,
      name: n.data?.nom
        ? (n.data?.prenom ? `${n.data.prenom} ${n.data.nom}` : n.data.nom)
        : n.data?.label || 'Inconnu',
      type: itemType,
      fiscalType,
      regimeMatrimonial,
      ordre: getOrdre(itemType),
      share: 0,
      hasTestament,
      excluded,
    }
  })

  // Compute legal shares (excluding partners without testament)
  computeLegalShares(drafts)

  // Check déshérence: if no one has a share > 0
  const anyoneInherits = drafts.some((d) => !d.excluded && d.share > 0)
  if (!anyoneInherits) {
    return {
      ...emptyResult,
      excludedPartners,
      deshérence: true,
      assuranceVieDetails: [],
    }
  }

  const nbEnfants = drafts.filter((d) => !d.excluded && (d.type === 'enfant' || d.type === 'petit-enfant')).length
  const reservePct = computeReserve(nbEnfants)
  const reserveHereditaire = actifSuccessoral * reservePct
  const quotiteDisponible = actifSuccessoral * (1 - reservePct)

  // Compute tax per active heir
  const heirs: HeirResult[] = drafts
    .filter((d) => d.share > 0 && !d.excluded)
    .map((d) => {
      const shareAmount = Math.round(actifSuccessoral * d.share)
      const abattement = ABATTEMENTS[d.fiscalType] ?? 1_594
      const taxableAmount = Math.max(0, shareAmount - abattement)
      const bareme = getBareme(d.fiscalType)
      const tax = computeTaxFromBareme(taxableAmount, bareme)
      const effectiveRate = shareAmount > 0 ? tax / shareAmount : 0

      const needsTestament = d.fiscalType === 'conjoint-pacse' || d.fiscalType === 'conjoint-concubin'

      let warning: string | undefined
      if (d.fiscalType === 'conjoint-concubin') {
        warning = 'Concubin(e) : taxé(e) à 60% avec seulement 1 594 € d\'abattement.'
      } else if (d.fiscalType === 'conjoint-pacse' && d.hasTestament) {
        warning = 'Pacsé(e) : exonéré(e) grâce au testament.'
      }

      return {
        nodeId: d.nodeId,
        name: d.name,
        type: d.type,
        fiscalType: d.fiscalType,
        ordre: d.ordre,
        share: d.share,
        shareAmount,
        abattement: Math.min(abattement, shareAmount),
        taxableAmount,
        tax,
        effectiveRate,
        needsTestament,
        hasTestament: d.hasTestament,
        warning,
      }
    })
    .sort((a, b) => a.ordre - b.ordre)

  const totalTax = heirs.reduce((sum, h) => sum + h.tax, 0)
  const effectiveRate = actifSuccessoral > 0 ? totalTax / actifSuccessoral : 0

  // Assurance-vie detailed computation per contract
  const assuranceVieDetails: AssuranceVieDetail[] = assuranceVieNodes.map((avn) => {
    const capital = parseAmount(avn.data?.capitalAssure) || parseAmount(avn.data?.valeur)
    const primesAvant70 = parseAmount(avn.data?.primesAvant70)
    const primesApres70 = parseAmount(avn.data?.primesApres70)
    const nodeName = avn.data?.nom || avn.data?.label || 'Contrat'

    // Find connected beneficiaries (proches connected to this contract)
    const connectedBenefIds = edges
      .filter((e) => e.source === avn.id || e.target === avn.id)
      .map((e) => (e.source === avn.id ? e.target : e.source))
    const benefNodes = connectedBenefIds
      .map((id) => nodes.find((n) => n.id === id))
      .filter((n): n is Node => !!n && n.data?.categoryId === 'proche' && n.data?.itemId !== 'moi')

    const nbBenef = Math.max(benefNodes.length, 1)
    const partAvant70 = primesAvant70 / nbBenef
    const partApres70Global = 30_500

    const beneficiaries = benefNodes.map((bn) => {
      const name = bn.data?.nom ? `${bn.data?.prenom || ''} ${bn.data.nom}`.trim() : bn.data?.label || 'Bénéficiaire'
      const abattement990I = 152_500
      const taxable990I = Math.max(0, partAvant70 - abattement990I)
      const tax990I = computeAV990ITax(taxable990I)
      const partApres70 = primesApres70 / nbBenef
      const abattPartApres70 = partApres70Global / nbBenef
      const taxable757B = Math.max(0, partApres70 - abattPartApres70)
      // Art. 757 B: taxed at normal succession rates
      const fiscalType = resolveFiscalType(bn.data?.itemId || 'autre-membre', bn.data?.regimeMatrimonial)
      const tax757B = computeTaxFromBareme(taxable757B, getBareme(fiscalType))

      return { name, part: capital / nbBenef, abattement990I, taxable990I, tax990I, taxable757B, tax757B, totalTax: tax990I + tax757B }
    })

    return {
      nodeName,
      capitalTotal: capital,
      primesAvant70,
      primesApres70,
      beneficiaries,
      totalTax: beneficiaries.reduce((s, b) => s + b.totalTax, 0),
    }
  })

  return {
    patrimoineBrut,
    partCommunaute,
    assuranceVie,
    actifSuccessoral,
    reserveHereditaire,
    quotiteDisponible,
    heirs,
    excludedPartners,
    totalTax,
    effectiveRate,
    deshérence: false,
    assuranceVieDetails,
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

export function computeTaxBracketDetails(taxable: number, fiscalType: string): TaxBracketDetail[] {
  const bareme = getBareme(fiscalType)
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

export function heirTypeLabel(type: string, fiscalType?: string): string {
  if (fiscalType === 'conjoint-marie') return 'Conjoint(e) marié(e)'
  if (fiscalType === 'conjoint-pacse') return 'Pacsé(e)'
  if (fiscalType === 'conjoint-concubin') return 'Concubin(e)'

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
