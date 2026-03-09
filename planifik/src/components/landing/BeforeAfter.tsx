import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  CheckCircle2,
  X,
  ArrowRight,
  Home,
  Users,
  Shield,
  TrendingUp,
  Scale,
  Clock,
  Euro,
  FileText,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { computeOptimizedScenario, type OptimizedScenario } from '../../data/optimization'
import { formatEuro, formatPercent } from '../../data/succession'
import type { Node, Edge } from 'reactflow'

const fmt = (n: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)

interface Scenario {
  patrimoine: number
  droitsSuccession: number
  tauxEffectif: number
  netTransmis: number
  protections: { label: string; ok: boolean }[]
  problems: string[]
  optimisations: string[]
}

const AVANT: Scenario = {
  patrimoine: 850_000,
  droitsSuccession: 68_200,
  tauxEffectif: 0.08,
  netTransmis: 781_800,
  protections: [
    { label: 'Testament', ok: false },
    { label: 'Assurance-vie', ok: false },
    { label: 'Donation anticipée', ok: false },
    { label: 'Mandat de protection', ok: false },
  ],
  problems: [
    'Aucune anticipation successorale',
    'Droits de succession non optimisés',
    'Pas de protection du conjoint',
    'Documents éparpillés',
  ],
  optimisations: [],
}

const APRES: Scenario = {
  patrimoine: 850_000,
  droitsSuccession: 12_400,
  tauxEffectif: 0.015,
  netTransmis: 837_600,
  protections: [
    { label: 'Testament', ok: true },
    { label: 'Assurance-vie', ok: true },
    { label: 'Donation anticipée', ok: true },
    { label: 'Mandat de protection', ok: true },
  ],
  problems: [],
  optimisations: [
    'Donation de 200 000 € aux enfants (exonérée)',
    'Assurance-vie avec clause bénéficiaire optimisée',
    'Testament avec legs au conjoint',
    'Démembrement de la résidence principale',
  ],
}

const DETAIL_ROWS = [
  { label: 'Résidence principale', icon: Home, avant: '450 000 €', apres: 'Démembrée · NP 270k €' },
  { label: 'Comptes & épargne', icon: Euro, avant: '102 000 €', apres: 'Donation 100k € (exonérée)' },
  { label: 'Assurance-vie', icon: Shield, avant: 'Non souscrite', apres: '150 000 € · 152k abatt./bénéf.' },
  { label: 'Protection conjoint', icon: Users, avant: 'Aucune', apres: 'Testament + donation dernier vivant' },
  { label: 'PEA & placements', icon: TrendingUp, avant: '67 000 €', apres: 'PFU optimisé · barème progressif' },
  { label: 'Documents', icon: FileText, avant: 'Éparpillés', apres: 'Centralisés & sécurisés' },
]

const STORAGE_KEY = 'planifik-canvas'

function loadUserData(): { nodes: Node[]; edges: Edge[] } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed.nodes?.length > 1) return parsed
  } catch { /* ignore */ }
  return null
}

