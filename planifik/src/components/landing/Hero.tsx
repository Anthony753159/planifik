import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

export default function Hero() {
  return (
    <section className="pt-32 pb-24 bg-white">
      <div className="max-w-5xl mx-auto px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-[13px] font-medium text-brand-600 tracking-wide mb-6"
        >
          Gestion patrimoniale visuelle
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="text-5xl md:text-7xl font-bold tracking-tight text-gray-900 leading-[1.08]"
        >
          Votre patrimoine.
          <br />
          <span className="text-gradient">Simplifié.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-6 text-lg md:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed font-light"
        >
          Cartographiez vos contacts, vos biens et vos protections sur un canvas
          interactif. Préparez sereinement la transmission à vos proches.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            to="/app"
            className="group px-7 py-3.5 text-[15px] font-medium text-white bg-brand-600 rounded-full hover:bg-brand-700 transition-colors flex items-center gap-2"
          >
            Commencer
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <a
            href="#how-it-works"
            className="px-7 py-3.5 text-[15px] font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            En savoir plus
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-20 relative max-w-4xl mx-auto"
        >
          <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-2xl shadow-gray-200/50 bg-white p-1">
            <div className="rounded-xl bg-[#fafafa] p-8 min-h-[380px] flex items-center justify-center">
              <svg viewBox="0 0 800 380" className="w-full h-auto">
                {Array.from({ length: 20 }).map((_, i) =>
                  Array.from({ length: 10 }).map((_, j) => (
                    <circle
                      key={`${i}-${j}`}
                      cx={i * 42 + 10}
                      cy={j * 40 + 10}
                      r="1"
                      fill="#e5e7eb"
                    />
                  ))
                )}

                <line x1="400" y1="105" x2="210" y2="215" stroke="#c7d2fe" strokeWidth="1.5" strokeDasharray="5 4" />
                <line x1="400" y1="105" x2="590" y2="215" stroke="#a7f3d0" strokeWidth="1.5" strokeDasharray="5 4" />
                <line x1="400" y1="105" x2="400" y2="270" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="5 4" />
                <line x1="210" y1="215" x2="110" y2="310" stroke="#c7d2fe" strokeWidth="1" strokeDasharray="4 3" />
                <line x1="590" y1="215" x2="690" y2="310" stroke="#a7f3d0" strokeWidth="1" strokeDasharray="4 3" />

                <g>
                  <rect x="335" y="55" width="130" height="100" rx="14" fill="white" stroke="#e0e7ff" strokeWidth="1.5" />
                  <circle cx="400" cy="86" r="14" fill="#eef2ff" />
                  <text x="400" y="91" textAnchor="middle" fill="#6366f1" fontSize="13">👤</text>
                  <text x="400" y="118" textAnchor="middle" fill="#1d1d1f" fontSize="12" fontWeight="600">Moi</text>
                  <text x="400" y="136" textAnchor="middle" fill="#9ca3af" fontSize="10">Titulaire</text>
                </g>

                <g>
                  <rect x="145" y="185" width="130" height="80" rx="14" fill="white" stroke="#e0e7ff" strokeWidth="1.5" />
                  <text x="210" y="222" textAnchor="middle" fill="#818cf8" fontSize="12">💜</text>
                  <text x="210" y="245" textAnchor="middle" fill="#1d1d1f" fontSize="11" fontWeight="600">Conjoint(e)</text>
                </g>

                <g>
                  <rect x="525" y="185" width="130" height="80" rx="14" fill="white" stroke="#a7f3d0" strokeWidth="1.5" />
                  <text x="590" y="222" textAnchor="middle" fill="#10b981" fontSize="12">🏠</text>
                  <text x="590" y="245" textAnchor="middle" fill="#1d1d1f" fontSize="11" fontWeight="600">Résidence</text>
                </g>

                <g>
                  <rect x="335" y="245" width="130" height="70" rx="14" fill="white" stroke="#fde68a" strokeWidth="1.5" />
                  <text x="400" y="278" textAnchor="middle" fill="#f59e0b" fontSize="12">🛡️</text>
                  <text x="400" y="298" textAnchor="middle" fill="#1d1d1f" fontSize="11" fontWeight="600">Assurance vie</text>
                </g>

                <g>
                  <rect x="50" y="285" width="120" height="55" rx="12" fill="white" stroke="#e0e7ff" strokeWidth="1" />
                  <text x="110" y="312" textAnchor="middle" fill="#818cf8" fontSize="11">👧</text>
                  <text x="110" y="330" textAnchor="middle" fill="#1d1d1f" fontSize="10" fontWeight="500">Enfant</text>
                </g>

                <g>
                  <rect x="630" y="285" width="120" height="55" rx="12" fill="white" stroke="#a7f3d0" strokeWidth="1" />
                  <text x="690" y="312" textAnchor="middle" fill="#10b981" fontSize="11">🏦</text>
                  <text x="690" y="330" textAnchor="middle" fill="#1d1d1f" fontSize="10" fontWeight="500">Épargne</text>
                </g>
              </svg>
            </div>
          </div>
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 px-5 py-2 rounded-full bg-white border border-gray-200 shadow-lg shadow-gray-100">
            <p className="text-xs text-gray-400 font-medium">Canvas interactif PLANIFIK</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
