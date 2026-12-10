import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, BookOpen, Check, ChevronDown, Copy } from 'lucide-react'
import {
  CONFERENCES,
  MAGAZINE_ARTICLES,
  PUBLICATIONS,
  PUBLICATION_METRICS,
  type PublicationCategory,
  type PublicationItem,
} from '@/data/portfolioData'
import { ChromatogramTrace } from '@/components/ChromatogramTrace'

const PUB_CATEGORIES: readonly PublicationCategory[] = [
  'All',
  'Food Forensics',
  'Trace Evidence',
  'Toxicology',
]

interface PublicationsSectionProps {
  activeCategory: PublicationCategory
  onCategoryChange: (category: PublicationCategory) => void
}

export function PublicationsSection({
  activeCategory,
  onCategoryChange,
}: PublicationsSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(PUBLICATIONS[0].id)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const items =
    activeCategory === 'All'
      ? PUBLICATIONS
      : PUBLICATIONS.filter((pub) => pub.category === activeCategory)

  const handleCopyCitation = async (pub: PublicationItem) => {
    const citation = `${pub.coAuthors} (${pub.year}). ${pub.title}. ${pub.journal}.`
    try {
      await navigator.clipboard.writeText(citation)
      setCopiedId(pub.id)
      window.setTimeout(() => setCopiedId((prev) => (prev === pub.id ? null : prev)), 2200)
    } catch {
      setCopiedId(pub.id)
    }
  }

  return (
    <section
      id="publications"
      className="relative overflow-hidden py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black"
    >
      <ChromatogramTrace className="absolute top-2 left-0 right-0 h-56 md:h-64" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 md:gap-8 mb-10 md:mb-14">
        <div>
          <p className="font-sans font-light text-xs tracking-[0.3em] uppercase text-white/50 mb-3 sm:mb-4">
            PEER-REVIEWED SCHOLARSHIP
          </p>
          <h2 className="font-serif italic text-3xl sm:text-4xl md:text-5xl tracking-[-0.01em] text-white mb-3">
            Selected Publications
          </h2>
          <p className="font-mono text-[0.68rem] tracking-[0.2em] uppercase text-white/40">
            Selected Works · Food Forensics · Pedology · Diatom Taxonomy · ICP-MS
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter publications by domain"
          className="flex flex-nowrap overflow-x-auto no-scrollbar gap-6 border-b border-white/10 -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap"
        >
          {PUB_CATEGORIES.map((cat) => {
            const active = activeCategory === cat
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onCategoryChange(cat)}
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

      {/* Scholarly Output Telemetry Row */}
      <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/15 border border-white/15 mb-10">
        {PUBLICATION_METRICS.map((metric) => (
          <div key={metric.label} className="bg-[#040404] p-5 sm:p-6">
            <span className="block font-serif italic text-3xl sm:text-4xl text-white mb-1">
              {metric.count}
            </span>
            <span className="block font-mono text-[0.62rem] tracking-[0.18em] uppercase text-white/55">
              {metric.label}
            </span>
          </div>
        ))}
      </div>

      <div className="relative z-10 border-t border-white/15">
        {items.map((pub, index) => {
          const isOpen = expandedId === pub.id
          const isCopied = copiedId === pub.id
          const scholarUrl = `https://scholar.google.com/scholar?q=${encodeURIComponent(
            `${pub.title} Pooja Rana`,
          )}`

          return (
            <motion.div
              key={pub.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: index * 0.06 }}
              className="relative border-b border-white/15"
            >
              {/* Active left accent bar */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ scaleY: isOpen ? 1 : 0, opacity: isOpen ? 1 : 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="absolute left-0 top-0 bottom-0 w-[2px] bg-white origin-top"
              />

              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setExpandedId(isOpen ? null : pub.id)}
                className="w-full py-6 sm:py-7 pl-4 sm:pl-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left group focus:outline-none"
              >
                <div className="flex flex-col md:flex-row md:items-baseline gap-2.5 md:gap-10 flex-1 md:pr-4">
                  <span className="font-mono font-light text-xs tracking-[0.22em] uppercase text-white/45 shrink-0 md:w-20">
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
                    <div className="pb-7 sm:pb-8 pl-4 sm:pl-5 md:pl-[140px] md:pr-6 max-w-4xl space-y-5">
                      <div className="flex items-center gap-2 text-[0.68rem] sm:text-xs tracking-[0.16em] sm:tracking-[0.2em] uppercase text-white/45">
                        <BookOpen size={14} strokeWidth={1.5} className="shrink-0" />
                        <span>
                          {pub.coAuthors} · {pub.category}
                        </span>
                      </div>

                      <p className="font-sans font-light text-sm md:text-[0.95rem] leading-[1.85] text-white/70">
                        {pub.abstract}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                        <div className="flex flex-wrap gap-2">
                          {pub.keywords.map((kw) => (
                            <span
                              key={kw}
                              className="font-mono text-[0.62rem] tracking-[0.18em] uppercase text-white/50 border border-white/15 px-2.5 py-1"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleCopyCitation(pub)}
                            className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 font-sans text-[0.68rem] tracking-[0.18em] uppercase text-white/80 hover:border-white hover:text-white transition-colors"
                          >
                            {isCopied ? <Check size={12} /> : <Copy size={12} />}
                            <span>{isCopied ? 'Copied APA ✓' : 'Copy Citation'}</span>
                          </button>

                          <a
                            href={scholarUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 font-sans text-[0.68rem] tracking-[0.18em] uppercase text-white/80 hover:bg-white hover:text-black transition-all"
                          >
                            <span>Locate Paper</span>
                            <ArrowUpRight size={12} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>

      {/* Conferences & Vigyaan Science Periodicals */}
      <div className="relative z-10 mt-12 grid grid-cols-1 lg:grid-cols-12 gap-px bg-white/15 border border-white/15">
        <div className="lg:col-span-7 bg-black p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-mono text-[0.68rem] tracking-[0.24em] uppercase text-white/55">
              SELECTED CONFERENCE PRESENTATIONS (2017–2024)
            </h3>
            <span className="font-mono text-[0.62rem] text-white/35">04</span>
          </div>
          <ul className="divide-y divide-white/10">
            {CONFERENCES.map((conf) => (
              <li key={conf.title} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[0.65rem] text-white/45 shrink-0">
                    {conf.year}
                  </span>
                  <p className="font-serif text-sm sm:text-base text-white/90 leading-snug">
                    {conf.title}
                  </p>
                </div>
                <p className="pl-11 font-sans font-light text-xs text-white/55 leading-relaxed">
                  {conf.venue}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 bg-[#040404] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-mono text-[0.68rem] tracking-[0.24em] uppercase text-white/55">
                MAGAZINE ARTICLES (UGC-LISTED)
              </h3>
              <span className="font-mono text-[0.62rem] text-white/35">VIGYAAN</span>
            </div>
            <ul className="space-y-4">
              {MAGAZINE_ARTICLES.map((art) => (
                <li key={art.title} className="border-l border-white/25 pl-4 space-y-1">
                  <span className="block font-mono text-[0.62rem] uppercase tracking-[0.18em] text-white/45">
                    {art.year}
                  </span>
                  <p className="font-serif italic text-base text-white/90 leading-snug">
                    “{art.title}”
                  </p>
                  <p className="font-sans font-light text-xs text-white/55">{art.journal}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/10 pt-4 font-mono text-[0.62rem] tracking-[0.18em] uppercase text-white/45 leading-relaxed">
            Additional record: 6 Book Chapters &amp; 1 Patent Filed (see Full CV Dossier)
          </div>
        </div>
      </div>
    </section>
  )
}
