import type { Node } from 'reactflow'
import { DEFAULT_ZONE_WIDTH, DEFAULT_ZONE_HEIGHT } from './countries'

export interface NodeCountryInfo {
  nodeId: string
  countryCode: string
  countryLabel: string
  flag: string
}

/**
 * Determines which country zone each non-zone node falls within.
 * A node is "in" a zone if its center point falls within the zone's bounding box.
 * Returns a Map<nodeId, countryCode>.
 */
export function detectNodeCountries(nodes: Node[]): Map<string, string> {
  const zoneNodes = nodes.filter((n) => n.type === 'zone')
  const otherNodes = nodes.filter((n) => n.type !== 'zone')

  const map = new Map<string, string>()

  for (const node of otherNodes) {
    const cx = node.position.x + 80
    const cy = node.position.y + 25

    for (const zone of zoneNodes) {
      const zw = parseFloat(String(zone.style?.width ?? zone.data?.width ?? DEFAULT_ZONE_WIDTH))
      const zh = parseFloat(String(zone.style?.height ?? zone.data?.height ?? DEFAULT_ZONE_HEIGHT))
      const zx = zone.position.x
      const zy = zone.position.y

      if (cx >= zx && cx <= zx + zw && cy >= zy && cy <= zy + zh) {
        map.set(node.id, zone.data?.countryCode || 'FR')
        break
      }
    }
  }

  return map
}

/**
 * Returns detailed country info for each node that's inside a zone.
 */
export function getNodeCountryInfos(nodes: Node[]): NodeCountryInfo[] {
  const zoneNodes = nodes.filter((n) => n.type === 'zone')
  const otherNodes = nodes.filter((n) => n.type !== 'zone')
  const results: NodeCountryInfo[] = []

  for (const node of otherNodes) {
    const cx = node.position.x + 80
    const cy = node.position.y + 25

    for (const zone of zoneNodes) {
      const zw = parseFloat(String(zone.style?.width ?? zone.data?.width ?? DEFAULT_ZONE_WIDTH))
      const zh = parseFloat(String(zone.style?.height ?? zone.data?.height ?? DEFAULT_ZONE_HEIGHT))
      const zx = zone.position.x
      const zy = zone.position.y

      if (cx >= zx && cx <= zx + zw && cy >= zy && cy <= zy + zh) {
        results.push({
          nodeId: node.id,
          countryCode: zone.data?.countryCode || 'FR',
          countryLabel: zone.data?.label || '',
          flag: '',
        })
        break
      }
    }
  }

  return results
}

/**
 * Groups patrimoine nodes by country for succession/fiscal analysis.
 */
export function groupPatrimoineByCountry(
  nodes: Node[]
): { country: string; code: string; nodes: Node[] }[] {
  const countryMap = detectNodeCountries(nodes)
  const patrimoineNodes = nodes.filter((n) => n.data?.categoryId === 'patrimoine')

  const groups = new Map<string, Node[]>()

  // Nodes in a zone
  for (const pn of patrimoineNodes) {
    const code = countryMap.get(pn.id) || 'NONE'
    if (!groups.has(code)) groups.set(code, [])
    groups.get(code)!.push(pn)
  }

  const result: { country: string; code: string; nodes: Node[] }[] = []

  for (const [code, pNodes] of groups) {
    if (code === 'NONE') {
      result.push({ country: 'Non localisé', code: 'NONE', nodes: pNodes })
    } else {
      const zoneNodes = nodes.filter((n) => n.type === 'zone')
      const zone = zoneNodes.find((z) => z.data?.countryCode === code)
      const label = zone?.data?.label || code
      result.push({ country: label, code, nodes: pNodes })
    }
  }

  return result.sort((a, b) => {
    if (a.code === 'FR') return -1
    if (b.code === 'FR') return 1
    return a.country.localeCompare(b.country)
  })
}