function ScenarioCard({ scenario, variant }: { scenario: Scenario; variant: 'avant' | 'apres' }) {
  const isAvant = variant === 'avant'
  const accent = isAvant ? { bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-600', light: 'text-red-400', bar: 'bg-red-400' } : { bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-600', light: 'text-emerald-400', bar: 'bg-emerald-500' }

  return (
    <div className={`rounded-2xl border ${accent.border} bg-white p-6 md:p-7 space-y-5 h-full`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl ${accent.bg} flex items-center justify-center`}>
          {isAvant ? <AlertTriangle size={18} className={accent.text} /> : <CheckCircle2 size={18} className={accent.text} />}
        </div>
        <div>
          <p className={`text-[11px] font-semibold ${accent.text} uppercase tracking-wider`}>{isAvant ? 'Sans optimisation' : 'Avec PLANIFIK'}</p>
          <p className="text-[13px] font-bold text-gray-900">{isAvant ? 'Situation actuelle' : 'Situation optimisée'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className={`rounded-xl ${accent.bg} p-3.5`}>
          <p className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">Droits de succession</p>
          <p className={`text-[20px] font-bold ${accent.text} mt-0.5`}>{fmt(scenario.droitsSuccession)}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Taux effectif : {(scenario.tauxEffectif * 100).toFixed(1)}%</p>
        </div>
        <div className="rounded-xl bg-gray-50 p-3.5">
          <p className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">Net transmis</p>
          <p className="text-[20px] font-bold text-gray-900 mt-0.5">{fmt(scenario.netTransmis)}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">sur {fmt(scenario.patrimoine)}</p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-[9px] text-gray-400 mb-1">
          <span>Patrimoine conservé</span>
          <span className="font-semibold">{scenario.patrimoine > 0 ? ((scenario.netTransmis / scenario.patrimoine) * 100).toFixed(1) : '0.0'}%</span>
        </div>
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
          <div className={`h-full rounded-full ${accent.bar} transition-all duration-700`} style={{ width: `${scenario.patrimoine > 0 ? (scenario.netTransmis / scenario.patrimoine) * 100 : 0}%` }} />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Protections</p>
        <div className="grid grid-cols-2 gap-1.5">
          {scenario.protections.map((p) => (
            <div key={p.label} className="flex items-center gap-1.5 py-1">
              {p.ok ? <CheckCircle2 size={12} className="text-emerald-500 flex-shrink-0" /> : <X size={12} className="text-red-300 flex-shrink-0" />}
              <span className={`text-[11px] ${p.ok ? 'text-gray-700' : 'text-gray-400 line-through'}`}>{p.label}</span>
            </div>
          ))}
        </div>
      </div>

      {isAvant && scenario.problems.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold text-red-400 uppercase tracking-wider">Risques identifiés</p>
          {scenario.problems.map((p) => (
            <div key={p} className="flex items-start gap-1.5">
              <AlertTriangle size={10} className="text-red-300 mt-0.5 flex-shrink-0" />
              <span className="text-[11px] text-red-500/80 leading-relaxed">{p}</span>
            </div>
          ))}
        </div>
      )}
      {!isAvant && scenario.optimisations.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">Optimisations appliquées</p>
          {scenario.optimisations.map((o) => (
            <div key={o} className="flex items-start gap-1.5">
              <CheckCircle2 size={10} className="text-emerald-400 mt-0.5 flex-shrink-0" />
              <span className="text-[11px] text-gray-600 leading-relaxed">{o}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function LiveScenarioCard({ result, variant, protections }: { result: { totalTax: number; effectiveRate: number; actifSuccessoral: number }; variant: 'avant' | 'apres'; protections: { label: string; ok: boolean }[] }) {
  const isAvant = variant === 'avant'
  const net = result.actifSuccessoral - result.totalTax
  const accent = isAvant ? { bg: 'bg-red-50', border: 'border-red-100', text: 'text-red-600', bar: 'bg-red-400' } : { bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-600', bar: 'bg-emerald-500' }

  return (
    <div className={`rounded-2xl border ${accent.border} bg-white p-6 md:p-7 space-y-5 h-full`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl ${accent.bg} flex items-center justify-center`}>
          {isAvant ? <AlertTriangle size={18} className={accent.text} /> : <CheckCircle2 size={18} className={accent.text} />}
        </div>
        <div>
          <p className={`text-[11px] font-semibold ${accent.text} uppercase tracking-wider`}>{isAvant ? 'Votre situation actuelle' : 'Après optimisation'}</p>
          <p className="text-[13px] font-bold text-gray-900">{isAvant ? 'Basé sur votre schéma' : 'Simulation optimisée'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className={`rounded-xl ${accent.bg} p-3.5`}>
          <p className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">Droits de succession</p>
          <p className={`text-[20px] font-bold ${accent.text} mt-0.5`}>{formatEuro(result.totalTax)}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">Taux : {formatPercent(result.effectiveRate)}</p>
        </div>
        <div className="rounded-xl bg-gray-50 p-3.5">
          <p className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">Net transmis</p>
          <p className="text-[20px] font-bold text-gray-900 mt-0.5">{formatEuro(net)}</p>
          <p className="text-[10px] text-gray-400 mt-0.5">sur {formatEuro(result.actifSuccessoral)}</p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-[9px] text-gray-400 mb-1">
          <span>Patrimoine conservé</span>
          <span className="font-semibold">{result.actifSuccessoral > 0 ? ((net / result.actifSuccessoral) * 100).toFixed(1) : '100.0'}%</span>
        </div>
        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
          <div className={`h-full rounded-full ${accent.bar} transition-all duration-700`} style={{ width: `${result.actifSuccessoral > 0 ? (net / result.actifSuccessoral) * 100 : 100}%` }} />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Protections</p>
        <div className="grid grid-cols-2 gap-1.5">
          {protections.map((p) => (
            <div key={p.label} className="flex items-center gap-1.5 py-1">
              {p.ok ? <CheckCircle2 size={12} className="text-emerald-500 flex-shrink-0" /> : <X size={12} className="text-red-300 flex-shrink-0" />}
              <span className={`text-[11px] ${p.ok ? 'text-gray-700' : 'text-gray-400 line-through'}`}>{p.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function BeforeAfter() {
  const [tab, setTab] = useState<'compare' | 'detail'>('compare')

  const liveData = useMemo<OptimizedScenario | null>(() => {
    const userData = loadUserData()
    if (!userData) return null
    const result = computeOptimizedScenario(userData.nodes, userData.edges)
    if (result.avant.actifSuccessoral === 0) return null
    return result
  }, [])

  const isLive = liveData !== null
  const economy = isLive ? liveData.totalEconomie : AVANT.droitsSuccession - APRES.droitsSuccession
  const patrimoineLabel = isLive ? formatEuro(liveData.avant.actifSuccessoral) : fmt(AVANT.patrimoine)

  return (
    <section className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <p className="text-[13px] font-medium text-brand-600 tracking-wide mb-3">
            Comparatif
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            Avant vs. après optimisation
          </h2>
          <p className="mt-4 text-base text-gray-500 max-w-2xl mx-auto font-light">
            {isLive
              ? `Basé sur votre patrimoine de ${patrimoineLabel}, voici l'impact concret d'une optimisation avec PLANIFIK.`
              : `Sur un patrimoine de ${patrimoineLabel}, découvrez l'impact concret d'une organisation patrimoniale avec PLANIFIK.`
            }
          </p>

          {isLive && (
            <div className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-full bg-brand-50 border border-brand-100">
              <Sparkles size={12} className="text-brand-600" />
              <span className="text-[11px] font-medium text-brand-700">Calculé à partir de votre schéma</span>
            </div>
          )}

          {economy > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="inline-flex items-center gap-3 mt-6 px-6 py-3 rounded-full bg-emerald-50 border border-emerald-100"
            >
              <Scale size={16} className="text-emerald-600" />
              <span className="text-[14px] font-bold text-emerald-700">{isLive ? formatEuro(economy) : fmt(economy)} d'économie</span>
              <span className="text-[12px] text-emerald-500/80">sur les droits de succession</span>
            </motion.div>
          )}
        </motion.div>

        {/* Tab toggle — only show detail tab for example scenario */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {(isLive
            ? [{ id: 'compare' as const, label: 'Vue comparée' }]
            : [
                { id: 'compare' as const, label: 'Vue comparée' },
                { id: 'detail' as const, label: 'Détail poste par poste' },
              ]
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-[12px] font-medium transition-all ${
                tab === t.id
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-gray-50 text-gray-400 hover:bg-gray-100 hover:text-gray-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Compare view */}
        {tab === 'compare' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="grid md:grid-cols-2 gap-6 items-stretch"
          >
            {isLive ? (
              <>
                <LiveScenarioCard result={liveData.avant} variant="avant" protections={liveData.protectionsBefore} />
                <LiveScenarioCard result={liveData.apres} variant="apres" protections={liveData.protectionsAfter} />
              </>
            ) : (
              <>
                <ScenarioCard scenario={AVANT} variant="avant" />
                <ScenarioCard scenario={APRES} variant="apres" />
              </>
            )}
          </motion.div>
        )}

        {/* Live actions list */}
        {isLive && liveData.actions.length > 0 && tab === 'compare' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            className="mt-8 max-w-2xl mx-auto"
          >
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider text-center mb-4">Optimisations recommandées</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {liveData.actions.map((a) => (
                <div key={a.id} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-gray-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all">
                  <CheckCircle2 size={14} className="text-emerald-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-gray-800 truncate">{a.label}</p>
                    {a.economie > 0 && <p className="text-[10px] text-emerald-600 font-medium">≈ {formatEuro(a.economie)} d'économie</p>}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Detail view (example scenario only) */}
        {tab === 'detail' && !isLive && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-3xl mx-auto"
          >
            <div className="rounded-2xl border border-gray-100 overflow-hidden">
              <div className="grid grid-cols-[1fr_1fr_1fr] bg-gray-50 border-b border-gray-100 px-5 py-3">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Poste</span>
                <span className="text-[10px] font-semibold text-red-400 uppercase tracking-wider text-center">Avant</span>
                <span className="text-[10px] font-semibold text-emerald-500 uppercase tracking-wider text-center">Après</span>
              </div>
              {DETAIL_ROWS.map((row, i) => (
                <div key={row.label} className={`grid grid-cols-[1fr_1fr_1fr] px-5 py-3.5 items-center ${i < DETAIL_ROWS.length - 1 ? 'border-b border-gray-50' : ''} hover:bg-gray-50/50 transition-colors`}>
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                      <row.icon size={13} className="text-gray-400" />
                    </div>
                    <span className="text-[12px] font-medium text-gray-700">{row.label}</span>
                  </div>
                  <div className="text-center"><span className="text-[11px] text-red-400">{row.avant}</span></div>
                  <div className="text-center"><span className="text-[11px] text-emerald-600 font-medium">{row.apres}</span></div>
                </div>
              ))}
              <div className="grid grid-cols-[1fr_1fr_1fr] px-5 py-4 bg-gray-50 border-t border-gray-100 items-center">
                <span className="text-[12px] font-bold text-gray-900">Droits de succession</span>
                <div className="text-center"><span className="text-[14px] font-bold text-red-500">{fmt(AVANT.droitsSuccession)}</span></div>
                <div className="text-center"><span className="text-[14px] font-bold text-emerald-600">{fmt(APRES.droitsSuccession)}</span></div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-gray-400">
              <Clock size={12} />
              <span>Simulation basée sur un patrimoine type · Barèmes 2024 · Résultat indicatif</span>
            </div>
          </motion.div>
        )}

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="text-center mt-12"
        >
          <Link
            to="/app"
            className="group inline-flex items-center gap-2 px-7 py-3.5 text-[14px] font-medium text-white bg-gray-900 rounded-full hover:bg-gray-800 transition-all shadow-lg shadow-gray-900/10"
          >
            {isLive ? 'Voir le détail sur le canvas' : 'Simuler avec mon patrimoine'}
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <p className="mt-3 text-[11px] text-gray-400">Gratuit · Aucune carte bancaire · Résultat en 5 minutes</p>
        </motion.div>
      </div>
    </section>
  )
}
