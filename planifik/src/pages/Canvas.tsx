import { useCallback, useMemo, useRef, useState } from 'react'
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
import { relationshipTypes, suggestRelation } from '../data/relationships'
import SuccessionPanel from '../components/canvas/SuccessionPanel'
import RevenusPanel from '../components/canvas/RevenusPanel'
import FluxRecap from '../components/canvas/FluxRecap'
import { Lightbulb, ArrowLeft, Trash2, Download, Pencil, Scale, TrendingUp, Banknote } from 'lucide-react'
import { REVENU_FIELDS } from '../data/fiscalite'

const initialNodes: Node[] = [
  {
    id: 'moi-0',
    type: 'moi',
    position: { x: 380, y: 200 },
    data: { label: 'Moi', categoryId: 'proche', itemId: 'moi' },
  },
]

let nodeId = 1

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

interface EdgeMenu {
  edgeId: string
  x: number
  y: number
}

export default function Canvas() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge[]>([])
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null)

  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [rightPanel, setRightPanel] = useState<'suggestions' | 'detail' | 'succession' | 'revenus'>('suggestions')
  const [schemaOwner, setSchemaOwner] = useState('Mon patrimoine')
  const [editingLabel, setEditingLabel] = useState(false)
  const [edgeMenu, setEdgeMenu] = useState<EdgeMenu | null>(null)
  const [fluxMode, setFluxMode] = useState(false)

  const selectedNode = useMemo(() => nodes.find((n) => n.id === selectedNodeId) || null, [nodes, selectedNodeId])
  const indicators = useMemo(() => computeIndicators(nodes, edges), [nodes, edges])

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
      const connected = hoveredNodeId && (edge.source === hoveredNodeId || edge.target === hoveredNodeId)

      // Flux mode takes priority
      if (fluxState.active) {
        const srcFlux = fluxState.nodeIds.has(edge.source)
        const tgtFlux = fluxState.nodeIds.has(edge.target)
        if (srcFlux && tgtFlux) {
          return {
            ...edge,
            animated: true,
            style: { stroke: '#10b981', strokeWidth: 2.5, transition: 'stroke 0.4s ease, stroke-width 0.4s ease, opacity 0.4s ease' },
            markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
            labelStyle: { fill: '#059669', fontWeight: 600, fontSize: 10 },
            labelBgStyle: { fill: '#ecfdf5', stroke: '#a7f3d0', strokeWidth: 0.5 },
          }
        }
        return {
          ...edge,
          animated: false,
          style: { stroke: '#e5e7eb', strokeWidth: 0.8, opacity: 0.3, transition: 'stroke 0.4s ease, stroke-width 0.4s ease, opacity 0.4s ease' },
          markerEnd: { type: MarkerType.ArrowClosed, color: '#e5e7eb' },
          labelStyle: { fill: '#d1d5db', fontWeight: 400, fontSize: 8 },
          labelBgStyle: { fill: 'white', stroke: '#f3f4f6', strokeWidth: 0.5 },
          labelBgPadding: [4, 2] as [number, number],
          labelBgBorderRadius: 4,
        }
      }

      if (connected) {
        const hoveredNode = nodes.find((n) => n.id === hoveredNodeId)
        const color = catColors[hoveredNode?.data?.categoryId]?.hex || '#818cf8'
        return {
          ...edge,
          animated: true,
          style: { stroke: color, strokeWidth: 2.5, transition: 'stroke 0.25s ease, stroke-width 0.2s ease' },
          markerEnd: { type: MarkerType.ArrowClosed, color },
          labelStyle: { fill: color, fontWeight: 600, fontSize: 10 },
          labelBgStyle: { fill: 'white', stroke: color, strokeWidth: 0.5 },
        }
      }
      return {
        ...edge,
        animated: false,
        style: { stroke: '#d4d4d8', strokeWidth: 1.2, transition: 'stroke 0.25s ease, stroke-width 0.2s ease' },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#d4d4d8' },
        labelStyle: { fill: '#a1a1aa', fontWeight: 500, fontSize: 9, fontFamily: 'Inter, system-ui, sans-serif' },
        labelBgStyle: { fill: 'white', stroke: '#e5e7eb', strokeWidth: 0.5 },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 4,
      }
    })
  }, [edges, hoveredNodeId, nodes, fluxState])

  const onConnect = useCallback(
    (params: Connection) => {
      const sourceNode = nodes.find((n) => n.id === params.source)
      const targetNode = nodes.find((n) => n.id === params.target)
      const defaultLabel = suggestRelation(
        sourceNode?.data?.categoryId || '',
        targetNode?.data?.categoryId || ''
      )

      setEdges((eds) =>
        addEdge(
          {
            ...params,
            label: defaultLabel || undefined,
            animated: false,
            style: { stroke: '#d4d4d8', strokeWidth: 1.2 },
            markerEnd: { type: MarkerType.ArrowClosed, color: '#d4d4d8' },
          },
          eds
        )
      )
    },
    [setEdges, nodes]
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      const type = event.dataTransfer.getData('application/reactflow-type')
      const label = event.dataTransfer.getData('application/reactflow-label')
      const categoryId = event.dataTransfer.getData('application/reactflow-categoryId')
      const itemId = event.dataTransfer.getData('application/reactflow-itemId')

      if (!type || !reactFlowInstance || !reactFlowWrapper.current) return

      const bounds = reactFlowWrapper.current.getBoundingClientRect()
      const position = reactFlowInstance.project({ x: event.clientX - bounds.left, y: event.clientY - bounds.top })

      const nodeType = itemId === 'moi' ? 'moi' : type

      setNodes((nds) =>
        nds.concat({
          id: `${itemId}-${nodeId++}`,
          type: nodeType,
          position,
          data: { label, categoryId, itemId },
        })
      )
    },
    [reactFlowInstance, setNodes]
  )

  const onNodeMouseEnter = useCallback((_: React.MouseEvent, node: Node) => setHoveredNodeId(node.id), [])
  const onNodeMouseLeave = useCallback(() => setHoveredNodeId(null), [])

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id)
    setRightPanel('detail')
    setEdgeMenu(null)
  }, [])

  const onEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    event.stopPropagation()
    setEdgeMenu({ edgeId: edge.id, x: event.clientX, y: event.clientY })
  }, [])

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null)
    setEdgeMenu(null)
    if (rightPanel === 'detail') setRightPanel('suggestions')
  }, [rightPanel])

  const setEdgeLabel = useCallback(
    (edgeId: string, label: string) => {
      setEdges((eds) => eds.map((e) => (e.id === edgeId ? { ...e, label } : e)))
      setEdgeMenu(null)
    },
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
          if (nom || prenom) {
            merged.label = [prenom, nom].filter(Boolean).join(' ')
          } else {
            const itemDef = findItem(merged.itemId)
            if (itemDef) merged.label = itemDef.label
          }
        }
        return { ...n, data: merged }
      }))
    },
    [setNodes]
  )

  const addNodeFromSuggestion = useCallback(
    (categoryId: string, itemId: string, label: string) => {
      const viewport = reactFlowInstance?.getViewport()
      const x = viewport ? (-viewport.x + 500) / (viewport.zoom || 1) : 400
      const y = viewport ? (-viewport.y + 300) / (viewport.zoom || 1) : 300
      const itemDef = findItem(itemId)
      const nodeType = itemId === 'moi' ? 'moi' : categoryId
      setNodes((nds) =>
        nds.concat({
          id: `${itemId}-${nodeId++}`,
          type: nodeType,
          position: { x: x + Math.random() * 80 - 40, y: y + Math.random() * 80 - 40 },
          data: { label: itemDef?.label || label, categoryId, itemId },
        })
      )
    },
    [reactFlowInstance, setNodes]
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
    setNodes(initialNodes)
    setEdges([])
    setSelectedNodeId(null)
    setRightPanel('suggestions')
  }

  return (
    <IndicatorContext.Provider value={indicators}>
    <FluxModeContext.Provider value={fluxState}>
      <div className="h-screen w-screen flex bg-white overflow-hidden">
        <Sidebar />

        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="h-11 bg-white border-b border-gray-100 flex items-center justify-between px-4 flex-shrink-0">
            <div className="flex items-center gap-3">
              <Link to="/" className="flex items-center gap-1.5 text-gray-400 hover:text-gray-600 transition-colors">
                <ArrowLeft size={14} />
                <span className="text-[11px] font-medium">Retour</span>
              </Link>
              <div className="h-3.5 w-px bg-gray-100" />
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded bg-brand-600 flex items-center justify-center">
                  <span className="text-white font-bold text-[9px]">P</span>
                </div>
                <span className="text-[13px] font-semibold text-gray-900">PLANIFIK</span>
              </div>
              <div className="h-3.5 w-px bg-gray-100" />
              {editingLabel ? (
                <input
                  autoFocus
                  type="text"
                  value={schemaOwner}
                  onChange={(e) => setSchemaOwner(e.target.value)}
                  onBlur={() => setEditingLabel(false)}
                  onKeyDown={(e) => e.key === 'Enter' && setEditingLabel(false)}
                  className="text-[12px] text-gray-700 bg-gray-50 border border-gray-200 rounded-md px-2 py-0.5 focus:outline-none focus:border-brand-400 w-48"
                />
              ) : (
                <button onClick={() => setEditingLabel(true)} className="flex items-center gap-1.5 text-[12px] text-gray-400 hover:text-gray-600 transition-colors group">
                  <span>{schemaOwner}</span>
                  <Pencil size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button onClick={onClear} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                <Trash2 size={12} /><span className="hidden sm:inline">Effacer</span>
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-all">
                <Download size={12} /><span className="hidden sm:inline">Exporter</span>
              </button>
              <button
                onClick={() => setFluxMode((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] transition-all ${fluxMode ? 'text-emerald-600 bg-emerald-50 ring-1 ring-emerald-200' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
              >
                <Banknote size={12} /><span className="hidden sm:inline">Flux</span>
              </button>
              <div className="h-3.5 w-px bg-gray-100 mx-1" />
              <button
                onClick={() => { setRightPanel('suggestions'); setSelectedNodeId(null) }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] transition-all ${rightPanel === 'suggestions' ? 'text-amber-600 bg-amber-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
              >
                <Lightbulb size={12} /><span className="hidden sm:inline">Suggestions</span>
              </button>
              <button
                onClick={() => { setRightPanel('succession'); setSelectedNodeId(null) }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] transition-all ${rightPanel === 'succession' ? 'text-brand-600 bg-brand-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
              >
                <Scale size={12} /><span className="hidden sm:inline">Succession</span>
              </button>
              <button
                onClick={() => { setRightPanel('revenus'); setSelectedNodeId(null) }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] transition-all ${rightPanel === 'revenus' ? 'text-emerald-600 bg-emerald-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
              >
                <TrendingUp size={12} /><span className="hidden sm:inline">Revenus</span>
              </button>
            </div>
          </header>

          {/* Canvas + panels */}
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
                deleteKeyCode={['Backspace', 'Delete']}
                className="bg-[#fafafa]"
              >
                <Background variant={BackgroundVariant.Dots} gap={28} size={0.8} color="#e0e0e0" />
                <Controls
                  showInteractive={false}
                  className="!bg-white !border-gray-100 !rounded-xl !shadow-sm [&>button]:!bg-white [&>button]:!border-gray-100 [&>button]:!text-gray-300 [&>button:hover]:!bg-gray-50 [&>button:hover]:!text-gray-500 [&>button]:!rounded-lg [&>button]:!w-7 [&>button]:!h-7"
                />

                <Panel position="top-left">
                  <KpiScore nodes={nodes} edges={edges} />
                </Panel>

                <Panel position="top-center">
                  <div className="mt-1 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-gray-100 shadow-sm">
                    <p className="text-[11px] font-medium text-gray-500">{schemaOwner}</p>
                  </div>
                </Panel>

                <Panel position="bottom-center">
                  <div className="px-4 py-2 rounded-full bg-white/90 backdrop-blur-sm border border-gray-100 shadow-sm">
                    <p className="text-[11px] text-gray-400">
                      Glissez des éléments &middot; Connectez les points &middot; Cliquez un lien pour le nommer
                    </p>
                  </div>
                </Panel>

                {fluxMode && (
                  <Panel position="bottom-right">
                    <FluxRecap
                      nodes={nodes}
                      onOpenRevenus={() => { setFluxMode(false); setRightPanel('revenus'); setSelectedNodeId(null) }}
                    />
                  </Panel>
                )}
              </ReactFlow>

              {/* Edge label menu */}
              {edgeMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setEdgeMenu(null)} />
                  <div
                    className="fixed z-50 bg-white border border-gray-200 rounded-xl shadow-xl py-1.5 w-52 max-h-64 overflow-y-auto"
                    style={{ top: Math.min(edgeMenu.y, window.innerHeight - 280), left: Math.min(edgeMenu.x, window.innerWidth - 220) }}
                  >
                    <p className="px-3 py-1.5 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                      Nature de la relation
                    </p>
                    {relationshipTypes.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => setEdgeLabel(edgeMenu.edgeId, r.label)}
                        className="w-full text-left px-3 py-1.5 text-[12px] text-gray-700 hover:bg-brand-50 hover:text-brand-700 transition-colors"
                      >
                        {r.label}
                      </button>
                    ))}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        onClick={() => setEdgeLabel(edgeMenu.edgeId, '')}
                        className="w-full text-left px-3 py-1.5 text-[12px] text-gray-400 hover:bg-gray-50 transition-colors"
                      >
                        Retirer le label
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {rightPanel === 'suggestions' && (
              <SuggestionsPanel nodes={nodes} edges={edges} open onClose={() => setRightPanel('suggestions')} onAddNode={addNodeFromSuggestion} onHighlightProfessional={highlightProfessional} />
            )}
            {rightPanel === 'detail' && (
              <NodeDetailPanel
                node={selectedNode}
                onClose={() => { setSelectedNodeId(null); setRightPanel('suggestions') }}
                onUpdateData={updateNodeData}
              />
            )}
            {rightPanel === 'succession' && (
              <SuccessionPanel
                nodes={nodes}
                edges={edges}
                onClose={() => setRightPanel('suggestions')}
              />
            )}
            {rightPanel === 'revenus' && (
              <RevenusPanel
                nodes={nodes}
                edges={edges}
                onClose={() => setRightPanel('suggestions')}
              />
            )}
          </div>
        </div>
      </div>
    </FluxModeContext.Provider>
    </IndicatorContext.Provider>
  )
}
