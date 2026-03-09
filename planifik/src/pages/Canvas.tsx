import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ReactFlow, {
  Controls,
  Background,
  BackgroundVariant,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Edge,
  type Node,
  type ReactFlowInstance,
  MarkerType,
  Panel,
} from 'reactflow'
import 'reactflow/dist/style.css'

import { nodeTypes, catColors } from '../components/canvas/CustomNodes'
import Sidebar from '../components/canvas/Sidebar'
import SuggestionsPanel from '../components/canvas/SuggestionsPanel'
import NodeDetailPanel from '../components/canvas/NodeDetailPanel'
import KpiScore from '../components/canvas/KpiScore'
import { IndicatorContext, FluxModeContext, type NodeIndicator, type FluxModeState } from '../components/canvas/canvasContext'
import { findItem } from '../data/items'
import { relationshipTypes, suggestSmartLabel, buildOwnershipLabel, buildCoproLabel } from '../data/relationships'
import SuccessionPanel from '../components/canvas/SuccessionPanel'
import RevenusPanel from '../components/canvas/RevenusPanel'
import FluxRecap from '../components/canvas/FluxRecap'
import BeforeAfterPanel from '../components/canvas/BeforeAfterPanel'
import { templates, type CanvasTemplate } from '../data/templates'
import { Lightbulb, ArrowLeft, Trash2, Download, Pencil, Scale, TrendingUp, Banknote, GripVertical, X, Sparkles, LayoutTemplate, GitCompareArrows, Globe, Search, PanelRightClose, PanelRightOpen } from 'lucide-react'
import { REVENU_FIELDS } from '../data/fiscalite'
import { countries, DEFAULT_ZONE_WIDTH, DEFAULT_ZONE_HEIGHT } from '../data/countries'

const STORAGE_KEY = 'planifik-canvas'
const EDGE_TYPE = 'default'

const defaultNodes: Node[] = [
  {
    id: 'moi-0',
    type: 'moi',
    position: { x: 380, y: 200 },
    data: { label: 'Moi', categoryId: 'proche', itemId: 'moi' },
  },
]

const fitViewOpts = { padding: 0.8, maxZoom: 0.85 }

let nodeId = 1

function loadState(): { nodes: Node[]; edges: Edge[] } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed.nodes?.length > 0) {
      const maxId = parsed.nodes.reduce((m: number, n: Node) => {
        const num = parseInt(n.id.split('-').pop() || '0', 10)
        return Math.max(m, isNaN(num) ? 0 : num)
      }, 0)
      nodeId = maxId + 1
      return parsed
    }
  } catch { /* ignore */ }
  return null
}

function computeIndicators(nodes: Node[], edges: Edge[]): Map<string, NodeIndicator> {
  const map = new Map<string, NodeIndicator>()
  for (const node of nodes) {
    const connectedIds = edges
      .filter((e) => e.source === node.id || e.target === node.id)
      .map((e) => (e.source === node.id ? e.target : e.source))
    const connectedNodes = connectedIds.map((cid) => nodes.find((n) => n.id === cid)).filter(Boolean) as Node[]
    const connCats = new Set(connectedNodes.map((n) => n.data?.categoryId))
    const catId = node.data?.categoryId
    if (catId === 'patrimoine') {
      const hasHeir = connCats.has('proche')
      const hasProtection = connCats.has('protection')
      if (hasHeir && hasProtection) map.set(node.id, { status: 'optimal', label: 'Transmission configurée' })
      else if (hasHeir) map.set(node.id, { status: 'warning', label: 'Protection manquante' })
      else if (hasProtection) map.set(node.id, { status: 'warning', label: 'Héritier non défini' })
    }
    if (catId === 'protection') {
      if (connectedIds.length > 0) map.set(node.id, { status: 'optimal', label: 'Active' })
      else map.set(node.id, { status: 'warning', label: 'Non reliée' })
    }
  }
  return map
}

interface EdgeMenu { edgeId: string; x: number; y: number }

const MIN_PANEL = 280
const MAX_PANEL = 560
const DEFAULT_PANEL = 340

// Fixed angle per category sector + consistent radial distance
const CAT_SECTOR: Record<string, { baseAngle: number; spread: number; radius: number }> = {
  proche:        { baseAngle: -Math.PI / 2,   spread: Math.PI * 0.4, radius: 220 },
  patrimoine:    { baseAngle: 0,              spread: Math.PI * 0.35, radius: 250 },
  professionnel: { baseAngle: Math.PI / 2,    spread: Math.PI * 0.4, radius: 230 },
  protection:    { baseAngle: Math.PI,        spread: Math.PI * 0.35, radius: 240 },
  autre:         { baseAngle: Math.PI * 0.75, spread: Math.PI * 0.25, radius: 260 },
}

