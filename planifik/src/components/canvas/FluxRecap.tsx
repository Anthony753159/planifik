import { type Node } from 'reactflow'
import { Banknote, ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react'
import { REVENU_FIELDS, REVENU_TYPE_LABELS, REVENU_TYPE_COLORS, type RevenuType } from '../../data/fiscalite'

interface FluxRecapProps {
  nodes: Node[]
  onOpenRevenus: () => void
}

function parseAmount(s?: string | number): number {
  if (!s) return 0
  const str = String(s).replace(/[^\d.,\-]/g, '').replace(',', '.')
  return parseFloat(str) || 0
}

function fmtEuro(n: number): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
}

export default function FluxRecap({ nodes, onOpenRevenus }: FluxRecapProps) {
  const sources: { label: string; type: RevenuType; brut: number; charges: number; net: number }[] = []

  for (const n of nodes) {
    if (n.data?.itemId === 'moi') continue
    const itemId = n.data?.itemId as string
    const cfg = REVENU_FIELDS[itemId]
    if (!cfg) continue

    const rev = parseAmount(n.data?.revenu)
    if (rev <= 0) continue

    const charges = parseAmount(n.data?.charges)
    sources.push({
      label: n.data?.label || itemId,
      type: cfg.type,
      brut: rev,
      charges,
      net: Math.max(0, rev - charges),
    })
  }

  if (sources.length === 0) return null

  const totalBrut = sources.reduce((s, r) => s + r.brut, 0)
  const totalCharges = sources.reduce((s, r) => s + r.charges, 0)
  const totalNet = sources.reduce((s, r) => s + r.net, 0)

  const byType: Partial<Record<RevenuType, number>> = {}
  for (const s of sources) {
    byType[s.type] = (byType[s.type] || 0) + s.net
  }
  const types = Object.entries(byType) as [RevenuType, number][]

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-xl border border-emerald-200 shadow-lg p-4 w-72">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center">
          <Banknote size={14} className="text-emerald-600" />
        </div>
        <div>
          <p className="text-[12px] font-semibold text-gray-900">Flux financiers</p>
          <p className="text-[10px] text-gray-400">{sources.length} source{sources.length > 1 ? 's' : ''} active{sources.length > 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Key figures */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-emerald-50 rounded-lg px-3 py-2">
          <div className="flex items-center gap-1 mb-0.5">
            <ArrowUpRight size={9} className="text-emerald-500" />
            <span className="text-[9px] text-emerald-600 font-medium">Revenus</span>
          </div>
          <p className="text-[14px] font-bold text-emerald-700">{fmtEuro(totalBrut)}</p>
        </div>
        {totalCharges > 0 && (
          <div className="bg-red-50 rounded-lg px-3 py-2">
            <div className="flex items-center gap-1 mb-0.5">
              <ArrowDownRight size={9} className="text-red-400" />
              <span className="text-[9px] text-red-500 font-medium">Charges</span>
            </div>
            <p className="text-[14px] font-bold text-red-600">{fmtEuro(totalCharges)}</p>
          </div>
        )}
      </div>

      {/* Net */}
      <div className="bg-gray-50 rounded-lg px-3 py-2 mb-3 flex items-center justify-between">
        <span className="text-[10px] font-medium text-gray-500">Net annuel</span>
        <span className="text-[14px] font-bold text-gray-900">{fmtEuro(totalNet)}</span>
      </div>

      {/* By type mini-bars */}
      <div className="space-y-1.5 mb-3">
        {types.map(([type, amount]) => (
          <div key={type} className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: REVENU_TYPE_COLORS[type] }} />
            <span className="text-[9px] text-gray-400 flex-1 truncate">{REVENU_TYPE_LABELS[type]}</span>
            <span className="text-[9px] font-semibold text-gray-600">{fmtEuro(amount)}</span>
          </div>
        ))}
      </div>

      {/* CTA */}
      <button
        onClick={onOpenRevenus}
        className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-emerald-600 text-white text-[11px] font-medium hover:bg-emerald-700 transition-colors"
      >
        <TrendingUp size={12} />
        Voir l'analyse complète
      </button>
    </div>
  )
}
