import { motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { HERO_IMAGE } from '@/data/portfolioData'
import { useLenis } from '@/context/LenisContext'
import { Magnetic } from '@/components/Magnetic'

export function HeroSection() {
  const { scrollTo } = useLenis()
  const headlineLines = ['Evidence', 'That Speaks', 'Truth.']

  return (
    <section
      id="top"
      className="relative w-full h-[100svh] min-h-[580px] overflow-hidden bg-black"
    >
      <div className="absolute inset-0">
        <img
          src={HERO_IMAGE}
          alt="Dr. Pooja Rana — Editorial portrait with dramatic window light in forensic laboratory"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-[58%_18%] md:object-center grayscale contrast-110"
        />
      </div>

      {/* Gradient fade bottom */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.38) 42%, transparent 72%)',
        }}
      />

      {/* Gradient fade top for nav */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, transparent 32%)',
        }}
      />

      <div className="relative z-10 h-full flex flex-col justify-end pb-20 sm:pb-16 px-5 sm:px-8 md:px-16">
        <div className="max-w-[780px]">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="font-sans font-light text-[0.65rem] sm:text-xs tracking-[0.22em] sm:tracking-[0.3em] uppercase text-white/75 mb-3 sm:mb-4 leading-relaxed"
          >
            ASSISTANT PROFESSOR · PH.D., UGC-NET, JRF/SRF (FORENSIC SCIENCE)
          </motion.p>

          <h1
            className="font-serif italic text-white tracking-[-0.02em] leading-[0.94]"
            style={{ fontSize: 'clamp(2.55rem, 8.8vw, 7.6rem)' }}
          >
            {headlineLines.map((line, idx) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.8,
                    delay: 0.25 + idx * 0.12,
                    ease: [0.25, 0.46, 0.45, 0.94],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.75, ease: 'easeOut' }}
            className="mt-5 sm:mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-6 text-[0.68rem] sm:text-xs tracking-[0.16em] sm:tracking-[0.2em] uppercase text-white/60"
          >
            <span>Dr. Pooja Rana</span>
            <span className="h-[1px] w-6 sm:w-8 bg-white/30" aria-hidden="true" />
            <span>Forensic Chemistry · Toxicology · Food Forensics · ICP-MS</span>
          </motion.div>
        </div>
      </div>

      {/* Centered bottom scroll cue so bottom-right Netlify badge never overlaps it */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20">
        <Magnetic strength={2.5}>
          <a
            href="#research"
            onClick={(e) => {
              e.preventDefault()
              scrollTo('#research', { offset: 0 })
            }}
            className="px-4 py-2 flex items-center gap-2.5 text-white/60 hover:text-white transition-colors whitespace-nowrap"
            aria-label="Scroll to selected research"
          >
            <span className="font-sans font-light text-[0.62rem] sm:text-[0.68rem] tracking-[0.24em] uppercase">
              Scroll to explore
            </span>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChevronDown size={16} />
            </motion.div>
          </a>
        </Magnetic>
      </div>
    </section>
  )
}
