import { useState } from 'react'
import { type Node, type Edge } from 'reactflow'
import {
  X,
  TrendingUp,
  Briefcase,
  Home,
  Landmark,
  Clock,
  PiggyBank,
  ChevronRight,
  ChevronDown,
  Info,
  ArrowDown,
} from 'lucide-react'
import {
  analyseRevenus,
  formatEuro,
  formatPercent,
  REVENU_TYPE_LABELS,
  REVENU_TYPE_COLORS,
  type RevenuType,
  type RevenusAnalysis,
} from '../../data/fiscalite'

interface RevenusProps {
  nodes: Node[]
  edges: Edge[]
  onClose: () => void
}

const TYPE_ICONS: Record<RevenuType, typeof Briefcase> = {
  salaire: Briefcase,
  foncier: Home,
  capitaux: TrendingUp,
  bic: Landmark,
  pension: Clock,
  autre: PiggyBank,
}

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="h-1 rounded-full bg-gray-100 overflow-hidden">
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
      <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center mb-4">
        <TrendingUp size={20} className="text-emerald-400" />
      </div>
      <p className="text-[13px] font-semibold text-gray-600 mb-1">Aucun revenu renseigné</p>
      <p className="text-[11px] text-gray-400 leading-relaxed max-w-[220px]">
        Ajoutez un employeur ou un bien locatif, puis renseignez les revenus dans le détail.
      </p>
    </div>
  )
}

