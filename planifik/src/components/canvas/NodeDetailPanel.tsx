import { useState } from 'react'
import { type Node } from 'reactflow'
import { X, Plus, Trash2, Lock, FileText, Camera, Search, Banknote, Check } from 'lucide-react'
import { findItem, categoryMap } from '../../data/items'
import { banks, insurers, type Institution } from '../../data/institutions'
import { REVENU_FIELDS } from '../../data/fiscalite'

interface NodeDetailPanelProps {
  node: Node | null
  onClose: () => void
  onUpdateData: (nodeId: string, data: Record<string, unknown>) => void
  onDelete: (nodeId: string) => void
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
            <div className="w-5 h-5 rounded flex items-center justify-center text-white text-[7px] font-bold flex-shrink-0" style={{ backgroundColor: selected.color }}>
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
            <input autoFocus type="text" placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full text-[12px] bg-gray-50 rounded-md px-2 py-1.5 focus:outline-none" />
          </div>
          <div className="overflow-y-auto max-h-36">
            {selected && (
              <button onClick={() => { onSelect(undefined); setOpen(false); setSearch('') }} className="w-full flex items-center gap-2 px-3 py-2 text-[12px] text-red-400 hover:bg-red-50 transition-colors">
                <X size={11} /> Retirer la sélection
              </button>
            )}
            {filtered.map((inst) => (
              <button key={inst.id} onClick={() => { onSelect(inst); setOpen(false); setSearch('') }} className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-50 transition-colors">
                <div className="w-5 h-5 rounded flex items-center justify-center text-white text-[7px] font-bold flex-shrink-0" style={{ backgroundColor: inst.color }}>
                  {inst.initials.slice(0, 2)}
                </div>
                <span className="text-[12px] text-gray-700">{inst.name}</span>
              </button>
            ))}
            {filtered.length === 0 && <p className="px-3 py-4 text-[11px] text-gray-300 text-center">Aucun résultat</p>}
          </div>
        </div>
      )}
    </div>
  )
}

function formatCurrency(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '')
  if (!digits) return ''
  const num = parseInt(digits, 10)
  return num.toLocaleString('fr-FR') + ' €'
}

function parseCurrencyInput(val: string): string {
  return val.replace(/[^\d\s€.,]/g, '')
}

