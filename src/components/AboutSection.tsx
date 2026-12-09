import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ABOUT_IMAGE, ABOUT_PROFILE } from '@/data/portfolioData'

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })

  const portraitY = useTransform(scrollYProgress, [0, 1], ['-4%', '6%'])

  return (
    <section
      id="about"
      ref={sectionRef}
      className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black border-t border-white/10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        <motion.div
          initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.85, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="space-y-3 sm:space-y-4"
        >
          <div className="aspect-square w-full overflow-hidden border border-white/10 bg-neutral-950">
            <motion.img
              style={{ y: portraitY }}
              src={ABOUT_IMAGE}
              alt="Dr. Pooja Rana in her analytical forensic toxicology laboratory"
              className="w-full h-[116%] -mt-[8%] object-cover object-[center_18%] grayscale contrast-110 will-change-transform"
            />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[0.65rem] sm:text-[0.68rem] tracking-[0.2em] sm:tracking-[0.22em] uppercase text-white/40 pt-1">
            <span>Fig. 01 — Academic Portrait</span>
            <span>Forensic Science &amp; Toxicology Lab</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.85, delay: 0.12, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <p className="font-sans font-light text-xs tracking-[0.3em] uppercase text-white/40 mb-4 sm:mb-6">
            {ABOUT_PROFILE.eyebrow}
          </p>

          <h2 className="font-serif text-3xl md:text-4xl text-white mb-2">
            {ABOUT_PROFILE.name}
          </h2>
          <p className="font-sans font-light text-[0.7rem] sm:text-xs tracking-[0.16em] sm:tracking-[0.18em] uppercase text-white/55 mb-6 sm:mb-8 leading-relaxed">
            {ABOUT_PROFILE.subtitle}
          </p>

          <div className="space-y-5 sm:space-y-6">
            {ABOUT_PROFILE.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="font-sans font-light text-[0.94rem] sm:text-base leading-[1.85] text-white/75"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <blockquote className="font-serif italic text-lg sm:text-xl leading-relaxed text-white/65 border-l-2 border-white/20 pl-4 sm:pl-5 my-7 sm:my-9">
            {ABOUT_PROFILE.pullQuote}
          </blockquote>

          <div className="border-t border-white/10 pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {ABOUT_PROFILE.credentials.map((credential, idx) => (
              <div key={credential} className="space-y-1.5">
                <span className="font-sans text-[0.65rem] tracking-[0.24em] uppercase text-white/35">
                  0{idx + 1}
                </span>
                <p className="font-sans font-light text-xs leading-relaxed text-white/75">
                  {credential}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
