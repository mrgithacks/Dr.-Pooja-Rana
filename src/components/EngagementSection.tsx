import { motion } from 'motion/react'
import { ENGAGEMENT_TRACKS } from '@/data/portfolioData'

interface EngagementSectionProps {
  onSelectTrack: (trackName: string) => void
}

export function EngagementSection({ onSelectTrack }: EngagementSectionProps) {
  return (
    <section
      id="advisory"
      className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 border-t border-white/10 bg-black"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.65 }}
        className="mb-10 sm:mb-14 md:mb-16"
      >
        <p className="font-sans font-light text-xs tracking-[0.3em] uppercase text-white/50 mb-3 sm:mb-4">
          ACADEMIC &amp; FORENSIC ENGAGEMENT
        </p>
        <h2 className="font-serif italic text-3xl sm:text-4xl md:text-5xl text-white">
          Advisory &amp; Collaboration
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 border border-white/10">
        {ENGAGEMENT_TRACKS.map((tier, index) => (
          <motion.div
            key={tier.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className={`bg-black p-6 sm:px-8 sm:py-10 flex flex-col justify-between ${
              tier.highlighted ? 'border border-white/25 relative z-10' : ''
            }`}
          >
            <div>
              <p className="font-sans font-normal text-[0.7rem] sm:text-xs tracking-[0.22em] sm:tracking-[0.25em] uppercase text-white/50 mb-2">
                {tier.name}
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-white mb-2">
                {tier.headline}
              </h3>
              <p className="font-sans font-light text-xs sm:text-sm text-white/40 mb-6 sm:mb-8">
                {tier.duration}
              </p>

              <ul className="font-sans font-light text-sm text-white/65 leading-[1.85] sm:leading-[2] list-disc pl-4 space-y-1.5">
                {tier.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-white/10">
              <button
                type="button"
                onClick={() => onSelectTrack(`${tier.headline} (${tier.name})`)}
                className="py-1 font-sans font-normal text-xs tracking-[0.2em] uppercase text-white underline-offset-4 hover:underline transition-all"
              >
                {tier.ctaLabel} →
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
