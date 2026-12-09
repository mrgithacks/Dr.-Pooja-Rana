import { motion } from 'motion/react'
import { ArrowUpRight, FlaskConical, Microscope, Scale } from 'lucide-react'
import {
  DISCIPLINES,
  type DisciplineItem,
  type DisciplineTag,
} from '@/data/portfolioData'

const ICON_MAP: Record<DisciplineItem['icon'], typeof FlaskConical> = {
  FlaskConical,
  Microscope,
  Scale,
}

interface SpecialtiesSectionProps {
  onSelectTag: (tag: DisciplineTag) => void
}

export function SpecialtiesSection({ onSelectTag }: SpecialtiesSectionProps) {
  return (
    <section
      id="disciplines"
      className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black"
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        {DISCIPLINES.map((item, index) => {
          const IconComponent = ICON_MAP[item.icon]
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: index * 0.14, ease: 'easeOut' }}
              className="group border border-white/10 hover:border-white/30 bg-[#030303] p-6 sm:p-8 flex flex-col justify-between transition-colors duration-300"
            >
              <div>
                <div className="flex items-start justify-between mb-6">
                  <IconComponent
                    size={22}
                    strokeWidth={1.5}
                    className="text-white/55 group-hover:text-white transition-colors"
                  />
                  <span className="font-serif italic text-3xl leading-none text-white/15 group-hover:text-white/30 transition-colors select-none">
                    {item.code}
                  </span>
                </div>

                <h3 className="font-serif text-2xl text-white mb-2.5">{item.title}</h3>
                <p className="font-sans font-light text-[0.68rem] tracking-[0.16em] uppercase text-white/45 mb-4">
                  {item.coursework}
                </p>
                <p className="font-sans font-light text-[0.9rem] text-white/65 leading-[1.75] mb-6">
                  {item.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
                {item.focusTags.map((tag) => (
                  <button
                    key={tag.label}
                    type="button"
                    onClick={() => onSelectTag(tag)}
                    className="inline-flex items-center gap-1 font-sans font-light text-[0.64rem] tracking-[0.16em] uppercase text-white/55 hover:text-white border border-white/15 hover:border-white/45 px-2.5 py-1.5 transition-all"
                  >
                    <span>{tag.label}</span>
                    <ArrowUpRight size={10} />
                  </button>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
