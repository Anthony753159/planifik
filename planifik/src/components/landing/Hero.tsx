import { useRef, useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  FileText,
  Home,
  Wallet,
  Shield,
  PiggyBank,
  Users,
  ScrollText,
  TrendingUp,
  Heart,
  Clock,
  Euro,
  Brain,
} from 'lucide-react'

/* ════════════════════════════════════════════
   Card data — morphs from chaos → organised arc
   ════════════════════════════════════════════ */

const CARDS = [
  { icon: FileText, title: 'Testament', detail: '2024 · Notaire', accent: '#6366f1' },
  { icon: Home, title: 'Résidence', detail: '450 000 €', accent: '#8b5cf6' },
  { icon: Wallet, title: 'Compte courant', detail: 'BNP Paribas', accent: '#10b981' },
  { icon: Shield, title: 'Assurance vie', detail: '120 000 €', accent: '#3b82f6' },
  { icon: PiggyBank, title: 'Épargne', detail: '35 000 €', accent: '#f59e0b' },
  { icon: Users, title: 'Enfants', detail: 'Sophie & Thomas', accent: '#ec4899' },
  { icon: ScrollText, title: 'Donation', detail: 'Dernier vivant', accent: '#64748b' },
  { icon: TrendingUp, title: 'PEA', detail: '67 000 €', accent: '#22c55e' },
  { icon: Heart, title: 'Conjoint(e)', detail: 'Marie', accent: '#f43f5e' },
]

/* Chaos positions — tighter cluster around the center */
interface ChaosPos { l: number; t: number; rx: number; ry: number; rz: number; s: number }
const CHAOS: ChaosPos[] = [
  { l: 22, t: 28, rx: 10,  ry: -8,  rz: -16, s: 0.92 },
  { l: 68, t: 22, rx: -7,  ry: 10,  rz: 14,  s: 0.88 },
  { l: 38, t: 52, rx: 8,   ry: -10, rz: -10, s: 0.95 },
  { l: 72, t: 50, rx: -9,  ry: 6,   rz: 18,  s: 0.90 },
  { l: 24, t: 62, rx: 6,   ry: -4,  rz: -20, s: 0.88 },
  { l: 52, t: 34, rx: -10, ry: 8,   rz: 12,  s: 0.93 },
  { l: 76, t: 64, rx: 8,   ry: -6,  rz: -14, s: 0.86 },
  { l: 42, t: 72, rx: -7,  ry: 10,  rz: 16,  s: 0.90 },
  { l: 60, t: 60, rx: 6,   ry: -8,  rz: -12, s: 0.88 },
]

/* Compute arc (order) positions */
function computeArc(n: number) {
  const sa = 28 * (Math.PI / 180)
  const ea = 152 * (Math.PI / 180)
  const rx = 40
  const ry = 32
  return Array.from({ length: n }, (_, i) => {
    const a = sa + (i / (n - 1)) * (ea - sa)
    return {
      l: 50 + Math.cos(a) * rx,
      t: 94 - Math.sin(a) * ry,
      rz: ((a * 180 / Math.PI) - 90) * 0.1,
      s: 1,
    }
  })
}
const ORDER = computeArc(CARDS.length)

/* Edge connections */
const LINKS: [number, number][] = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]]
const CHAOS_OFFSET = [18, -22, 16, -18, 24, -14, 20, -16]

/* Problem pills */
const PROBLEMS = [
  { icon: Clock, text: 'Perte de temps' },
  { icon: Euro, text: 'Perte d\u2019argent' },
  { icon: Brain, text: 'Charge mentale' },
]

/* Floating animation parameters per card */
const FLOAT = CARDS.map((_, i) => ({
  xFreq: 0.7 + i * 0.12,
  yFreq: 0.55 + i * 0.15,
  xPhase: i * 1.7,
  yPhase: i * 2.3,
  rzFreq: 0.4 + i * 0.08,
  rzPhase: i * 1.1,
}))

/* Utilities */
function lerp(a: number, b: number, t: number) { return a + (b - a) * t }
function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}
function clamp01(v: number) { return Math.max(0, Math.min(1, v)) }

