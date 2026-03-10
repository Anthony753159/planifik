import { motion } from 'framer-motion'
import { MousePointerClick, GitBranch, Sparkles } from 'lucide-react'

const steps = [
  {
    icon: MousePointerClick,
    num: '01',
    title: 'Glissez vos éléments',
    description: 'Ajoutez proches, professionnels, biens et protections sur le canvas par simple glisser-déposer.',
    color: '#d97706',
  },
  {
    icon: GitBranch,
    num: '02',
    title: 'Connectez les liens',
    description: 'Reliez chaque personne à ses actifs et documents pour matérialiser les relations patrimoniales.',
    color: '#10b981',
  },
  {
    icon: Sparkles,
    num: '03',
    title: 'Recevez des suggestions',
    description: 'SHOULD-R analyse votre schéma et propose des optimisations fiscales, successorales et de protection.',
    color: '#f59e0b',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-20"
        >
          <p className="text-[13px] font-medium text-brand-600 tracking-wide mb-3">
            Comment ça marche
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            Trois étapes. C&rsquo;est tout.
          </h2>
          <p className="mt-4 text-base text-gray-500 max-w-md mx-auto font-light">
            De la cartographie à l&rsquo;optimisation, en quelques minutes.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center group"
            >
              <div className="relative mx-auto mb-6">
                <div
                  className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                  style={{ backgroundColor: step.color + '0c' }}
                >
                  <step.icon size={24} style={{ color: step.color }} strokeWidth={1.5} />
                </div>
                <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-gray-900 text-white text-[11px] font-bold flex items-center justify-center"
                  style={{ right: 'calc(50% - 40px)' }}
                >
                  {step.num}
                </span>
              </div>

              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-[calc(50%+40px)] w-[calc(100%-80px)] border-t border-dashed border-gray-200" />
              )}

              <h3 className="text-base font-semibold text-gray-900 mb-2">
                {step.title}
              </h3>
              <p className="text-[13px] text-gray-500 leading-relaxed font-light max-w-xs mx-auto">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
