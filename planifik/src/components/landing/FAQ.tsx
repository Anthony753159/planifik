import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

const faqs = [
  {
    q: 'SHOULD-R remplace-t-il un notaire ou un conseiller patrimonial ?',
    a: 'Non. SHOULD-R est un outil de visualisation et de préparation. Il vous aide à structurer votre patrimoine pour que vos échanges avec les professionnels soient plus efficaces et productifs.',
  },
  {
    q: 'Mes données patrimoniales sont-elles en sécurité ?',
    a: 'Absolument. Toutes vos données sont chiffrées (AES-256), hébergées en France et conformes au RGPD. Aucun tiers n\'a accès à vos informations.',
  },
  {
    q: 'Comment fonctionne le calcul des droits de succession ?',
    a: 'SHOULD-R applique les barèmes fiscaux français en vigueur : abattements par lien de parenté, tranches progressives et cas particuliers (assurance-vie, donation au dernier vivant, etc.).',
  },
  {
    q: 'Puis-je partager mon schéma avec mon notaire ?',
    a: 'Oui, vous pouvez exporter votre canvas en PDF ou en image haute résolution pour le partager facilement avec n\'importe quel professionnel.',
  },
  {
    q: 'Le plan gratuit est-il vraiment gratuit ?',
    a: 'Oui, le plan Essentiel est gratuit sans limite de temps. Il permet de cartographier jusqu\'à 10 éléments et 3 contacts. Aucune carte bancaire n\'est requise.',
  },
  {
    q: 'Est-ce que SHOULD-R gère les régimes matrimoniaux ?',
    a: 'Oui. Vous pouvez préciser le régime de propriété (pleine propriété, copropriété, indivision, usufruit, nue-propriété) et la quotité détenue pour chaque bien.',
  },
]

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null)

  return (
    <section className="py-24 bg-white">
      <div className="max-w-3xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <p className="text-[13px] font-medium text-brand-600 tracking-wide mb-3">
            FAQ
          </p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            Questions fréquentes
          </h2>
        </motion.div>

        <div className="divide-y divide-gray-100">
          {faqs.map((faq, i) => {
            const isOpen = open === i
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.04 }}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center justify-between py-5 text-left gap-4 group"
                >
                  <span className="text-[14px] md:text-[15px] font-medium text-gray-900 group-hover:text-brand-600 transition-colors">
                    {faq.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`flex-shrink-0 text-gray-300 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                <div
                  className="overflow-hidden transition-all duration-300"
                  style={{ maxHeight: isOpen ? '200px' : '0px', opacity: isOpen ? 1 : 0 }}
                >
                  <p className="pb-5 text-[13px] md:text-[14px] text-gray-500 leading-relaxed font-light pr-8">
                    {faq.a}
                  </p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
