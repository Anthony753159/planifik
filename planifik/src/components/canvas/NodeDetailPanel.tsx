import { useState } from 'react'
import { type Node } from 'reactflow'
import { X, Plus, Trash2, Lock, FileText, Camera, Search, Banknote } from 'lucide-react'
import { findItem, categoryMap } from '../../data/items'
import { banks, insurers, type Institution } from '../../data/institutions'
import { REVENU_FIELDS } from '../../data/fiscalite'

interface NodeDetailPanelProps {
  node: Node | null
  onClose: () => void
  onUpdateData: (nodeId: string, data: Record<string, unknown>) => void
}

const categoryAccent: Record<string, { border: string; bg: string; text: string }> = {
  proche:        { border: 'border-indigo-200', bg: 'bg-indigo-50', text: 'text-indigo-600' },
  professionnel: { border: 'border-sky-200',    bg: 'bg-sky-50',    text: 'text-sky-600' },
  patrimoine:    { border: 'border-emerald-200', bg: 'bg-emerald-50', text: 'text-emerald-600' },
  protection:    { border: 'border-amber-200',  bg: 'bg-amber-50',  text: 'text-amber-600' },
  autre:         { border: 'border-gray-200',   bg: 'bg-gray-50',   text: 'text-gray-600' },
}

