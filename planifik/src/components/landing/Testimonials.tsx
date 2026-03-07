import { motion } from 'framer-motion'

const testimonials = [
  {
    name: 'Marie D.',
    role: 'Mère de famille',
    content: 'PLANIFIK m\'a permis de voir clairement comment mon patrimoine serait réparti entre mes enfants. J\'ai pu ajuster mes assurances-vie en conséquence.',
    initials: 'MD',
  },
  {
    name: 'Pierre L.',
    role: 'Chef d\'entreprise',
    content: 'En 30 minutes, j\'avais une vue d\'ensemble de tout mon patrimoine. Mon notaire a trouvé le schéma très utile pour nos échanges.',
    initials: 'PL',
  },
  {
    name: 'Sophie M.',
    role: 'Conseillère patrimoniale',
    content: 'J\'utilise PLANIFIK avec tous mes clients. Le canvas rend les discussions patrimoniales concrètes et compréhensibles.',
    initials: 'SM',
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
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="p-7 rounded-2xl bg-[#fafafa] border border-gray-100"
            >
              <p className="text-[14px] text-gray-600 leading-relaxed font-light">
                "{t.content}"
              </p>
              <div className="flex items-center gap-3 mt-6 pt-5 border-t border-gray-100">
                <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 text-[11px] font-semibold">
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

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-16 flex flex-wrap justify-center gap-12 md:gap-20"
        >
          {[
            { value: '2 000+', label: 'Familles' },
            { value: '500M€+', label: 'Patrimoine cartographié' },
            { value: '98%', label: 'Satisfaction' },
            { value: '4.9/5', label: 'Note moyenne' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="mt-1 text-[12px] text-gray-400">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
