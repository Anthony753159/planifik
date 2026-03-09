import { useMemo, useState } from 'react'
import { type Node, type Edge } from 'reactflow'
import { X, Scale, AlertTriangle, Info, ChevronDown, Euro, Gift, Building2, Shield, Globe } from 'lucide-react'
import { computeSuccession, computeTaxBracketDetails, formatEuro, formatPercent, heirTypeLabel, type SuccessionResult, type HeirResult, type ExcludedPartner, type AssuranceVieDetail } from '../../data/succession'
import { simulateDonations, type DonationSimulation } from '../../data/donation'
import { computeIFI, type IFIResult } from '../../data/ifi'
import { computeDemembrement } from '../../data/demembrement'
import { groupPatrimoineByCountry } from '../../data/zones'
import { findCountry } from '../../data/countries'

interface SuccessionPanelProps {
  nodes: Node[]
  edges: Edge[]
  onClose: () => void
}

const heirColors: Record<string, string> = {
  conjoint: '#818cf8',
  enfant: '#3b82f6',
  parent: '#a78bfa',
  'frere-soeur': '#38bdf8',
  'petit-enfant': '#34d399',
  'neveu-niece': '#2dd4bf',
  ami: '#fb923c',
  'autre-membre': '#94a3b8',
}

function parseAmount(s?: string): number {
  if (!s) return 0
  return parseFloat(s.replace(/[^\d.,]/g, '').replace(',', '.')) || 0
}

function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="w-full h-1 rounded-full bg-gray-100 overflow-hidden">
      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-16 px-6">
      <div className="w-12 h-12 rounded-2xl bg-brand-50 flex items-center justify-center mx-auto mb-4">
        <Scale size={20} className="text-brand-400" />
      </div>
      <p className="text-[13px] font-semibold text-gray-600 mb-2">Simulation succession</p>
      <p className="text-[11px] text-gray-400 leading-relaxed max-w-[240px] mx-auto">
        Renseignez des valeurs sur vos biens et ajoutez des proches reliés à votre schéma.
      </p>
    </div>
  )
}

