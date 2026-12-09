import { motion } from 'motion/react'
import { FlaskConical, Microscope, Scale } from 'lucide-react'
import { DISCIPLINES, type DisciplineItem } from '@/data/portfolioData'

const ICON_MAP: Record<DisciplineItem['icon'], typeof FlaskConical> = {
  FlaskConical,
  Microscope,
  Scale,
}

export function SpecialtiesSection() {
  return (
    <section
      id="disciplines"
      className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 border-t border-white/10 bg-black"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6 }}
        className="mb-10 md:mb-14"
      >
        <p className="font-sans font-light text-xs tracking-[0.3em] uppercase text-white/50 mb-3 sm:mb-4">
          WHAT SHE ADVANCES
        </p>
        <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl tracking-[-0.01em] text-white">
          Core Forensic <span className="italic">Disciplines</span>
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
        {DISCIPLINES.map((item, index) => {
          const IconComponent = ICON_MAP[item.icon]
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: index * 0.15, ease: 'easeOut' }}
              className="flex flex-col"
            >
              <IconComponent size={20} strokeWidth={1.5} className="text-white/40 mb-4 sm:mb-5" />
              <h3 className="font-serif text-2xl text-white mb-3">{item.title}</h3>
              <p className="font-sans font-light text-[0.9rem] text-white/60 leading-[1.7] md:max-w-[300px] mb-5 sm:mb-6">
                {item.description}
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 pt-4 border-t border-white/10 md:max-w-[300px]">
                {item.focusTags.map((tag) => (
                  <span
                    key={tag}
                    className="font-sans font-light text-[0.65rem] tracking-[0.18em] uppercase text-white/45"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
