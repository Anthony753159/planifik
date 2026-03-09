import type { Node, Edge } from 'reactflow'

export interface CanvasTemplate {
  id: string
  label: string
  description: string
  emoji: string
  nodes: Node[]
  edges: Edge[]
}

let _tid = 100

function n(id: string, type: string, x: number, y: number, data: Record<string, unknown>): Node {
  return { id, type, position: { x, y }, data }
}

function e(source: string, target: string, label?: string): Edge {
  return { id: `e-${source}-${target}-${_tid++}`, source, target, label }
}

export const templates: CanvasTemplate[] = [
  {
    id: 'couple-enfants',
    label: 'Couple avec enfants',
    description: '2 enfants, résidence principale, comptes bancaires, assurance-vie',
    emoji: '👨‍👩‍👧‍👦',
    nodes: [
      n('moi-0', 'moi', 400, 200, { label: 'Moi', categoryId: 'proche', itemId: 'moi' }),
      n('conjoint-1', 'proche', 400, 0, { label: 'Conjoint(e)', categoryId: 'proche', itemId: 'conjoint', regimeMatrimonial: 'marie-communaute-reduite' }),
      n('enfant-2', 'proche', 200, -50, { label: 'Enfant 1', categoryId: 'proche', itemId: 'enfant' }),
      n('enfant-3', 'proche', 600, -50, { label: 'Enfant 2', categoryId: 'proche', itemId: 'enfant' }),
      n('bien-immobilier-4', 'patrimoine', 680, 200, { label: 'Résidence principale', categoryId: 'patrimoine', itemId: 'bien-immobilier', isResidencePrincipale: true, natureBien: 'commun' }),
      n('compte-bancaire-5', 'patrimoine', 680, 350, { label: 'Compte courant', categoryId: 'patrimoine', itemId: 'compte-bancaire' }),
      n('contrat-assurance-6', 'protection', 120, 350, { label: 'Assurance-vie', categoryId: 'protection', itemId: 'contrat-assurance' }),
      n('epargne-7', 'patrimoine', 680, 80, { label: 'Épargne', categoryId: 'patrimoine', itemId: 'epargne' }),
    ],
    edges: [
      e('moi-0', 'conjoint-1', 'Marié(e) avec'),
      e('moi-0', 'enfant-2', 'Est le parent de'),
      e('moi-0', 'enfant-3', 'Est le parent de'),
      e('moi-0', 'bien-immobilier-4', 'Propriétaire'),
      e('moi-0', 'compte-bancaire-5'),
      e('moi-0', 'contrat-assurance-6'),
      e('moi-0', 'epargne-7'),
    ],
  },
  {
    id: 'celibataire-patrimoine',
    label: 'Célibataire avec patrimoine',
    description: 'Appartement, placements, employeur',
    emoji: '🏠',
    nodes: [
      n('moi-0', 'moi', 400, 200, { label: 'Moi', categoryId: 'proche', itemId: 'moi' }),
      n('bien-immobilier-1', 'patrimoine', 660, 80, { label: 'Appartement', categoryId: 'patrimoine', itemId: 'bien-immobilier' }),
      n('placement-financier-2', 'patrimoine', 660, 240, { label: 'PEA', categoryId: 'patrimoine', itemId: 'placement-financier' }),
      n('compte-bancaire-3', 'patrimoine', 660, 380, { label: 'Compte courant', categoryId: 'patrimoine', itemId: 'compte-bancaire' }),
      n('employeur-4', 'professionnel', 400, 420, { label: 'Employeur', categoryId: 'professionnel', itemId: 'employeur' }),
      n('parent-5', 'proche', 200, 50, { label: 'Père', categoryId: 'proche', itemId: 'parent' }),
      n('parent-6', 'proche', 200, 200, { label: 'Mère', categoryId: 'proche', itemId: 'parent' }),
      n('frere-soeur-7', 'proche', 200, 350, { label: 'Frère/Sœur', categoryId: 'proche', itemId: 'frere-soeur' }),
    ],
    edges: [
      e('moi-0', 'bien-immobilier-1', 'Propriétaire'),
      e('moi-0', 'placement-financier-2'),
      e('moi-0', 'compte-bancaire-3'),
      e('moi-0', 'employeur-4', 'Salarié de'),
      e('moi-0', 'parent-5', 'Est l\'enfant de'),
      e('moi-0', 'parent-6', 'Est l\'enfant de'),
      e('moi-0', 'frere-soeur-7'),
    ],
  },
  {
    id: 'chef-entreprise',
    label: 'Chef d\'entreprise',
    description: 'Entreprise, associés, expert-comptable, patrimoine pro & perso',
    emoji: '💼',
    nodes: [
      n('moi-0', 'moi', 400, 200, { label: 'Moi', categoryId: 'proche', itemId: 'moi' }),
      n('conjoint-1', 'proche', 400, -20, { label: 'Conjoint(e)', categoryId: 'proche', itemId: 'conjoint' }),
      n('entreprise-2', 'patrimoine', 680, 120, { label: 'Mon entreprise', categoryId: 'patrimoine', itemId: 'entreprise' }),
      n('associe-3', 'professionnel', 680, -20, { label: 'Associé', categoryId: 'professionnel', itemId: 'associe' }),
      n('expert-comptable-4', 'professionnel', 400, 420, { label: 'Expert-comptable', categoryId: 'professionnel', itemId: 'expert-comptable' }),
      n('bien-immobilier-5', 'patrimoine', 120, 80, { label: 'Résidence principale', categoryId: 'patrimoine', itemId: 'bien-immobilier', isResidencePrincipale: true }),
      n('compte-bancaire-6', 'patrimoine', 120, 240, { label: 'Compte pro', categoryId: 'patrimoine', itemId: 'compte-bancaire' }),
      n('contrat-assurance-7', 'protection', 120, 380, { label: 'Assurance homme-clé', categoryId: 'protection', itemId: 'contrat-assurance' }),
      n('gestionnaire-patrimoine-8', 'professionnel', 680, 300, { label: 'Gest. patrimoine', categoryId: 'professionnel', itemId: 'gestionnaire-patrimoine' }),
    ],
    edges: [
      e('moi-0', 'conjoint-1', 'Marié(e) avec'),
      e('moi-0', 'entreprise-2', 'Gérant / Dirigeant'),
      e('associe-3', 'entreprise-2', 'Associé de'),
      e('expert-comptable-4', 'entreprise-2'),
      e('moi-0', 'bien-immobilier-5', 'Propriétaire'),
      e('moi-0', 'compte-bancaire-6'),
      e('moi-0', 'contrat-assurance-7'),
      e('moi-0', 'gestionnaire-patrimoine-8'),
    ],
  },
  {
    id: 'retraite',
    label: 'Retraité',
    description: 'Patrimoine diversifié, enfants, protection complète',
    emoji: '🌅',
    nodes: [
      n('moi-0', 'moi', 400, 200, { label: 'Moi', categoryId: 'proche', itemId: 'moi' }),
      n('conjoint-1', 'proche', 400, 0, { label: 'Conjoint(e)', categoryId: 'proche', itemId: 'conjoint', regimeMatrimonial: 'marie-communaute-reduite' }),
      n('enfant-2', 'proche', 160, -20, { label: 'Enfant 1', categoryId: 'proche', itemId: 'enfant' }),
      n('enfant-3', 'proche', 640, -20, { label: 'Enfant 2', categoryId: 'proche', itemId: 'enfant' }),
      n('bien-immobilier-4', 'patrimoine', 700, 140, { label: 'Maison principale', categoryId: 'patrimoine', itemId: 'bien-immobilier', isResidencePrincipale: true, natureBien: 'commun' }),
      n('bien-immobilier-5', 'patrimoine', 700, 280, { label: 'Appartement locatif', categoryId: 'patrimoine', itemId: 'bien-immobilier', natureBien: 'commun' }),
      n('epargne-6', 'patrimoine', 700, 420, { label: 'Livrets', categoryId: 'patrimoine', itemId: 'epargne' }),
      n('contrat-assurance-7', 'protection', 100, 150, { label: 'Assurance-vie', categoryId: 'protection', itemId: 'contrat-assurance' }),
      n('testament-8', 'protection', 100, 300, { label: 'Testament', categoryId: 'protection', itemId: 'testament' }),
      n('directives-anticipees-9', 'protection', 100, 420, { label: 'Directives anticipées', categoryId: 'protection', itemId: 'directives-anticipees' }),
      n('notaire-10', 'professionnel', 400, 440, { label: 'Notaire', categoryId: 'professionnel', itemId: 'notaire' }),
    ],
    edges: [
      e('moi-0', 'conjoint-1', 'Marié(e) avec'),
      e('moi-0', 'enfant-2', 'Est le parent de'),
      e('moi-0', 'enfant-3', 'Est le parent de'),
      e('moi-0', 'bien-immobilier-4', 'Propriétaire'),
      e('moi-0', 'bien-immobilier-5', 'Propriétaire'),
      e('moi-0', 'epargne-6'),
      e('moi-0', 'contrat-assurance-7'),
      e('moi-0', 'testament-8'),
      e('moi-0', 'directives-anticipees-9'),
      e('moi-0', 'notaire-10'),
    ],
  },
  {
    id: 'famille-recomposee',
    label: 'Famille recomposée',
    description: 'Conjoint(e), enfants de chaque côté, patrimoine mixte',
    emoji: '🏡',
    nodes: [
      n('moi-0', 'moi', 400, 200, { label: 'Moi', categoryId: 'proche', itemId: 'moi' }),
      n('conjoint-1', 'proche', 400, 0, { label: 'Conjoint(e)', categoryId: 'proche', itemId: 'conjoint', regimeMatrimonial: 'marie-separation' }),
      n('enfant-2', 'proche', 200, -50, { label: 'Mon enfant', categoryId: 'proche', itemId: 'enfant' }),
      n('enfant-3', 'proche', 600, -50, { label: 'Son enfant', categoryId: 'proche', itemId: 'enfant' }),
      n('bien-immobilier-4', 'patrimoine', 680, 200, { label: 'Résidence commune', categoryId: 'patrimoine', itemId: 'bien-immobilier', isResidencePrincipale: true, regime: 'copropriete', quotite: '50', natureBien: 'propre' }),
      n('bien-immobilier-5', 'patrimoine', 680, 350, { label: 'Studio (bien propre)', categoryId: 'patrimoine', itemId: 'bien-immobilier' }),
      n('contrat-assurance-6', 'protection', 120, 300, { label: 'Assurance-vie', categoryId: 'protection', itemId: 'contrat-assurance' }),
      n('testament-7', 'protection', 120, 140, { label: 'Testament', categoryId: 'protection', itemId: 'testament' }),
    ],
    edges: [
      e('moi-0', 'conjoint-1', 'Marié(e) avec'),
      e('moi-0', 'enfant-2', 'Est le parent de'),
      e('conjoint-1', 'enfant-3', 'Est le parent de'),
      e('moi-0', 'bien-immobilier-4', 'Propriétaire à 50%'),
      e('conjoint-1', 'bien-immobilier-4', 'Copropriétaire à 50%'),
      e('moi-0', 'bien-immobilier-5', 'Propriétaire'),
      e('moi-0', 'contrat-assurance-6'),
      e('moi-0', 'testament-7'),
    ],
  },
]
