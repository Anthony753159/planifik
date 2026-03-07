import { motion } from 'framer-motion'

const steps = [
  {
    num: '01',
    title: 'Glissez vos éléments',
    description: 'Ajoutez proches, professionnels, biens et protections sur le canvas par simple glisser-déposer.',
  },
  {
    num: '02',
    title: 'Connectez les liens',
    description: 'Reliez chaque personne à ses actifs et documents pour matérialiser les relations patrimoniales.',
  },
  {
    num: '03',
    title: 'Recevez des suggestions',
    description: 'PLANIFIK analyse votre schéma et propose des optimisations pour la transmission et la protection.',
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
            Trois étapes. C'est tout.
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-12 md:gap-16">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center"
            >
              <span className="inline-block text-5xl md:text-6xl font-bold text-gray-100 mb-6">
                {step.num}
              </span>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {step.title}
              </h3>
              <p className="text-[14px] text-gray-500 leading-relaxed font-light">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
