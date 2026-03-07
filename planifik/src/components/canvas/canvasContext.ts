import { createContext } from 'react'

export interface NodeIndicator {
  status: 'optimal' | 'warning'
  label: string
}

export const IndicatorContext = createContext<Map<string, NodeIndicator>>(new Map())
