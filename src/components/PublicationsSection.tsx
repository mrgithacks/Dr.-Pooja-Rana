import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, BookOpen } from 'lucide-react'
import { PUBLICATIONS } from '@/data/portfolioData'

const PUB_CATEGORIES = ['All', 'Toxicology', 'Trace Evidence', 'Analytical Chemistry'] as const

export function PublicationsSection() {
  const [filter, setFilter] = useState<(typeof PUB_CATEGORIES)[number]>('All')
  const [expandedId, setExpandedId] = useState<string | null>(PUBLICATIONS[0].id)

  const items =
    filter === 'All'
      ? PUBLICATIONS
      : PUBLICATIONS.filter((pub) => pub.category === filter)

  return (
    <section
      id="publications"
      className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black border-t border-white/10"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 md:gap-8 mb-10 md:mb-14">
        <div>
          <p className="font-sans font-light text-xs tracking-[0.3em] uppercase text-white/50 mb-3 sm:mb-4">
            PEER-REVIEWED SCHOLARSHIP
          </p>
          <h2 className="font-serif italic text-3xl sm:text-4xl md:text-5xl tracking-[-0.01em] text-white">
            Selected Publications
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter publications by domain"
          className="flex flex-nowrap overflow-x-auto no-scrollbar gap-6 border-b border-white/10 -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap"
        >
          {PUB_CATEGORIES.map((cat) => {
            const active = filter === cat
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setFilter(cat)}
                className={`relative shrink-0 whitespace-nowrap pb-3 pt-1 font-sans text-[0.72rem] tracking-[0.16em] uppercase transition-colors ${
                  active ? 'text-white' : 'text-white/45 hover:text-white/80'
                }`}
              >
                {cat}
                {active && (
                  <motion.span
                    layoutId="pubCategoryLine"
                    className="absolute left-0 right-0 bottom-0 h-[1px] bg-white"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="border-t border-white/15">
        {items.map((pub, index) => {
          const isOpen = expandedId === pub.id
          return (
            <motion.div
              key={pub.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: index * 0.06 }}
              className="border-b border-white/15"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setExpandedId(isOpen ? null : pub.id)}
                className="w-full py-6 sm:py-7 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left group focus:outline-none"
              >
                <div className="flex flex-col md:flex-row md:items-baseline gap-2.5 md:gap-10 flex-1 md:pr-4">
                  <span className="font-sans font-light text-xs tracking-[0.25em] uppercase text-white/40 shrink-0 md:w-20">
                    {pub.year}
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-[1.05rem] sm:text-lg md:text-xl text-white/90 group-hover:text-white transition-colors leading-snug">
                      {pub.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1 text-[0.68rem] sm:text-[0.72rem] tracking-[0.12em] sm:tracking-[0.14em] uppercase text-white/45 font-sans font-light">
                      <span>{pub.journal}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pub.modality}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-3 pt-1 md:pt-0 shrink-0">
                  <span className="font-sans text-[0.68rem] tracking-[0.2em] uppercase text-white/45 group-hover:text-white transition-colors">
                    {isOpen ? 'Close Abstract' : 'Read Abstract'}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.25 }}
                    className="text-white/50 group-hover:text-white"
                  >
                    <ChevronDown size={16} />
                  </motion.span>
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
                    className="overflow-hidden"
                  >
                    <div className="pb-7 sm:pb-8 md:pl-[120px] md:pr-6 max-w-4xl">
                      <div className="flex items-center gap-2 text-[0.68rem] sm:text-xs tracking-[0.16em] sm:tracking-[0.2em] uppercase text-white/45 mb-3">
                        <BookOpen size={14} strokeWidth={1.5} className="shrink-0" />
                        <span>
                          {pub.coAuthors} · {pub.category}
                        </span>
                      </div>
                      <p className="font-sans font-light text-sm md:text-[0.95rem] leading-[1.85] text-white/70">
                        {pub.abstract}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
