import { motion } from 'motion/react'
import { ENDORSEMENTS } from '@/data/portfolioData'

export function TestimonialsSection() {
  return (
    <section className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 border-t border-white/10 bg-black">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.65 }}
        className="font-serif italic text-3xl sm:text-4xl text-white mb-10 sm:mb-14 md:mb-16"
      >
        Academic Perspectives
      </motion.h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
        {ENDORSEMENTS.map((item, index) => (
          <motion.blockquote
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, delay: index * 0.2 }}
            className="flex flex-col"
          >
            <span
              aria-hidden="true"
              className="font-serif text-6xl text-white/15 leading-none mb-4 select-none"
            >
              “
            </span>
            <p className="font-serif italic text-[1.08rem] leading-[1.8] text-white/80 mb-6">
              {item.quote}
            </p>
            <footer className="font-sans font-light text-xs tracking-[0.15em] uppercase text-white/40 mt-auto">
              {item.attribution}
            </footer>
          </motion.blockquote>
        ))}
      </div>
    </section>
  )
}
