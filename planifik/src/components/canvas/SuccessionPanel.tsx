import { useMemo, useState } from 'react'
import { type Node, type Edge } from 'reactflow'
import { X, Scale, AlertTriangle, Info, ChevronDown, Euro } from 'lucide-react'
import { computeSuccession, computeTaxBracketDetails, formatEuro, formatPercent, heirTypeLabel, type SuccessionResult, type HeirResult } from '../../data/succession'

interface SuccessionPanelProps {
  nodes: Node[]
  edges: Edge[]
  onClose: () => void
}

const heirColors: Record<string, string> = {
  conjoint: '#818cf8',
  enfant: '#3b82f6',
  parent: '#a78bfa',
  'frere-soeur': '#38bdf8',
  'petit-enfant': '#34d399',
  'neveu-niece': '#2dd4bf',
  ami: '#fb923c',
  'autre-membre': '#94a3b8',
}

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="w-full h-1 rounded-full bg-gray-100 overflow-hidden">
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-16 px-6">
      <div className="w-12 h-12 rounded-2xl bg-brand-50 flex items-center justify-center mx-auto mb-4">
        <Scale size={20} className="text-brand-400" />
      </div>
      <p className="text-[13px] font-semibold text-gray-600 mb-2">Simulation succession</p>
      <p className="text-[11px] text-gray-400 leading-relaxed max-w-[240px] mx-auto">
        Renseignez des valeurs sur vos biens et ajoutez des proches reliés à votre schéma.
      </p>
    </div>
  )
}

