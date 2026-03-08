import { motion } from 'framer-motion'
import { ShieldCheck, Lock, Server, FileCheck } from 'lucide-react'

const badges = [
  {
    icon: Lock,
    title: 'Chiffrement AES-256',
    description: 'Vos données sont chiffrées de bout en bout, au repos comme en transit.',
  },
  {
    icon: ShieldCheck,
    title: 'Conforme RGPD',
    description: 'Hébergement en France. Vos données ne sont jamais revendues.',
  },
  {
    icon: Server,
    title: 'Hébergement souverain',
    description: 'Infrastructure hébergée sur des serveurs français certifiés.',
  },
  {
    icon: FileCheck,
    title: 'Aucun accès tiers',
    description: 'Seul vous avez accès à vos données patrimoniales. Jamais aucun tiers.',
  },
]

export default function Trust() {
  return (
    <section className="py-20 bg-[#fafafa]">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <p className="text-[13px] font-medium text-brand-600 tracking-wide mb-3">
            Sécurité & Confiance
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            Vos données, notre priorité
          </h2>
          <p className="mt-4 text-base text-gray-500 max-w-lg mx-auto font-light">
            La sécurité de vos informations patrimoniales n&rsquo;est pas une option.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {badges.map((badge, i) => (
            <motion.div
              key={badge.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="p-6 rounded-2xl bg-white border border-gray-100 text-center"
            >
              <div className="w-11 h-11 rounded-xl bg-brand-50 flex items-center justify-center mx-auto mb-4">
                <badge.icon size={20} className="text-brand-600" />
              </div>
              <h3 className="text-[14px] font-semibold text-gray-900 mb-1.5">
                {badge.title}
              </h3>
              <p className="text-[12px] text-gray-400 leading-relaxed">
                {badge.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
