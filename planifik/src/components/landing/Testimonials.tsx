import { motion } from 'framer-motion'
import { Star } from 'lucide-react'

const testimonials = [
  {
    name: 'Marie D.',
    role: 'Mère de famille',
    content: 'SHOULD-R m\'a permis de voir clairement comment mon patrimoine serait réparti entre mes enfants. J\'ai ajusté mes assurances-vie et économisé 12 000 € de droits de succession.',
    initials: 'MD',
    color: '#d97706',
  },
  {
    name: 'Pierre L.',
    role: 'Chef d\'entreprise',
    content: 'En 30 minutes, j\'avais une vue d\'ensemble complète de mon patrimoine. Mon notaire a trouvé le schéma très utile — on a gagné deux rendez-vous.',
    initials: 'PL',
    color: '#10b981',
  },
  {
    name: 'Sophie M.',
    role: 'Conseillère patrimoniale',
    content: 'J\'utilise SHOULD-R avec tous mes clients. Le canvas rend les discussions patrimoniales concrètes et visuelles. C\'est devenu indispensable.',
    initials: 'SM',
    color: '#f59e0b',
  },
  {
    name: 'Jean-Marc R.',
    role: 'Retraité',
    content: 'Grâce aux suggestions d\'optimisation, j\'ai pu anticiper la transmission de mes biens immobiliers à mes petits-enfants avec une fiscalité allégée.',
    initials: 'JR',
    color: '#ec4899',
  },
]

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-24 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <p className="text-[13px] font-medium text-brand-600 tracking-wide mb-3">
            Témoignages
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            Ils nous font confiance
          </h2>
          <p className="mt-4 text-base text-gray-500 max-w-md mx-auto font-light">
            Découvrez comment SHOULD-R a simplifié leur gestion patrimoniale.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-5">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="p-7 rounded-2xl bg-[#fafafa] border border-gray-100 hover:border-gray-200 transition-colors"
            >
              <div className="flex gap-1 mb-4">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} size={13} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-[14px] text-gray-600 leading-relaxed font-light">
                &ldquo;{t.content}&rdquo;
              </p>
              <div className="flex items-center gap-3 mt-6 pt-5 border-t border-gray-100">
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
                  style={{ backgroundColor: t.color }}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-gray-900">{t.name}</p>
                  <p className="text-[11px] text-gray-400">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
