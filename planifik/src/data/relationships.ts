export interface RelationType {
  id: string
  label: string
}

export const relationshipTypes: RelationType[] = [
  { id: 'proprietaire', label: 'Propriétaire de' },
  { id: 'coproprietaire', label: 'Copropriétaire de' },
  { id: 'beneficiaire', label: 'Bénéficiaire de' },
  { id: 'titulaire', label: 'Titulaire de' },
  { id: 'souscripteur', label: 'Souscripteur de' },
  { id: 'gere-par', label: 'Géré par' },
  { id: 'assure-par', label: 'Assuré par' },
  { id: 'heritier', label: 'Héritier de' },
  { id: 'mandataire', label: 'Mandataire de' },
  { id: 'locataire', label: 'Locataire de' },
  { id: 'garant', label: 'Garant de' },
  { id: 'conseille-par', label: 'Conseillé par' },
  { id: 'employe-par', label: 'Employé par' },
  { id: 'associe-de', label: 'Associé de' },
  { id: 'conjoint-de', label: 'Conjoint de' },
  { id: 'parent-de', label: 'Parent de' },
  { id: 'enfant-de', label: 'Enfant de' },
  { id: 'autre-relation', label: 'Autre' },
]

interface NodeData {
  categoryId?: string
  itemId?: string
  regime?: string
  quotite?: string | number
  regimeMatrimonial?: string
  [key: string]: unknown
}

export function suggestSmartLabel(srcData: NodeData, tgtData: NodeData): string {
  const si = srcData.itemId || ''
  const ti = tgtData.itemId || ''
  const sc = srcData.categoryId || ''
  const tc = tgtData.categoryId || ''

  // ── Moi → Proche ──
  if (si === 'moi' && ti === 'enfant') return 'Est le parent de'
  if (si === 'moi' && ti === 'conjoint') {
    const regime = tgtData.regimeMatrimonial
    if (regime === 'pacse') return 'Pacsé(e) avec'
    if (regime === 'concubin') return 'Concubin(e) de'
    if (regime === 'union-libre') return 'En couple avec'
    if (regime && regime.startsWith('marie')) return 'Marié(e) avec'
    return 'Conjoint de'
  }
  if (si === 'moi' && ti === 'parent') return 'Enfant de'
  if (si === 'moi' && ti === 'frere-soeur') return 'Frère/Sœur de'
  if (si === 'moi' && ti === 'petit-enfant') return 'Grand-parent de'
  if (si === 'moi' && ti === 'neveu-niece') return 'Oncle/Tante de'
  if (si === 'moi' && ti === 'ami') return 'Ami(e) de'

  // ── Proche → Moi ──
  if (ti === 'moi' && si === 'enfant') return 'Enfant de'
  if (ti === 'moi' && si === 'conjoint') return 'Conjoint de'
  if (ti === 'moi' && si === 'parent') return 'Parent de'
  if (ti === 'moi' && si === 'frere-soeur') return 'Frère/Sœur de'
  if (ti === 'moi' && si === 'petit-enfant') return 'Petit-enfant de'
  if (ti === 'moi' && si === 'neveu-niece') return 'Neveu/Nièce de'

  // ── Moi → Professionnel ──
  if (si === 'moi' && ti === 'notaire') return 'Client de'
  if (si === 'moi' && ti === 'assureur') return 'Assuré par'
  if (si === 'moi' && ti === 'expert-comptable') return 'Client de'
  if (si === 'moi' && ti === 'gestionnaire-patrimoine') return 'Conseillé par'
  if (si === 'moi' && ti === 'employeur') return 'Employé par'
  if (si === 'moi' && ti === 'associe') return 'Associé de'
  if (si === 'moi' && tc === 'professionnel') return 'Client de'

  // ── Professionnel → Moi ──
  if (ti === 'moi' && si === 'employeur') return 'Employeur de'
  if (ti === 'moi' && sc === 'professionnel') return 'Conseille'

  // ── Moi → Patrimoine (ownership with quotité) ──
  if (si === 'moi' && tc === 'patrimoine') {
    return buildOwnershipLabel(tgtData)
  }

  // ── Other proche → Patrimoine (co-ownership: complement of quotité) ──
  if (sc === 'proche' && si !== 'moi' && tc === 'patrimoine') {
    return buildCoproLabel(tgtData)
  }

  // ── Patrimoine → Moi / Proche ──
  if (sc === 'patrimoine' && (ti === 'moi' || tc === 'proche')) {
    return 'Attribué à'
  }

  // ── Category-level fallbacks ──
  const key = `${sc}->${tc}`
  const defaults: Record<string, string> = {
    'proche->patrimoine': 'Propriétaire de',
    'patrimoine->proche': 'Attribué à',
    'proche->protection': 'Bénéficiaire de',
    'protection->proche': 'Protège',
    'proche->professionnel': 'Client de',
    'professionnel->proche': 'Conseille',
    'professionnel->patrimoine': 'Gère',
    'patrimoine->professionnel': 'Géré par',
    'protection->patrimoine': 'Protège',
    'patrimoine->protection': 'Protégé par',
    'proche->autre': 'Relié à',
    'autre->proche': 'Relié à',
  }
  return defaults[key] || ''
}

export function buildOwnershipLabel(patrimoineData: NodeData): string {
  const regime = patrimoineData.regime
  const quotiteRaw = patrimoineData.quotite
  if (regime && regime !== 'pleine-propriete' && quotiteRaw) {
    const pct = parseFloat(String(quotiteRaw))
    if (!isNaN(pct) && pct > 0 && pct < 100) {
      return `Propriétaire à ${Math.round(pct)}%`
    }
  }
  return 'Propriétaire de'
}

export function buildCoproLabel(patrimoineData: NodeData): string {
  const regime = patrimoineData.regime
  const quotiteRaw = patrimoineData.quotite
  if (regime && regime !== 'pleine-propriete' && quotiteRaw) {
    const pct = parseFloat(String(quotiteRaw))
    if (!isNaN(pct) && pct > 0 && pct < 100) {
      return `Copropriétaire à ${Math.round(100 - pct)}%`
    }
  }
  return 'Copropriétaire'
}

export function suggestRelation(sourceCat: string, targetCat: string): string {
  const key = `${sourceCat}->${targetCat}`
  const defaults: Record<string, string> = {
    'proche->patrimoine': 'Propriétaire de',
    'patrimoine->proche': 'Attribué à',
    'proche->protection': 'Bénéficiaire de',
    'protection->proche': 'Protège',
    'proche->professionnel': 'Conseillé par',
    'professionnel->proche': 'Conseille',
    'professionnel->patrimoine': 'Gère',
    'patrimoine->professionnel': 'Géré par',
    'protection->patrimoine': 'Protège',
    'patrimoine->protection': 'Protégé par',
    'proche->autre': 'Relié à',
    'autre->proche': 'Relié à',
  }
  return defaults[key] || ''
}
