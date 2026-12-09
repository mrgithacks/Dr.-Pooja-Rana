import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { HERO_IMAGE } from '@/data/portfolioData'

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  const imageScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.18])
  const imageY = useTransform(scrollYProgress, [0, 1], ['-2%', '8%'])
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  const headlineLines = ['Evidence', 'That Speaks', 'Truth.']

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative w-full h-[100svh] min-h-[580px] overflow-hidden bg-black"
    >
      <motion.div
        style={{ scale: imageScale, y: imageY }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={HERO_IMAGE}
          alt="Dr. Pooja Rana — Editorial portrait with dramatic window light in forensic laboratory"
          className="w-full h-full object-cover object-[58%_18%] md:object-center grayscale contrast-110"
        />
      </motion.div>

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

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 h-full flex flex-col justify-end pb-16 md:pb-16 px-5 sm:px-8 md:px-16 will-change-transform"
      >
        <div className="max-w-[780px] pr-8 sm:pr-0">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="font-sans font-light text-[0.65rem] sm:text-xs tracking-[0.22em] sm:tracking-[0.3em] uppercase text-white/75 mb-3 sm:mb-4 leading-relaxed"
          >
            PROFESSOR OF FORENSIC SCIENCE · PH.D. IN TOXICOLOGY
          </motion.p>

          <h1
            className="font-serif italic text-white tracking-[-0.02em] leading-[0.94]"
            style={{ fontSize: 'clamp(2.55rem, 8.8vw, 7.6rem)' }}
          >
            {headlineLines.map((line, idx) => (
              <span key={line} className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={{ opacity: 0, y: 48 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.95,
                    delay: 0.35 + idx * 0.14,
                    ease: [0.25, 0.46, 0.45, 0.94],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9, ease: 'easeOut' }}
            className="mt-5 sm:mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-6 text-[0.68rem] sm:text-xs tracking-[0.16em] sm:tracking-[0.2em] uppercase text-white/60"
          >
            <span>Dr. Pooja Rana</span>
            <span className="h-[1px] w-6 sm:w-8 bg-white/30" aria-hidden="true" />
            <span>Toxicology · Analytical Chemistry · Trace Evidence</span>
          </motion.div>
        </div>
      </motion.div>

      <a
        href="#research"
        onClick={(e) => {
          e.preventDefault()
          document.querySelector('#research')?.scrollIntoView({ behavior: 'smooth' })
        }}
        className="absolute bottom-5 right-5 sm:bottom-7 sm:right-8 md:right-16 z-20 p-2 -m-2 flex items-center gap-3 text-white/55 hover:text-white transition-colors"
        aria-label="Scroll to selected research"
      >
        <span className="hidden sm:inline font-sans font-light text-[0.68rem] tracking-[0.25em] uppercase">
          Scroll to explore
        </span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ChevronDown size={20} />
        </motion.div>
      </a>
    </section>
  )
}
