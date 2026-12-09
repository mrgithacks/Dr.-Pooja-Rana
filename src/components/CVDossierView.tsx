import { motion } from 'motion/react'
import { ArrowLeft, ArrowUpRight, Mail, Printer } from 'lucide-react'
import { ABOUT_PROFILE, ACADEMIC_PROFILES, CV_DOSSIER, PUBLICATIONS } from '@/data/portfolioData'
import { Magnetic } from '@/components/Magnetic'
import { ScrollDivider } from '@/components/ScrollDivider'
import { ChromatogramTrace } from '@/components/ChromatogramTrace'

interface CVDossierViewProps {
  onBack: () => void
  onOpenInquiry: (subject?: string) => void
}

export function CVDossierView({ onBack, onOpenInquiry }: CVDossierViewProps) {
  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-20 px-5 sm:px-8 md:px-16 relative print:bg-white print:text-black print:pt-8 print:px-8">
      <ChromatogramTrace className="absolute top-16 left-0 right-0 h-48 print:hidden" />

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/15 print:hidden">
          <Magnetic>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2.5 font-sans text-xs tracking-[0.2em] uppercase text-white/75 hover:text-white transition-colors py-2"
            >
              <ArrowLeft size={15} />
              <span>Return to Portfolio</span>
            </button>
          </Magnetic>

          <div className="flex flex-wrap items-center gap-3">
            <Magnetic>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 border border-white/25 px-5 py-2.5 font-sans text-xs tracking-[0.18em] uppercase text-white hover:border-white hover:bg-white/5 transition-all"
              >
                <Printer size={14} />
                <span>Print / Save PDF</span>
              </button>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                onClick={() => onOpenInquiry('Academic CV & Dossier Inquiry')}
                className="inline-flex items-center gap-2 bg-white text-black px-5 py-2.5 font-sans font-medium text-xs tracking-[0.18em] uppercase hover:bg-white/90 transition-colors"
              >
                <Mail size={14} />
                <span>Correspond</span>
              </button>
            </Magnetic>
          </div>
        </div>

        {/* CV Header */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="py-12 md:py-16"
        >
          <p className="font-sans font-light text-xs tracking-[0.3em] uppercase text-white/50 print:text-black/60 mb-4">
            CURRICULUM VITAE &amp; ACADEMIC DOSSIER
          </p>
          <h1 className="font-serif italic text-4xl sm:text-5xl md:text-6xl text-white print:text-black tracking-[-0.02em] mb-3">
            {ABOUT_PROFILE.name}
          </h1>
          <p className="font-sans font-light text-xs sm:text-sm tracking-[0.2em] uppercase text-white/70 print:text-black/75">
            {ABOUT_PROFILE.subtitle}
          </p>

          {/* Academic Network Profiles */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/15 border border-white/15 print:border-black/20">
            {ACADEMIC_PROFILES.map((profile) => (
              <a
                key={profile.label}
                href={profile.href}
                target="_blank"
                rel="noreferrer"
                className="bg-black print:bg-white p-5 flex items-center justify-between gap-3 group hover:bg-[#090909] transition-colors"
              >
                <div>
                  <span className="block font-sans text-[0.65rem] tracking-[0.22em] uppercase text-white/45 print:text-black/55 mb-1">
                    {profile.label}
                  </span>
                  <span className="font-sans font-light text-xs text-white/85 print:text-black group-hover:text-white">
                    {profile.handle}
                  </span>
                </div>
                <ArrowUpRight
                  size={15}
                  className="text-white/40 group-hover:text-white transition-colors shrink-0 print:hidden"
                />
              </a>
            ))}
          </div>
        </motion.header>

        <ScrollDivider />

        {/* Appointment & Education */}
        <section className="py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <h2 className="font-sans text-xs tracking-[0.28em] uppercase text-white/45 print:text-black/60">
              01 · Appointment &amp; Doctorate
            </h2>
          </div>
          <div className="md:col-span-8 space-y-8">
            {CV_DOSSIER.appointment.map((item) => (
              <div key={item.role} className="space-y-2">
                <p className="font-sans text-[0.68rem] tracking-[0.22em] uppercase text-white/45 print:text-black/60">
                  {item.period}
                </p>
                <h3 className="font-serif text-xl sm:text-2xl text-white print:text-black">
                  {item.role}
                </h3>
                <p className="font-sans font-light text-sm text-white/75 print:text-black/80">
                  {item.institution}
                </p>
                <p className="font-sans font-light text-sm text-white/55 print:text-black/70 leading-relaxed">
                  {item.focus}
                </p>
              </div>
            ))}

            {CV_DOSSIER.education.map((edu) => (
              <div key={edu.degree} className="pt-6 border-t border-white/10 print:border-black/15 space-y-2">
                <h3 className="font-serif text-xl text-white print:text-black">{edu.degree}</h3>
                <p className="font-sans font-light text-xs tracking-[0.16em] uppercase text-white/55 print:text-black/70">
                  {edu.domain}
                </p>
                <p className="font-sans font-light text-sm text-white/60 print:text-black/75 leading-relaxed">
                  {edu.notes}
                </p>
              </div>
            ))}
          </div>
        </section>

        <ScrollDivider />

        {/* Analytical Instrumentation */}
        <section className="py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <h2 className="font-sans text-xs tracking-[0.28em] uppercase text-white/45 print:text-black/60">
              02 · Analytical Instrumentation
            </h2>
          </div>
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CV_DOSSIER.instrumentation.map((item, idx) => (
              <div
                key={item}
                className="border border-white/15 print:border-black/20 p-4 font-sans font-light text-sm text-white/80 print:text-black leading-relaxed"
              >
                <span className="block font-mono text-[0.65rem] text-white/40 print:text-black/50 mb-1">
                  0{idx + 1}
                </span>
                {item}
              </div>
            ))}
          </div>
        </section>

        <ScrollDivider />

        {/* Full Selected Publications */}
        <section className="py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <h2 className="font-sans text-xs tracking-[0.28em] uppercase text-white/45 print:text-black/60">
              03 · Peer-Reviewed Publications
            </h2>
          </div>
          <div className="md:col-span-8 divide-y divide-white/10 print:divide-black/15">
            {PUBLICATIONS.map((pub) => (
              <article key={pub.id} className="py-5 first:pt-0 last:pb-0 space-y-2">
                <div className="flex flex-wrap items-center gap-3 font-sans text-[0.68rem] tracking-[0.2em] uppercase text-white/45 print:text-black/60">
                  <span>{pub.year}</span>
                  <span>·</span>
                  <span>{pub.category}</span>
                  <span>·</span>
                  <span>{pub.modality}</span>
                </div>
                <h3 className="font-serif text-lg text-white print:text-black leading-snug">
                  {pub.title}
                </h3>
                <p className="font-sans font-light text-xs tracking-[0.12em] uppercase text-white/60 print:text-black/75">
                  {pub.coAuthors} — <span className="italic normal-case">{pub.journal}</span>
                </p>
              </article>
            ))}
          </div>
        </section>

        <ScrollDivider />

        {/* Teaching & Academic Service */}
        <section className="py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-4">
            <h2 className="font-sans text-xs tracking-[0.28em] uppercase text-white/45 print:text-black/60">
              04 · Teaching &amp; Supervision
            </h2>
          </div>
          <div className="md:col-span-8">
            <ul className="space-y-4 font-sans font-light text-sm text-white/75 print:text-black/85 leading-relaxed list-disc pl-5">
              {CV_DOSSIER.teachingAndService.map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}