function Collapsible({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-2 group">
        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider group-hover:text-gray-500 transition-colors">{title}</span>
        <ChevronDown size={12} className={`text-gray-300 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="pb-1">{children}</div>}
    </div>
  )
}

function HeirRow({ heir, actifSuccessoral }: { heir: HeirResult; actifSuccessoral: number }) {
  const [expanded, setExpanded] = useState(false)
  const color = heirColors[heir.type] || '#94a3b8'
  const brackets = useMemo(() => computeTaxBracketDetails(heir.taxableAmount, heir.type), [heir.taxableAmount, heir.type])
  const maxBracket = brackets.length > 0 ? Math.max(...brackets.map((b) => b.amount), 1) : 1

  return (
    <div className="rounded-xl border border-gray-100 bg-white overflow-hidden">
      {/* Compact row — always visible */}
      <button onClick={() => setExpanded(!expanded)} className="w-full p-3.5 text-left flex items-center gap-3 hover:bg-gray-50/50 transition-colors">
        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold text-gray-900 truncate">{heir.name}</p>
          <p className="text-[10px] text-gray-400">{heirTypeLabel(heir.type)} · {formatPercent(heir.share)}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-[11px] font-bold" style={{ color: heir.tax > 0 ? '#ef4444' : '#10b981' }}>
            {heir.tax > 0 ? `−${formatEuro(heir.tax)}` : 'Exonéré'}
          </p>
          <p className="text-[10px] font-semibold text-emerald-600">{formatEuro(heir.shareAmount - heir.tax)}</p>
        </div>
        <ChevronDown size={12} className={`text-gray-300 flex-shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="px-3.5 pb-3.5 pt-0 space-y-3 border-t border-gray-50">
          {/* Share bar */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] text-gray-400">Part sur actif successoral</span>
              <span className="text-[10px] font-medium text-gray-600">{formatEuro(heir.shareAmount)}</span>
            </div>
            <Bar value={heir.shareAmount} max={actifSuccessoral} color={color} />
          </div>

          {/* Calculation steps */}
          <div className="bg-gray-50 rounded-lg p-3 space-y-1">
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-500">Part héritée</span>
              <span className="font-medium text-gray-700">{formatEuro(heir.shareAmount)}</span>
            </div>
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-500">− Abattement</span>
              <span className="font-medium text-emerald-600">
                {heir.type === 'conjoint' ? 'Total (exonéré)' : `− ${formatEuro(heir.abattement)}`}
              </span>
            </div>
            <div className="border-t border-gray-200 pt-1 flex justify-between text-[10px]">
              <span className="font-semibold text-gray-600">= Base taxable</span>
              <span className="font-bold text-gray-800">{formatEuro(heir.taxableAmount)}</span>
            </div>
          </div>

          {/* Bracket detail */}
          {brackets.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider">Barème appliqué</p>
              {brackets.map((b, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between text-[9px]">
                    <span className="text-gray-400">{formatPercent(b.rate)} sur {formatEuro(b.base)}</span>
                    <span className="font-semibold text-gray-600">{formatEuro(b.amount)}</span>
                  </div>
                  <div className="h-0.5 rounded-full bg-gray-100 overflow-hidden mt-0.5">
                    <div className="h-full rounded-full" style={{
                      width: `${(b.amount / maxBracket) * 100}%`,
                      backgroundColor: b.rate <= 0.15 ? '#6366f1' : b.rate <= 0.30 ? '#f59e0b' : '#ef4444',
                    }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {heir.tax > 0 && (
            <p className="text-[9px] text-gray-400">Taux effectif : {formatPercent(heir.effectiveRate)}</p>
          )}
        </div>
      )}
    </div>
  )
}

function ResultView({ result }: { result: SuccessionResult }) {
  const taxColor = result.effectiveRate > 0.25 ? '#ef4444' : result.effectiveRate > 0.1 ? '#f59e0b' : '#10b981'
  const netTransmis = result.actifSuccessoral - result.totalTax

  return (
    <div className="space-y-4">
      {/* Key figures — always visible */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-gray-500">Net transmis</span>
          <span className="text-[20px] font-bold text-gray-900">{formatEuro(netTransmis)}</span>
        </div>
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
          <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${result.actifSuccessoral > 0 ? (netTransmis / result.actifSuccessoral) * 100 : 0}%` }} />
        </div>
        <div className="flex items-center justify-between text-[10px] text-gray-400">
          <span>Droits : <span className="font-semibold" style={{ color: taxColor }}>{formatEuro(result.totalTax)}</span></span>
          <span>Taux effectif : <span className="font-semibold" style={{ color: taxColor }}>{formatPercent(result.effectiveRate)}</span></span>
        </div>
      </div>

      {/* Heirs — compact by default */}
      {result.heirs.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
            Héritiers ({result.heirs.length})
          </p>
          {result.heirs.map((heir) => (
            <HeirRow key={heir.nodeId} heir={heir} actifSuccessoral={result.actifSuccessoral} />
          ))}
        </div>
      )}

      {/* Collapsible sections */}
      <div className="space-y-1 border-t border-gray-100 pt-2">
        <Collapsible title="Détail du patrimoine">
          <div className="rounded-lg bg-white border border-gray-100 p-3 space-y-1.5">
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-500">Patrimoine brut</span>
              <span className="font-medium text-gray-700">{formatEuro(result.patrimoineBrut)}</span>
            </div>
            {result.assuranceVie > 0 && (
              <div className="flex justify-between text-[10px]">
                <span className="text-gray-500">− Assurance-vie (hors succession)</span>
                <span className="font-medium text-blue-600">− {formatEuro(result.assuranceVie)}</span>
              </div>
            )}
            <div className="border-t border-gray-100 pt-1 flex justify-between text-[10px]">
              <span className="font-semibold text-gray-700">= Actif successoral</span>
              <span className="font-bold text-gray-900">{formatEuro(result.actifSuccessoral)}</span>
            </div>
          </div>
        </Collapsible>

        {result.reserveHereditaire > 0 && (
          <Collapsible title="Réserve & quotité">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-indigo-50/50 border border-indigo-100/50 p-2.5">
                <p className="text-[9px] font-semibold text-indigo-400 uppercase tracking-wider">Réserve</p>
                <p className="text-[13px] font-bold text-indigo-700 mt-0.5">{formatEuro(result.reserveHereditaire)}</p>
              </div>
              <div className="rounded-lg bg-amber-50/50 border border-amber-100/50 p-2.5">
                <p className="text-[9px] font-semibold text-amber-400 uppercase tracking-wider">Quotité libre</p>
                <p className="text-[13px] font-bold text-amber-700 mt-0.5">{formatEuro(result.quotiteDisponible)}</p>
              </div>
            </div>
          </Collapsible>
        )}

        {result.assuranceVie > 0 && (
          <Collapsible title="Note assurance-vie">
            <div className="rounded-lg bg-blue-50/50 border border-blue-100/50 p-3 flex items-start gap-2">
              <Info size={11} className="text-blue-500 mt-0.5 flex-shrink-0" />
              <p className="text-[9px] text-blue-600 leading-relaxed">
                L'assurance-vie ({formatEuro(result.assuranceVie)}) est transmise hors succession avec un abattement de 152 500 € par bénéficiaire. Taxation : 20 % jusqu'à 700 000 €, puis 31,25 %.
              </p>
            </div>
          </Collapsible>
        )}
      </div>

      {/* Disclaimer — compact */}
      <div className="flex items-start gap-1.5 pt-2">
        <AlertTriangle size={9} className="text-gray-300 mt-0.5 flex-shrink-0" />
        <p className="text-[8px] text-gray-300 leading-relaxed">
          Simulation indicative · Barèmes 2024 · Consultez votre notaire
        </p>
      </div>
    </div>
  )
}

export default function SuccessionPanel({ nodes, edges, onClose }: SuccessionPanelProps) {
  const result = useMemo(() => computeSuccession(nodes, edges), [nodes, edges])
  const hasData = result.actifSuccessoral > 0 || result.heirs.length > 0
  const taxColor = result.effectiveRate > 0.25 ? '#ef4444' : result.effectiveRate > 0.1 ? '#f59e0b' : '#10b981'

  return (
    <aside className="w-80 bg-white border-l border-gray-100 flex flex-col h-full">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scale size={14} className="text-brand-600" />
          <h2 className="text-[13px] font-semibold text-gray-900">Succession</h2>
        </div>
        <button onClick={onClose} className="p-1 rounded-md hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors">
          <X size={14} />
        </button>
      </div>

      {/* Quick KPIs */}
      {hasData && (
        <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-4">
          <div className="flex-1">
            <p className="text-[9px] text-gray-400 font-medium">Actif successoral</p>
            <p className="text-[16px] font-bold text-gray-900">{formatEuro(result.actifSuccessoral)}</p>
          </div>
          <div className="w-px h-8 bg-gray-100" />
          <div className="flex-1 text-right">
            <p className="text-[9px] text-gray-400 font-medium">Droits totaux</p>
            <p className="text-[16px] font-bold" style={{ color: taxColor }}>{formatEuro(result.totalTax)}</p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4">
        {hasData ? <ResultView result={result} /> : <EmptyState />}
      </div>

      <div className="px-4 py-2 border-t border-gray-50">
        <p className="text-[8px] text-gray-300 flex items-center gap-1">
          <Euro size={8} /> Art. 777 à 787 C du CGI
        </p>
      </div>
    </aside>
  )
}
