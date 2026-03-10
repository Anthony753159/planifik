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

const CARDS = [
  { icon: FileText, title: 'Testament', detail: '2024 · Notaire', accent: '#d97706' },
  { icon: Home, title: 'Résidence', detail: '450 000 €', accent: '#b45309' },
  { icon: Wallet, title: 'Compte courant', detail: 'BNP Paribas', accent: '#10b981' },
  { icon: Shield, title: 'Assurance vie', detail: '120 000 €', accent: '#3b82f6' },
  { icon: PiggyBank, title: 'Épargne', detail: '35 000 €', accent: '#f59e0b' },
  { icon: Users, title: 'Enfants', detail: 'Sophie & Thomas', accent: '#ec4899' },
  { icon: ScrollText, title: 'Donation', detail: 'Dernier vivant', accent: '#64748b' },
  { icon: TrendingUp, title: 'PEA', detail: '67 000 €', accent: '#22c55e' },
  { icon: Heart, title: 'Conjoint(e)', detail: 'Marie', accent: '#f43f5e' },
]

interface ChaosPos { l: number; t: number; rx: number; ry: number; rz: number; s: number }
const CHAOS: ChaosPos[] = [
  { l: 22, t: 30, rx: 6,   ry: -5,  rz: -10, s: 0.92 },
  { l: 68, t: 24, rx: -4,  ry: 6,   rz: 8,   s: 0.88 },
  { l: 38, t: 52, rx: 5,   ry: -6,  rz: -7,  s: 0.95 },
  { l: 72, t: 50, rx: -6,  ry: 4,   rz: 12,  s: 0.90 },
  { l: 24, t: 62, rx: 4,   ry: -3,  rz: -14, s: 0.88 },
  { l: 52, t: 36, rx: -6,  ry: 5,   rz: 8,   s: 0.93 },
  { l: 76, t: 62, rx: 5,   ry: -4,  rz: -9,  s: 0.86 },
  { l: 42, t: 72, rx: -4,  ry: 6,   rz: 10,  s: 0.90 },
  { l: 60, t: 58, rx: 4,   ry: -5,  rz: -8,  s: 0.88 },
]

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
      rz: ((a * 180 / Math.PI) - 90) * 0.08,
      s: 1,
    }
  })
}
const ORDER = computeArc(CARDS.length)

const LINKS: [number, number][] = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]]
const CHAOS_OFFSET = [14, -16, 12, -14, 18, -10, 15, -12]

const PROBLEMS = [
  { icon: Clock, text: 'Perte de temps' },
  { icon: Euro, text: 'Perte d\u2019argent' },
  { icon: Brain, text: 'Charge mentale' },
]

const FLOAT = CARDS.map((_, i) => ({
  xFreq: 0.5 + i * 0.08,
  yFreq: 0.4 + i * 0.1,
  xPhase: i * 1.7,
  yPhase: i * 2.3,
  rzFreq: 0.3 + i * 0.06,
  rzPhase: i * 1.1,
}))

function lerp(a: number, b: number, t: number) { return a + (b - a) * t }
function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}
function clamp01(v: number) { return Math.max(0, Math.min(1, v)) }

