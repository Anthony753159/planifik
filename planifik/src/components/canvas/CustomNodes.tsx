import { memo, useContext, useState, type CSSProperties } from 'react'
import { Handle, Position, type NodeProps } from 'reactflow'
import { Lock, CheckCircle2, AlertCircle, User } from 'lucide-react'
import { categories, findItem, type CategoryDef } from '../../data/items'
import { getLogoUrl, type Institution } from '../../data/institutions'
import { IndicatorContext, FluxModeContext } from './canvasContext'
import CountryZoneNode from './CountryZoneNode'

interface NodeData {
  label: string
  subtitle?: string
  value?: string
  valeur?: string
  revenu?: string
  charges?: string
  nom?: string
  prenom?: string
  coffreFort?: boolean
  categoryId: string
  itemId: string
  photoUrl?: string
  institution?: Institution
  regime?: string
  quotite?: string | number
}

const catColors: Record<string, {
  border: string; iconBg: string; iconColor: string; accentBorder: string
  hex: string; glow: string; lightHex: string
}> = {
  proche:        { border: 'border-gray-100', iconBg: 'bg-indigo-50', iconColor: 'text-indigo-500', accentBorder: 'border-l-indigo-400', hex: '#818cf8', glow: 'rgba(129,140,248,0.15)', lightHex: 'rgba(129,140,248,0.08)' },
  professionnel: { border: 'border-gray-100', iconBg: 'bg-sky-50',    iconColor: 'text-sky-500',    accentBorder: 'border-l-sky-400',    hex: '#38bdf8', glow: 'rgba(56,189,248,0.15)',  lightHex: 'rgba(56,189,248,0.08)' },
  patrimoine:    { border: 'border-gray-100', iconBg: 'bg-emerald-50', iconColor: 'text-emerald-500', accentBorder: 'border-l-emerald-400', hex: '#34d399', glow: 'rgba(52,211,153,0.15)', lightHex: 'rgba(52,211,153,0.08)' },
  protection:    { border: 'border-gray-100', iconBg: 'bg-amber-50',  iconColor: 'text-amber-500',  accentBorder: 'border-l-amber-400',  hex: '#fbbf24', glow: 'rgba(251,191,36,0.15)',  lightHex: 'rgba(251,191,36,0.08)' },
  autre:         { border: 'border-gray-100', iconBg: 'bg-gray-50',   iconColor: 'text-gray-400',   accentBorder: 'border-l-gray-300',   hex: '#94a3b8', glow: 'rgba(148,163,184,0.15)', lightHex: 'rgba(148,163,184,0.08)' },
}

const handleClass = '!w-2 !h-2 !bg-gray-200 !border-[1.5px] !border-white hover:!bg-gray-400 !transition-colors'

function InstitutionLogo({ institution, className }: { institution: Institution; className?: string }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center text-white font-bold text-[8px] rounded-lg ${className}`}
        style={{ backgroundColor: institution.color }}
      >
        {institution.initials}
      </div>
    )
  }

  return (
    <img
      src={getLogoUrl(institution.domain)}
      alt={institution.name}
      className={`rounded-lg object-contain bg-white ${className}`}
      onError={() => setFailed(true)}
    />
  )
}

function MoiNode({ id, data, selected }: NodeProps<NodeData>) {
  const colors = catColors.proche
  const indicators = useContext(IndicatorContext)
  const indicator = indicators.get(id)
  const flux = useContext(FluxModeContext)
  const fluxActive = flux.active
  const fluxHighlight = fluxActive && flux.nodeIds.size > 0

  const displayName = data.nom
    ? (data.prenom ? `${data.prenom} ${data.nom}` : data.nom)
    : 'Moi'

  const cssVars = {
    '--cat-color': colors.hex,
    '--cat-color-glow': colors.glow,
    '--cat-color-light': colors.lightHex,
  } as CSSProperties

  return (
    <div
      className={`planifik-node relative bg-white rounded-2xl border min-w-[140px] max-w-[180px] pt-8 pb-3 px-4 text-center ${selected ? 'ring-2 ring-brand-200 ring-offset-1' : ''} ${fluxHighlight ? 'border-emerald-400 flux-glow-green' : 'border-brand-200'}`}
      style={{ ...cssVars, boxShadow: fluxHighlight ? '0 0 20px rgba(16,185,129,0.25), 0 0 6px rgba(16,185,129,0.15)' : '0 2px 8px rgba(99,102,241,0.08), 0 8px 24px rgba(99,102,241,0.04)', transition: 'box-shadow 0.4s ease, border-color 0.4s ease, opacity 0.4s ease' }}
    >
      <Handle type="target" position={Position.Top} id="t-top" className={`${handleClass} !-top-1`} />
      <Handle type="source" position={Position.Bottom} id="s-bottom" className={`${handleClass} !-bottom-1`} />
      <Handle type="target" position={Position.Left} id="t-left" className={`${handleClass} !-left-1`} />
      <Handle type="source" position={Position.Right} id="s-right" className={`${handleClass} !-right-1`} />

      {indicator && (
        <div className={`absolute -top-2 -right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-semibold shadow-sm ${indicator.status === 'optimal' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-amber-50 text-amber-600 border border-amber-200'}`} title={indicator.label}>
          {indicator.status === 'optimal' ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
        </div>
      )}

      {/* Avatar */}
      <div className="absolute -top-5 left-1/2 -translate-x-1/2">
        {data.photoUrl ? (
          <img src={data.photoUrl} className="w-10 h-10 rounded-full border-2 border-white shadow-md object-cover" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-brand-100 border-2 border-white shadow-md flex items-center justify-center">
            <User size={18} className="text-brand-500" />
          </div>
        )}
      </div>

      <p className="text-[13px] font-semibold text-gray-900 truncate">{displayName}</p>
      <span className="inline-block mt-1 text-[9px] font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
        Vous
      </span>
      {data.coffreFort && <Lock size={9} className="text-brand-400 absolute top-2 right-2" />}
    </div>
  )
}

