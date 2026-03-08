import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

export default function CTA() {
  return (
    <section className="py-24 bg-gray-900">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
            Prenez le contrôle de
            <br />
            votre patrimoine — maintenant
          </h2>
          <p className="mt-5 text-base text-gray-400 font-light max-w-md mx-auto">
            Gratuit pour commencer. Aucune carte bancaire requise.
            <br />
            Rejoignez les 2 000+ familles qui planifient sereinement.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/app"
              className="group px-7 py-3.5 text-[15px] font-medium text-gray-900 bg-white rounded-full hover:bg-gray-100 transition-colors flex items-center gap-2"
            >
              Commencer gratuitement
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href="#pricing"
              className="px-7 py-3.5 text-[15px] font-medium text-gray-400 hover:text-white transition-colors"
            >
              Voir les tarifs
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
