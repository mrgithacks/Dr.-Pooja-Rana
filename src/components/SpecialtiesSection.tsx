import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowUpRight, FlaskConical, Microscope, Move, Scale } from 'lucide-react'
import {
  DISCIPLINES,
  type DisciplineItem,
  type DisciplineTag,
} from '@/data/portfolioData'
import SpotlightCard from '@/components/SpotlightCard'
import ImageTrail from '@/components/ImageTrail'

const ICON_MAP: Record<DisciplineItem['icon'], typeof FlaskConical> = {
  FlaskConical,
  Microscope,
  Scale,
}

const TRAIL_PLATES = [
  '/images/plate-01.jpg',
  '/images/plate-04.jpg',
  '/images/plate-05.jpg',
  '/images/plate-06.jpg',
  '/images/plate-07.jpg',
  '/images/plate-08.jpg',
  '/images/plate-09.jpg',
  '/images/plate-11.jpg',
  '/images/plate-12.jpg',
]

interface SpecialtiesSectionProps {
  onSelectTag: (tag: DisciplineTag) => void
}

export function SpecialtiesSection({ onSelectTag }: SpecialtiesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  // Differential scroll-driven column motion (enabled on desktop multi-column layout only)
  const leftCardY = useTransform(scrollYProgress, [0, 0.5, 1], [24, 0, -12])
  const rightCardAY = useTransform(scrollYProgress, [0, 0.5, 1], [40, 0, -20])
  const rightCardBY = useTransform(scrollYProgress, [0, 0.5, 1], [56, 0, -28])

  const [primary, secondaryA, secondaryB] = DISCIPLINES

  const renderCardContent = (item: DisciplineItem, isFlagship = false) => {
    const IconComponent = ICON_MAP[item.icon]
    return (
      <div className="relative z-10 flex flex-col justify-between h-full gap-6">
        <div>
          <div className="flex items-start justify-between mb-6">
            <div className="inline-flex items-center gap-3">
              <div className="w-10 h-10 border border-white/15 bg-black flex items-center justify-center">
                <IconComponent
                  size={18}
                  strokeWidth={1.5}
                  className="text-white/75"
                />
              </div>
              <span className="font-mono text-[0.65rem] tracking-[0.22em] uppercase text-white/45">
                PILLAR {item.code}
              </span>
            </div>
            <span className="font-serif italic text-3xl sm:text-4xl leading-none text-white/15 select-none">
              {item.code}
            </span>
          </div>

          <h3
            className={`font-serif text-white mb-2.5 ${
              isFlagship ? 'text-3xl sm:text-4xl' : 'text-2xl'
            }`}
          >
            {item.title}
          </h3>
          <p className="font-sans font-light text-[0.68rem] tracking-[0.16em] uppercase text-white/45 mb-4">
            {item.coursework}
          </p>
          <p
            className={`font-sans font-light text-white/68 leading-[1.8] ${
              isFlagship ? 'text-sm sm:text-base max-w-xl' : 'text-[0.9rem]'
            }`}
          >
            {item.description}
          </p>
        </div>

        {isFlagship && (
          <div className="relative h-40 sm:h-48 w-full overflow-hidden border border-white/15 bg-black">
            <img
              src="/images/plate-04.jpg"
              alt="ICP-MS elemental forensic food chemistry and toxicology instrument"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center grayscale contrast-125 opacity-60 transition-transform duration-700 ease-out hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
            />
            <div className="absolute inset-x-4 bottom-3 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[0.62rem] tracking-[0.22em] uppercase text-white/70">
                SHUATS PH.D. THESIS · LPU FACULTY FOCUS
              </span>
              <span className="font-mono text-[0.62rem] tracking-[0.2em] uppercase text-white/45">
                ICP-MS · ENERGY DRINK CHEMOMETRICS
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
          {item.focusTags.map((tag) => (
            <button
              key={tag.label}
              type="button"
              onClick={() => onSelectTag(tag)}
              className="inline-flex items-center gap-1 font-sans font-light text-[0.64rem] tracking-[0.16em] uppercase text-white/60 hover:text-black hover:bg-white border border-white/15 hover:border-white px-2.5 py-1.5 transition-all"
            >
              <span>{tag.label}</span>
              <ArrowUpRight size={10} />
            </button>
          ))}
        </div>
      </div>
    )
  }

  const rightCards = [
    { item: secondaryA, yStyle: rightCardAY, delay: 0.1 },
    { item: secondaryB, yStyle: rightCardBY, delay: 0.2 },
  ]

  return (
    <section
      id="disciplines"
      ref={sectionRef}
      className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black overflow-x-clip"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.6 }}
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 md:mb-14"
      >
        <div>
          <p className="font-sans font-light text-xs tracking-[0.3em] uppercase text-white/50 mb-3 sm:mb-4">
            WHAT SHE ADVANCES
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl tracking-[-0.01em] text-white">
            Core Forensic <span className="italic">Disciplines</span>
          </h2>
        </div>

        <p className="font-mono text-[0.65rem] tracking-[0.22em] uppercase text-white/40">
          SCROLL-LINKED MATRIX · [01—03]
        </p>
      </motion.div>

      {/* Scroll-Driven Differential Bento Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <motion.div
          style={isDesktop ? { y: leftCardY } : undefined}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <SpotlightCard
            shape="beam"
            spotlightColor="#ffffff"
            intensity={0.14}
            spotlightSize={320}
            borderGlow={0.75}
            proximity={70}
            grain={0}
            theme="dark"
            className="h-full !rounded-none !bg-[#050505] p-6 sm:p-9"
          >
            {renderCardContent(primary, true)}
          </SpotlightCard>
        </motion.div>

        <div className="lg:col-span-5 flex flex-col gap-4">
          {rightCards.map(({ item, yStyle, delay }) => (
            <motion.div
              key={item.id}
              style={isDesktop ? { y: yStyle } : undefined}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1"
            >
              <SpotlightCard
                shape="circle"
                spotlightColor="#ffffff"
                intensity={0.13}
                spotlightSize={250}
                borderGlow={0.7}
                proximity={65}
                grain={0}
                theme="dark"
                className="h-full !rounded-none !bg-[#050505] p-6 sm:p-8"
              >
                {renderCardContent(item, false)}
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Interactive Forensic Specimen ImageTrail Stage */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65 }}
        className="mt-6 relative h-[220px] sm:h-[270px] w-full border border-white/15 bg-[#040404] overflow-hidden select-none"
      >
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-10">
          <p className="font-mono text-[0.65rem] tracking-[0.28em] uppercase text-white/45 mb-2 inline-flex items-center gap-2">
            <Move size={12} />
            <span>INTERACTIVE FORENSIC SPECIMEN TRAIL</span>
          </p>
          <p className="font-serif italic text-xl sm:text-2xl text-white/75">
            Move cursor or swipe across the plate table to inspect trace evidence
          </p>
        </div>

        <ImageTrail
          items={TRAIL_PLATES}
          size={145}
          aspectRatio={0.85}
          radius={0}
          threshold={52}
          lifetime={0.45}
          appearScale={0.85}
          zoom={1.14}
          exitScale={0.25}
          drift={0.42}
          rotation={9}
          sizeVariance={0.16}
          stack={5}
          tilt={8}
        />
      </motion.div>
    </section>
  )
}
