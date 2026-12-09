import { useState } from 'react'
import { motion } from 'motion/react'
import { ENGAGEMENT_TRACKS, type EngagementTrack } from '@/data/portfolioData'
import { Magnetic } from '@/components/Magnetic'

interface EngagementSectionProps {
  onSelectTrack: (trackName: string) => void
}

function EngagementCard({
  tier,
  index,
  onSelectTrack,
}: {
  tier: EngagementTrack
  index: number
  onSelectTrack: (trackName: string) => void
}) {
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setSpotlight({ x, y, active: true })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
      className={`relative bg-black p-6 sm:px-8 sm:py-10 flex flex-col justify-between overflow-hidden ${
        tier.highlighted ? 'border border-white/30 z-10' : ''
      }`}
    >
      {/* Monochrome cursor spotlight sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spotlight.active ? 1 : 0,
          background: `radial-gradient(420px circle at ${spotlight.x}% ${spotlight.y}%, rgba(255,255,255,0.065), transparent 65%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="font-sans font-normal text-[0.7rem] sm:text-xs tracking-[0.22em] sm:tracking-[0.25em] uppercase text-white/50">
            {tier.name}
          </p>
          <span className="font-mono text-[0.62rem] tracking-[0.2em] uppercase text-white/40">
            {tier.code}
          </span>
        </div>

        <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl text-white mb-2">
          {tier.headline}
        </h3>
        <p className="font-sans font-light text-xs sm:text-sm text-white/45 mb-3">
          {tier.duration}
        </p>
        <p className="font-mono text-[0.65rem] tracking-[0.14em] uppercase text-white/60 border-y border-white/10 py-2.5 mb-6">
          {tier.deliverable}
        </p>

        <ul className="font-sans font-light text-sm text-white/65 leading-[1.85] sm:leading-[2] list-disc pl-4 space-y-1.5">
          {tier.includes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-white/10">
        <Magnetic strength={3}>
          <button
            type="button"
            onClick={() => onSelectTrack(`${tier.headline} (${tier.name})`)}
            className="py-1.5 font-sans font-normal text-xs tracking-[0.2em] uppercase text-white underline-offset-4 hover:underline transition-all"
          >
            {tier.ctaLabel} →
          </button>
        </Magnetic>
      </div>
    </motion.div>
  )
}

export function EngagementSection({ onSelectTrack }: EngagementSectionProps) {
  return (
    <section
      id="advisory"
      className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black"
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
        <h2 className="font-serif italic text-3xl sm:text-4xl md:text-5xl text-white mb-4">
          Advisory &amp; Collaboration
        </h2>
        <p className="font-mono text-[0.68rem] tracking-[0.18em] uppercase text-white/45">
          For Universities &amp; Symposia · For Forensic &amp; Legal Review · For Doctoral &amp; Grant Partners
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 border border-white/10">
        {ENGAGEMENT_TRACKS.map((tier, index) => (
          <EngagementCard
            key={tier.id}
            tier={tier}
            index={index}
            onSelectTrack={onSelectTrack}
          />
        ))}
      </div>
    </section>
  )
}
