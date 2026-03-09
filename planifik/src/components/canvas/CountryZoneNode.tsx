import { memo, type CSSProperties } from 'react'
import { type NodeProps, NodeResizeControl } from 'reactflow'
import { findCountry, DEFAULT_ZONE_WIDTH, DEFAULT_ZONE_HEIGHT } from '../../data/countries'

interface ZoneData {
  countryCode: string
  label?: string
}

function ZoneNode({ data, selected }: NodeProps<ZoneData>) {
  const country = findCountry(data.countryCode)

  if (!country) return null

  const style: CSSProperties = {
    minWidth: DEFAULT_ZONE_WIDTH,
    minHeight: DEFAULT_ZONE_HEIGHT,
    width: '100%',
    height: '100%',
    backgroundColor: country.bgColor,
    borderColor: selected ? country.color : country.borderColor,
    borderWidth: selected ? 2 : 1.5,
    borderStyle: 'dashed',
    borderRadius: 16,
    transition: 'border-color 0.2s ease',
  }

  return (
    <div style={style} className="relative group">
      <NodeResizeControl
        minWidth={200}
        minHeight={160}
        style={{ background: 'transparent', border: 'none' }}
      >
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ borderRight: `3px solid ${country.color}`, borderBottom: `3px solid ${country.color}`, borderRadius: '0 0 4px 0' }}
        />
      </NodeResizeControl>

      <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
        <span className="text-lg leading-none">{country.flag}</span>
        <span
          className="text-[11px] font-semibold tracking-wide uppercase"
          style={{ color: country.color, opacity: 0.7 }}
        >
          {data.label || country.label}
        </span>
      </div>

      {country.code !== 'FR' && country.hasConvention && (
        <div
          className="absolute top-3.5 right-3 px-2 py-0.5 rounded-full text-[8px] font-medium pointer-events-none"
          style={{ backgroundColor: `${country.color}10`, color: country.color, border: `1px solid ${country.borderColor}` }}
        >
          Convention fiscale
        </div>
      )}

      {country.code !== 'FR' && !country.hasConvention && (
        <div
          className="absolute top-3.5 right-3 px-2 py-0.5 rounded-full text-[8px] font-medium pointer-events-none"
          style={{ backgroundColor: 'rgba(239,68,68,0.06)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}
        >
          Pas de convention
        </div>
      )}

      <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ borderRadius: 16, opacity: 0.025 }}>
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(${country.color} 0.5px, transparent 0.5px)`,
          backgroundSize: '20px 20px',
        }} />
      </div>
    </div>
  )
}

export default memo(ZoneNode)
