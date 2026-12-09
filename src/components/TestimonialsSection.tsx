import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ENDORSEMENTS } from '@/data/portfolioData'

export function TestimonialsSection() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [activeSlide, setActiveSlide] = useState(0)

  const handleScroll = () => {
    if (!trackRef.current) return
    const el = trackRef.current
    const slideWidth = el.clientWidth * 0.86
    const idx = Math.round(el.scrollLeft / Math.max(1, slideWidth))
    setActiveSlide(Math.min(ENDORSEMENTS.length - 1, Math.max(0, idx)))
  }

  return (
    <section className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black">
      <div className="flex items-end justify-between gap-4 mb-10 sm:mb-14 md:mb-16">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.65 }}
          className="font-serif italic text-3xl sm:text-4xl text-white"
        >
          Academic Perspectives
        </motion.h2>

        <span className="md:hidden font-mono text-[0.68rem] tracking-[0.22em] text-white/45">
          0{activeSlide + 1} / 0{ENDORSEMENTS.length}
        </span>
      </div>

      {/* Horizontal snap strip on mobile, balanced 3-column grid on desktop */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex md:grid md:grid-cols-3 gap-6 md:gap-12 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-5 px-5 md:mx-0 md:px-0"
      >
        {ENDORSEMENTS.map((item, index) => (
          <motion.blockquote
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.75, delay: index * 0.15 }}
            className="shrink-0 w-[86vw] sm:w-[70vw] md:w-auto snap-center flex flex-col border border-white/10 md:border-none p-6 md:p-0 bg-[#040404] md:bg-transparent"
          >
            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: index * 0.15 }}
              className="font-serif text-6xl text-white/15 leading-none mb-4 select-none origin-left"
            >
              “
            </motion.span>
            <p className="font-serif italic text-[1.02rem] sm:text-[1.08rem] leading-[1.8] text-white/80 mb-6">
              {item.quote}
            </p>
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.7, delay: index * 0.12 }}
              className="h-[1px] w-12 bg-white/25 mb-4 mt-auto origin-left"
            />
            <footer className="font-sans font-light text-xs tracking-[0.15em] uppercase text-white/45 leading-relaxed">
              {item.attribution}
            </footer>
          </motion.blockquote>
        ))}
      </div>

      {/* Mobile swipe indicator dots */}
      <div className="flex md:hidden items-center justify-center gap-2 mt-6">
        {ENDORSEMENTS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-label={`View quote ${idx + 1}`}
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
