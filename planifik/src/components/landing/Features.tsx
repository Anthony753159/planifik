import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  GitBranch,
  Sparkles,
  ShieldCheck,
  Users,
  FileText,
} from 'lucide-react'

const features = [
  {
    icon: LayoutDashboard,
    title: 'Canvas visuel',
    description: 'Glissez-déposez vos contacts et actifs sur un canevas intuitif pour une vue d\'ensemble immédiate.',
  },
  {
    icon: GitBranch,
    title: 'Liens de transmission',
    description: 'Connectez chaque personne à ses biens pour visualiser les flux de transmission en un coup d\'œil.',
  },
  {
    icon: Sparkles,
    title: 'Suggestions intelligentes',
    description: 'Recevez des recommandations d\'optimisation patrimoniale adaptées à votre situation.',
  },
  {
    icon: ShieldCheck,
    title: 'Protection & sécurité',
    description: 'Centralisez testaments, mandats de protection et directives anticipées en un seul endroit.',
  },
  {
    icon: Users,
    title: 'Écosystème complet',
    description: 'Proches, professionnels, organismes : gardez trace de tous les interlocuteurs de votre patrimoine.',
  },
  {
    icon: FileText,
    title: 'Export professionnel',
    description: 'Générez des rapports clairs à partager avec votre notaire ou conseiller patrimonial.',
  },
]

export default function Features() {
  return (
    <section id="features" className="py-24 bg-[#fafafa]">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <p className="text-[13px] font-medium text-brand-600 tracking-wide mb-3">
            Fonctionnalités
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            Tout ce dont vous avez besoin
          </h2>
          <p className="mt-4 text-base text-gray-500 max-w-lg mx-auto font-light">
            Des outils simples et puissants pour organiser, protéger et transmettre.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="group p-7 rounded-2xl bg-white border border-gray-100 hover:shadow-lg hover:shadow-gray-100 transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center mb-5">
                <feature.icon size={20} className="text-brand-600" />
              </div>
              <h3 className="text-[15px] font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-[13px] text-gray-500 leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
