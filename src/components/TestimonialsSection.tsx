import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { RECOGNITION_HIGHLIGHTS } from '@/data/portfolioData'

export function TestimonialsSection() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeSlide, setActiveSlide] = useState(0)

  const handleScroll = () => {
    if (!trackRef.current) return
    const el = trackRef.current
    const slideWidth = el.clientWidth * 0.86
    const idx = Math.round(el.scrollLeft / Math.max(1, slideWidth))
    setActiveSlide(Math.min(RECOGNITION_HIGHLIGHTS.length - 1, Math.max(0, idx)))
  }

  return (
    <section className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black">
      <div className="flex items-end justify-between gap-4 mb-10 sm:mb-14 md:mb-16">
        <div>
          <p className="font-sans font-light text-xs tracking-[0.28em] uppercase text-white/45 mb-3">
            FELLOWSHIPS · POLICE TRAINING · INTERNATIONAL EXPOSURE
          </p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65 }}
            className="font-serif italic text-3xl sm:text-4xl text-white"
          >
            Honours, Service &amp; Field Training
          </motion.h2>
        </div>

        <span className="md:hidden font-mono text-[0.68rem] tracking-[0.22em] text-white/45 shrink-0">
          0{activeSlide + 1} / 0{RECOGNITION_HIGHLIGHTS.length}
        </span>
      </div>

      {/* Horizontal snap strip on mobile, balanced 3-column grid on desktop */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex md:grid md:grid-cols-3 gap-6 md:gap-10 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-5 px-5 md:mx-0 md:px-0"
      >
        {RECOGNITION_HIGHLIGHTS.map((item, index) => (
          <motion.article
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.65, delay: index * 0.12 }}
            className="shrink-0 w-[86vw] sm:w-[70vw] md:w-auto snap-center flex flex-col border border-white/10 p-6 sm:p-7 bg-[#040404]"
          >
            <span className="font-mono text-[0.62rem] tracking-[0.22em] uppercase text-white/45 mb-4">
              {item.eyebrow}
            </span>
            <h3 className="font-serif italic text-xl sm:text-2xl text-white leading-snug mb-4">
              {item.headline}
            </h3>
            <p className="font-sans font-light text-sm leading-[1.8] text-white/70 mb-6">
              {item.detail}
            </p>
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.7, delay: index * 0.1 }}
              className="h-[1px] w-12 bg-white/25 mb-4 mt-auto origin-left"
            />
            <footer className="font-mono text-[0.64rem] tracking-[0.18em] uppercase text-white/45 leading-relaxed">
              {item.affiliation}
            </footer>
          </motion.article>
        ))}
      </div>

      {/* Mobile swipe indicator dots */}
      <div className="flex md:hidden items-center justify-center gap-2 mt-6">
        {RECOGNITION_HIGHLIGHTS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-label={`View distinction ${idx + 1}`}
            onClick={() => {
              if (!trackRef.current) return
              const targetX = idx * trackRef.current.clientWidth * 0.86
              trackRef.current.scrollTo({ left: targetX, behavior: 'smooth' })
            }}
            className={`h-1.5 transition-all ${
              activeSlide === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/25'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
