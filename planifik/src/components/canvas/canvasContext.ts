import { createContext } from 'react'

export interface NodeIndicator {
  status: 'optimal' | 'warning'
  label: string
}

export const IndicatorContext = createContext<Map<string, NodeIndicator>>(new Map())

export interface FluxModeState {
  active: boolean
  nodeIds: Set<string>
}

export const FluxModeContext = createContext<FluxModeState>({ active: false, nodeIds: new Set() })
