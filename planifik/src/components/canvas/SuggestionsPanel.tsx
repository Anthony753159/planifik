import { type Node, type Edge } from 'reactflow'
import {
  Lightbulb,
  TrendingUp,
  Shield,
  X,
  Plus,
  Euro,
  UserCircle,
  ArrowRight,
} from 'lucide-react'

interface SuggestionsPanelProps {
  nodes: Node[]
  edges: Edge[]
  open: boolean
  onClose: () => void
  onAddNode: (categoryId: string, itemId: string, label: string) => void
  onHighlightProfessional: (itemId: string) => void
}

interface SmartSuggestion {
  type: 'protection' | 'optimization' | 'transmission'
  priority: 'high' | 'medium' | 'low'
  title: string
  description: string
  impact?: string
  impactDetail?: string
  professionalItemId?: string
  professionalLabel?: string
  professionalPresent?: boolean
  actionItemId?: string
  actionCategoryId?: string
  actionLabel?: string
}

function generateSmartSuggestions(nodes: Node[], edges: Edge[]): SmartSuggestion[] {
  const suggestions: SmartSuggestion[] = []

  const byItem = (id: string) => nodes.filter((n) => n.data?.itemId === id)
  const byCategory = (cat: string) => nodes.filter((n) => n.data?.categoryId === cat)

  const proches = byCategory('proche')
  const patrimoine = byCategory('patrimoine')
  const protection = byCategory('protection')
  const children = byItem('enfant')
  const hasNotaire = byItem('notaire').length > 0
  const hasAssureur = byItem('assureur').length > 0
  const hasGestionnaire = byItem('gestionnaire-patrimoine').length > 0
  const hasImmobilier = byItem('bien-immobilier').length > 0
  const hasAssuranceVie = byItem('contrat-assurance').length > 0
  const hasTestament = byItem('testament').length > 0
  const hasMandat = byItem('mandat-protection').length > 0
  const hasDirectives = byItem('directives-anticipees').length > 0
  const hasPrevoyance = byItem('prevoyance').length > 0
  const hasPlacement = byItem('placement-financier').length > 0
  const hasEpargne = byItem('epargne').length > 0
  const hasEntreprise = byItem('entreprise').length > 0

  if (nodes.length === 0) {
    suggestions.push({
      type: 'transmission',
      priority: 'medium',
      title: 'Bienvenue sur PLANIFIK',
      description: 'Commencez par glisser des éléments depuis le panneau de gauche pour cartographier votre patrimoine.',
    })
    return suggestions
  }

  // --- PROTECTION ---

  if (!hasAssuranceVie && patrimoine.length > 0) {
    suggestions.push({
      type: 'protection',
      priority: 'high',
      title: 'Souscrire une assurance vie',
      description: 'Le véhicule de transmission le plus avantageux fiscalement en France.',
      impact: 'Jusqu\'à 152 500 € / bénéficiaire',
      impactDetail: 'exonérés de droits de succession (art. 990 I du CGI)',
      professionalItemId: 'assureur',
      professionalLabel: hasAssureur ? 'Votre assureur' : 'Un assureur',
      professionalPresent: hasAssureur,
      actionItemId: 'contrat-assurance',
      actionCategoryId: 'protection',
      actionLabel: 'Ajouter un contrat d\'assurance',
    })
  }

  if (!hasTestament && children.length > 1) {
    suggestions.push({
      type: 'protection',
      priority: 'high',
      title: 'Rédiger un testament',
      description: `Avec ${children.length} enfants, un testament clarifie vos volontés et évite les conflits successoraux.`,
      impact: 'Économie estimée : 2 000 – 8 000 €',
      impactDetail: 'en frais de contentieux successoral évités',
      professionalItemId: 'notaire',
      professionalLabel: hasNotaire ? 'Votre notaire' : 'Un notaire',
      professionalPresent: hasNotaire,
      actionItemId: 'testament',
      actionCategoryId: 'protection',
      actionLabel: 'Ajouter un testament',
    })
  }

  if (!hasMandat && proches.length > 0) {
    suggestions.push({
      type: 'protection',
      priority: 'medium',
      title: 'Mandat de protection future',
      description: 'Désignez à l\'avance qui gérera vos biens et votre personne en cas d\'incapacité.',
      impact: 'Coût : ~200 – 500 € chez le notaire',
      impactDetail: 'évite une procédure judiciaire de tutelle (5 000 – 15 000 €)',
      professionalItemId: 'notaire',
      professionalLabel: hasNotaire ? 'Votre notaire' : 'Un notaire',
      professionalPresent: hasNotaire,
      actionItemId: 'mandat-protection',
      actionCategoryId: 'protection',
      actionLabel: 'Ajouter un mandat de protection',
    })
  }

  if (!hasDirectives && proches.length > 0) {
    suggestions.push({
      type: 'protection',
      priority: 'medium',
      title: 'Directives anticipées',
      description: 'Indiquez vos volontés concernant les soins médicaux en fin de vie.',
      impact: 'Gratuit – document personnel',
      impactDetail: 'assure le respect de vos volontés médicales',
      professionalItemId: undefined,
      professionalLabel: undefined,
      actionItemId: 'directives-anticipees',
      actionCategoryId: 'protection',
      actionLabel: 'Ajouter des directives anticipées',
    })
  }

  if (!hasPrevoyance && proches.length > 0 && patrimoine.length > 0) {
    suggestions.push({
      type: 'protection',
      priority: 'medium',
      title: 'Contrat de prévoyance',
      description: 'Protégez financièrement vos proches en cas de décès ou d\'invalidité.',
      impact: 'Capital décès : 100 000 – 500 000 €',
      impactDetail: 'selon le contrat (à partir de ~30 €/mois)',
      professionalItemId: 'assureur',
      professionalLabel: hasAssureur ? 'Votre assureur' : 'Un assureur',
      professionalPresent: hasAssureur,
      actionItemId: 'prevoyance',
      actionCategoryId: 'protection',
      actionLabel: 'Ajouter un contrat de prévoyance',
    })
  }

  // --- OPTIMISATION ---

  if (hasImmobilier && children.length > 0) {
    suggestions.push({
      type: 'optimization',
      priority: 'high',
      title: 'Donation en nue-propriété',
      description: 'Transmettez vos biens immobiliers de votre vivant en conservant l\'usufruit.',
      impact: 'Réduction de 30 à 70 % de la base taxable',
      impactDetail: 'selon l\'âge du donateur (barème art. 669 du CGI)',
      professionalItemId: 'notaire',
      professionalLabel: hasNotaire ? 'Votre notaire' : 'Un notaire',
      professionalPresent: hasNotaire,
    })
  }

  if (hasAssuranceVie && children.length > 0) {
    const assuranceNodes = byItem('contrat-assurance')
    const childIds = new Set(children.map((c) => c.id))
    const connectedChildren = edges.filter(
      (e) =>
        assuranceNodes.some((a) => a.id === e.source || a.id === e.target) &&
        (childIds.has(e.source) || childIds.has(e.target))
    )
    if (connectedChildren.length < children.length) {
      suggestions.push({
        type: 'optimization',
        priority: 'high',
        title: 'Vérifier la clause bénéficiaire',
        description: 'Certains enfants ne sont pas liés à votre assurance vie. Vérifiez la répartition.',
        impact: 'Équilibrage successoral',
        impactDetail: 'évite une contestation et optimise les abattements',
        professionalItemId: 'assureur',
        professionalLabel: hasAssureur ? 'Votre assureur' : 'Un assureur',
        professionalPresent: hasAssureur,
      })
    }
  }

  if ((hasEpargne || patrimoine.length > 1) && !hasPlacement && !hasGestionnaire) {
    suggestions.push({
      type: 'optimization',
      priority: 'medium',
      title: 'Diversifier vos placements',
      description: 'Réduisez le risque en diversifiant vos actifs avec l\'aide d\'un professionnel.',
      impact: 'Rendement potentiel : +2 à 5 % /an',
      impactDetail: 'via allocation multi-supports (PEA, SCPI, obligations...)',
      professionalItemId: 'gestionnaire-patrimoine',
      professionalLabel: hasGestionnaire ? 'Votre gestionnaire' : 'Un gestionnaire de patrimoine',
      professionalPresent: hasGestionnaire,
      actionItemId: 'placement-financier',
      actionCategoryId: 'patrimoine',
      actionLabel: 'Ajouter un placement financier',
    })
  }

  if (hasEntreprise && children.length > 0) {
    suggestions.push({
      type: 'optimization',
      priority: 'medium',
      title: 'Pacte Dutreil',
      description: 'Transmettez votre entreprise avec un abattement fiscal majeur.',
      impact: 'Exonération de 75 % de la valeur',
      impactDetail: 'des droits de succession sur les parts (art. 787 B du CGI)',
      professionalItemId: 'notaire',
      professionalLabel: hasNotaire ? 'Votre notaire' : 'Un notaire',
      professionalPresent: hasNotaire,
    })
  }

  // --- TRANSMISSION ---

  if (patrimoine.length > 0 && edges.length === 0) {
    suggestions.push({
      type: 'transmission',
      priority: 'high',
      title: 'Reliez vos éléments',
      description: 'Connectez vos actifs à vos proches pour visualiser la transmission.',
    })
  }

  if (patrimoine.length >= 2 && !hasNotaire) {
    suggestions.push({
      type: 'transmission',
      priority: 'low',
      title: 'Référencez votre notaire',
      description: 'Ajoutez votre notaire pour faciliter les démarches et les suggestions contextuelles.',
      professionalItemId: 'notaire',
      professionalLabel: 'Un notaire',
      professionalPresent: false,
      actionItemId: 'notaire',
      actionCategoryId: 'professionnel',
      actionLabel: 'Ajouter un notaire',
    })
  }

  if (protection.length === 0 && patrimoine.length > 0 && proches.length > 0) {
    suggestions.push({
      type: 'transmission',
      priority: 'medium',
      title: 'Ajoutez des protections',
      description: 'Votre schéma contient des biens et des proches mais aucun document de protection.',
    })
  }

  return suggestions.sort((a, b) => {
    const p = { high: 0, medium: 1, low: 2 }
    return p[a.priority] - p[b.priority]
  })
}

