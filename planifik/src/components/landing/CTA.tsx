import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

export default function CTA() {
  return (
    <section className="py-24 bg-[#fafafa]">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">
            Prenez le contrôle
            <br />
            de votre patrimoine
          </h2>
          <p className="mt-5 text-base text-gray-500 font-light max-w-md mx-auto">
            Rejoignez les familles qui utilisent PLANIFIK pour visualiser,
            protéger et transmettre ce qui compte.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/app"
              className="group px-7 py-3.5 text-[15px] font-medium text-white bg-gray-900 rounded-full hover:bg-gray-800 transition-colors flex items-center gap-2"
            >
              Accéder au canvas
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
