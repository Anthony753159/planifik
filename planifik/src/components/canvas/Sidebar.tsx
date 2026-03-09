import { useState } from 'react'
import { ChevronDown, ChevronRight, Plus, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { categories, type CategoryDef, type ItemDef } from '../../data/items'

const categoryColors: Record<string, { dot: string; hover: string; icon: string; plusBg: string; plusText: string }> = {
  indigo:  { dot: 'bg-indigo-500', hover: 'hover:bg-indigo-50', icon: 'text-indigo-400', plusBg: 'bg-indigo-100', plusText: 'text-indigo-500' },
  sky:     { dot: 'bg-sky-500',    hover: 'hover:bg-sky-50',    icon: 'text-sky-400',    plusBg: 'bg-sky-100',    plusText: 'text-sky-500' },
  emerald: { dot: 'bg-emerald-500', hover: 'hover:bg-emerald-50', icon: 'text-emerald-400', plusBg: 'bg-emerald-100', plusText: 'text-emerald-500' },
  amber:   { dot: 'bg-amber-500',  hover: 'hover:bg-amber-50',  icon: 'text-amber-400',  plusBg: 'bg-amber-100',  plusText: 'text-amber-500' },
  slate:   { dot: 'bg-gray-400',   hover: 'hover:bg-gray-50',   icon: 'text-gray-400',   plusBg: 'bg-gray-100',   plusText: 'text-gray-500' },
}

interface SidebarProps {
  onItemClick: (categoryId: string, itemId: string, label: string) => void
}

function onDragStart(event: React.DragEvent, item: ItemDef, category: CategoryDef) {
  event.dataTransfer.setData('application/reactflow-type', category.id)
  event.dataTransfer.setData('application/reactflow-label', item.label)
  event.dataTransfer.setData('application/reactflow-categoryId', category.id)
  event.dataTransfer.setData('application/reactflow-itemId', item.id)
  event.dataTransfer.effectAllowed = 'move'
}

export default function Sidebar({ onItemClick }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    proche: true,
    professionnel: false,
    patrimoine: true,
    protection: false,
    autre: false,
  })

  const toggle = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }))

  if (collapsed) {
    return (
      <aside className="w-10 bg-white border-r border-gray-100 flex flex-col h-full items-center py-3 flex-shrink-0 transition-all duration-200">
        <button
          onClick={() => setCollapsed(false)}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          title="Afficher les éléments"
        >
          <PanelLeftOpen size={16} />
        </button>
        <div className="mt-4 space-y-2">
          {categories.map((cat) => {
            const colors = categoryColors[cat.color]
            return (
              <div key={cat.id} className={`w-2 h-2 rounded-full ${colors.dot}`} title={cat.label} />
            )
          })}
        </div>
      </aside>
    )
  }

  return (
    <aside className="w-56 bg-white border-r border-gray-100 flex flex-col h-full flex-shrink-0 transition-all duration-200">
      <div className="px-4 pt-4 pb-3 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="text-[12px] font-semibold text-gray-900 uppercase tracking-wider">
            Éléments
          </h2>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Cliquez pour ajouter
          </p>
        </div>
        <button
          onClick={() => setCollapsed(true)}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-300 hover:text-gray-500 transition-colors"
          title="Réduire le panneau"
        >
          <PanelLeftClose size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
        {categories.map((cat) => {
          const colors = categoryColors[cat.color]
          const isOpen = expanded[cat.id]

          return (
            <div key={cat.id}>
              <button
                onClick={() => toggle(cat.id)}
                className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
                <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider flex-1 text-left">
                  {cat.label}
                </span>
                <span className="text-[10px] text-gray-300 mr-1">{cat.items.length}</span>
                {isOpen ? (
                  <ChevronDown size={12} className="text-gray-400" />
                ) : (
                  <ChevronRight size={12} className="text-gray-400" />
                )}
              </button>

              {isOpen && (
                <div className="mt-0.5 space-y-px ml-1 mb-1">
                  {cat.items.map((item) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => onDragStart(e, item, cat)}
                      onClick={() => onItemClick(cat.id, item.id, item.label)}
                      className={`
                        flex items-center gap-2.5 px-2.5 py-2 rounded-lg
                        ${colors.hover}
                        cursor-pointer
                        transition-colors duration-100
                        group
                      `}
                    >
                      <item.icon size={14} className={`${colors.icon} flex-shrink-0`} />
                      <span className="text-[12px] text-gray-600 group-hover:text-gray-900 transition-colors truncate flex-1">
                        {item.label}
                      </span>
                      <Plus size={12} className={`${colors.plusText} opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0`} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </aside>
  )
}
