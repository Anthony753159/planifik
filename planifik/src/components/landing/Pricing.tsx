import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'

const plans = [
  {
    name: 'Essentiel',
    price: 'Gratuit',
    period: '',
    description: 'Découvrez et cartographiez votre patrimoine.',
    features: [
      'Canvas interactif',
      'Jusqu\'à 10 éléments',
      '3 contacts max',
      'Export image',
    ],
    cta: 'Commencer',
    highlighted: false,
  },
  {
    name: 'Famille',
    price: '19€',
    period: '/mois',
    description: 'Gestion complète avec suggestions personnalisées.',
    features: [
      'Éléments illimités',
      'Contacts illimités',
      'Suggestions d\'optimisation',
      'Export PDF',
      'Scénarios de transmission',
      'Support prioritaire',
    ],
    cta: 'Essai gratuit 14 jours',
    highlighted: true,
  },
  {
    name: 'Conseiller',
    price: '49€',
    period: '/mois',
    description: 'Pour les professionnels du patrimoine.',
    features: [
      'Tout dans Famille',
      'Multi-dossiers clients',
      'Marque blanche',
      'API & intégrations',
      'Rapports avancés',
      'Accompagnement dédié',
    ],
    cta: 'Nous contacter',
    highlighted: false,
  },
]

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 bg-[#fafafa]">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <p className="text-[13px] font-medium text-brand-600 tracking-wide mb-3">
            Tarifs
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            Simple et transparent
          </h2>
          <p className="mt-4 text-base text-gray-500 max-w-md mx-auto font-light">
            Changez ou annulez à tout moment, sans engagement.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-5">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className={`relative rounded-2xl p-7 transition-all ${
                plan.highlighted
                  ? 'bg-gray-900 text-white shadow-xl shadow-gray-900/10'
                  : 'bg-white border border-gray-200'
              }`}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-brand-600 text-white text-[11px] font-medium rounded-full">
                  Populaire
                </span>
              )}

              <h3 className={`text-[15px] font-semibold ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>
                {plan.name}
              </h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className={`text-3xl font-bold ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>
                  {plan.price}
                </span>
                {plan.period && (
                  <span className={`text-sm ${plan.highlighted ? 'text-gray-400' : 'text-gray-400'}`}>
                    {plan.period}
                  </span>
                )}
              </div>
              <p className={`mt-2 text-[13px] ${plan.highlighted ? 'text-gray-400' : 'text-gray-500'}`}>
                {plan.description}
              </p>

              <ul className="mt-6 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check
                      size={15}
                      className={`mt-0.5 flex-shrink-0 ${plan.highlighted ? 'text-brand-400' : 'text-brand-600'}`}
                    />
                    <span className={`text-[13px] ${plan.highlighted ? 'text-gray-300' : 'text-gray-600'}`}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                to="/app"
                className={`mt-7 block w-full py-2.5 rounded-full text-center text-[13px] font-medium transition-colors ${
                  plan.highlighted
                    ? 'bg-white text-gray-900 hover:bg-gray-100'
                    : 'bg-gray-900 text-white hover:bg-gray-800'
                }`}
              >
                {plan.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