export default function Hero() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const [cardSize, setCardSize] = useState(120)
  const [time, setTime] = useState(0)
  const progressRef = useRef(0)

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth
      setCardSize(w < 640 ? 72 : w < 1024 ? 96 : 120)
    }
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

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

  useEffect(() => {
    let raf: number
    let prev = 0
    const animate = (now: number) => {
      if (now - prev > 50) {
        setTime(now * 0.001)
        prev = now
      }
      if (progressRef.current < 0.75) {
        raf = requestAnimationFrame(animate)
      }
    }
    raf = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(raf)
  }, [])

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (window.innerWidth < 768) return
    setMouse({
      x: (e.clientX / window.innerWidth - 0.5) * 2,
      y: (e.clientY / window.innerHeight - 0.5) * 2,
    })
  }, [])

  const ep = ease(progress)
  const chaosTextOp = clamp01(1 - progress * 3)
  const orderTextOp = clamp01((progress - 0.45) * 3.5)
  const problemOp  = clamp01(Math.min((progress - 0.05) * 6, (0.35 - progress) * 5))
  const ctaOp      = clamp01((progress - 0.65) * 4)
  const proofOp    = clamp01((progress - 0.78) * 5)

  function pos(i: number) {
    const c = CHAOS[i], o = ORDER[i]
    const f = FLOAT[i]
    const chaosWeight = 1 - ep
    const floatAmp = chaosWeight * 1.8
    const fx = Math.sin(time * f.xFreq + f.xPhase) * floatAmp
    const fy = Math.cos(time * f.yFreq + f.yPhase) * floatAmp
    const frz = Math.sin(time * f.rzFreq + f.rzPhase) * chaosWeight * 0.8
    return {
      l: lerp(c.l, o.l, ep) + fx,
      t: lerp(c.t, o.t, ep) + fy,
      rx: lerp(c.rx, 0, ep),
      ry: lerp(c.ry, 0, ep),
      rz: lerp(c.rz, o.rz, ep) + frz,
      s:  lerp(c.s, o.s, ep),
    }
  }

  const bgChaos = clamp01(1 - progress * 2.5)
  const bgOrder = clamp01((progress - 0.4) * 2)

  return (
    <section ref={sectionRef} style={{ height: '210vh' }}>
      <div
        className="sticky top-0 h-screen w-full overflow-hidden"
        onMouseMove={onMouseMove}
      >
        {/* Background */}
        <div
          className="absolute inset-0 transition-colors duration-700"
          style={{
            background: `
              radial-gradient(ellipse at 50% 30%, rgba(254,226,226,${bgChaos * 0.25}) 0%, transparent 70%),
              radial-gradient(ellipse at 50% 0%, rgba(255,251,235,${bgOrder * 0.4}) 0%, transparent 60%),
              #fafafa
            `,
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: 'radial-gradient(circle, #94a3b8 0.5px, transparent 0.5px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* SVG connection lines */}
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
            const stroke = lerp(0, 1, ep) > 0.5 ? '#fde68a' : '#e5e7eb'
            const dash = progress < 0.35 ? '2 2' : '0'
            const op = lerp(0.2, 0.45, ep)
            return (
              <path
                key={i}
                d={`M ${pa.l} ${pa.t} Q ${mx + offset} ${my + offset} ${pb.l} ${pb.t}`}
                fill="none"
                stroke={stroke}
                strokeWidth={0.2}
                strokeDasharray={dash}
                opacity={op}
              />
            )
          })}
        </svg>

        {/* 3D perspective container */}
        <div
          className="absolute inset-0 z-[2]"
          style={{ perspective: '1400px', perspectiveOrigin: '50% 50%' }}
        >
          <div
            className="w-full h-full relative"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${mouse.y * -1}deg) rotateY(${mouse.x * 1}deg)`,
              transition: 'transform 0.15s ease-out',
            }}
          >
            {CARDS.map((card, i) => {
              const p = pos(i)
              const op = lerp(0.7, 1, ep)
              const tz = lerp(-20, 0, ep)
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
                    className="w-full h-full rounded-2xl bg-white/90 backdrop-blur-sm border flex flex-col items-center justify-center gap-1.5 p-2.5 md:p-3.5"
                    style={{
                      borderColor: ep > 0.5 ? card.accent + '20' : '#f1f5f9',
                      boxShadow: ep > 0.5
                        ? `0 8px 32px -8px ${card.accent}18, 0 1px 4px rgba(0,0,0,0.04)`
                        : '0 2px 12px -4px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.03)',
                      transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
                    }}
                  >
                    <div
                      className="w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: card.accent + '0c' }}
                    >
                      <card.icon
                        size={16}
                        style={{ color: card.accent }}
                        strokeWidth={1.6}
                      />
                    </div>
                    <span className="text-[10px] md:text-[11px] font-semibold text-gray-800 text-center leading-tight">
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

        {/* Problem pills */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
          style={{ opacity: problemOp, transition: 'opacity 0.3s ease' }}
        >
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3 px-4">
            {PROBLEMS.map((pr, i) => (
              <div
                key={i}
                className="flex items-center gap-1.5 md:gap-2 px-3.5 md:px-5 py-2 md:py-2.5 rounded-full bg-white/80 backdrop-blur-sm border border-red-100/60 shadow-sm"
              >
                <pr.icon size={14} className="text-red-400" />
                <span className="text-[11px] md:text-[13px] font-medium text-red-500/80">
                  {pr.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* CHAOS TEXT */}
        <div
          className="absolute inset-x-0 top-[6%] md:top-[8%] text-center pointer-events-none z-20 px-6"
          style={{
            opacity: chaosTextOp,
            transform: `translateY(${progress * -30}px)`,
            transition: 'opacity 0.2s ease',
          }}
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-red-50/80 border border-red-100/60 text-[10px] md:text-[11px] font-semibold text-red-400 uppercase tracking-wider mb-4 md:mb-5">
            Sans organisation
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-[1.1]">
            Votre patrimoine.
            <br />
            <span className="text-red-400/80">Aujourd&rsquo;hui.</span>
          </h1>
          <p className="mt-2 md:mt-3 text-sm md:text-base text-gray-400 font-light max-w-md mx-auto">
            Perte de temps. Perte d&rsquo;argent. Charge mentale.
          </p>
        </div>

        {/* ORDER TEXT */}
        <div
          className="absolute inset-x-0 top-[5%] md:top-[7%] text-center z-20 px-6"
          style={{
            opacity: orderTextOp,
            transform: `translateY(${lerp(20, 0, clamp01((progress - 0.45) * 3))}px)`,
            pointerEvents: progress > 0.6 ? 'auto' : 'none',
            transition: 'opacity 0.2s ease',
          }}
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-brand-50 border border-brand-100 text-[10px] md:text-[11px] font-semibold text-brand-600 uppercase tracking-wider mb-4 md:mb-5">
            Avec SHOULD-R
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-[1.1]">
            Votre patrimoine.
            <br />
            <span className="text-gradient">Simplifié.</span>
          </h1>
          <p className="mt-2 md:mt-3 text-sm md:text-base text-gray-500 font-light max-w-xl mx-auto">
            Tout s&rsquo;organise. Tout s&rsquo;optimise.
            <br className="hidden sm:block" />
            Transmettre devient un plaisir.
          </p>

          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4 mt-6 md:mt-8"
            style={{ opacity: ctaOp, transform: `translateY(${lerp(10, 0, ctaOp)}px)` }}
          >
            <Link
              to="/app"
              className="group px-6 md:px-7 py-3 md:py-3.5 text-sm md:text-[15px] font-medium text-white bg-gray-900 rounded-full hover:bg-gray-800 transition-all duration-200 flex items-center gap-2 shadow-lg shadow-gray-900/10"
            >
              Commencer gratuitement
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href="#how-it-works"
              className="px-6 md:px-7 py-3 md:py-3.5 text-sm md:text-[15px] font-medium text-gray-400 hover:text-gray-900 transition-colors"
            >
              Comment ça marche
            </a>
          </div>

          {/* Social proof */}
          <div
            className="mt-8 md:mt-10 flex items-center justify-center gap-3"
            style={{ opacity: proofOp, transform: `translateY(${lerp(8, 0, proofOp)}px)` }}
          >
            <div className="flex -space-x-2">
              {['#d97706', '#ec4899', '#10b981', '#f59e0b'].map((c, i) => (
                <div
                  key={i}
                  className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-bold text-white"
                  style={{ backgroundColor: c, zIndex: 4 - i }}
                >
                  {['M', 'P', 'S', 'A'][i]}
                </div>
              ))}
            </div>
            <p className="text-[12px] md:text-[13px] text-gray-400 font-light">
              <span className="font-semibold text-gray-600">2 000+</span> familles nous font confiance
            </p>
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 z-20"
          style={{ opacity: clamp01(1 - progress * 5) }}
        >
          <span className="text-[10px] md:text-[11px] text-gray-300 font-medium tracking-wider uppercase">
            Scrollez
          </span>
          <div className="w-5 h-8 rounded-full border-2 border-gray-200 flex items-start justify-center p-1">
            <div className="w-1 h-1.5 rounded-full bg-gray-300 animate-bounce" />
          </div>
        </div>

        {/* Bottom gradient bridge to next section */}
        <div
          className="absolute bottom-0 left-0 right-0 h-24 z-[3] pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, transparent, #fafafa)',
            opacity: clamp01((progress - 0.7) * 5),
          }}
        />
      </div>
    </section>
  )
}
