import { motion } from 'framer-motion'

const stats = [
  { value: '2 000+', label: 'Familles actives' },
  { value: '500M€', label: 'Patrimoine cartographié' },
  { value: '98%', label: 'Satisfaction client' },
  { value: '4.9/5', label: 'Note moyenne' },
]

export default function SocialProof() {
  return (
    <section className="py-12 bg-white border-y border-gray-100">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap justify-center gap-8 md:gap-16 lg:gap-20"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="text-center"
            >
              <p className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                {stat.value}
              </p>
              <p className="mt-1 text-[12px] text-gray-400 font-medium">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