function InstitutionPicker({
  type,
  selected,
  onSelect,
}: {
  type: 'bank' | 'insurer'
  selected?: Institution
  onSelect: (inst: Institution | undefined) => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const list = type === 'bank' ? banks : insurers
  const filtered = list.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
        {type === 'bank' ? 'Établissement bancaire' : 'Compagnie d\'assurance'}
      </label>
      <button
        onClick={() => setOpen(!open)}
        className="mt-1 w-full flex items-center gap-2 py-2 border-b border-gray-100 text-left hover:border-gray-300 transition-colors"
      >
        {selected ? (
          <>
            <div
              className="w-5 h-5 rounded flex items-center justify-center text-white text-[7px] font-bold flex-shrink-0"
              style={{ backgroundColor: selected.color }}
            >
              {selected.initials.slice(0, 2)}
            </div>
            <span className="text-[13px] text-gray-900 flex-1">{selected.name}</span>
          </>
        ) : (
          <span className="text-[13px] text-gray-300 flex-1">Choisir...</span>
        )}
        <Search size={12} className="text-gray-300" />
      </button>

      {open && (
        <div className="mt-1 border border-gray-100 rounded-lg bg-white shadow-lg max-h-48 overflow-hidden">
          <div className="p-2 border-b border-gray-50">
            <input
              autoFocus
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-[12px] bg-gray-50 rounded-md px-2 py-1.5 focus:outline-none"
            />
          </div>
          <div className="overflow-y-auto max-h-36">
            {selected && (
              <button
                onClick={() => { onSelect(undefined); setOpen(false); setSearch('') }}
                className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-red-400 hover:bg-red-50 transition-colors"
              >
                <X size={11} /> Retirer la sélection
              </button>
            )}
            {filtered.map((inst) => (
              <button
                key={inst.id}
                onClick={() => { onSelect(inst); setOpen(false); setSearch('') }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-50 transition-colors"
              >
                <div
                  className="w-5 h-5 rounded flex items-center justify-center text-white text-[7px] font-bold flex-shrink-0"
                  style={{ backgroundColor: inst.color }}
                >
                  {inst.initials.slice(0, 2)}
                </div>
                <span className="text-[12px] text-gray-700">{inst.name}</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="px-3 py-4 text-[11px] text-gray-300 text-center">Aucun résultat</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default function NodeDetailPanel({ node, onClose, onUpdateData }: NodeDetailPanelProps) {
  if (!node) return null

  const { data } = node
  const cat = categoryMap[data.categoryId]
  const itemDef = findItem(data.itemId)
  const accent = categoryAccent[data.categoryId] || categoryAccent.autre
  const Icon = itemDef?.icon

  const update = (field: string, value: unknown) => onUpdateData(node.id, { [field]: value })

  const documents: string[] = data.documents || []
  const coffreFort: boolean = data.coffreFort || false
  const isPerson = data.categoryId === 'proche' || data.categoryId === 'professionnel'
  const isMoi = data.itemId === 'moi'
  const showBankPicker = data.itemId === 'compte-bancaire' || data.itemId === 'epargne' || data.itemId === 'placement-financier'
  const showInsurerPicker = data.itemId === 'contrat-assurance' || data.itemId === 'assureur' || data.itemId === 'prevoyance'

  const addDocument = () => update('documents', [...documents, ''])
  const updateDocument = (idx: number, value: string) => {
    const next = [...documents]; next[idx] = value; update('documents', next)
  }
  const removeDocument = (idx: number) => update('documents', documents.filter((_: string, i: number) => i !== idx))

  return (
    <aside className="w-80 bg-white border-l border-gray-100 flex flex-col h-full">
      {/* Header */}
      <div className={`px-5 pt-5 pb-4 border-b ${accent.border} bg-gradient-to-b from-white to-gray-50/50`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <div className={`w-8 h-8 rounded-lg ${accent.bg} flex items-center justify-center`}>
                <Icon size={16} className={accent.text} />
              </div>
            )}
            <div>
              <p className="text-[13px] font-semibold text-gray-900">{data.label}</p>
              <p className="text-[11px] text-gray-400">{cat?.label}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Fields */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* Photo (for people / moi) */}
        {(isPerson || isMoi) && (
          <div>
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1">
              <Camera size={10} /> Photo
            </label>
            <input
              type="text"
              className="detail-field"
              placeholder="URL de la photo ou lien profil social..."
              value={data.photoUrl || ''}
              onChange={(e) => update('photoUrl', e.target.value)}
            />
            {data.photoUrl && (
              <img src={data.photoUrl} className="mt-2 w-12 h-12 rounded-full object-cover border border-gray-100" alt="" />
            )}
          </div>
        )}

        {/* Institution picker */}
        {showBankPicker && (
          <InstitutionPicker
            type="bank"
            selected={data.institution}
            onSelect={(inst) => update('institution', inst)}
          />
        )}
        {showInsurerPicker && (
          <InstitutionPicker
            type="insurer"
            selected={data.institution}
            onSelect={(inst) => update('institution', inst)}
          />
        )}

        {/* Nom */}
        <div>
          <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Nom</label>
          <input type="text" className="detail-field" placeholder="Nom..." value={data.nom || ''} onChange={(e) => update('nom', e.target.value)} />
        </div>

        {/* Prénom */}
        {isPerson && (
          <div>
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Prénom</label>
            <input type="text" className="detail-field" placeholder="Prénom..." value={data.prenom || ''} onChange={(e) => update('prenom', e.target.value)} />
          </div>
        )}

        {/* Valeur */}
        {data.categoryId === 'patrimoine' && (
          <div>
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Valeur estimée</label>
            <input type="text" className="detail-field" placeholder="ex: 250 000 €" value={data.valeur || ''} onChange={(e) => update('valeur', e.target.value)} />
          </div>
        )}

        {/* Régime de propriété + Quotité */}
        {data.categoryId === 'patrimoine' && (
          <>
            <div>
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Régime de propriété</label>
              <select
                className="detail-field appearance-none cursor-pointer"
                value={data.regime || 'pleine-propriete'}
                onChange={(e) => update('regime', e.target.value)}
              >
                <option value="pleine-propriete">Pleine propriété</option>
                <option value="copropriete">Copropriété</option>
                <option value="nue-propriete">Nue-propriété</option>
                <option value="usufruit">Usufruit</option>
                <option value="indivision">Indivision</option>
              </select>
            </div>
            {data.regime && data.regime !== 'pleine-propriete' && (
              <div>
                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
                  Quotité détenue
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className="detail-field flex-1"
                    placeholder="ex: 50"
                    value={data.quotite ?? ''}
                    onChange={(e) => update('quotite', e.target.value)}
                  />
                  <span className="text-[13px] text-gray-400 flex-shrink-0">%</span>
                </div>
                <p className="text-[10px] text-gray-300 mt-1">
                  Part du bien détenue en {data.regime === 'copropriete' ? 'copropriété' :
                    data.regime === 'nue-propriete' ? 'nue-propriété' :
                    data.regime === 'usufruit' ? 'usufruit' : 'indivision'}.
                  Seule cette quotité sera prise en compte dans le calcul successoral.
                </p>
              </div>
            )}
          </>
        )}

        {/* Référence */}
        {(data.categoryId === 'protection' || data.categoryId === 'autre') && (
          <div>
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Référence</label>
            <input type="text" className="detail-field" placeholder="N° de contrat, réf..." value={data.reference || ''} onChange={(e) => update('reference', e.target.value)} />
          </div>
        )}

        {/* ── Revenus ── */}
        {(() => {
          const cfg = REVENU_FIELDS[data.itemId]
          if (!cfg) return null
          return (
            <>
              <div className="border-t border-gray-50" />
              <div>
                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Banknote size={11} /> {cfg.label}
                </label>
                <input
                  type="text"
                  className="detail-field"
                  placeholder={cfg.placeholder}
                  value={data.revenu || ''}
                  onChange={(e) => update('revenu', e.target.value)}
                />
              </div>
              {cfg.chargesLabel && (
                <div>
                  <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">
                    {cfg.chargesLabel}
                  </label>
                  <input
                    type="text"
                    className="detail-field"
                    placeholder={cfg.chargesPlaceholder || 'ex: 0 €'}
                    value={data.charges || ''}
                    onChange={(e) => update('charges', e.target.value)}
                  />
                </div>
              )}
            </>
          )
        })()}

        <div className="border-t border-gray-50" />

        {/* Documents */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <FileText size={11} /> Documents
            </label>
            <button onClick={addDocument} className="flex items-center gap-1 text-[11px] text-brand-600 hover:text-brand-700 font-medium transition-colors">
              <Plus size={12} /> Ajouter
            </button>
          </div>
          {documents.length === 0 ? (
            <p className="text-[11px] text-gray-300 italic py-2">Aucun document</p>
          ) : (
            <div className="space-y-1.5">
              {documents.map((doc: string, idx: number) => (
                <div key={idx} className="flex items-center gap-2 group">
                  <div className="w-1 h-1 rounded-full bg-gray-200 flex-shrink-0" />
                  <input
                    type="text"
                    className="flex-1 bg-transparent text-[12px] text-gray-700 border-0 border-b border-transparent focus:border-gray-200 py-1 px-0 focus:outline-none transition-colors placeholder-gray-300"
                    placeholder="Nom du document..."
                    value={doc}
                    onChange={(e) => updateDocument(idx, e.target.value)}
                  />
                  <button onClick={() => removeDocument(idx)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-400 transition-all">
                    <Trash2 size={11} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-gray-50" />

        {/* Notes */}
        <div>
          <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider mb-2 block">Notes</label>
          <textarea className="detail-textarea" rows={3} placeholder="Notes personnelles..." value={data.notes || ''} onChange={(e) => update('notes', e.target.value)} />
        </div>

        <div className="border-t border-gray-50" />

        {/* Coffre-fort */}
        <div>
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
              <Lock size={11} /> Coffre-fort
            </label>
            <button
              onClick={() => update('coffreFort', !coffreFort)}
              className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${coffreFort ? 'bg-brand-600' : 'bg-gray-200'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${coffreFort ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>
          <p className="text-[11px] text-gray-300 mt-1.5">
            {coffreFort ? 'Élément marqué comme sécurisé.' : 'Marquer comme sensible / sécurisé.'}
          </p>
        </div>
      </div>
    </aside>
  )
}