function Collapsible({ title, children, defaultOpen = false, badge }: { title: string; children: React.ReactNode; defaultOpen?: boolean; badge?: string }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-2 group">
        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider group-hover:text-gray-500 transition-colors flex items-center gap-1.5">
          {title}
          {badge && <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full bg-brand-50 text-brand-600 normal-case">{badge}</span>}
        </span>
        <ChevronDown size={12} className={`text-gray-300 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="pb-1">{children}</div>}
    </div>
  )
}

function HeirRow({ heir, actifSuccessoral }: { heir: HeirResult; actifSuccessoral: number }) {
  const [expanded, setExpanded] = useState(false)
  const color = heirColors[heir.type] || '#94a3b8'
  const brackets = useMemo(() => computeTaxBracketDetails(heir.taxableAmount, heir.fiscalType), [heir.taxableAmount, heir.fiscalType])
  const maxBracket = brackets.length > 0 ? Math.max(...brackets.map((b) => b.amount), 1) : 1
  const isExonere = heir.fiscalType === 'conjoint-marie' || heir.fiscalType === 'conjoint-pacse'

  return (
    <div className={`rounded-xl border overflow-hidden ${heir.warning ? 'border-amber-200' : 'border-gray-100'} bg-white`}>
      <button onClick={() => setExpanded(!expanded)} className="w-full p-3.5 text-left flex items-center gap-3 hover:bg-gray-50/50 transition-colors">
        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold text-gray-900 truncate">{heir.name}</p>
          <p className="text-[10px] text-gray-400">{heirTypeLabel(heir.type, heir.fiscalType)} · {formatPercent(heir.share)}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-[11px] font-bold" style={{ color: heir.tax > 0 ? '#ef4444' : '#10b981' }}>
            {heir.tax > 0 ? `−${formatEuro(heir.tax)}` : 'Exonéré'}
          </p>
          <p className="text-[10px] font-semibold text-emerald-600">{formatEuro(heir.shareAmount - heir.tax)}</p>
        </div>
        <ChevronDown size={12} className={`text-gray-300 flex-shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>
      {heir.warning && (
        <div className={`px-3.5 py-2 flex items-start gap-2 ${heir.fiscalType === 'conjoint-concubin' ? 'bg-red-50' : 'bg-amber-50'}`}>
          <AlertTriangle size={10} className={`mt-0.5 flex-shrink-0 ${heir.fiscalType === 'conjoint-concubin' ? 'text-red-400' : 'text-amber-400'}`} />
          <p className={`text-[9px] leading-relaxed ${heir.fiscalType === 'conjoint-concubin' ? 'text-red-600' : 'text-amber-600'}`}>{heir.warning}</p>
        </div>
      )}
      {expanded && (
        <div className="px-3.5 pb-3.5 pt-0 space-y-3 border-t border-gray-50">
          <div className="pt-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] text-gray-400">Part sur actif successoral</span>
              <span className="text-[10px] font-medium text-gray-600">{formatEuro(heir.shareAmount)}</span>
            </div>
            <Bar value={heir.shareAmount} max={actifSuccessoral} color={color} />
          </div>
          <div className="bg-gray-50 rounded-lg p-3 space-y-1">
            <div className="flex justify-between text-[10px]"><span className="text-gray-500">Part héritée</span><span className="font-medium text-gray-700">{formatEuro(heir.shareAmount)}</span></div>
            <div className="flex justify-between text-[10px]"><span className="text-gray-500">− Abattement</span><span className="font-medium text-emerald-600">{isExonere ? 'Total (exonéré)' : `− ${formatEuro(heir.abattement)}`}</span></div>
            <div className="border-t border-gray-200 pt-1 flex justify-between text-[10px]"><span className="font-semibold text-gray-600">= Base taxable</span><span className="font-bold text-gray-800">{formatEuro(heir.taxableAmount)}</span></div>
          </div>
          {brackets.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider">Barème appliqué</p>
              {brackets.map((b, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between text-[9px]"><span className="text-gray-400">{formatPercent(b.rate)} sur {formatEuro(b.base)}</span><span className="font-semibold text-gray-600">{formatEuro(b.amount)}</span></div>
                  <div className="h-0.5 rounded-full bg-gray-100 overflow-hidden mt-0.5"><div className="h-full rounded-full" style={{ width: `${(b.amount / maxBracket) * 100}%`, backgroundColor: b.rate <= 0.15 ? '#6366f1' : b.rate <= 0.30 ? '#f59e0b' : '#ef4444' }} /></div>
                </div>
              ))}
            </div>
          )}
          {heir.tax > 0 && <p className="text-[9px] text-gray-400">Taux effectif : {formatPercent(heir.effectiveRate)}</p>}
        </div>
      )}
    </div>
  )
}

function ExcludedPartnerCard({ partner }: { partner: ExcludedPartner }) {
  const isConcubin = partner.fiscalType === 'conjoint-concubin'
  return (
    <div className={`rounded-xl border p-3.5 ${isConcubin ? 'border-red-200 bg-red-50/50' : 'border-amber-200 bg-amber-50/50'}`}>
      <div className="flex items-start gap-2">
        <AlertTriangle size={12} className={`mt-0.5 flex-shrink-0 ${isConcubin ? 'text-red-400' : 'text-amber-400'}`} />
        <div>
          <p className={`text-[11px] font-semibold ${isConcubin ? 'text-red-700' : 'text-amber-700'}`}>{partner.name} — n'hérite pas</p>
          <p className={`text-[9px] mt-1 leading-relaxed ${isConcubin ? 'text-red-600/70' : 'text-amber-600/70'}`}>{partner.reason}</p>
          <p className={`text-[9px] mt-1.5 font-medium ${isConcubin ? 'text-red-600' : 'text-amber-600'}`}>→ Ajoutez un Testament sur le canvas et reliez-le pour le/la protéger.</p>
        </div>
      </div>
    </div>
  )
}