function Collapsible({ title, children, defaultOpen = false, count }: { title: string; children: React.ReactNode; defaultOpen?: boolean; count?: number }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-2 group">
        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider group-hover:text-gray-500 transition-colors">
          {title}{count !== undefined ? ` (${count})` : ''}
        </span>
        <ChevronDown size={12} className={`text-gray-300 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="pb-2">{children}</div>}
    </div>
  )
}

function SourcesList({ analysis }: { analysis: RevenusAnalysis }) {
  const maxNet = Math.max(...analysis.sources.map((s) => s.net), 1)
  return (
    <div className="space-y-2">
      {analysis.sources.map((src) => {
        const color = REVENU_TYPE_COLORS[src.type]
        const Icon = TYPE_ICONS[src.type]
        return (
          <div key={src.nodeId} className="flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0" style={{ backgroundColor: color + '12' }}>
              <Icon size={10} style={{ color }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-medium text-gray-700 truncate">{src.label}</p>
              <Bar value={src.net} max={maxNet} color={color} />
            </div>
            <span className="text-[10px] font-semibold text-gray-800 flex-shrink-0">{formatEuro(src.net)}</span>
          </div>
        )
      })}
    </div>
  )
}

function TypeBar({ analysis }: { analysis: RevenusAnalysis }) {
  const types = (Object.keys(analysis.byType) as RevenuType[]).filter((t) => analysis.byType[t] > 0)
  const total = types.reduce((s, t) => s + analysis.byType[t], 0)
  if (types.length === 0) return null

  return (
    <div>
      <div className="flex h-2 rounded-full overflow-hidden mb-2">
        {types.map((t) => (
          <div key={t} className="h-full first:rounded-l-full last:rounded-r-full" style={{ width: `${(analysis.byType[t] / total) * 100}%`, backgroundColor: REVENU_TYPE_COLORS[t] }} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-0.5">
        {types.map((t) => (
          <div key={t} className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: REVENU_TYPE_COLORS[t] }} />
            <span className="text-[9px] text-gray-400">{REVENU_TYPE_LABELS[t]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function IRDetail({ analysis }: { analysis: RevenusAnalysis }) {
  const { ir } = analysis
  const maxAmt = Math.max(...ir.tranches.map((t) => t.amount), 1)

  return (
    <div className="space-y-3">
      {/* Waterfall */}
      <div className="bg-white rounded-lg border border-gray-100 p-3 space-y-1">
        {[
          { label: 'Revenu brut', value: ir.revenuBrut },
          { label: '− Charges', value: -(ir.revenuBrut - ir.revenuNet) },
          { label: '− Abattement 10%', value: -(ir.revenuNet - ir.revenuImposable) },
        ].filter((s) => s.value !== 0).map((step, i) => (
          <div key={i} className="flex justify-between text-[10px]">
            <span className="text-gray-500">{step.label}</span>
            <span className="font-medium text-gray-700">{step.value < 0 ? `− ${formatEuro(Math.abs(step.value))}` : formatEuro(step.value)}</span>
          </div>
        ))}
        <div className="border-t border-gray-100 pt-1 flex justify-between text-[10px]">
          <span className="font-semibold text-gray-700">= Imposable</span>
          <span className="font-bold text-gray-900">{formatEuro(ir.revenuImposable)}</span>
        </div>
        <div className="flex justify-center"><ArrowDown size={10} className="text-gray-300" /></div>
        <div className="flex justify-between text-[10px]">
          <span className="text-gray-500">÷ {ir.parts} part{ir.parts > 1 ? 's' : ''}</span>
          <span className="font-medium text-gray-700">QF = {formatEuro(ir.quotientFamilial)}</span>
        </div>
      </div>

      {/* Tranches */}
      <div className="space-y-1.5">
        <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider">Barème progressif</p>
        {ir.tranches.map((t, i) => (
          <div key={i}>
            <div className="flex justify-between text-[9px] mb-0.5">
              <span className="text-gray-400">{formatPercent(t.rate)}</span>
              <span className="font-medium text-gray-600">{formatEuro(t.amount)}</span>
            </div>
            <Bar value={t.amount} max={maxAmt} color={t.rate === 0 ? '#d1d5db' : t.rate <= 0.11 ? '#6366f1' : t.rate <= 0.3 ? '#f59e0b' : '#ef4444'} />
          </div>
        ))}
      </div>
    </div>
  )
}

function Tips({ analysis }: { analysis: RevenusAnalysis }) {
  const tips: { text: string; color: string }[] = []

  if (analysis.ir.tmi >= 0.30 && analysis.byType.foncier > 0)
    tips.push({ text: 'TMI ≥ 30% + revenus fonciers → étudiez SCI à l\'IS ou LMNP', color: '#f59e0b' })
  if (analysis.ir.tmi >= 0.30 && analysis.byType.salaire > 50000)
    tips.push({ text: 'PER : déduisez vos versements de l\'IR', color: '#6366f1' })
  if (analysis.byType.capitaux > 10000)
    tips.push({ text: 'Capitaux > 10k€ → comparez PFU vs barème progressif', color: '#10b981' })
  if (analysis.retraite && analysis.retraite.tauxRemplacement < 0.6)
    tips.push({ text: 'Taux de remplacement < 60% → renforcez l\'épargne retraite', color: '#3b82f6' })

  if (tips.length === 0) return null

  return (
    <div className="space-y-1.5">
      {tips.map((tip, i) => (
        <div key={i} className="flex items-start gap-1.5">
          <ChevronRight size={9} style={{ color: tip.color }} className="mt-0.5 flex-shrink-0" />
          <p className="text-[9px] text-gray-500 leading-relaxed">{tip.text}</p>
        </div>
      ))}
    </div>
  )
}

export default function RevenusPanel({ nodes, edges, onClose }: RevenusProps) {
  const analysis = analyseRevenus(nodes, edges)
  const hasSources = analysis.sources.length > 0
  const { ir } = analysis

  return (
    <aside className="w-80 bg-white border-l border-gray-100 flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp size={14} className="text-emerald-600" />
          <h2 className="text-[13px] font-semibold text-gray-900">Revenus</h2>
        </div>
        <button onClick={onClose} className="p-1 rounded-md hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors">
          <X size={14} />
        </button>
      </div>

      {/* Quick KPIs */}
      {hasSources && (
        <div className="px-4 py-3 border-b border-gray-50">
          <div className="flex items-center gap-4 mb-3">
            <div className="flex-1">
              <p className="text-[9px] text-gray-400 font-medium">Brut / an</p>
              <p className="text-[16px] font-bold text-gray-900">{formatEuro(ir.revenuBrut)}</p>
            </div>
            <div className="w-px h-8 bg-gray-100" />
            <div className="flex-1 text-right">
              <p className="text-[9px] text-gray-400 font-medium">Net après impôt</p>
              <p className="text-[16px] font-bold text-emerald-600">{formatEuro(ir.netApresImpot)}</p>
            </div>
          </div>

          {/* Key metrics row */}
          <div className="flex items-center gap-2">
            {[
              { label: 'IR', value: formatEuro(ir.impot), color: '#ef4444' },
              { label: 'TMI', value: formatPercent(ir.tmi), color: '#6366f1' },
              { label: '/mois', value: formatEuro(Math.round(ir.netApresImpot / 12)), color: '#10b981' },
            ].map((m) => (
              <div key={m.label} className="flex-1 rounded-lg bg-gray-50 px-2 py-1.5 text-center">
                <p className="text-[8px] text-gray-400 font-medium">{m.label}</p>
                <p className="text-[11px] font-bold" style={{ color: m.color }}>{m.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
        {!hasSources ? (
          <EmptyState />
        ) : (
          <>
            {/* Type bar — always visible */}
            <div className="pb-2">
              <TypeBar analysis={analysis} />
            </div>

            {/* Collapsible sections */}
            <Collapsible title="Sources" count={analysis.sources.length} defaultOpen={analysis.sources.length <= 3}>
              <SourcesList analysis={analysis} />
            </Collapsible>

            <Collapsible title="Détail impôt sur le revenu">
              <IRDetail analysis={analysis} />
            </Collapsible>

            <Collapsible title="CSG / CRDS">
              <div className="rounded-lg bg-white border border-gray-100 p-3 space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-gray-500">Prélèvements sociaux</span>
                  <span className="font-semibold text-gray-700">{formatEuro(ir.csg)}</span>
                </div>
                <p className="text-[9px] text-gray-400">CSG (9,2%) + CRDS (0,5%) sur l'ensemble des revenus</p>
              </div>
            </Collapsible>

            {analysis.retraite && (
              <Collapsible title="Estimation retraite">
                <div className="rounded-lg bg-blue-50/40 border border-blue-100/50 p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-500">Pension estimée</span>
                    <span className="text-[14px] font-bold text-blue-600">{formatEuro(analysis.retraite.pensionEstimee)}<span className="text-[9px] text-gray-400 font-normal"> / an</span></span>
                  </div>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-gray-400">Taux de remplacement</span>
                    <span className="font-medium text-blue-600">{formatPercent(analysis.retraite.tauxRemplacement)}</span>
                  </div>
                  <Bar value={analysis.retraite.tauxRemplacement} max={1} color="#3b82f6" />
                  <p className="text-[8px] text-gray-400">~55% du brut · CNAV + complémentaire · carrière complète</p>
                </div>
              </Collapsible>
            )}

            <Collapsible title="Pistes d'optimisation">
              <Tips analysis={analysis} />
            </Collapsible>

            {/* Disclaimer */}
            <div className="flex items-start gap-1.5 pt-3">
              <Info size={8} className="text-gray-300 mt-0.5 flex-shrink-0" />
              <p className="text-[8px] text-gray-300 leading-relaxed">
                Simulation indicative · Barème IR 2024 · Consultez un professionnel
              </p>
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