export default function NodeDetailPanel({ node, onClose, onUpdateData, onDelete }: NodeDetailPanelProps) {
  if (!node) return null

  const { data } = node
  const cat = categoryMap[data.categoryId]
  const itemDef = findItem(data.itemId)
  const accent = categoryAccent[data.categoryId] || categoryAccent.autre
  const Icon = itemDef?.icon
  const isMoi = data.itemId === 'moi'

  const update = (field: string, value: unknown) => onUpdateData(node.id, { [field]: value })

  const documents: string[] = data.documents || []
  const coffreFort: boolean = data.coffreFort || false
  const isPerson = data.categoryId === 'proche' || data.categoryId === 'professionnel'
  const showBankPicker = data.itemId === 'compte-bancaire' || data.itemId === 'epargne' || data.itemId === 'placement-financier'
  const showInsurerPicker = data.itemId === 'contrat-assurance' || data.itemId === 'assureur' || data.itemId === 'prevoyance'

  const addDocument = () => update('documents', [...documents, ''])
  const updateDocument = (idx: number, value: string) => {
    const next = [...documents]; next[idx] = value; update('documents', next)
  }
  const removeDocument = (idx: number) => update('documents', documents.filter((_: string, i: number) => i !== idx))

  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <aside className="w-full bg-white border-l border-gray-100 flex flex-col h-full">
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
          <div className="flex items-center gap-1">
            {!isMoi && (
              confirmDelete ? (
                <div className="flex items-center gap-1 bg-red-50 rounded-lg px-2 py-1">
                  <span className="text-[10px] text-red-500">Supprimer ?</span>
                  <button onClick={() => onDelete(node.id)} className="p-1 rounded hover:bg-red-100 text-red-500 transition-colors">
                    <Check size={12} />
                  </button>
                  <button onClick={() => setConfirmDelete(false)} className="p-1 rounded hover:bg-red-100 text-red-400 transition-colors">
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <button onClick={() => setConfirmDelete(true)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors" title="Supprimer cet élément">
                  <Trash2 size={14} />
                </button>
              )
            )}
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
              <X size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Fields */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* Photo */}
        {(isPerson || isMoi) && (
          <div>
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1">
              <Camera size={10} /> Photo
            </label>
            <input type="text" className="detail-field" placeholder="URL de la photo ou lien profil social..." value={data.photoUrl || ''} onChange={(e) => update('photoUrl', e.target.value)} />
            {data.photoUrl && <img src={data.photoUrl} className="mt-2 w-12 h-12 rounded-full object-cover border border-gray-100" alt="" />}
          </div>
        )}

        {/* Institution picker */}
        {showBankPicker && <InstitutionPicker type="bank" selected={data.institution} onSelect={(inst) => update('institution', inst)} />}
        {showInsurerPicker && <InstitutionPicker type="insurer" selected={data.institution} onSelect={(inst) => update('institution', inst)} />}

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

        {/* Enfant: Majeur / Mineur */}
        {data.itemId === 'enfant' && (
          <div>
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Statut</label>
            <div className="flex gap-2 mt-1.5">
              {[{ value: 'majeur', label: 'Majeur' }, { value: 'mineur', label: 'Mineur' }].map((opt) => (
                <button key={opt.value} onClick={() => update('statutAge', opt.value)} className={`flex-1 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${(data.statutAge || 'majeur') === opt.value ? 'bg-brand-50 border-brand-200 text-brand-700' : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'}`}>
                  {opt.label}
                </button>
              ))}
            </div>
            {data.statutAge === 'mineur' && (
              <div className="mt-2">
                <label className="text-[10px] text-gray-400">Date de naissance</label>
                <input type="date" className="detail-field text-[12px]" value={data.dateNaissance || ''} onChange={(e) => update('dateNaissance', e.target.value)} />
              </div>
            )}
          </div>
        )}

        {/* Conjoint: Régime matrimonial */}
        {data.itemId === 'conjoint' && (
          <div>
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Situation</label>
            <select className="detail-field appearance-none cursor-pointer mt-1" value={data.regimeMatrimonial || ''} onChange={(e) => update('regimeMatrimonial', e.target.value)}>
              <option value="">Choisir...</option>
              <optgroup label="Mariage">
                <option value="marie-communaute-reduite">Marié(e) — communauté réduite aux acquêts</option>
                <option value="marie-separation">Marié(e) — séparation de biens</option>
                <option value="marie-communaute-universelle">Marié(e) — communauté universelle</option>
                <option value="marie-participation">Marié(e) — participation aux acquêts</option>
              </optgroup>
              <optgroup label="Autre">
                <option value="pacse">Pacsé(e)</option>
                <option value="concubin">Concubin(e)</option>
                <option value="union-libre">Union libre</option>
              </optgroup>
            </select>
          </div>
        )}

        {/* Valeur estimée */}
        {data.categoryId === 'patrimoine' && (
          <div>
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Valeur estimée</label>
            <input
              type="text"
              className="detail-field"
              placeholder="ex: 250 000 €"
              value={data.valeur || ''}
              onChange={(e) => update('valeur', parseCurrencyInput(e.target.value))}
              onBlur={() => { if (data.valeur) update('valeur', formatCurrency(data.valeur)) }}
            />
          </div>
        )}

        {/* Résidence principale (for immobilier) */}
        {data.itemId === 'bien-immobilier' && (
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Résidence principale</label>
            <button
              onClick={() => update('isResidencePrincipale', !data.isResidencePrincipale)}
              className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${data.isResidencePrincipale ? 'bg-brand-600' : 'bg-gray-200'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${data.isResidencePrincipale ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>
        )}

        {/* Nature du bien (propre / commun) */}
        {data.categoryId === 'patrimoine' && (
          <div>
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Nature du bien</label>
            <div className="flex gap-2 mt-1.5">
              {[{ value: 'propre', label: 'Bien propre' }, { value: 'commun', label: 'Bien commun' }].map((opt) => (
                <button key={opt.value} onClick={() => update('natureBien', opt.value)} className={`flex-1 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${(data.natureBien || 'propre') === opt.value ? 'bg-brand-50 border-brand-200 text-brand-700' : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'}`}>
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-[9px] text-gray-300 mt-1">
              {(data.natureBien || 'propre') === 'commun'
                ? 'En communauté : 50% entre dans la succession.'
                : 'Bien propre : 100% entre dans la succession.'}
            </p>
          </div>
        )}

        {/* Régime de propriété + Quotité */}
        {data.categoryId === 'patrimoine' && (
          <>
            <div>
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Régime de propriété</label>
              <select className="detail-field appearance-none cursor-pointer" value={data.regime || 'pleine-propriete'} onChange={(e) => update('regime', e.target.value)}>
                <option value="pleine-propriete">Pleine propriété</option>
                <option value="copropriete">Copropriété</option>
                <option value="nue-propriete">Nue-propriété</option>
                <option value="usufruit">Usufruit</option>
                <option value="indivision">Indivision</option>
              </select>
            </div>
            {data.regime && data.regime !== 'pleine-propriete' && (
              <div>
                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Ma quotité détenue</label>
                <div className="flex items-center gap-2">
                  <input type="number" min={0} max={100} className="detail-field flex-1" placeholder="ex: 50" value={data.quotite ?? ''} onChange={(e) => { const v = Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)); update('quotite', String(v)) }} />
                  <span className="text-[13px] text-gray-400 flex-shrink-0">%</span>
                </div>
                {(() => {
                  const q = parseFloat(String(data.quotite || '0'))
                  const complement = !isNaN(q) && q > 0 && q < 100 ? Math.round(100 - q) : null
                  return (
                    <>
                      <p className="text-[10px] text-gray-300 mt-1">
                        Ma part en {data.regime === 'copropriete' ? 'copropriété' : data.regime === 'nue-propriete' ? 'nue-propriété' : data.regime === 'usufruit' ? 'usufruit' : 'indivision'}.
                        Seule cette part est prise en compte dans le calcul successoral.
                      </p>
                      {complement !== null && (
                        <div className="mt-2 flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                          <div className="flex-1">
                            <p className="text-[9px] text-gray-400 font-medium">Copropriétaire(s)</p>
                            <p className="text-[13px] font-bold text-gray-600">{complement}%</p>
                          </div>
                          <div className="h-1.5 flex-1 rounded-full bg-gray-200 overflow-hidden">
                            <div className="h-full rounded-full bg-brand-400" style={{ width: `${100 - complement}%` }} />
                          </div>
                        </div>
                      )}
                    </>
                  )
                })()}
              </div>
            )}

            {/* Démembrement: Age of usufructuary for nue-propriété */}
            {data.regime === 'nue-propriete' && (
              <div>
                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Âge de l'usufruitier</label>
                <input type="number" min={0} max={120} className="detail-field" placeholder="ex: 72" value={data.ageUsufruitier ?? ''} onChange={(e) => update('ageUsufruitier', e.target.value)} />
                <p className="text-[9px] text-gray-300 mt-1">Utilisé pour le barème fiscal 669 CGI (démembrement).</p>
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

        {/* Assurance-vie: beneficiaries */}
        {data.itemId === 'contrat-assurance' && (
          <>
            <div>
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Capital assuré</label>
              <input
                type="text"
                className="detail-field"
                placeholder="ex: 150 000 €"
                value={data.capitalAssure || ''}
                onChange={(e) => update('capitalAssure', parseCurrencyInput(e.target.value))}
                onBlur={() => { if (data.capitalAssure) update('capitalAssure', formatCurrency(data.capitalAssure)) }}
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Primes versées avant 70 ans</label>
              <input
                type="text"
                className="detail-field"
                placeholder="ex: 120 000 €"
                value={data.primesAvant70 || ''}
                onChange={(e) => update('primesAvant70', parseCurrencyInput(e.target.value))}
                onBlur={() => { if (data.primesAvant70) update('primesAvant70', formatCurrency(data.primesAvant70)) }}
              />
              <p className="text-[9px] text-gray-300 mt-1">Abattement de 152 500 € par bénéficiaire (art. 990 I CGI).</p>
            </div>
            <div>
              <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Primes versées après 70 ans</label>
              <input
                type="text"
                className="detail-field"
                placeholder="ex: 30 000 €"
                value={data.primesApres70 || ''}
                onChange={(e) => update('primesApres70', parseCurrencyInput(e.target.value))}
                onBlur={() => { if (data.primesApres70) update('primesApres70', formatCurrency(data.primesApres70)) }}
              />
              <p className="text-[9px] text-gray-300 mt-1">Abattement global de 30 500 € réparti entre bénéficiaires (art. 757 B CGI).</p>
            </div>
          </>
        )}

        {/* Revenus */}
        {(() => {
          const cfg = REVENU_FIELDS[data.itemId]
          if (!cfg) return null
          const statutPro = (data.statutPro as string) || ''
          const isTNS = statutPro.startsWith('tns')
          const isSalarie = statutPro === 'salarie'
          let revenuLabel = cfg.label
          let chargesLabel = cfg.chargesLabel
          let chargesPlaceholder = cfg.chargesPlaceholder
          if (cfg.hasStatutPro && isSalarie) { revenuLabel = 'Salaire brut annuel'; chargesLabel = 'Charges patronales / an'; chargesPlaceholder = 'ex: 15 000 €' }
          else if (cfg.hasStatutPro && isTNS) { revenuLabel = 'Rémunération brute annuelle'; chargesLabel = 'Cotisations sociales TNS / an'; chargesPlaceholder = statutPro === 'tns-auto' ? 'ex: 5 000 €' : 'ex: 20 000 €' }

          return (
            <>
              <div className="border-t border-gray-50" />
              {cfg.hasStatutPro && (
                <div>
                  <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Statut professionnel</label>
                  <div className="flex gap-1.5 mt-1.5">
                    {[{ value: 'salarie', label: 'Salarié' }, { value: 'tns', label: 'TNS' }].map((opt) => {
                      const active = opt.value === 'tns' ? isTNS : statutPro === opt.value
                      return (
                        <button key={opt.value} onClick={() => update('statutPro', opt.value === 'tns' ? 'tns-artisan' : opt.value)} className={`flex-1 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${active ? 'bg-brand-50 border-brand-200 text-brand-700' : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'}`}>
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                  {isTNS && (
                    <select className="detail-field appearance-none cursor-pointer mt-2 text-[11px]" value={statutPro} onChange={(e) => update('statutPro', e.target.value)}>
                      <option value="tns-artisan">Artisan / Commerçant (SSI)</option>
                      <option value="tns-liberal">Profession libérale (CIPAV)</option>
                      <option value="tns-auto">Auto-entrepreneur</option>
                    </select>
                  )}
                  {isSalarie && <p className="text-[9px] text-gray-300 mt-1.5">Président SAS, gérant minoritaire SARL, etc.</p>}
                  {isTNS && (
                    <p className="text-[9px] text-gray-300 mt-1">
                      {statutPro === 'tns-artisan' && 'Gérant majoritaire SARL, EI, EIRL...'}
                      {statutPro === 'tns-liberal' && 'Avocat, médecin, architecte, consultant...'}
                      {statutPro === 'tns-auto' && 'Micro-entreprise — cotisations simplifiées'}
                    </p>
                  )}
                </div>
              )}
              {cfg.hasSousTypeCapital && (
                <div>
                  <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">Type de revenu</label>
                  <div className="flex gap-1.5 mt-1.5">
                    {[{ value: 'dividendes', label: 'Dividendes' }, { value: 'interets', label: 'Intérêts' }, { value: 'plus-values', label: 'Plus-values' }].map((opt) => (
                      <button key={opt.value} onClick={() => update('sousTypeCapital', opt.value)} className={`flex-1 py-1.5 rounded-lg text-[10px] font-medium border transition-colors ${data.sousTypeCapital === opt.value ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'}`}>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  {data.sousTypeCapital === 'dividendes' && <p className="text-[9px] text-gray-300 mt-1">Abattement 40% possible au barème progressif</p>}
                </div>
              )}
              <div>
                <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1">
                  <Banknote size={11} /> {revenuLabel}
                </label>
                <input
                  type="text"
                  className="detail-field"
                  placeholder={cfg.placeholder}
                  value={data.revenu || ''}
                  onChange={(e) => update('revenu', parseCurrencyInput(e.target.value))}
                  onBlur={() => { if (data.revenu) update('revenu', formatCurrency(data.revenu)) }}
                />
              </div>
              {chargesLabel && (
                <div>
                  <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider">{chargesLabel}</label>
                  <input
                    type="text"
                    className="detail-field"
                    placeholder={chargesPlaceholder || 'ex: 0 €'}
                    value={data.charges || ''}
                    onChange={(e) => update('charges', parseCurrencyInput(e.target.value))}
                    onBlur={() => { if (data.charges) update('charges', formatCurrency(data.charges)) }}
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
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1.5"><FileText size={11} /> Documents</label>
            <button onClick={addDocument} className="flex items-center gap-1 text-[11px] text-brand-600 hover:text-brand-700 font-medium transition-colors"><Plus size={12} /> Ajouter</button>
          </div>
          {documents.length === 0 ? (
            <p className="text-[11px] text-gray-300 italic py-2">Aucun document</p>
          ) : (
            <div className="space-y-1.5">
              {documents.map((doc: string, idx: number) => (
                <div key={idx} className="flex items-center gap-2 group">
                  <div className="w-1 h-1 rounded-full bg-gray-200 flex-shrink-0" />
                  <input type="text" className="flex-1 bg-transparent text-[12px] text-gray-700 border-0 border-b border-transparent focus:border-gray-200 py-1 px-0 focus:outline-none transition-colors placeholder-gray-300" placeholder="Nom du document..." value={doc} onChange={(e) => updateDocument(idx, e.target.value)} />
                  <button onClick={() => removeDocument(idx)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-400 transition-all"><Trash2 size={11} /></button>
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
            <label className="text-[11px] font-medium text-gray-400 uppercase tracking-wider flex items-center gap-1.5"><Lock size={11} /> Coffre-fort</label>
            <button onClick={() => update('coffreFort', !coffreFort)} className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${coffreFort ? 'bg-brand-600' : 'bg-gray-200'}`}>
              <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${coffreFort ? 'translate-x-4' : 'translate-x-0'}`} />
            </button>
          </div>
          <p className="text-[11px] text-gray-300 mt-1.5">{coffreFort ? 'Élément marqué comme sécurisé.' : 'Marquer comme sensible / sécurisé.'}</p>
        </div>
      </div>

      {/* Footer: Validate button */}
      <div className="px-5 py-4 border-t border-gray-100 bg-gray-50/50 flex-shrink-0">
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-gray-900 text-white text-[12px] font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
        >
          <Check size={14} />
          Valider
        </button>
      </div>
    </aside>
  )
}