function CategoryNode({ id, data, selected }: NodeProps<NodeData>) {
  const colors = catColors[data.categoryId] || catColors.autre
  const item = findItem(data.itemId)
  const IconComponent = item?.icon
  const indicators = useContext(IndicatorContext)
  const indicator = indicators.get(id)
  const flux = useContext(FluxModeContext)
  const fluxActive = flux.active
  const isFluxNode = flux.nodeIds.has(id)
  const fluxDimmed = fluxActive && !isFluxNode

  const displayName = data.nom
    ? (data.prenom ? `${data.prenom} ${data.nom}` : data.nom)
    : data.label

  const displayValue = data.valeur || data.value
  const displayRevenu = data.revenu

  const cssVars = {
    '--cat-color': colors.hex,
    '--cat-color-glow': colors.glow,
    '--cat-color-light': colors.lightHex,
  } as CSSProperties

  const fluxShadow = isFluxNode && fluxActive
    ? '0 0 20px rgba(16,185,129,0.25), 0 0 6px rgba(16,185,129,0.15)'
    : '0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.02)'

  return (
    <div
      className={`planifik-node relative bg-white rounded-xl border border-l-[3px] min-w-[160px] max-w-[200px] px-4 py-3 ${selected ? 'ring-2 ring-brand-200 ring-offset-1' : ''} ${isFluxNode && fluxActive ? 'border-emerald-400 border-l-emerald-500' : `${colors.border} ${colors.accentBorder}`}`}
      style={{ ...cssVars, boxShadow: fluxShadow, opacity: fluxDimmed ? 0.25 : 1, transition: 'box-shadow 0.4s ease, border-color 0.4s ease, opacity 0.4s ease' }}
    >
      <Handle type="target" position={Position.Top} id="t-top" className={`${handleClass} !-top-1`} />
      <Handle type="source" position={Position.Bottom} id="s-bottom" className={`${handleClass} !-bottom-1`} />
      <Handle type="target" position={Position.Left} id="t-left" className={`${handleClass} !-left-1`} />
      <Handle type="source" position={Position.Right} id="s-right" className={`${handleClass} !-right-1`} />

      {indicator && (
        <div className={`absolute -top-2 -right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-semibold shadow-sm ${indicator.status === 'optimal' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-amber-50 text-amber-600 border border-amber-200'}`} title={indicator.label}>
          {indicator.status === 'optimal' ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
        </div>
      )}

      <div className="flex items-center gap-2.5">
        {/* Icon / Logo */}
        {data.institution ? (
          <InstitutionLogo institution={data.institution} className="w-7 h-7 flex-shrink-0" />
        ) : (
          <div className={`w-7 h-7 rounded-lg ${colors.iconBg} flex items-center justify-center flex-shrink-0`}>
            {IconComponent && <IconComponent size={14} className={colors.iconColor} />}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-gray-800 truncate leading-tight">
            {data.institution ? data.institution.name : displayName}
          </p>
          {data.institution && displayName !== data.label && (
            <p className="text-[10px] text-gray-400 truncate">{displayName}</p>
          )}
          {!data.institution && data.subtitle && (
            <p className="text-[10px] text-gray-400 truncate">{data.subtitle}</p>
          )}
          {displayValue && (
            <p className="text-[10px] font-medium text-emerald-500 mt-0.5">{displayValue}</p>
          )}
          {displayRevenu && !displayValue && (
            <p className="text-[10px] font-medium text-blue-500 mt-0.5">{displayRevenu} /an</p>
          )}
          {displayRevenu && displayValue && (
            <p className="text-[9px] text-blue-400 mt-0.5">↳ {displayRevenu} /an</p>
          )}
        </div>
        {data.coffreFort && <Lock size={10} className="text-brand-400 flex-shrink-0" />}
      </div>
    </div>
  )
}

const MemoizedMoi = memo(MoiNode)
const MemoizedCategory = memo(CategoryNode)

export const nodeTypes: Record<string, React.ComponentType<NodeProps>> = {
  moi: MemoizedMoi,
  zone: CountryZoneNode,
  ...Object.fromEntries(
    categories.map((cat: CategoryDef) => [cat.id, MemoizedCategory])
  ),
}

export { catColors }
