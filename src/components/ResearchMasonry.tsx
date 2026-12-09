import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import {
  RESEARCH_PLATES,
  type ResearchCategory,
  type ResearchPlate,
} from '@/data/portfolioData'

const CATEGORIES: readonly ResearchCategory[] = [
  'All',
  'Toxicology',
  'Trace Evidence',
  'Analytical Chemistry',
  'Academic Practice',
]

interface ResearchMasonryProps {
  activeCategory: ResearchCategory
  onCategoryChange: (category: ResearchCategory) => void
  onSelectPlate: (plate: ResearchPlate) => void
}

export function ResearchMasonry({
  activeCategory,
  onCategoryChange,
  onSelectPlate,
}: ResearchMasonryProps) {
  const filteredPlates =
    activeCategory === 'All'
      ? RESEARCH_PLATES
      : RESEARCH_PLATES.filter((plate) => plate.category === activeCategory)

  return (
    <section id="research" className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 md:gap-8 mb-10 md:mb-12">
        <div>
          <p className="font-sans font-light text-[0.7rem] sm:text-xs tracking-[0.25em] sm:tracking-[0.3em] uppercase text-white/50 mb-3 sm:mb-4">
            SELECTED RESEARCH &amp; PLATES
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl tracking-[-0.01em] text-white">
            Monographs in <span className="italic">Light &amp; Trace</span>
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter research plates by category"
          className="flex flex-nowrap overflow-x-auto no-scrollbar gap-6 border-b border-white/10 -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => onCategoryChange(category)}
                className={`relative shrink-0 whitespace-nowrap pb-3 pt-1 font-sans text-[0.72rem] tracking-[0.16em] uppercase transition-colors ${
                  isActive ? 'text-white' : 'text-white/45 hover:text-white/80'
                }`}
              >
                {category}
                {isActive && (
                  <motion.span
                    layoutId="researchCategoryIndicator"
                    className="absolute left-0 right-0 bottom-0 h-[1px] bg-white"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="columns-1 sm:columns-2 lg:columns-3 gap-3">
        {filteredPlates.map((plate, index) => (
          <motion.article
            key={`${activeCategory}-${plate.id}`}
            initial={{ opacity: 0.85, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{
              duration: 0.4,
              delay: (index % 3) * 0.04,
              ease: 'easeOut',
            }}
            className="group relative break-inside-avoid mb-3 overflow-hidden cursor-pointer bg-neutral-950 border border-white/10"
            data-cursor="inspect"
          >
            <button
              type="button"
              onClick={() => onSelectPlate(plate)}
              className="block w-full text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-white"
            >
              <div className="relative overflow-hidden">
                <img
                  src={plate.image}
                  alt={plate.alt}
                  loading="eager"
                  fetchPriority={index < 4 ? 'high' : 'auto'}
                  decoding="async"
                  className="w-full h-auto block object-cover grayscale contrast-110 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent opacity-75 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-4 translate-y-1 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 transition-all duration-300">
                  <div>
                    <p className="font-sans font-light text-[0.65rem] tracking-[0.26em] uppercase text-white/60 mb-1">
                      {plate.plateNumber} · {plate.category}
                    </p>
                    <h3 className="font-serif italic text-base sm:text-lg text-white leading-snug">
                      {plate.title}
                    </h3>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 font-sans text-[0.68rem] tracking-[0.18em] uppercase text-white/85">
                    Inspect
                    <ArrowUpRight size={14} />
                  </span>
                </div>
              </div>
            </button>
          </motion.article>
        ))}
      </div>
    </section>
  )
}
