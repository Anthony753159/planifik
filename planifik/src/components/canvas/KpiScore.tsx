import { type Node, type Edge } from 'reactflow'

interface KpiScoreProps {
  nodes: Node[]
  edges: Edge[]
}

function computeScore(nodes: Node[], edges: Edge[]): number {
  if (nodes.length <= 1) return 0

  const byCategory = (c: string) => nodes.filter((n) => n.data?.categoryId === c)
  const byItem = (id: string) => nodes.some((n) => n.data?.itemId === id)

  const patrimoine = byCategory('patrimoine')

  let score = 0

  // Asset → heir coverage (35 pts)
  if (patrimoine.length > 0) {
    const connected = patrimoine.filter((p) =>
      edges.some((e) => {
        const otherId = e.source === p.id ? e.target : e.source
        const other = nodes.find((n) => n.id === otherId)
        return other?.data?.categoryId === 'proche'
      })
    ).length
    score += (connected / patrimoine.length) * 35
  }

  // Key protections (30 pts)
  const keys = ['testament', 'contrat-assurance', 'mandat-protection', 'directives-anticipees', 'prevoyance']
  const present = keys.filter(byItem).length
  score += (present / keys.length) * 30

  // Professional support (20 pts)
  const pros = ['notaire', 'assureur', 'gestionnaire-patrimoine']
  const presentPros = pros.filter(byItem).length
  score += (presentPros / pros.length) * 20

  // Completeness (15 pts)
  if (nodes.length > 0) {
    const detailed = nodes.filter((n) => n.data?.nom || n.data?.notes).length
    score += (detailed / nodes.length) * 15
  }

  return Math.round(Math.min(100, Math.max(0, score)))
}

function scoreColor(s: number): string {
  if (s >= 75) return '#10b981'
  if (s >= 50) return '#f59e0b'
  if (s >= 25) return '#f97316'
  return '#ef4444'
}

export default function KpiScore({ nodes, edges }: KpiScoreProps) {
  const score = computeScore(nodes, edges)

  if (nodes.length <= 1) return null

  const color = scoreColor(score)
  const r = 22
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ

  return (
    <div className="flex items-center gap-3 px-3.5 py-2.5 bg-white/95 backdrop-blur-sm border border-gray-100 rounded-xl shadow-sm">
      <svg width="52" height="52" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r={r} fill="none" stroke="#f3f4f6" strokeWidth="3.5" />
        <circle
          cx="26" cy="26" r={r}
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 26 26)"
          style={{ transition: 'stroke-dashoffset 0.6s ease, stroke 0.3s ease' }}
        />
        <text
          x="26" y="24"
          textAnchor="middle"
          dominantBaseline="central"
          fill={color}
          fontSize="13"
          fontWeight="700"
          fontFamily="Inter, system-ui, sans-serif"
        >
          {score}%
        </text>
      </svg>
      <div>
        <p className="text-[11px] font-semibold text-gray-900">Score transmission</p>
        <p className="text-[9px] text-gray-400 leading-tight mt-0.5">
          {score < 25 && 'Commencez à structurer votre patrimoine'}
          {score >= 25 && score < 50 && 'En bonne voie, ajoutez des protections'}
          {score >= 50 && score < 75 && 'Bien avancé, optimisez la transmission'}
          {score >= 75 && 'Excellent niveau d\'optimisation'}
        </p>
      </div>
    </div>
  )
}