export default function Hero() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const [cardSize, setCardSize] = useState(110)
  const [time, setTime] = useState(0)
  const progressRef = useRef(0)

  /* Responsive card sizing */
  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth
      setCardSize(w < 640 ? 70 : w < 1024 ? 90 : 110)
    }
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  /* Scroll-driven progress */
  useEffect(() => {
    let raf: number
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (!sectionRef.current) return
        const rect = sectionRef.current.getBoundingClientRect()
        const scrollable = sectionRef.current.offsetHeight - window.innerHeight
        if (scrollable <= 0) return
        const p = clamp01(-rect.top / scrollable)
        progressRef.current = p
        setProgress(p)
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])

  /* Floating animation loop (throttled ~24fps, stops when transition is mostly complete) */
  useEffect(() => {
    let raf: number
    let prev = 0
    const animate = (now: number) => {
      if (now - prev > 42) {
        setTime(now * 0.001)
        prev = now
      }
      if (progressRef.current < 0.7) {
        raf = requestAnimationFrame(animate)
      }
    }
    raf = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf)
  }, [])

  /* Mouse parallax (desktop only) */
  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (window.innerWidth < 768) return
    setMouse({
      x: (e.clientX / window.innerWidth - 0.5) * 2,
      y: (e.clientY / window.innerHeight - 0.5) * 2,
    })
  }, [])

  /* Eased progress & derived opacities */
  const ep = ease(progress)
  const chaosTextOp = clamp01(1 - progress * 2.8)
  const orderTextOp = clamp01((progress - 0.5) * 3)
  const problemOp  = clamp01(Math.min((progress - 0.06) * 6, (0.38 - progress) * 6))
  const ctaOp      = clamp01((progress - 0.72) * 5)

  /* Card position at current progress (with floating offset in chaos) */
  function pos(i: number) {
    const c = CHAOS[i], o = ORDER[i]
    const f = FLOAT[i]
    const chaosWeight = 1 - ep
    const floatAmp = chaosWeight * 3.5
    const fx = Math.sin(time * f.xFreq + f.xPhase) * floatAmp
    const fy = Math.cos(time * f.yFreq + f.yPhase) * floatAmp
    const frz = Math.sin(time * f.rzFreq + f.rzPhase) * chaosWeight * 1.5
    return {
      l: lerp(c.l, o.l, ep) + fx,
      t: lerp(c.t, o.t, ep) + fy,
      rx: lerp(c.rx, 0, ep),
      ry: lerp(c.ry, 0, ep),
      rz: lerp(c.rz, o.rz, ep) + frz,
      s:  lerp(c.s, o.s, ep),
    }
  }

  /* Background tint */
  const chaosAlpha = clamp01(1 - progress * 2)
  const orderAlpha = clamp01((progress - 0.5) * 2)

  return (
    <section ref={sectionRef} style={{ height: '230vh' }}>
      <div
        className="sticky top-0 h-screen w-full overflow-hidden"
        onMouseMove={onMouseMove}
      >
        {/* ── Background ── */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse at 50% 30%, rgba(254,242,242,${chaosAlpha * 0.6}) 0%, transparent 70%),
              radial-gradient(ellipse at 50% 0%, rgba(238,242,255,${orderAlpha * 0.7}) 0%, transparent 60%),
              #fff
            `,
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: 'radial-gradient(circle, #000 0.5px, transparent 0.5px)',
            backgroundSize: '20px 20px',
          }}
        />

        {/* ── SVG connection lines ── */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {LINKS.map(([a, b], i) => {
            const pa = pos(a), pb = pos(b)
            const mx = (pa.l + pb.l) / 2
            const my = (pa.t + pb.t) / 2
            const offset = lerp(CHAOS_OFFSET[i], 0, ep)
            const stroke = progress > 0.5 ? '#c7d2fe' : '#fecaca'
            const dash = progress < 0.4 ? '1.5 1.5' : '0'
            const op = lerp(0.35, 0.5, ep)
            return (
              <path
                key={i}
                d={`M ${pa.l} ${pa.t} Q ${mx + offset} ${my + offset} ${pb.l} ${pb.t}`}
                fill="none"
                stroke={stroke}
                strokeWidth={0.25}
                strokeDasharray={dash}
                opacity={op}
              />
            )
          })}
        </svg>

        {/* ── 3D perspective container ── */}
        <div
          className="absolute inset-0 z-[2]"
          style={{ perspective: '1200px', perspectiveOrigin: '50% 50%' }}
        >
          <div
            className="w-full h-full relative"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${mouse.y * -2}deg) rotateY(${mouse.x * 2}deg)`,
              transition: 'transform 0.1s ease-out',
            }}
          >
            {CARDS.map((card, i) => {
              const p = pos(i)
              const op = lerp(0.82, 1, ep)
              const tz = lerp(-30, 0, ep)
              return (
                <div
                  key={i}
                  className="absolute will-change-transform"
                  style={{
                    left: `${p.l}%`,
                    top: `${p.t}%`,
                    width: cardSize,
                    height: cardSize,
                    transform: `
                      translate(-50%, -50%)
                      rotateX(${p.rx}deg) rotateY(${p.ry}deg) rotateZ(${p.rz}deg)
                      scale(${p.s}) translateZ(${tz}px)
                    `,
                    opacity: op,
                    zIndex: i,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <div
                    className="w-full h-full rounded-2xl bg-white border flex flex-col items-center justify-center gap-1 p-2 md:p-3 transition-shadow duration-300"
                    style={{
                      borderColor: ep > 0.6 ? card.accent + '30' : '#f3f4f6',
                      boxShadow: ep > 0.5
                        ? `0 10px 40px -10px ${card.accent}25, 0 2px 8px -2px rgba(0,0,0,0.05)`
                        : '0 4px 20px -8px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.04)',
                    }}
                  >
                    <div
                      className="w-7 h-7 md:w-9 md:h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: card.accent + '10' }}
                    >
                      <card.icon
                        size={15}
                        style={{ color: card.accent }}
                        strokeWidth={1.8}
                      />
                    </div>
                    <span className="text-[9px] md:text-[11px] font-semibold text-gray-800 text-center leading-tight">
                      {card.title}
                    </span>
                    <span className="text-[7px] md:text-[9px] text-gray-400 text-center leading-tight">
                      {card.detail}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Problem pills (visible during chaos) ── */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
          style={{ opacity: problemOp }}
        >
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4 px-4">
            {PROBLEMS.map((pr, i) => (
              <div
                key={i}
                className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-1.5 md:py-2 rounded-full bg-red-50/80 backdrop-blur-sm border border-red-100/50"
              >
                <pr.icon size={13} className="text-red-400" />
                <span className="text-[11px] md:text-sm font-medium text-red-400">
                  {pr.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ════ CHAOS TEXT ════ */}
        <div
          className="absolute inset-x-0 top-[5%] md:top-[7%] text-center pointer-events-none z-20 px-6"
          style={{
            opacity: chaosTextOp,
            transform: `translateY(${progress * -40}px)`,
          }}
        >
          <span className="inline-block px-3 py-1 rounded-full bg-red-50 border border-red-100 text-[10px] md:text-[11px] font-semibold text-red-500 uppercase tracking-wider mb-3 md:mb-5">
            Sans organisation
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight text-gray-900 leading-[1.08]">
            Votre patrimoine.
            <br />
            <span className="text-red-400">Aujourd&rsquo;hui.</span>
          </h1>
          <p className="mt-2 md:mt-3 text-sm md:text-lg text-gray-400 font-light max-w-lg mx-auto">
            Perte de temps. Perte d&rsquo;argent. Charge mentale.
          </p>
        </div>

        {/* ════ ORDER TEXT ════ */}
        <div
          className="absolute inset-x-0 top-[4%] md:top-[6%] text-center z-20 px-6"
          style={{
            opacity: orderTextOp,
            transform: `translateY(${lerp(30, 0, clamp01((progress - 0.5) * 3))}px)`,
            pointerEvents: progress > 0.65 ? 'auto' : 'none',
          }}
        >
          <span className="inline-block px-3 py-1 rounded-full bg-brand-50 border border-brand-100 text-[10px] md:text-[11px] font-semibold text-brand-600 uppercase tracking-wider mb-3 md:mb-5">
            Avec PLANIFIK
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold tracking-tight text-gray-900 leading-[1.08]">
            Votre patrimoine.
            <br />
            <span className="text-gradient">Simplifié.</span>
          </h1>
          <p className="mt-2 md:mt-3 text-sm md:text-lg text-gray-500 font-light max-w-xl mx-auto">
            Tout s&rsquo;organise. Tout s&rsquo;optimise.
            <br className="hidden sm:block" />
            Transmettre devient un plaisir.
          </p>

          {/* CTA */}
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4 mt-5 md:mt-7"
            style={{
              opacity: ctaOp,
              transform: `translateY(${lerp(12, 0, ctaOp)}px)`,
            }}
          >
            <Link
              to="/app"
              className="group px-6 md:px-7 py-3 md:py-3.5 text-sm md:text-[15px] font-medium text-white bg-brand-600 rounded-full hover:bg-brand-700 transition-colors flex items-center gap-2 shadow-lg shadow-brand-600/20"
            >
              Commencer gratuitement
              <ArrowRight
                size={16}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </Link>
            <a
              href="#how-it-works"
              className="px-6 md:px-7 py-3 md:py-3.5 text-sm md:text-[15px] font-medium text-gray-500 hover:text-gray-900 transition-colors"
            >
              Comment ça marche
            </a>
          </div>
        </div>

        {/* ── Scroll indicator ── */}
        <div
          className="absolute bottom-5 md:bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 z-20"
          style={{ opacity: clamp01(1 - progress * 6) }}
        >
          <span className="text-[10px] md:text-[11px] text-gray-300 font-medium tracking-wide">
            Scrollez
          </span>
          <div className="w-5 h-8 rounded-full border-2 border-gray-200 flex items-start justify-center p-1">
            <div className="w-1 h-1.5 rounded-full bg-gray-300 animate-bounce" />
          </div>
        </div>
      </div>
    </section>
  )
}
