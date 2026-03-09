import { useMemo, useState } from 'react'
import { type Node, type Edge } from 'reactflow'
import {
  X,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  TrendingDown,
  Shield,
  ChevronDown,
  Sparkles,
  Scale,
  FileText,
  Home,
  Euro,
  Gift,
} from 'lucide-react'
import { computeOptimizedScenario, type OptimizedScenario } from '../../data/optimization'
import { formatEuro, formatPercent } from '../../data/succession'

interface BeforeAfterPanelProps {
  nodes: Node[]
  edges: Edge[]
  onClose: () => void
  onAddNode: (categoryId: string, itemId: string, label: string) => void
}

const actionIcons: Record<string, typeof Shield> = {
  'assurance-vie': Shield,
  donation: Gift,
  demembrement: Home,
  testament: FileText,
  'clause-beneficiaire': CheckCircle2,
}

function KpiCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent: 'red' | 'emerald' | 'gray' }) {
  const bg = accent === 'red' ? 'bg-red-50' : accent === 'emerald' ? 'bg-emerald-50' : 'bg-gray-50'
  const text = accent === 'red' ? 'text-red-600' : accent === 'emerald' ? 'text-emerald-600' : 'text-gray-900'
  return (
    <div className={`rounded-xl ${bg} p-3`}>
      <p className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">{label}</p>
      <p className={`text-[18px] font-bold ${text} mt-0.5 leading-tight`}>{value}</p>
      {sub && <p className="text-[9px] text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

function ProtectionRow({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      {ok
        ? <CheckCircle2 size={11} className="text-emerald-500 flex-shrink-0" />
        : <X size={11} className="text-red-300 flex-shrink-0" />
      }
      <span className={`text-[11px] ${ok ? 'text-gray-700' : 'text-gray-400 line-through'}`}>{label}</span>
    </div>
  )
}

function ActionCard({ action, onApply }: { action: { id: string; label: string; description: string; economie: number; type: string }; onApply?: () => void }) {
  const [expanded, setExpanded] = useState(false)
  const Icon = actionIcons[action.type] || Sparkles

  return (
    <div className="rounded-lg border border-gray-100 bg-white overflow-hidden">
      <button onClick={() => setExpanded(!expanded)} className="w-full px-3 py-2.5 flex items-center gap-2 text-left hover:bg-gray-50/50 transition-colors">
        <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
          <Icon size={12} className="text-emerald-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold text-gray-900 truncate">{action.label}</p>
          {action.economie > 0 && (
            <p className="text-[9px] font-medium text-emerald-600">≈ {formatEuro(action.economie)} d'économie</p>
          )}
        </div>
        <ChevronDown size={10} className={`text-gray-300 transition-transform flex-shrink-0 ${expanded ? 'rotate-180' : ''}`} />
      </button>
      {expanded && (
        <div className="px-3 pb-3 pt-0 space-y-2 border-t border-gray-50">
          <p className="text-[10px] text-gray-500 leading-relaxed pt-2">{action.description}</p>
          {onApply && (
            <button
              onClick={onApply}
              className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-gray-900 text-[10px] font-medium text-white hover:bg-gray-800 transition-colors"
            >
              <Sparkles size={10} />
              Ajouter au schéma
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function CompareBar({ label, avant, apres, max }: { label: string; avant: number; apres: number; max: number }) {
  const pctAvant = max > 0 ? (avant / max) * 100 : 0
  const pctApres = max > 0 ? (apres / max) * 100 : 0

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-medium text-gray-500">{label}</span>
      </div>
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[8px] font-medium text-red-400 w-10 text-right">Avant</span>
          <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
            <div className="h-full rounded-full bg-red-300 transition-all duration-500" style={{ width: `${pctAvant}%` }} />
          </div>
          <span className="text-[9px] font-semibold text-red-500 w-16 text-right">{formatEuro(avant)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[8px] font-medium text-emerald-500 w-10 text-right">Après</span>
          <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-400 transition-all duration-500" style={{ width: `${pctApres}%` }} />
          </div>
          <span className="text-[9px] font-semibold text-emerald-600 w-16 text-right">{formatEuro(apres)}</span>
        </div>
      </div>
    </div>
  )
}

export default function BeforeAfterPanel({ nodes, edges, onClose, onAddNode }: BeforeAfterPanelProps) {
  const scenario: OptimizedScenario = useMemo(
    () => computeOptimizedScenario(nodes, edges),
    [nodes, edges]
  )

  const { avant, apres, actions, totalEconomie, protectionsBefore, protectionsAfter } = scenario
  const [tab, setTab] = useState<'overview' | 'actions' | 'protections'>('overview')

  const hasData = avant.actifSuccessoral > 0

  if (!hasData) {
    return (
      <aside className="w-full bg-[#fafafa] border-l border-gray-100 flex flex-col h-full">
        <div className="px-4 pt-4 pb-3 border-b border-gray-100 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-50 flex items-center justify-center">
              <Scale size={14} className="text-brand-600" />
            </div>
            <h2 className="text-[13px] font-semibold text-gray-900">Avant / Après</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-50 text-gray-400"><X size={14} /></button>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Euro size={20} className="text-gray-300" />
            </div>
            <p className="text-[13px] font-medium text-gray-500 mb-1">Aucun patrimoine renseigné</p>
            <p className="text-[11px] text-gray-400 max-w-[220px] mx-auto">
              Ajoutez des biens avec leur valeur pour voir la simulation avant/après optimisation.
            </p>
          </div>
        </div>
      </aside>
    )
  }

  return (
    <aside className="w-full bg-[#fafafa] border-l border-gray-100 flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-100 bg-white">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-brand-50 flex items-center justify-center">
              <Scale size={14} className="text-brand-600" />
            </div>
            <div>
              <h2 className="text-[13px] font-semibold text-gray-900">Avant / Après</h2>
              <p className="text-[10px] text-gray-400">Impact de l'optimisation</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors">
            <X size={14} />
          </button>
        </div>

        {/* Economy banner */}
        {totalEconomie > 0 && (
          <div className="flex items-center gap-3 p-2.5 rounded-lg bg-gradient-to-r from-emerald-50 to-brand-50 border border-emerald-100/50">
            <TrendingDown size={16} className="text-emerald-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-bold text-emerald-700">{formatEuro(totalEconomie)}</p>
              <p className="text-[9px] text-emerald-500">d'économie potentielle sur les droits</p>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="text-[9px] text-gray-400">Taux effectif</p>
              <p className="text-[11px] font-bold text-emerald-600">{formatPercent(avant.effectiveRate)} → {formatPercent(apres.effectiveRate)}</p>
            </div>
          </div>
        )}

        {totalEconomie === 0 && actions.length === 0 && (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-100/50">
            <CheckCircle2 size={14} className="text-emerald-500" />
            <p className="text-[11px] font-medium text-emerald-700">Votre patrimoine est déjà bien optimisé</p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mt-3">
          {[
            { id: 'overview' as const, label: 'Vue d\'ensemble' },
            { id: 'actions' as const, label: `Actions (${actions.length})` },
            { id: 'protections' as const, label: 'Protections' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`text-[10px] font-medium px-2.5 py-1 rounded-full transition-colors ${
                tab === t.id ? 'bg-gray-900 text-white' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {tab === 'overview' && (
          <>
            {/* Side-by-side KPIs */}
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Droits de succession</p>
              <div className="grid grid-cols-2 gap-2">
                <KpiCard label="Avant" value={formatEuro(avant.totalTax)} sub={`Taux : ${formatPercent(avant.effectiveRate)}`} accent="red" />
                <KpiCard label="Après optimisation" value={formatEuro(apres.totalTax)} sub={`Taux : ${formatPercent(apres.effectiveRate)}`} accent="emerald" />
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Net transmis aux héritiers</p>
              <div className="grid grid-cols-2 gap-2">
                <KpiCard
                  label="Avant"
                  value={formatEuro(avant.actifSuccessoral - avant.totalTax)}
                  sub={`sur ${formatEuro(avant.actifSuccessoral)}`}
                  accent="gray"
                />
                <KpiCard
                  label="Après"
                  value={formatEuro(apres.actifSuccessoral - apres.totalTax)}
                  sub={`sur ${formatEuro(apres.actifSuccessoral)}`}
                  accent="emerald"
                />
              </div>
            </div>

            {/* Visual comparison bars */}
            <div className="bg-white rounded-xl border border-gray-100 p-3 space-y-3">
              <CompareBar
                label="Droits de succession"
                avant={avant.totalTax}
                apres={apres.totalTax}
                max={Math.max(avant.totalTax, apres.totalTax, 1)}
              />
              <CompareBar
                label="Net transmis"
                avant={avant.actifSuccessoral - avant.totalTax}
                apres={apres.actifSuccessoral - apres.totalTax}
                max={Math.max(avant.actifSuccessoral, apres.actifSuccessoral, 1)}
              />
            </div>

            {/* Per heir comparison */}
            {avant.heirs.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="px-3 py-2 border-b border-gray-50">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Par héritier</p>
                </div>
                {avant.heirs.map((h) => {
                  const optimizedHeir = apres.heirs.find((oh) => oh.nodeId === h.nodeId)
                  const taxAfter = optimizedHeir?.tax ?? h.tax
                  const saved = h.tax - taxAfter
                  return (
                    <div key={h.nodeId} className="px-3 py-2 flex items-center gap-2 border-b border-gray-50 last:border-0">
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-medium text-gray-800 truncate">{h.name}</p>
                        <p className="text-[9px] text-gray-400">{h.type === 'enfant' ? 'Enfant' : h.type === 'conjoint' ? 'Conjoint' : h.type}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-red-400 line-through">{formatEuro(h.tax)}</span>
                          <ArrowRight size={8} className="text-gray-300" />
                          <span className="text-[10px] font-semibold text-emerald-600">{formatEuro(taxAfter)}</span>
                        </div>
                        {saved > 0 && <p className="text-[8px] text-emerald-500 font-medium">-{formatEuro(saved)}</p>}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Quick actions preview */}
            {actions.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Actions recommandées</p>
                  <button onClick={() => setTab('actions')} className="text-[9px] text-brand-600 font-medium hover:text-brand-700">
                    Tout voir →
                  </button>
                </div>
                <div className="space-y-1.5">
                  {actions.slice(0, 3).map((a) => (
                    <div key={a.id} className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-white border border-gray-100">
                      <Sparkles size={10} className="text-emerald-500 flex-shrink-0" />
                      <span className="text-[10px] text-gray-700 truncate flex-1">{a.label}</span>
                      {a.economie > 0 && (
                        <span className="text-[9px] font-semibold text-emerald-600 flex-shrink-0">{formatEuro(a.economie)}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'actions' && (
          <>
            {actions.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle2 size={20} className="text-emerald-400 mx-auto mb-3" />
                <p className="text-[12px] font-medium text-gray-500">Aucune action supplémentaire</p>
                <p className="text-[10px] text-gray-400 mt-1">Votre patrimoine est bien configuré.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {actions.map((a) => {
                  const applyFn =
                    a.type === 'testament'
                      ? () => onAddNode('protection', 'testament', 'Testament')
                      : a.type === 'assurance-vie'
                        ? () => onAddNode('protection', 'contrat-assurance', 'Assurance-vie')
                        : undefined
                  return <ActionCard key={a.id} action={a} onApply={applyFn} />
                })}
              </div>
            )}
          </>
        )}

        {tab === 'protections' && (
          <>
            <div className="bg-white rounded-xl border border-gray-100 p-3">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={12} className="text-red-400" />
                <p className="text-[10px] font-semibold text-red-500 uppercase tracking-wider">Situation actuelle</p>
              </div>
              <div className="space-y-1.5">
                {protectionsBefore.map((p) => <ProtectionRow key={p.label} {...p} />)}
              </div>
              <div className="mt-3 pt-2 border-t border-gray-50">
                <p className="text-[9px] text-gray-400">
                  {protectionsBefore.filter((p) => p.ok).length} / {protectionsBefore.length} protections en place
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-emerald-100 p-3">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 size={12} className="text-emerald-500" />
                <p className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider">Après optimisation</p>
              </div>
              <div className="space-y-1.5">
                {protectionsAfter.map((p) => <ProtectionRow key={p.label} {...p} />)}
              </div>
              <div className="mt-3 pt-2 border-t border-gray-50">
                <p className="text-[9px] text-emerald-500 font-medium">
                  {protectionsAfter.filter((p) => p.ok).length} / {protectionsAfter.length} protections en place
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-100 bg-white">
        <p className="text-[9px] text-gray-300 text-center">
          Simulation indicative · Barèmes 2024 · Consultez un professionnel
        </p>
      </div>
    </aside>
  )
}