function computeSlotPosition(
  categoryId: string,
  existingNodes: Node[],
  moiPos: { x: number; y: number }
): { x: number; y: number } {
  const sector = CAT_SECTOR[categoryId] || CAT_SECTOR.autre
  const nodesInSector = existingNodes.filter(
    (n) => n.data?.categoryId === categoryId && n.data?.itemId !== 'moi'
  )
  const count = nodesInSector.length

  // If only 1 node, place at center of sector
  if (count === 0) {
    return {
      x: moiPos.x + Math.cos(sector.baseAngle) * sector.radius,
      y: moiPos.y + Math.sin(sector.baseAngle) * sector.radius,
    }
  }

  // Distribute evenly within the sector spread
  const totalSlots = count + 1
  const startAngle = sector.baseAngle - sector.spread / 2
  const step = sector.spread / Math.max(totalSlots, 1)
  const slotAngle = startAngle + step * totalSlots

  // Stagger radius slightly for visual variety
  const r = sector.radius + (count % 2 === 0 ? 0 : 40)

  return {
    x: moiPos.x + Math.cos(slotAngle) * r,
    y: moiPos.y + Math.sin(slotAngle) * r,
  }
}

export default function Canvas() {
  const saved = useMemo(() => loadState(), [])
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState(saved?.nodes || defaultNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge[]>(saved?.edges || [])
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null)

  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [rightPanel, setRightPanel] = useState<'suggestions' | 'detail' | 'succession' | 'revenus' | 'avant-apres'>('suggestions')
  const [schemaOwner, setSchemaOwner] = useState('Mon patrimoine')
  const [editingLabel, setEditingLabel] = useState(false)
  const [edgeMenu, setEdgeMenu] = useState<EdgeMenu | null>(null)
  const [edgeCustomLabel, setEdgeCustomLabel] = useState('')
  const [fluxMode, setFluxMode] = useState(false)
  const [panelWidth, setPanelWidth] = useState(DEFAULT_PANEL)
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem(STORAGE_KEY))
  const [showTemplates, setShowTemplates] = useState(false)
  const [showCountryPicker, setShowCountryPicker] = useState(false)
  const [countrySearch, setCountrySearch] = useState('')
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false)

  const selectedNode = useMemo(() => nodes.find((n) => n.id === selectedNodeId) || null, [nodes, selectedNodeId])
  const indicators = useMemo(() => computeIndicators(nodes, edges), [nodes, edges])

  // Auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes, edges }))
    }, 500)
    return () => clearTimeout(timer)
  }, [nodes, edges])

  // Resizable panel
  const resizing = useRef(false)
  const startX = useRef(0)
  const startW = useRef(DEFAULT_PANEL)

  const onResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    resizing.current = true
    startX.current = e.clientX
    startW.current = panelWidth
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'
  }, [panelWidth])

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!resizing.current) return
      const delta = startX.current - e.clientX
      setPanelWidth(Math.max(MIN_PANEL, Math.min(MAX_PANEL, startW.current + delta)))
    }
    const onUp = () => { resizing.current = false; document.body.style.cursor = ''; document.body.style.userSelect = '' }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp) }
  }, [])

  const fluxState = useMemo<FluxModeState>(() => {
    if (!fluxMode) return { active: false, nodeIds: new Set<string>() }
    const ids = new Set<string>()
    for (const n of nodes) {
      const rev = parseFloat(String(n.data?.revenu || '0').replace(/[^\d.,]/g, '').replace(',', '.'))
      if (rev > 0 && REVENU_FIELDS[n.data?.itemId]) ids.add(n.id)
    }
    const moiNode = nodes.find((n) => n.data?.itemId === 'moi')
    if (moiNode && ids.size > 0) ids.add(moiNode.id)
    return { active: true, nodeIds: ids }
  }, [fluxMode, nodes])

  const styledEdges = useMemo(() => {
    return edges.map((edge) => {
      const base = { ...edge, type: EDGE_TYPE }
      const connected = hoveredNodeId && (edge.source === hoveredNodeId || edge.target === hoveredNodeId)
      if (fluxState.active) {
        const srcFlux = fluxState.nodeIds.has(edge.source)
        const tgtFlux = fluxState.nodeIds.has(edge.target)
        if (srcFlux && tgtFlux) {
          return { ...base, animated: true, style: { stroke: '#10b981', strokeWidth: 2.5, transition: 'stroke 0.4s ease, stroke-width 0.4s ease, opacity 0.4s ease' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' }, labelStyle: { fill: '#059669', fontWeight: 600, fontSize: 10 }, labelBgStyle: { fill: '#ecfdf5', stroke: '#a7f3d0', strokeWidth: 0.5 } }
        }
        return { ...base, animated: false, style: { stroke: '#e5e7eb', strokeWidth: 0.8, opacity: 0.3, transition: 'stroke 0.4s ease, stroke-width 0.4s ease, opacity 0.4s ease' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#e5e7eb' }, labelStyle: { fill: '#d1d5db', fontWeight: 400, fontSize: 8 }, labelBgStyle: { fill: 'white', stroke: '#f3f4f6', strokeWidth: 0.5 }, labelBgPadding: [4, 2] as [number, number], labelBgBorderRadius: 4 }
      }
      if (connected) {
        const hoveredNode = nodes.find((n) => n.id === hoveredNodeId)
        const color = catColors[hoveredNode?.data?.categoryId]?.hex || '#818cf8'
        return { ...base, animated: true, style: { stroke: color, strokeWidth: 2.5, transition: 'stroke 0.25s ease, stroke-width 0.2s ease' }, markerEnd: { type: MarkerType.ArrowClosed, color }, labelStyle: { fill: color, fontWeight: 600, fontSize: 10 }, labelBgStyle: { fill: 'white', stroke: color, strokeWidth: 0.5 } }
      }
      return { ...base, animated: false, style: { stroke: '#d4d4d8', strokeWidth: 1.2, transition: 'stroke 0.25s ease, stroke-width 0.2s ease' }, markerEnd: { type: MarkerType.ArrowClosed, color: '#d4d4d8' }, labelStyle: { fill: '#a1a1aa', fontWeight: 500, fontSize: 9, fontFamily: 'Inter, system-ui, sans-serif' }, labelBgStyle: { fill: 'white', stroke: '#e5e7eb', strokeWidth: 0.5 }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4 }
    })
  }, [edges, hoveredNodeId, nodes, fluxState])

  // ── Core: add node + auto-connect to Moi ──
  const addNodeAndConnect = useCallback(
    (categoryId: string, itemId: string, label: string, position?: { x: number; y: number }) => {
      if (itemId === 'moi') return

      const moiNode = nodes.find((n) => n.data?.itemId === 'moi')
      const moiPos = moiNode?.position || { x: 380, y: 200 }

      const pos = position || computeSlotPosition(categoryId, nodes, moiPos)

      const newId = `${itemId}-${nodeId++}`
      const nodeType = categoryId
      const itemDef = findItem(itemId)

      setNodes((nds) =>
        nds.concat({
          id: newId,
          type: nodeType,
          position: pos,
          data: { label: itemDef?.label || label, categoryId, itemId },
        })
      )

      if (moiNode) {
        const smartLabel = suggestSmartLabel(moiNode.data || {}, { categoryId, itemId })
        const conn: Connection = { source: moiNode.id, target: newId, sourceHandle: null, targetHandle: null }
        setEdges((eds) =>
          addEdge(
            { ...conn, type: EDGE_TYPE, label: smartLabel || undefined, animated: false, style: { stroke: '#d4d4d8', strokeWidth: 1.2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#d4d4d8' } },
            eds
          )
        )
      }

      setSelectedNodeId(newId)
      setRightPanel('detail')
    },
    [nodes, setNodes, setEdges]
  )

  const onConnect = useCallback(
    (params: Connection) => {
      const sourceNode = nodes.find((n) => n.id === params.source)
      const targetNode = nodes.find((n) => n.id === params.target)
      const smartLabel = suggestSmartLabel(sourceNode?.data || {}, targetNode?.data || {})
      setEdges((eds) =>
        addEdge({ ...params, type: EDGE_TYPE, label: smartLabel || undefined, animated: false, style: { stroke: '#d4d4d8', strokeWidth: 1.2 }, markerEnd: { type: MarkerType.ArrowClosed, color: '#d4d4d8' } }, eds)
      )
    },
    [setEdges, nodes]
  )

  const onDragOver = useCallback((event: React.DragEvent) => { event.preventDefault(); event.dataTransfer.dropEffect = 'move' }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      const label = event.dataTransfer.getData('application/reactflow-label')
      const categoryId = event.dataTransfer.getData('application/reactflow-categoryId')
      const itemId = event.dataTransfer.getData('application/reactflow-itemId')
      if (!categoryId || !reactFlowInstance || !reactFlowWrapper.current) return
      const bounds = reactFlowWrapper.current.getBoundingClientRect()
      const position = reactFlowInstance.project({ x: event.clientX - bounds.left, y: event.clientY - bounds.top })
      addNodeAndConnect(categoryId, itemId, label, position)
    },
    [reactFlowInstance, addNodeAndConnect]
  )

  const onNodeMouseEnter = useCallback((_: React.MouseEvent, node: Node) => setHoveredNodeId(node.id), [])
  const onNodeMouseLeave = useCallback(() => setHoveredNodeId(null), [])
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === 'zone') {
      setEdgeMenu(null)
      return
    }
    setSelectedNodeId(node.id); setRightPanel('detail'); setRightPanelCollapsed(false); setEdgeMenu(null)
  }, [])

  const onEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    event.stopPropagation()
    setEdgeMenu({ edgeId: edge.id, x: event.clientX, y: event.clientY })
    setEdgeCustomLabel(typeof edge.label === 'string' ? edge.label : '')
  }, [])

  const onPaneClick = useCallback(() => { setSelectedNodeId(null); setEdgeMenu(null); if (rightPanel === 'detail') setRightPanel('suggestions') }, [rightPanel])

  const setEdgeLabel = useCallback(
    (edgeId: string, label: string) => { setEdges((eds) => eds.map((e) => (e.id === edgeId ? { ...e, label } : e))); setEdgeMenu(null) },
    [setEdges]
  )

  const deleteEdge = useCallback(
    (edgeId: string) => { setEdges((eds) => eds.filter((e) => e.id !== edgeId)); setEdgeMenu(null) },
    [setEdges]
  )

  const updateNodeData = useCallback(
    (nId: string, newData: Record<string, unknown>) => {
      setNodes((nds) => nds.map((n) => {
        if (n.id !== nId) return n
        const merged = { ...n.data, ...newData }
        if ('nom' in newData || 'prenom' in newData) {
          const nom = (merged.nom as string) || ''
          const prenom = (merged.prenom as string) || ''
          if (nom || prenom) merged.label = [prenom, nom].filter(Boolean).join(' ')
          else { const itemDef = findItem(merged.itemId); if (itemDef) merged.label = itemDef.label }
        }
        return { ...n, data: merged }
      }))
      if ('quotite' in newData || 'regime' in newData) {
        setNodes((nds) => {
          const node = nds.find((n) => n.id === nId)
          if (!node || node.data?.categoryId !== 'patrimoine') return nds
          const ownerLabel = buildOwnershipLabel(node.data)
          const coproLabel = buildCoproLabel(node.data)
          setEdges((eds) => eds.map((e) => {
            if (e.target !== nId && e.source !== nId) return e
            const otherId = e.source === nId ? e.target : e.source
            const otherNode = nds.find((nd) => nd.id === otherId)
            if (!otherNode) return e
            const isMoi = otherNode.data?.itemId === 'moi'
            const isProche = otherNode.data?.categoryId === 'proche'
            if (!isMoi && !isProche) return e
            return { ...e, label: isMoi ? ownerLabel : coproLabel }
          }))
          return nds
        })
      }
      if ('regimeMatrimonial' in newData) {
        setNodes((nds) => {
          const node = nds.find((n) => n.id === nId)
          if (!node || node.data?.itemId !== 'conjoint') return nds
          const regime = node.data?.regimeMatrimonial as string
          let label = 'Conjoint de'
          if (regime === 'pacse') label = 'Pacsé(e) avec'
          else if (regime === 'concubin') label = 'Concubin(e) de'
          else if (regime === 'union-libre') label = 'En couple avec'
          else if (regime && regime.startsWith('marie')) label = 'Marié(e) avec'
          setEdges((eds) => eds.map((e) => {
            if (e.target !== nId && e.source !== nId) return e
            const otherId = e.source === nId ? e.target : e.source
            const otherNode = nds.find((nd) => nd.id === otherId)
            if (!otherNode || otherNode.data?.itemId !== 'moi') return e
            return { ...e, label }
          }))
          return nds
        })
      }
    },
    [setNodes, setEdges]
  )

  const deleteNode = useCallback(
    (nId: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== nId))
      setEdges((eds) => eds.filter((e) => e.source !== nId && e.target !== nId))
      setSelectedNodeId(null)
      setRightPanel('suggestions')
    },
    [setNodes, setEdges]
  )

  const highlightProfessional = useCallback(
    (itemId: string) => {
      const proNode = nodes.find((n) => n.data?.itemId === itemId)
      if (proNode && reactFlowInstance) {
        reactFlowInstance.fitView({ nodes: [proNode], duration: 600, padding: 2 })
        setSelectedNodeId(proNode.id)
        setRightPanel('detail')
      }
    },
    [nodes, reactFlowInstance]
  )

  const onClear = () => {
    setNodes(defaultNodes)
    setEdges([])
    setSelectedNodeId(null)
    setRightPanel('suggestions')
    localStorage.removeItem(STORAGE_KEY)
  }

  const applyTemplate = useCallback((tpl: CanvasTemplate) => {
    const maxId = tpl.nodes.reduce((m, n) => {
      const num = parseInt(n.id.split('-').pop() || '0', 10)
      return Math.max(m, isNaN(num) ? 0 : num)
    }, 0)
    nodeId = maxId + 1
    setNodes(tpl.nodes)
    setEdges(tpl.edges)
    setSelectedNodeId(null)
    setRightPanel('suggestions')
    setShowTemplates(false)
    setShowOnboarding(false)
    setTimeout(() => reactFlowInstance?.fitView({ padding: 0.5, duration: 400 }), 100)
  }, [setNodes, setEdges, reactFlowInstance])

  const exportJSON = () => {
    const data = JSON.stringify({ nodes, edges }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'planifik-schema.json'; a.click()
    URL.revokeObjectURL(url)
  }

  const addCountryZone = useCallback((countryCode: string, countryLabel: string) => {
    const existingZones = nodes.filter((n) => n.type === 'zone')
    const offsetX = existingZones.length * (DEFAULT_ZONE_WIDTH + 40)

    const moiNode = nodes.find((n) => n.data?.itemId === 'moi')
    const baseX = moiNode ? moiNode.position.x - 80 : 300
    const baseY = moiNode ? moiNode.position.y - 60 : 100

    const zoneId = `zone-${countryCode.toLowerCase()}-${nodeId++}`
    setNodes((nds) => [
      {
        id: zoneId,
        type: 'zone',
        position: { x: baseX + offsetX, y: baseY },
        data: { countryCode, label: countryLabel },
        style: { width: DEFAULT_ZONE_WIDTH, height: DEFAULT_ZONE_HEIGHT },
        zIndex: -1,
        draggable: true,
        selectable: true,
      },
      ...nds,
    ])
    setShowCountryPicker(false)
    setCountrySearch('')
  }, [nodes, setNodes])

  const showPanel = rightPanel !== 'detail' || selectedNode

  return (
    <IndicatorContext.Provider value={indicators}>
    <FluxModeContext.Provider value={fluxState}>
      <div className="h-screen w-screen flex bg-white overflow-hidden">
        <Sidebar onItemClick={addNodeAndConnect} />

        <div className="flex-1 flex flex-col">
          <header className="h-11 bg-white border-b border-gray-100 flex items-center justify-between px-4 flex-shrink-0">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 transition-colors">
                <ArrowLeft size={14} /><span className="text-[11px] font-medium">Retour</span>
              </Link>
              <div className="h-3.5 w-px bg-gray-100" />
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded bg-gray-900 flex items-center justify-center"><span className="text-white font-bold text-[9px]">P</span></div>
                <span className="text-[13px] font-semibold text-gray-900">PLANIFIK</span>
              </div>
              <div className="h-3.5 w-px bg-gray-100" />
              {editingLabel ? (
                <input autoFocus type="text" value={schemaOwner} onChange={(e) => setSchemaOwner(e.target.value)} onBlur={() => setEditingLabel(false)} onKeyDown={(e) => e.key === 'Enter' && setEditingLabel(false)} className="text-[12px] text-gray-700 bg-gray-50 border border-gray-200 rounded-md px-2 py-0.5 focus:outline-none focus:border-brand-400 w-48" />
              ) : (
                <button onClick={() => setEditingLabel(true)} className="flex items-center gap-1.5 text-[12px] text-gray-400 hover:text-gray-600 transition-colors group">
                  <span>{schemaOwner}</span><Pencil size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setShowTemplates(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] text-gray-400 hover:text-brand-600 hover:bg-brand-50 transition-all">
                <LayoutTemplate size={12} /><span className="hidden sm:inline">Templates</span>
              </button>
              <button onClick={() => setShowCountryPicker(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all">
                <Globe size={12} /><span className="hidden sm:inline">Zone pays</span>
              </button>
              <button onClick={onClear} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                <Trash2 size={12} /><span className="hidden sm:inline">Effacer</span>
              </button>
              <button onClick={exportJSON} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-all">
                <Download size={12} /><span className="hidden sm:inline">Exporter</span>
              </button>
              <button onClick={() => setFluxMode((v) => !v)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] transition-all ${fluxMode ? 'text-emerald-600 bg-emerald-50 ring-1 ring-emerald-200' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}>
                <Banknote size={12} /><span className="hidden sm:inline">Flux</span>
              </button>
              <div className="h-3.5 w-px bg-gray-100 mx-1" />
              <button onClick={() => { setRightPanel('suggestions'); setSelectedNodeId(null); setRightPanelCollapsed(false) }} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] transition-all ${rightPanel === 'suggestions' && !rightPanelCollapsed ? 'text-amber-600 bg-amber-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}>
                <Lightbulb size={12} /><span className="hidden sm:inline">Suggestions</span>
              </button>
              <button onClick={() => { setRightPanel('succession'); setSelectedNodeId(null); setRightPanelCollapsed(false) }} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] transition-all ${rightPanel === 'succession' && !rightPanelCollapsed ? 'text-brand-600 bg-brand-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}>
                <Scale size={12} /><span className="hidden sm:inline">Succession</span>
              </button>
              <button onClick={() => { setRightPanel('revenus'); setSelectedNodeId(null); setRightPanelCollapsed(false) }} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] transition-all ${rightPanel === 'revenus' && !rightPanelCollapsed ? 'text-emerald-600 bg-emerald-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}>
                <TrendingUp size={12} /><span className="hidden sm:inline">Revenus</span>
              </button>
              <button onClick={() => { setRightPanel('avant-apres'); setSelectedNodeId(null); setRightPanelCollapsed(false) }} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] transition-all ${rightPanel === 'avant-apres' && !rightPanelCollapsed ? 'text-purple-600 bg-purple-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}>
                <GitCompareArrows size={12} /><span className="hidden sm:inline">Avant/Après</span>
              </button>
              <div className="h-3.5 w-px bg-gray-100 mx-1" />
              <button onClick={() => setRightPanelCollapsed((v) => !v)} className="p-1.5 rounded-lg text-gray-300 hover:text-gray-500 hover:bg-gray-50 transition-colors" title={rightPanelCollapsed ? 'Afficher le panneau' : 'Masquer le panneau'}>
                {rightPanelCollapsed ? <PanelRightOpen size={14} /> : <PanelRightClose size={14} />}
              </button>
            </div>
          </header>

          <div className="flex-1 flex min-h-0">
            <div className="flex-1 min-w-0 relative" ref={reactFlowWrapper}>
              <ReactFlow
                nodes={nodes}
                edges={styledEdges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onInit={setReactFlowInstance}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onNodeMouseEnter={onNodeMouseEnter}
                onNodeMouseLeave={onNodeMouseLeave}
                onNodeClick={onNodeClick}
                onEdgeClick={onEdgeClick}
                onPaneClick={onPaneClick}
                nodeTypes={nodeTypes}
                fitView
                fitViewOptions={fitViewOpts}
                deleteKeyCode={['Backspace', 'Delete']}
                defaultEdgeOptions={{ type: EDGE_TYPE }}
                className="bg-[#fafafa]"
              >
                <Background variant={BackgroundVariant.Dots} gap={28} size={0.8} color="#e0e0e0" />
                <Controls showInteractive={false} className="!bg-white !border-gray-100 !rounded-xl !shadow-sm [&>button]:!bg-white [&>button]:!border-gray-100 [&>button]:!text-gray-300 [&>button:hover]:!bg-gray-50 [&>button:hover]:!text-gray-500 [&>button]:!rounded-lg [&>button]:!w-7 [&>button]:!h-7" />
                <Panel position="top-left"><KpiScore nodes={nodes} edges={edges} /></Panel>
                <Panel position="bottom-center">
                  <div className="px-4 py-2 rounded-full bg-white/90 backdrop-blur-sm border border-gray-100 shadow-sm">
                    <p className="text-[11px] text-gray-400">Cliquez un élément à gauche pour l'ajouter &middot; Cliquez un lien pour le modifier ou supprimer</p>
                  </div>
                </Panel>
                {fluxMode && (
                  <Panel position="bottom-right">
                    <FluxRecap nodes={nodes} onOpenRevenus={() => { setFluxMode(false); setRightPanel('revenus'); setSelectedNodeId(null) }} />
                  </Panel>
                )}
              </ReactFlow>

              {/* Edge context menu */}
              {edgeMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setEdgeMenu(null)} />
                  <div className="fixed z-50 bg-white border border-gray-200 rounded-xl shadow-xl py-1.5 w-56 max-h-80 overflow-y-auto" style={{ top: Math.min(edgeMenu.y, window.innerHeight - 340), left: Math.min(edgeMenu.x, window.innerWidth - 240) }}>
                    {/* Custom label input */}
                    <div className="px-3 py-2 border-b border-gray-50">
                      <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Label personnalisé</p>
                      <form onSubmit={(ev) => { ev.preventDefault(); setEdgeLabel(edgeMenu.edgeId, edgeCustomLabel); }} className="flex gap-1.5">
                        <input
                          type="text"
                          value={edgeCustomLabel}
                          onChange={(ev) => setEdgeCustomLabel(ev.target.value)}
                          placeholder="Saisir un label..."
                          className="flex-1 text-[11px] bg-gray-50 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-brand-200 border border-gray-100"
                        />
                        <button type="submit" className="px-2 py-1.5 rounded-md bg-gray-900 text-white text-[10px] font-medium hover:bg-gray-800 transition-colors">OK</button>
                      </form>
                    </div>

                    <p className="px-3 pt-2 pb-1 text-[9px] font-semibold text-gray-400 uppercase tracking-wider">Suggestions</p>
                    {relationshipTypes.map((r) => (
                      <button key={r.id} onClick={() => setEdgeLabel(edgeMenu.edgeId, r.label)} className="w-full text-left px-3 py-1.5 text-[11px] text-gray-700 hover:bg-brand-50 hover:text-brand-700 transition-colors">{r.label}</button>
                    ))}

                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button onClick={() => setEdgeLabel(edgeMenu.edgeId, '')} className="w-full text-left px-3 py-1.5 text-[11px] text-gray-400 hover:bg-gray-50 transition-colors">Retirer le label</button>
                      <button onClick={() => deleteEdge(edgeMenu.edgeId)} className="w-full text-left px-3 py-1.5 text-[11px] text-red-500 hover:bg-red-50 transition-colors font-medium flex items-center gap-1.5">
                        <Trash2 size={10} /> Supprimer la relation
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Resizable right panel */}
            {showPanel && !rightPanelCollapsed && (
              <div className="flex-shrink-0 flex h-full transition-all duration-200" style={{ width: panelWidth }}>
                <div onMouseDown={onResizeStart} className="w-1.5 flex-shrink-0 cursor-col-resize group hover:bg-brand-100 transition-colors relative flex items-center justify-center">
                  <GripVertical size={10} className="text-gray-200 group-hover:text-brand-400 transition-colors" />
                </div>
                <div className="flex-1 min-w-0">
                  {rightPanel === 'suggestions' && <SuggestionsPanel nodes={nodes} edges={edges} open onClose={() => setRightPanel('suggestions')} onAddNode={addNodeAndConnect} onHighlightProfessional={highlightProfessional} />}
                  {rightPanel === 'detail' && <NodeDetailPanel node={selectedNode} onClose={() => { setSelectedNodeId(null); setRightPanel('suggestions') }} onUpdateData={updateNodeData} onDelete={deleteNode} />}
                  {rightPanel === 'succession' && <SuccessionPanel nodes={nodes} edges={edges} onClose={() => setRightPanel('suggestions')} />}
                  {rightPanel === 'revenus' && <RevenusPanel nodes={nodes} edges={edges} onClose={() => setRightPanel('suggestions')} />}
                  {rightPanel === 'avant-apres' && <BeforeAfterPanel nodes={nodes} edges={edges} onClose={() => setRightPanel('suggestions')} onAddNode={addNodeAndConnect} />}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Template picker modal */}
        {showTemplates && (
          <div className="fixed inset-0 z-[100] bg-black/30 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 relative max-h-[80vh] overflow-y-auto">
              <button onClick={() => setShowTemplates(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16} /></button>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center"><LayoutTemplate size={20} className="text-brand-600" /></div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Templates</h2>
                  <p className="text-[12px] text-gray-400">Choisissez un scénario pour démarrer rapidement</p>
                </div>
              </div>
              <div className="space-y-3">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => applyTemplate(tpl)}
                    className="w-full text-left rounded-xl border border-gray-100 hover:border-brand-200 hover:bg-brand-50/30 p-4 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{tpl.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-gray-900 group-hover:text-brand-700 transition-colors">{tpl.label}</p>
                        <p className="text-[11px] text-gray-400 mt-0.5">{tpl.description}</p>
                      </div>
                      <div className="flex-shrink-0 text-[10px] text-gray-300 bg-gray-50 px-2 py-1 rounded-full">
                        {tpl.nodes.length} éléments
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 text-center">
                <button onClick={() => setShowTemplates(false)} className="text-[12px] text-gray-400 hover:text-gray-600 transition-colors">
                  Commencer de zéro
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Country zone picker modal */}
        {showCountryPicker && (
          <div className="fixed inset-0 z-[100] bg-black/30 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 relative max-h-[80vh] flex flex-col">
              <button onClick={() => { setShowCountryPicker(false); setCountrySearch('') }} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16} /></button>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><Globe size={20} className="text-blue-600" /></div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Ajouter une zone pays</h2>
                  <p className="text-[12px] text-gray-400">Placez vos biens dans la zone correspondante</p>
                </div>
              </div>
              <div className="relative mb-3">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" />
                <input
                  type="text"
                  placeholder="Rechercher un pays..."
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 text-[12px] bg-gray-50 rounded-xl border border-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-200 focus:border-blue-300"
                  autoFocus
                />
              </div>
              <div className="flex-1 overflow-y-auto space-y-1">
                {countries
                  .filter((c) => c.label.toLowerCase().includes(countrySearch.toLowerCase()) || c.code.toLowerCase().includes(countrySearch.toLowerCase()))
                  .map((c) => {
                    const alreadyAdded = nodes.some((n) => n.type === 'zone' && n.data?.countryCode === c.code)
                    return (
                      <button
                        key={c.code}
                        onClick={() => !alreadyAdded && addCountryZone(c.code, c.label)}
                        disabled={alreadyAdded}
                        className={`w-full text-left rounded-xl p-3 transition-all group ${alreadyAdded ? 'opacity-40 cursor-not-allowed bg-gray-50' : 'hover:bg-blue-50/50 hover:border-blue-200 border border-transparent'}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{c.flag}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-medium text-gray-900">{c.label}</p>
                            {c.conventionNote && (
                              <p className="text-[10px] text-gray-400 mt-0.5 truncate">{c.conventionNote}</p>
                            )}
                          </div>
                          {alreadyAdded ? (
                            <span className="text-[10px] text-gray-300 bg-gray-100 px-2 py-0.5 rounded-full">Ajouté</span>
                          ) : (
                            <span className="text-[10px] text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">Ajouter</span>
                          )}
                        </div>
                      </button>
                    )
                  })}
              </div>
            </div>
          </div>
        )}

        {/* Onboarding modal */}
        {showOnboarding && (
          <div className="fixed inset-0 z-[100] bg-black/30 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative">
              <button onClick={() => setShowOnboarding(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-gray-100 text-gray-400"><X size={16} /></button>
              <div className="w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center mx-auto mb-5"><Sparkles size={24} className="text-white" /></div>
              <h2 className="text-xl font-bold text-gray-900 text-center mb-2">Bienvenue sur PLANIFIK</h2>
              <p className="text-[13px] text-gray-500 text-center mb-6 leading-relaxed">Cartographiez votre patrimoine et planifiez votre transmission en quelques clics.</p>
              <div className="space-y-4 mb-6">
                {[
                  { step: '1', title: 'Ajoutez vos proches et biens', desc: 'Cliquez sur un élément dans la barre de gauche pour l\'ajouter au canvas.' },
                  { step: '2', title: 'Les relations se créent automatiquement', desc: 'Chaque élément ajouté est automatiquement relié à "Moi". Cliquez sur un lien pour le modifier.' },
                  { step: '3', title: 'Renseignez les détails', desc: 'Cliquez sur un élément pour remplir ses informations (valeur, nom, documents...).' },
                  { step: '4', title: 'Consultez vos simulations', desc: 'Les panneaux Succession, Revenus et Suggestions s\'actualisent en temps réel.' },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-gray-900 flex items-center justify-center flex-shrink-0 mt-0.5"><span className="text-white text-[10px] font-bold">{s.step}</span></div>
                    <div><p className="text-[12px] font-semibold text-gray-900">{s.title}</p><p className="text-[11px] text-gray-400 leading-relaxed">{s.desc}</p></div>
                  </div>
                ))}
              </div>
              <div className="space-y-2.5">
                <button onClick={() => { setShowOnboarding(false); setShowTemplates(true) }} className="w-full py-3 rounded-xl bg-gray-900 text-white text-[13px] font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2">
                  <LayoutTemplate size={16} /> Choisir un template
                </button>
                <button onClick={() => setShowOnboarding(false)} className="w-full py-2.5 rounded-xl border border-gray-200 text-[12px] text-gray-500 font-medium hover:bg-gray-50 transition-colors">
                  Commencer de zéro
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </FluxModeContext.Provider>
    </IndicatorContext.Provider>
  )
}
