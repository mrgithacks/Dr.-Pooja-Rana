import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
} from 'lucide-react'
import { ABOUT_IMAGE, ABOUT_PROFILE, CONTACT_INFO, CV_DOSSIER } from '@/data/portfolioData'
import { useLenis } from '@/context/LenisContext'
import { Magnetic } from '@/components/Magnetic'

interface AboutSectionProps {
  onOpenCV: () => void
  onOpenInquiry: (subject?: string) => void
}

export function AboutSection({ onOpenCV, onOpenInquiry }: AboutSectionProps) {
  const [activeTab, setActiveTab] = useState<'biography' | 'timeline'>('biography')
  const { scrollTo } = useLenis()

  return (
    <section
      id="about"
      className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        <div className="space-y-3 sm:space-y-4 lg:sticky lg:top-16">
          <div className="aspect-square w-full overflow-hidden border border-white/10 bg-neutral-950">
            <img
              src={ABOUT_IMAGE}
              alt="Dr. Pooja Rana in her analytical forensic toxicology laboratory"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-[center_16%] grayscale contrast-110"
            />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[0.65rem] sm:text-[0.68rem] tracking-[0.2em] sm:tracking-[0.22em] uppercase text-white/40 pt-1">
            <span>Fig. 01 — Academic Portrait</span>
            <span>Forensic Science &amp; Toxicology Lab</span>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <p className="font-sans font-light text-xs tracking-[0.3em] uppercase text-white/40 mb-4 sm:mb-6">
            {ABOUT_PROFILE.eyebrow}
          </p>

          <h2 className="font-serif text-3xl md:text-4xl text-white mb-2">
            {ABOUT_PROFILE.name}
          </h2>
          <p className="font-sans font-light text-[0.7rem] sm:text-xs tracking-[0.16em] sm:tracking-[0.18em] uppercase text-white/55 mb-5 leading-relaxed">
            {ABOUT_PROFILE.subtitle}
          </p>

          {/* Direct Academic & Social Action Icons */}
          <div
            aria-label="Academic links and correspondence"
            className="flex flex-wrap items-center gap-2 mb-7 pb-6 border-b border-white/10"
          >
            <button
              type="button"
              onClick={onOpenCV}
              title="Full CV & Academic Dossier"
              aria-label="Open Full CV and Academic Dossier"
              className="p-2.5 border border-white/15 bg-[#050505] text-white/65 hover:text-black hover:bg-white hover:border-white transition-all"
            >
              <FileText size={16} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => scrollTo('#publications', { offset: 0 })}
              title="Selected Publications"
              aria-label="Jump to Selected Publications"
              className="p-2.5 border border-white/15 bg-[#050505] text-white/65 hover:text-black hover:bg-white hover:border-white transition-all"
            >
              <BookOpen size={16} strokeWidth={1.5} />
            </button>
            <a
              href={CONTACT_INFO.scholarUrl}
              target="_blank"
              rel="noreferrer"
              title="Google Scholar Search"
              aria-label="Google Scholar Profile"
              className="p-2.5 border border-white/15 bg-[#050505] text-white/65 hover:text-black hover:bg-white hover:border-white transition-all"
            >
              <GraduationCap size={16} strokeWidth={1.5} />
            </a>
            <a
              href={CONTACT_INFO.researchGateUrl}
              target="_blank"
              rel="noreferrer"
              title="ResearchGate Profile (Pooja-Rana-24)"
              aria-label="ResearchGate Profile"
              className="p-2.5 border border-white/15 bg-[#050505] text-white/65 hover:text-black hover:bg-white hover:border-white transition-all"
            >
              <Globe size={16} strokeWidth={1.5} />
            </a>
            <a
              href={CONTACT_INFO.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              title="LinkedIn Profile"
              aria-label="LinkedIn Profile"
              className="p-2.5 border border-white/15 bg-[#050505] text-white/65 hover:text-black hover:bg-white hover:border-white transition-all"
            >
              <Linkedin size={16} strokeWidth={1.5} />
            </a>
            <button
              type="button"
              onClick={() => onOpenInquiry('Direct Professor Inquiry')}
              title="Direct Correspondence"
              aria-label="Send Direct Correspondence"
              className="p-2.5 border border-white/15 bg-[#050505] text-white/65 hover:text-black hover:bg-white hover:border-white transition-all"
            >
              <Mail size={16} strokeWidth={1.5} />
            </button>
            <span className="ml-auto font-mono text-[0.62rem] tracking-[0.2em] uppercase text-white/35 hidden sm:inline">
              CV · SCHOLAR · CONTACT
            </span>
          </div>

          {/* Biography vs Academic Timeline Toggle */}
          <div
            role="tablist"
            aria-label="About sections"
            className="flex gap-6 border-b border-white/10 mb-7"
          >
            {(['biography', 'timeline'] as const).map((tab) => {
              const active = activeTab === tab
              return (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`relative pb-3 font-sans text-xs tracking-[0.18em] uppercase transition-colors ${
                    active ? 'text-white' : 'text-white/45 hover:text-white/80'
                  }`}
                >
                  {tab === 'biography' ? 'Biography' : 'Academic Timeline'}
                  {active && (
                    <motion.span
                      layoutId="aboutTabIndicator"
                      className="absolute left-0 right-0 bottom-0 h-[1px] bg-white"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    />
                  )}
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'biography' ? (
              <motion.div
                key="about-bio"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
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
              </motion.div>
            ) : (
              <motion.div
                key="about-timeline"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="border-l border-white/20 pl-5 sm:pl-6 space-y-7 my-2 pb-4"
              >
                {ABOUT_PROFILE.timeline.map((milestone) => (
                  <div key={milestone.period} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[25px] sm:-left-[29px] top-1.5 w-2 h-2 rounded-full bg-white"
                    />
                    <p className="font-mono text-[0.68rem] tracking-[0.22em] uppercase text-white/45 mb-1">
                      {milestone.period}
                    </p>
                    <h3 className="font-serif text-lg sm:text-xl text-white mb-1.5">
                      {milestone.title}
                    </h3>
                    <p className="font-sans font-light text-sm text-white/65 leading-relaxed">
                      {milestone.detail}
                    </p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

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

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <span className="font-sans font-light text-[0.68rem] tracking-[0.22em] uppercase text-white/40">
              Complete Academic Record
            </span>
            <Magnetic strength={3}>
              <button
                type="button"
                onClick={onOpenCV}
                className="inline-flex items-center gap-2 font-sans text-xs tracking-[0.2em] uppercase text-white border border-white/25 px-5 py-2.5 hover:bg-white hover:text-black transition-all"
              >
                <span>Open Full CV &amp; Dossier</span>
                <ArrowUpRight size={14} />
              </button>
            </Magnetic>
          </div>
        </motion.div>
      </div>

      {/* Laboratory Clearance & Instrumentation Suite */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.65 }}
        className="mt-16 lg:mt-20 pt-10 lg:pt-12 border-t border-white/10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-sans font-light text-[0.68rem] tracking-[0.28em] uppercase text-white/45 mb-2">
              FACULTY APPOINTMENT &amp; INSTRUMENTATION SUITE
            </p>
            <h3 className="font-serif italic text-2xl sm:text-3xl text-white">
              Laboratory Clearance &amp; Analytical Rigor
            </h3>
          </div>
          <p className="font-sans font-light text-xs text-white/55 max-w-md leading-relaxed">
            {CV_DOSSIER.experience[0].institution} · Trained across FSL Prayagraj, RFSL Ahmedabad &amp; RFSL Bikaner
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/15 border border-white/15">
          {CV_DOSSIER.instrumentation.map((item, idx) => (
            <div key={item} className="bg-black p-5 flex items-start gap-3">
              <span className="font-mono text-[0.65rem] text-white/35 mt-0.5">
                0{idx + 1}
              </span>
              <span className="font-sans font-light text-xs sm:text-sm text-white/80 leading-relaxed">
                {item}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 border border-white/10 bg-[#040404] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="font-mono text-[0.65rem] tracking-[0.22em] uppercase text-white/45 shrink-0">
            LANGUAGES PROFICIENCY
          </span>
          <div className="flex flex-wrap gap-2">
            {ABOUT_PROFILE.languages.map((lang) => (
              <span
                key={lang}
                className="font-mono text-[0.62rem] tracking-[0.14em] uppercase text-white/75 border border-white/15 px-2.5 py-1"
              >
                {lang}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