function DeshérenceCard({ result }: { result: SuccessionResult }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50/50 p-4 space-y-2">
      <div className="flex items-center gap-2"><AlertTriangle size={14} className="text-red-500" /><p className="text-[13px] font-bold text-red-700">Déshérence</p></div>
      <p className="text-[10px] text-red-600/80 leading-relaxed">En l'absence d'héritier légal identifié, l'intégralité de l'actif successoral ({formatEuro(result.actifSuccessoral)}) revient à l'État.</p>
      <p className="text-[9px] text-red-500/70 leading-relaxed">Pour éviter cette situation, ajoutez des héritiers (enfants, parents, frères/sœurs...) ou rédigez un testament.</p>
    </div>
  )
}

function AVDetailCard({ detail }: { detail: AssuranceVieDetail }) {
  const [open, setOpen] = useState(false)
  if (detail.capitalTotal === 0 && detail.primesAvant70 === 0 && detail.primesApres70 === 0) return null
  return (
    <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-3 space-y-2">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield size={12} className="text-blue-500" />
          <span className="text-[11px] font-semibold text-blue-700">{detail.nodeName}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-red-500">−{formatEuro(detail.totalTax)}</span>
          <ChevronDown size={10} className={`text-blue-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>
      {open && (
        <div className="space-y-2 pt-1">
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-lg bg-white p-2"><p className="text-[8px] text-gray-400">Capital</p><p className="text-[10px] font-bold text-gray-700">{formatEuro(detail.capitalTotal)}</p></div>
            <div className="rounded-lg bg-white p-2"><p className="text-[8px] text-gray-400">Avant 70</p><p className="text-[10px] font-bold text-gray-700">{formatEuro(detail.primesAvant70)}</p></div>
            <div className="rounded-lg bg-white p-2"><p className="text-[8px] text-gray-400">Après 70</p><p className="text-[10px] font-bold text-gray-700">{formatEuro(detail.primesApres70)}</p></div>
          </div>
          {detail.beneficiaries.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[8px] font-semibold text-blue-500 uppercase tracking-wider">Par bénéficiaire</p>
              {detail.beneficiaries.map((b, i) => (
                <div key={i} className="rounded-lg bg-white border border-blue-100/50 p-2 space-y-0.5">
                  <p className="text-[10px] font-medium text-gray-700">{b.name}</p>
                  <div className="flex justify-between text-[9px]"><span className="text-gray-400">Part: {formatEuro(b.part)}</span><span className="text-red-500 font-medium">−{formatEuro(b.totalTax)}</span></div>
                  <div className="flex gap-2 text-[8px] text-gray-400">
                    <span>990 I: {formatEuro(b.tax990I)}</span>
                    <span>757 B: {formatEuro(b.tax757B)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function DonationSection({ simulation }: { simulation: DonationSimulation }) {
  if (simulation.donations.length === 0) return null
  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-emerald-100 bg-emerald-50/30 p-3 space-y-2">
        <div className="flex items-center gap-2 mb-1"><Gift size={12} className="text-emerald-500" /><span className="text-[10px] font-semibold text-emerald-700 uppercase tracking-wider">Simulation donation</span></div>
        {simulation.donations.map((d, i) => (
          <div key={i} className="rounded-lg bg-white border border-emerald-100/50 p-2.5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-medium text-gray-700">{d.donataire}</p>
              <p className="text-[8px] text-gray-400">{formatEuro(d.montant)} · abatt. {formatEuro(d.abattement)}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold" style={{ color: d.droits > 0 ? '#ef4444' : '#10b981' }}>{d.droits > 0 ? `−${formatEuro(d.droits)}` : 'Exonéré'}</p>
            </div>
          </div>
        ))}
        <div className="border-t border-emerald-100 pt-2 flex items-center justify-between">
          <span className="text-[9px] text-gray-500">Total donné: {formatEuro(simulation.totalDonne)}</span>
          <span className="text-[10px] font-bold text-emerald-600">Économie: {formatEuro(simulation.economieVsSuccession)}</span>
        </div>
      </div>
      <p className="text-[8px] text-gray-300 leading-relaxed">Abattements renouvelables tous les 15 ans. Donation-partage recommandée pour figer les valeurs.</p>
    </div>
  )
}

function IFISection({ ifiResult }: { ifiResult: IFIResult }) {
  return (
    <div className="space-y-2">
      <div className={`rounded-xl border p-3 space-y-2 ${ifiResult.isAssujetti ? 'border-red-100 bg-red-50/30' : 'border-gray-100 bg-gray-50/30'}`}>
        <div className="flex items-center gap-2"><Building2 size={12} className={ifiResult.isAssujetti ? 'text-red-500' : 'text-gray-400'} /><span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: ifiResult.isAssujetti ? '#ef4444' : '#9ca3af' }}>IFI</span></div>
        <div className="flex justify-between text-[10px]"><span className="text-gray-500">Patrimoine immobilier net</span><span className="font-bold text-gray-700">{formatEuro(ifiResult.patrimoineNet)}</span></div>
        {ifiResult.isAssujetti ? (
          <>
            <div className="flex justify-between text-[10px]"><span className="text-gray-500">IFI estimé</span><span className="font-bold text-red-600">{formatEuro(ifiResult.montantIFI)}</span></div>
            {ifiResult.tranches.map((t, i) => (
              <div key={i} className="flex justify-between text-[8px]"><span className="text-gray-400">{formatPercent(t.rate)}: {formatEuro(t.from)}–{formatEuro(t.to)}</span><span className="text-gray-500">{formatEuro(t.amount)}</span></div>
            ))}
          </>
        ) : (
          <p className="text-[9px] text-emerald-600 font-medium">Non assujetti (seuil: 1 300 000 €)</p>
        )}
      </div>
    </div>
  )
}

function InternationalSection({ nodes }: { nodes: Node[] }) {
  const groups = useMemo(() => groupPatrimoineByCountry(nodes), [nodes])
  const foreignGroups = groups.filter((g) => g.code !== 'FR' && g.code !== 'NONE')

  if (foreignGroups.length === 0) return null

  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-3 space-y-2.5">
        <div className="flex items-center gap-2 mb-1">
          <Globe size={12} className="text-blue-500" />
          <span className="text-[10px] font-semibold text-blue-700 uppercase tracking-wider">Patrimoine international</span>
        </div>
        {groups.filter((g) => g.code !== 'NONE').map((group) => {
          const country = findCountry(group.code)
          const totalValue = group.nodes.reduce((s, n) => s + (parseFloat(String(n.data?.valeur || '0').replace(/[^\d.,]/g, '').replace(',', '.')) || 0), 0)
          return (
            <div key={group.code} className="rounded-lg bg-white border border-blue-100/50 p-2.5 space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{country?.flag || '🌍'}</span>
                  <span className="text-[10px] font-medium text-gray-700">{group.country}</span>
                  <span className="text-[9px] text-gray-400">({group.nodes.length} bien{group.nodes.length > 1 ? 's' : ''})</span>
                </div>
                <span className="text-[10px] font-semibold text-gray-800">{formatEuro(totalValue)}</span>
              </div>
              {country && group.code !== 'FR' && (
                <div className="flex items-start gap-1.5 mt-1">
                  <Info size={8} className="text-blue-400 mt-0.5 flex-shrink-0" />
                  <p className="text-[8px] text-blue-500 leading-relaxed">
                    {country.conventionNote || (country.hasConvention ? 'Convention fiscale existante' : 'Pas de convention fiscale avec la France')}
                  </p>
                </div>
              )}
            </div>
          )
        })}
        {foreignGroups.length > 0 && (
          <div className="rounded-lg bg-amber-50 border border-amber-100 p-2.5 flex items-start gap-2">
            <AlertTriangle size={10} className="text-amber-500 mt-0.5 flex-shrink-0" />
            <p className="text-[8px] text-amber-700 leading-relaxed">
              En tant que résident fiscal français, vous êtes imposé sur l'ensemble de votre patrimoine mondial.
              Les biens situés à l'étranger peuvent être soumis à une double imposition.
              Consultez un avocat fiscaliste spécialisé.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

function ResultView({ result, donationSim, ifiResult, demembrementNodes, nodes }: { result: SuccessionResult; donationSim: DonationSimulation; ifiResult: IFIResult; demembrementNodes: { name: string; valeur: number; age: number; vNP: number; vUS: number; pctNP: number }[]; nodes: Node[] }) {
  const taxColor = result.effectiveRate > 0.25 ? '#ef4444' : result.effectiveRate > 0.1 ? '#f59e0b' : '#10b981'
  const netTransmis = result.actifSuccessoral - result.totalTax

  return (
    <div className="space-y-4">
      {result.deshérence && <DeshérenceCard result={result} />}
      {result.excludedPartners.length > 0 && <div className="space-y-2">{result.excludedPartners.map((p, i) => <ExcludedPartnerCard key={i} partner={p} />)}</div>}

      {!result.deshérence && (
        <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-gray-500">Net transmis</span>
            <span className="text-[20px] font-bold text-gray-900">{formatEuro(netTransmis)}</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
            <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${result.actifSuccessoral > 0 ? (netTransmis / result.actifSuccessoral) * 100 : 0}%` }} />
          </div>
          <div className="flex items-center justify-between text-[10px] text-gray-400">
            <span>Droits : <span className="font-semibold" style={{ color: taxColor }}>{formatEuro(result.totalTax)}</span></span>
            <span>Taux effectif : <span className="font-semibold" style={{ color: taxColor }}>{formatPercent(result.effectiveRate)}</span></span>
          </div>
        </div>
      )}

      {/* Scenario comparison */}
      {donationSim.donations.length > 0 && donationSim.economieVsSuccession > 0 && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
          <p className="text-[9px] font-semibold text-emerald-600 uppercase tracking-wider mb-1">Optimisation possible</p>
          <p className="text-[10px] text-gray-600">En anticipant par donation, vous pourriez économiser <span className="font-bold text-emerald-600">{formatEuro(donationSim.economieVsSuccession)}</span> de droits.</p>
        </div>
      )}

      {result.heirs.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Héritiers ({result.heirs.length})</p>
          {result.heirs.map((heir) => <HeirRow key={heir.nodeId} heir={heir} actifSuccessoral={result.actifSuccessoral} />)}
        </div>
      )}

      <div className="space-y-1 border-t border-gray-100 pt-2">
        <Collapsible title="Détail du patrimoine">
          <div className="rounded-lg bg-white border border-gray-100 p-3 space-y-1.5">
            <div className="flex justify-between text-[10px]"><span className="text-gray-500">Patrimoine brut</span><span className="font-medium text-gray-700">{formatEuro(result.patrimoineBrut)}</span></div>
            {result.partCommunaute > 0 && (
              <div className="flex justify-between text-[10px]"><span className="text-gray-500">dont communauté (−50%)</span><span className="font-medium text-blue-600">−{formatEuro(result.partCommunaute)}</span></div>
            )}
            {result.assuranceVie > 0 && (
              <div className="flex justify-between text-[10px]"><span className="text-gray-500">Assurance-vie (hors succ.)</span><span className="font-medium text-blue-600">{formatEuro(result.assuranceVie)}</span></div>
            )}
            <div className="border-t border-gray-100 pt-1 flex justify-between text-[10px]"><span className="font-semibold text-gray-700">= Actif successoral</span><span className="font-bold text-gray-900">{formatEuro(result.actifSuccessoral)}</span></div>
          </div>
        </Collapsible>

        <Collapsible title="Patrimoine international">
          <InternationalSection nodes={nodes} />
        </Collapsible>

        {result.reserveHereditaire > 0 && (
          <Collapsible title="Réserve & quotité">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-indigo-50/50 border border-indigo-100/50 p-2.5"><p className="text-[9px] font-semibold text-indigo-400 uppercase tracking-wider">Réserve</p><p className="text-[13px] font-bold text-indigo-700 mt-0.5">{formatEuro(result.reserveHereditaire)}</p></div>
              <div className="rounded-lg bg-amber-50/50 border border-amber-100/50 p-2.5"><p className="text-[9px] font-semibold text-amber-400 uppercase tracking-wider">Quotité libre</p><p className="text-[13px] font-bold text-amber-700 mt-0.5">{formatEuro(result.quotiteDisponible)}</p></div>
            </div>
          </Collapsible>
        )}

        {result.assuranceVieDetails.length > 0 && (
          <Collapsible title="Assurance-vie détail" badge={`${result.assuranceVieDetails.length} contrat${result.assuranceVieDetails.length > 1 ? 's' : ''}`}>
            <div className="space-y-2">
              {result.assuranceVieDetails.map((av, i) => <AVDetailCard key={i} detail={av} />)}
              <div className="rounded-lg bg-blue-50/50 border border-blue-100/50 p-2.5 flex items-start gap-2">
                <Info size={10} className="text-blue-500 mt-0.5 flex-shrink-0" />
                <p className="text-[8px] text-blue-600 leading-relaxed">Art. 990 I: abattement 152 500 €/bénéficiaire (avant 70 ans). Art. 757 B: abattement global 30 500 € (après 70 ans).</p>
              </div>
            </div>
          </Collapsible>
        )}

        {result.assuranceVie > 0 && result.assuranceVieDetails.length === 0 && (
          <Collapsible title="Note assurance-vie">
            <div className="rounded-lg bg-blue-50/50 border border-blue-100/50 p-3 flex items-start gap-2">
              <Info size={11} className="text-blue-500 mt-0.5 flex-shrink-0" />
              <p className="text-[9px] text-blue-600 leading-relaxed">L'assurance-vie ({formatEuro(result.assuranceVie)}) est transmise hors succession. Renseignez le capital et les primes dans le détail du contrat pour une simulation précise.</p>
            </div>
          </Collapsible>
        )}

        {donationSim.donations.length > 0 && (
          <Collapsible title="Simulation donation" badge={formatEuro(donationSim.economieVsSuccession)}>
            <DonationSection simulation={donationSim} />
          </Collapsible>
        )}

        {demembrementNodes.length > 0 && (
          <Collapsible title="Démembrement (669 CGI)">
            <div className="space-y-2">
              {demembrementNodes.map((d, i) => (
                <div key={i} className="rounded-lg border border-gray-100 bg-white p-2.5 space-y-1">
                  <p className="text-[10px] font-medium text-gray-700">{d.name}</p>
                  <div className="flex justify-between text-[9px]"><span className="text-gray-400">Valeur totale</span><span className="text-gray-600">{formatEuro(d.valeur)}</span></div>
                  <div className="flex justify-between text-[9px]"><span className="text-gray-400">Nue-propriété ({formatPercent(d.pctNP)})</span><span className="font-medium text-gray-700">{formatEuro(d.vNP)}</span></div>
                  <div className="flex justify-between text-[9px]"><span className="text-gray-400">Usufruit (âge {d.age})</span><span className="text-gray-500">{formatEuro(d.vUS)}</span></div>
                </div>
              ))}
              <p className="text-[8px] text-gray-300">Barème fiscal article 669 du CGI. Valeur de nue-propriété utilisée pour les droits.</p>
            </div>
          </Collapsible>
        )}

        <Collapsible title="IFI (Impôt sur la fortune immobilière)">
          <IFISection ifiResult={ifiResult} />
        </Collapsible>
      </div>

      <div className="flex items-start gap-1.5 pt-2">
        <AlertTriangle size={9} className="text-gray-300 mt-0.5 flex-shrink-0" />
        <p className="text-[8px] text-gray-300 leading-relaxed">Simulation indicative · Barèmes 2024 · Consultez votre notaire</p>
      </div>
    </div>
  )
}