const typeConfig = {
  protection: {
    icon: Shield,
    bg: 'bg-amber-50',
    border: 'border-amber-100',
    badge: 'Protection',
    badgeBg: 'bg-amber-100 text-amber-700',
    iconColor: 'text-amber-500',
  },
  optimization: {
    icon: TrendingUp,
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    badge: 'Optimisation',
    badgeBg: 'bg-emerald-100 text-emerald-700',
    iconColor: 'text-emerald-500',
  },
  transmission: {
    icon: Lightbulb,
    bg: 'bg-blue-50',
    border: 'border-blue-100',
    badge: 'Transmission',
    badgeBg: 'bg-blue-100 text-blue-700',
    iconColor: 'text-blue-500',
  },
}

const priorityDot: Record<string, string> = {
  high: 'bg-red-400',
  medium: 'bg-amber-400',
  low: 'bg-gray-300',
}

export default function SuggestionsPanel({
  nodes,
  edges,
  open,
  onClose,
  onAddNode,
  onHighlightProfessional,
}: SuggestionsPanelProps) {
  const suggestions = generateSmartSuggestions(nodes, edges)

  if (!open) return null

  return (
    <aside className="w-80 bg-white border-l border-gray-100 flex flex-col h-full">
      <div className="px-4 pt-4 pb-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Lightbulb size={14} className="text-amber-500" />
          <h2 className="text-[12px] font-semibold text-gray-900 uppercase tracking-wider">
            Suggestions
          </h2>
          {suggestions.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-brand-50 text-brand-600 text-[10px] font-bold">
              {suggestions.length}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-md hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {suggestions.length === 0 ? (
          <div className="text-center py-10">
            <TrendingUp size={20} className="text-gray-200 mx-auto mb-3" />
            <p className="text-[12px] text-gray-400">
              Ajoutez des éléments pour recevoir des suggestions.
            </p>
          </div>
        ) : (
          suggestions.map((s, i) => {
            const config = typeConfig[s.type]
            return (
              <div
                key={i}
                className={`rounded-xl border ${config.border} ${config.bg} p-4 space-y-3`}
              >
                {/* Badge + priority */}
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${config.badgeBg}`}>
                    {config.badge}
                  </span>
                  <span className={`w-1.5 h-1.5 rounded-full ${priorityDot[s.priority]}`} title={`Priorité ${s.priority}`} />
                </div>

                {/* Title + description */}
                <div>
                  <p className="text-[13px] font-semibold text-gray-900">{s.title}</p>
                  <p className="text-[11px] text-gray-500 leading-relaxed mt-1">{s.description}</p>
                </div>

                {/* Impact chiffré */}
                {s.impact && (
                  <div className="flex items-start gap-2 bg-white/60 rounded-lg px-3 py-2 border border-white">
                    <Euro size={13} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-[12px] font-semibold text-emerald-700">{s.impact}</p>
                      {s.impactDetail && (
                        <p className="text-[10px] text-gray-400 mt-0.5">{s.impactDetail}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Professional link */}
                {s.professionalLabel && (
                  <div className="space-y-1.5">
                    <button
                      onClick={() => s.professionalItemId && onHighlightProfessional(s.professionalItemId)}
                      className="flex items-center gap-2 w-full text-left group"
                    >
                      <UserCircle size={13} className="text-sky-500 flex-shrink-0" />
                      <span className="text-[11px] text-sky-600 group-hover:text-sky-800 transition-colors font-medium">
                        {s.professionalPresent ? (
                          <>
                            {s.professionalLabel}
                            <span className="text-gray-400 font-normal"> — sur votre schéma</span>
                          </>
                        ) : (
                          <>Professionnel requis : {s.professionalLabel}</>
                        )}
                      </span>
                      <ArrowRight size={10} className="text-sky-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                    {!s.professionalPresent && (
                      <button
                        onClick={() => s.professionalItemId && onHighlightProfessional(s.professionalItemId)}
                        className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg bg-sky-50 border border-sky-100 text-[10px] font-semibold text-sky-600 hover:bg-sky-100 transition-colors"
                      >
                        Trouver un partenaire PLANIFIK
                        <ArrowRight size={10} />
                      </button>
                    )}
                  </div>
                )}

                {/* Action button */}
                {s.actionItemId && s.actionCategoryId && (
                  <button
                    onClick={() => onAddNode(s.actionCategoryId!, s.actionItemId!, s.actionLabel || s.title)}
                    className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-white border border-gray-200 text-[11px] font-medium text-gray-700 hover:border-brand-300 hover:text-brand-600 transition-all"
                  >
                    <Plus size={12} />
                    {s.actionLabel}
                  </button>
                )}
              </div>
            )
          })
        )}
      </div>

      <div className="p-3 border-t border-gray-100">
        <p className="text-[10px] text-gray-300 text-center">
          Indicatif uniquement. Consultez un professionnel qualifié.
        </p>
      </div>
    </aside>
  )
}
