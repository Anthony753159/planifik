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
  Clock,
  Zap,
  ChevronDown,
} from 'lucide-react'
import { useState } from 'react'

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
  moneySaving?: string
  timeSaving?: string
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

  if (!hasAssuranceVie && patrimoine.length > 0) {
    suggestions.push({
      type: 'protection',
      priority: 'high',
      title: 'Souscrire une assurance vie',
      description: 'Le véhicule de transmission le plus avantageux fiscalement en France.',
      impact: 'Jusqu\'à 152 500 € / bénéficiaire',
      impactDetail: 'exonérés de droits de succession (art. 990 I du CGI)',
      moneySaving: '152 500 € d\'abattement / bénéficiaire',
      timeSaving: '1 rendez-vous assureur',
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
      moneySaving: 'Jusqu\'à 8 000 € de frais évités',
      timeSaving: '~1h chez le notaire',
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
      moneySaving: 'Jusqu\'à 15 000 € de procédure évitée',
      timeSaving: '~30 min chez le notaire',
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
      timeSaving: '~15 min à rédiger',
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
      moneySaving: 'Capital garanti 100 000 – 500 000 €',
      timeSaving: '~1 rendez-vous assureur',
      professionalItemId: 'assureur',
      professionalLabel: hasAssureur ? 'Votre assureur' : 'Un assureur',
      professionalPresent: hasAssureur,
      actionItemId: 'prevoyance',
      actionCategoryId: 'protection',
      actionLabel: 'Ajouter un contrat de prévoyance',
    })
  }

  if (hasImmobilier && children.length > 0) {
    suggestions.push({
      type: 'optimization',
      priority: 'high',
      title: 'Donation en nue-propriété',
      description: 'Transmettez vos biens immobiliers de votre vivant en conservant l\'usufruit.',
      impact: 'Réduction de 30 à 70 % de la base taxable',
      impactDetail: 'selon l\'âge du donateur (barème art. 669 du CGI)',
      moneySaving: '30 – 70 % de droits en moins',
      timeSaving: '1 – 2 rendez-vous notaire',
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
        moneySaving: 'Abattements optimisés',
        timeSaving: '~20 min en ligne ou par courrier',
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
      moneySaving: '+2 à 5 % de rendement /an',
      timeSaving: '1 rendez-vous patrimonial',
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
      moneySaving: '75 % d\'exonération des droits',
      timeSaving: '2 – 3 rendez-vous notaire',
      professionalItemId: 'notaire',
      professionalLabel: hasNotaire ? 'Votre notaire' : 'Un notaire',
      professionalPresent: hasNotaire,
    })
  }

  if (patrimoine.length > 0 && edges.length === 0) {
    suggestions.push({
      type: 'transmission',
      priority: 'high',
      title: 'Reliez vos éléments',
      description: 'Connectez vos actifs à vos proches pour visualiser la transmission et débloquer l\'analyse.',
      timeSaving: '~2 min',
    })
  }

  if (patrimoine.length >= 2 && !hasNotaire) {
    suggestions.push({
      type: 'transmission',
      priority: 'low',
      title: 'Référencez votre notaire',
      description: 'Ajoutez votre notaire pour faciliter les démarches et les suggestions contextuelles.',
      timeSaving: '~30 sec',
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
      timeSaving: '~5 min',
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
    badge: 'Protection',
    badgeBg: 'bg-amber-50 text-amber-600 border-amber-100',
    iconColor: 'text-amber-500',
    accentColor: '#f59e0b',
  },
  optimization: {
    icon: TrendingUp,
    badge: 'Optimisation',
    badgeBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    iconColor: 'text-emerald-500',
    accentColor: '#10b981',
  },
  transmission: {
    icon: Lightbulb,
    badge: 'Transmission',
    badgeBg: 'bg-blue-50 text-blue-600 border-blue-100',
    iconColor: 'text-blue-500',
    accentColor: '#3b82f6',
  },
}

const priorityConfig = {
  high: { dot: 'bg-red-400', label: 'Priorité haute', ring: 'ring-red-100' },
  medium: { dot: 'bg-amber-400', label: 'Priorité moyenne', ring: 'ring-amber-100' },
  low: { dot: 'bg-gray-300', label: 'Information', ring: 'ring-gray-100' },
}

function SuggestionCard({
  s,
  onAddNode,
  onHighlightProfessional,
}: {
  s: SmartSuggestion
  onAddNode: (catId: string, itemId: string, label: string) => void
  onHighlightProfessional: (itemId: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const config = typeConfig[s.type]
  const prio = priorityConfig[s.priority]
  const hasSavings = s.moneySaving || s.timeSaving
  const hasActions = s.professionalLabel || (s.actionItemId && s.actionCategoryId)

  return (
    <div className="rounded-xl border border-gray-100 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 pb-3">
        <div className="flex items-center gap-2 mb-2.5">
          <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${config.badgeBg}`}>
            {config.badge}
          </span>
          <span className={`w-1.5 h-1.5 rounded-full ${prio.dot}`} title={prio.label} />
          <span className="text-[9px] text-gray-300 ml-auto">{prio.label}</span>
        </div>

        <p className="text-[13px] font-semibold text-gray-900 leading-snug">{s.title}</p>
        <p className="text-[11px] text-gray-400 leading-relaxed mt-1">{s.description}</p>
      </div>

      {/* Savings badges */}
      {hasSavings && (
        <div className="px-4 pb-3 flex flex-wrap gap-1.5">
          {s.moneySaving && (
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-100">
              <Euro size={10} className="text-emerald-500" />
              <span className="text-[10px] font-semibold text-emerald-700">{s.moneySaving}</span>
            </div>
          )}
          {s.timeSaving && (
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 border border-blue-100">
              <Clock size={10} className="text-blue-500" />
              <span className="text-[10px] font-semibold text-blue-700">{s.timeSaving}</span>
            </div>
          )}
        </div>
      )}

      {/* Expandable detail */}
      {(s.impactDetail || hasActions) && (
        <>
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full px-4 py-2 flex items-center gap-1.5 text-[10px] font-medium text-gray-400 hover:text-gray-600 hover:bg-gray-50/50 transition-colors border-t border-gray-50"
          >
            <Zap size={10} />
            {expanded ? 'Moins de détails' : 'Voir le détail & actions'}
            <ChevronDown size={10} className={`ml-auto transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>

          {expanded && (
            <div className="px-4 pb-4 space-y-2.5 border-t border-gray-50 pt-3 bg-gray-50/30">
              {/* Impact detail */}
              {s.impactDetail && (
                <div className="flex items-start gap-2 bg-white rounded-lg px-3 py-2 border border-gray-100">
                  <Euro size={11} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                  <div>
                    {s.impact && <p className="text-[11px] font-semibold text-gray-700">{s.impact}</p>}
                    <p className="text-[10px] text-gray-400 mt-0.5">{s.impactDetail}</p>
                  </div>
                </div>
              )}

              {/* Professional link */}
              {s.professionalLabel && (
                <button
                  onClick={() => s.professionalItemId && onHighlightProfessional(s.professionalItemId)}
                  className="flex items-center gap-2 w-full text-left p-2.5 rounded-lg bg-white border border-gray-100 hover:border-sky-200 transition-colors group"
                >
                  <div className="w-6 h-6 rounded-full bg-sky-50 flex items-center justify-center flex-shrink-0">
                    <UserCircle size={12} className="text-sky-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium text-sky-600 group-hover:text-sky-700 truncate">
                      {s.professionalPresent ? s.professionalLabel : `Requis : ${s.professionalLabel}`}
                    </p>
                    <p className="text-[9px] text-gray-300">
                      {s.professionalPresent ? 'Sur votre schéma' : 'Cliquez pour ajouter'}
                    </p>
                  </div>
                  <ArrowRight size={10} className="text-sky-300 group-hover:text-sky-500 transition-colors flex-shrink-0" />
                </button>
              )}

              {/* Add action */}
              {s.actionItemId && s.actionCategoryId && (
                <button
                  onClick={() => onAddNode(s.actionCategoryId!, s.actionItemId!, s.actionLabel || s.title)}
                  className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-lg bg-gray-900 text-[11px] font-medium text-white hover:bg-gray-800 transition-colors shadow-sm"
                >
                  <Plus size={12} />
                  {s.actionLabel}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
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
  const [filter, setFilter] = useState<'all' | 'protection' | 'optimization' | 'transmission'>('all')

  if (!open) return null

  const filtered = filter === 'all' ? suggestions : suggestions.filter((s) => s.type === filter)
  const highCount = suggestions.filter((s) => s.priority === 'high').length
  const savingsCount = suggestions.filter((s) => s.moneySaving).length

  return (
    <aside className="w-[340px] bg-[#fafafa] border-l border-gray-100 flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-100 bg-white">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center">
              <Lightbulb size={14} className="text-amber-500" />
            </div>
            <div>
              <h2 className="text-[13px] font-semibold text-gray-900">Suggestions</h2>
              <p className="text-[10px] text-gray-400">Optimisez votre patrimoine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        {/* Summary bar */}
        {suggestions.length > 0 && (
          <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gradient-to-r from-amber-50 to-emerald-50 border border-amber-100/50">
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-gray-700">
                {suggestions.length} suggestion{suggestions.length > 1 ? 's' : ''} disponible{suggestions.length > 1 ? 's' : ''}
              </p>
              <p className="text-[10px] text-gray-400">
                {highCount > 0 && <><span className="font-medium text-red-500">{highCount} prioritaire{highCount > 1 ? 's' : ''}</span> · </>}
                {savingsCount > 0 && <span className="font-medium text-emerald-600">{savingsCount} économie{savingsCount > 1 ? 's' : ''} identifiée{savingsCount > 1 ? 's' : ''}</span>}
                {highCount === 0 && savingsCount === 0 && 'Actions recommandées'}
              </p>
            </div>
            <Zap size={16} className="text-amber-400 flex-shrink-0" />
          </div>
        )}

        {/* Filter tabs */}
        {suggestions.length > 2 && (
          <div className="flex gap-1 mt-3">
            {[
              { key: 'all' as const, label: 'Tout' },
              { key: 'protection' as const, label: 'Protection' },
              { key: 'optimization' as const, label: 'Optimisation' },
              { key: 'transmission' as const, label: 'Transmission' },
            ].map((tab) => {
              const count = tab.key === 'all' ? suggestions.length : suggestions.filter((s) => s.type === tab.key).length
              if (count === 0 && tab.key !== 'all') return null
              return (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`text-[10px] font-medium px-2 py-1 rounded-full transition-colors ${
                    filter === tab.key
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {suggestions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <TrendingUp size={20} className="text-gray-300" />
            </div>
            <p className="text-[13px] font-medium text-gray-500 mb-1">Tout est en ordre</p>
            <p className="text-[11px] text-gray-400 max-w-[240px] mx-auto">
              Ajoutez des éléments à votre schéma pour recevoir des suggestions personnalisées.
            </p>
          </div>
        ) : (
          filtered.map((s, i) => (
            <SuggestionCard
              key={i}
              s={s}
              onAddNode={onAddNode}
              onHighlightProfessional={onHighlightProfessional}
            />
          ))
        )}
      </div>

      <div className="p-3 border-t border-gray-100 bg-white">
        <p className="text-[9px] text-gray-300 text-center">
          Indicatif uniquement. Consultez un professionnel qualifié.
        </p>
      </div>
    </aside>
  )
}