export default function SuccessionPanel({ nodes, edges, onClose }: SuccessionPanelProps) {
  const result = useMemo(() => computeSuccession(nodes, edges), [nodes, edges])

  const donationSim = useMemo(() => {
    const heirs = result.heirs.map((h) => ({ name: h.name, type: h.fiscalType }))
    return simulateDonations(result.actifSuccessoral, heirs, result.totalTax)
  }, [result])

  const ifiResult = useMemo(() => {
    const immos = nodes.filter((n) => n.data?.itemId === 'bien-immobilier').map((n) => {
      const valeur = parseAmount(n.data?.valeur)
      const regime = n.data?.regime as string | undefined
      const quotiteRaw = n.data?.quotite as string | number | undefined
      const quotite = regime && regime !== 'pleine-propriete' && quotiteRaw ? Math.max(0, Math.min(100, parseFloat(String(quotiteRaw)) || 100)) : 100
      const isRP = !!n.data?.isResidencePrincipale
      return { valeur, isResidencePrincipale: isRP, quotite }
    })
    return computeIFI(immos)
  }, [nodes])

  const demembrementNodes = useMemo(() => {
    return nodes
      .filter((n) => n.data?.categoryId === 'patrimoine' && n.data?.regime === 'nue-propriete' && n.data?.ageUsufruitier)
      .map((n) => {
        const valeur = parseAmount(n.data?.valeur)
        const age = parseInt(String(n.data?.ageUsufruitier || '0'), 10)
        const dem = computeDemembrement(valeur, age)
        return { name: n.data?.nom || n.data?.label || 'Bien', valeur, age, vNP: dem.valeurNuePropriete, vUS: dem.valeurUsufruit, pctNP: dem.pctNuePropriete }
      })
  }, [nodes])

  const hasData = result.actifSuccessoral > 0 || result.heirs.length > 0
  const taxColor = result.effectiveRate > 0.25 ? '#ef4444' : result.effectiveRate > 0.1 ? '#f59e0b' : '#10b981'

  return (
    <aside className="w-full bg-white border-l border-gray-100 flex flex-col h-full">
      <div className="px-4 pt-4 pb-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2"><Scale size={14} className="text-brand-600" /><h2 className="text-[13px] font-semibold text-gray-900">Succession</h2></div>
        <button onClick={onClose} className="p-1 rounded-md hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors"><X size={14} /></button>
      </div>
      {hasData && (
        <div className="px-4 py-3 border-b border-gray-50 flex items-center gap-4">
          <div className="flex-1"><p className="text-[9px] text-gray-400 font-medium">Actif successoral</p><p className="text-[16px] font-bold text-gray-900">{formatEuro(result.actifSuccessoral)}</p></div>
          <div className="w-px h-8 bg-gray-100" />
          <div className="flex-1 text-right"><p className="text-[9px] text-gray-400 font-medium">Droits totaux</p><p className="text-[16px] font-bold" style={{ color: taxColor }}>{formatEuro(result.totalTax)}</p></div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4">
        {hasData ? <ResultView result={result} donationSim={donationSim} ifiResult={ifiResult} demembrementNodes={demembrementNodes} nodes={nodes} /> : <EmptyState />}
      </div>
      <div className="px-4 py-2 border-t border-gray-50">
        <p className="text-[8px] text-gray-300 flex items-center gap-1"><Euro size={8} /> Art. 777 à 787 C du CGI</p>
      </div>
    </aside>
  )
}
