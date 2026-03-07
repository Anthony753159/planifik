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
