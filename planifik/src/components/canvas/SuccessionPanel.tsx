import { useMemo } from 'react'
import { type Node, type Edge } from 'reactflow'
import { X, Scale, AlertTriangle, Info, Users, Euro, ShieldCheck } from 'lucide-react'
import { computeSuccession, formatEuro, formatPercent, heirTypeLabel, type SuccessionResult } from '../../data/succession'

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
    <div className="w-full h-1.5 rounded-full bg-gray-100 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-12 px-4">
      <Scale size={24} className="text-gray-200 mx-auto mb-4" />
      <p className="text-[13px] font-medium text-gray-500 mb-2">Simulation succession</p>
      <p className="text-[11px] text-gray-400 leading-relaxed">
        Pour calculer les droits de succession, renseignez des valeurs sur vos éléments de
        patrimoine et ajoutez des proches (conjoint, enfants...) reliés à votre schéma.
      </p>
    </div>
  )
}

function ResultView({ result }: { result: SuccessionResult }) {
  const taxColor = result.effectiveRate > 0.25 ? '#ef4444' : result.effectiveRate > 0.1 ? '#f59e0b' : '#10b981'

  return (
    <div className="space-y-5">
      {/* Patrimoine summary */}
      <div className="rounded-xl bg-gray-50 border border-gray-100 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Patrimoine brut</span>
          <span className="text-[15px] font-bold text-gray-900">{formatEuro(result.patrimoineBrut)}</span>
        </div>

        {result.assuranceVie > 0 && (
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-gray-400 flex items-center gap-1">
              <ShieldCheck size={10} /> Dont assurance-vie
            </span>
            <span className="text-[12px] text-gray-500">{formatEuro(result.assuranceVie)}</span>
          </div>
        )}

        <div className="border-t border-gray-200 pt-2 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-gray-600">Actif successoral</span>
          <span className="text-[14px] font-bold text-gray-900">{formatEuro(result.actifSuccessoral)}</span>
        </div>
      </div>

      {/* Réserve / Quotité */}
      {result.reserveHereditaire > 0 && (
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-indigo-50 border border-indigo-100 p-3">
            <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">Réserve héréditaire</p>
            <p className="text-[13px] font-bold text-indigo-700 mt-1">{formatEuro(result.reserveHereditaire)}</p>
          </div>
          <div className="rounded-lg bg-amber-50 border border-amber-100 p-3">
            <p className="text-[9px] font-bold text-amber-400 uppercase tracking-wider">Quotité disponible</p>
            <p className="text-[13px] font-bold text-amber-700 mt-1">{formatEuro(result.quotiteDisponible)}</p>
          </div>
        </div>
      )}

      {/* Heirs */}
      {result.heirs.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 mb-3">
            <Users size={12} className="text-gray-400" />
            <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Héritiers ({result.heirs.length})
            </h3>
          </div>

          <div className="space-y-3">
            {result.heirs.map((heir) => {
              const color = heirColors[heir.type] || '#94a3b8'
              return (
                <div key={heir.nodeId} className="rounded-xl border border-gray-100 bg-white p-3.5 space-y-2.5">
                  {/* Name + type */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                      <span className="text-[12px] font-semibold text-gray-900">{heir.name}</span>
                    </div>
                    <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
                      {heirTypeLabel(heir.type)}
                    </span>
                  </div>

                  {/* Share bar */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-gray-400">
                        Part : {formatPercent(heir.share)}
                      </span>
                      <span className="text-[11px] font-semibold text-gray-700">
                        {formatEuro(heir.shareAmount)}
                      </span>
                    </div>
                    <Bar value={heir.shareAmount} max={result.actifSuccessoral} color={color} />
                  </div>

                  {/* Tax breakdown */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div>
                      <p className="text-[9px] text-gray-400">Abattement</p>
                      <p className="text-[11px] font-medium text-emerald-600">
                        {heir.type === 'conjoint' ? 'Exonéré' : formatEuro(heir.abattement)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] text-gray-400">Base taxable</p>
                      <p className="text-[11px] font-medium text-gray-700">{formatEuro(heir.taxableAmount)}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-gray-400">Droits</p>
                      <p className="text-[11px] font-bold" style={{ color: heir.tax > 0 ? '#ef4444' : '#10b981' }}>
                        {formatEuro(heir.tax)}
                      </p>
                    </div>
                  </div>

                  {/* Effective rate */}
                  {heir.tax > 0 && (
                    <p className="text-[9px] text-gray-400">
                      Taux effectif : {formatPercent(heir.effectiveRate)}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Total */}
      <div className="rounded-xl border-2 p-4 space-y-2" style={{ borderColor: taxColor + '40', backgroundColor: taxColor + '08' }}>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-gray-600">Total droits de succession</span>
          <span className="text-[16px] font-bold" style={{ color: taxColor }}>
            {formatEuro(result.totalTax)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-gray-400">Taux effectif global</span>
          <span className="text-[12px] font-semibold" style={{ color: taxColor }}>
            {formatPercent(result.effectiveRate)}
          </span>
        </div>
        {result.actifSuccessoral > 0 && (
          <div className="flex items-center justify-between pt-1 border-t" style={{ borderColor: taxColor + '20' }}>
            <span className="text-[10px] text-gray-400">Net transmis aux héritiers</span>
            <span className="text-[12px] font-bold text-gray-900">
              {formatEuro(result.actifSuccessoral - result.totalTax)}
            </span>
          </div>
        )}
      </div>

      {/* Assurance-vie note */}
      {result.assuranceVie > 0 && (
        <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 flex items-start gap-2">
          <Info size={12} className="text-blue-500 mt-0.5 flex-shrink-0" />
          <p className="text-[10px] text-blue-700 leading-relaxed">
            L'assurance-vie ({formatEuro(result.assuranceVie)}) est transmise hors succession
            avec un abattement de 152 500 € par bénéficiaire (primes avant 70 ans).
            Taxation spécifique : 20 % jusqu'à 700 000 €, puis 31,25 %.
          </p>
        </div>
      )}

      {/* Disclaimer */}
      <div className="rounded-lg bg-amber-50 border border-amber-100 p-3 flex items-start gap-2">
        <AlertTriangle size={12} className="text-amber-500 mt-0.5 flex-shrink-0" />
        <p className="text-[10px] text-amber-700 leading-relaxed">
          Simulation indicative basée sur le droit français (barèmes 2024, dévolution légale en
          pleine propriété). Ne constitue pas un conseil fiscal. Consultez votre notaire pour une
          analyse personnalisée.
        </p>
      </div>
    </div>
  )
}

export default function SuccessionPanel({ nodes, edges, onClose }: SuccessionPanelProps) {
  const result = useMemo(() => computeSuccession(nodes, edges), [nodes, edges])

  const hasData = result.actifSuccessoral > 0 || result.heirs.length > 0

  return (
    <aside className="w-80 bg-white border-l border-gray-100 flex flex-col h-full">
      <div className="px-4 pt-4 pb-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scale size={14} className="text-brand-600" />
          <h2 className="text-[12px] font-semibold text-gray-900 uppercase tracking-wider">
            Succession
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-md hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {hasData ? <ResultView result={result} /> : <EmptyState />}
      </div>

      <div className="p-3 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <p className="text-[10px] text-gray-300">
            Art. 777 à 787 C du CGI
          </p>
          <Euro size={10} className="text-gray-200" />
        </div>
      </div>
    </aside>
  )
}
