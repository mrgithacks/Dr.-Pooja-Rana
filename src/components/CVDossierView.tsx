import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  FlaskConical,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Printer,
  Users,
} from 'lucide-react'
import {
  ABOUT_IMAGE,
  ABOUT_PROFILE,
  ACADEMIC_PROFILES,
  CONFERENCES,
  CONTACT_INFO,
  CV_DOSSIER,
  MAGAZINE_ARTICLES,
  PUBLICATIONS,
  PUBLICATION_METRICS,
} from '@/data/portfolioData'
import { Magnetic } from '@/components/Magnetic'
import { ChromatogramTrace } from '@/components/ChromatogramTrace'

interface CVDossierViewProps {
  onBack: () => void
  onOpenInquiry: (subject?: string) => void
}

const CORE_COMPETENCIES = [
  'Forensic Science',
  'Analytical Instrumentation',
  'Chemometric Data Analysis',
  'Curriculum Development',
  'Research Supervision',
  'Outcome-Based Education (OBE)',
  'Laboratory Management',
  'Evidence Interpretation',
  'Academic Mentoring',
  'Project Proposal Development',
  'Interdisciplinary Research',
]

function TimelineChapter({
  chapterCode,
  title,
  subtitle,
  icon: Icon,
  children,
}: {
  chapterCode: string
  title: string
  subtitle?: string
  icon: typeof Briefcase
  children: React.ReactNode
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative py-10 md:py-12 md:pl-12 border-t border-white/10 print:border-black/15"
    >
      {/* Animated Milestone Node on the vertical spine */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 0.4, opacity: 0.3 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="hidden md:flex absolute -left-[15px] top-12 w-[30px] h-[30px] rounded-full bg-black border border-white/60 items-center justify-center print:hidden shadow-[0_0_16px_rgba(255,255,255,0.22)]"
      >
        <Icon size={13} className="text-white" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 lg:sticky lg:top-24 self-start space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-[0.68rem] tracking-[0.26em] uppercase text-white/45 print:text-black/60">
            <span className="md:hidden inline-flex items-center justify-center w-6 h-6 rounded-full border border-white/30">
              <Icon size={11} />
            </span>
            <span>{chapterCode}</span>
          </div>
          <h2 className="font-serif italic text-2xl sm:text-3xl text-white print:text-black">
            {title}
          </h2>
          {subtitle && (
            <p className="font-sans font-light text-xs text-white/50 print:text-black/65 leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="lg:col-span-8">{children}</div>
      </div>
    </motion.section>
  )
}

export function CVDossierView({ onBack, onOpenInquiry }: CVDossierViewProps) {
  const spineRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: spineRef,
    offset: ['start 25%', 'end 85%'],
  })
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  })

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-24 px-5 sm:px-8 md:px-16 relative print:bg-white print:text-black print:pt-8 print:px-8">
      <ChromatogramTrace className="absolute top-16 left-0 right-0 h-56 print:hidden" />

      <div className="max-w-6xl mx-auto relative z-10">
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

        {/* Hero CV Header Banner with Portrait of Dr. Pooja Rana */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
        >
          {/* Left Portrait Frame */}
          <div className="lg:col-span-4 max-w-[320px] w-full mx-auto lg:mx-0">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative border border-white/25 bg-[#060606] p-2.5 print:border-black/30"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-neutral-950">
                <img
                  src={ABOUT_IMAGE}
                  alt="Dr. Pooja Rana — Assistant Professor of Forensic Science"
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-cover object-[center_14%] grayscale contrast-115"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent print:hidden"
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[0.58rem] font-mono tracking-[0.2em] uppercase text-white/80 print:hidden">
                  <span>CURRICULUM VITAE</span>
                  <span>FORENSIC SCIENCE</span>
                </div>
              </div>
              <div className="pt-2.5 pb-0.5 px-1 flex items-center justify-between font-mono text-[0.6rem] tracking-[0.18em] uppercase text-white/50 print:text-black/70">
                <span>DR. POOJA RANA</span>
                <span>UGC-NET · JRF/SRF</span>
              </div>
            </motion.div>
          </div>

          {/* Right Profile Summary & Links */}
          <div className="lg:col-span-8">
            <p className="font-sans font-light text-xs tracking-[0.3em] uppercase text-white/50 print:text-black/60 mb-3">
              ACADEMIC CURRICULUM VITAE &amp; RECORD
            </p>
            <h1 className="font-serif italic text-4xl sm:text-5xl md:text-6xl text-white print:text-black tracking-[-0.02em] mb-2">
              {ABOUT_PROFILE.name}
            </h1>
            <p className="font-sans font-light text-xs sm:text-sm tracking-[0.18em] uppercase text-white/80 print:text-black/85 mb-5">
              {ABOUT_PROFILE.subtitle}
            </p>

            <p className="font-sans font-light text-sm sm:text-base text-white/70 print:text-black/80 leading-relaxed mb-6 max-w-2xl border-l border-white/25 pl-4">
              Forensic Science academic and researcher with expertise in Forensic Chemistry,
              Toxicology, Food Forensics, and Analytical Instrumentation. Experienced in
              teaching, research supervision, scholarly publishing, and applying advanced
              analytical and chemometric approaches to forensic investigations.
            </p>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs text-white/70 print:text-black/75 font-mono mb-7">
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail size={13} />
                <span>{CONTACT_INFO.email}</span>
              </a>
              <a
                href={CONTACT_INFO.phoneHref}
                className="inline-flex items-center gap-2 hover:text-white transition-colors"
              >
                <Phone size={13} />
                <span>{CONTACT_INFO.phone}</span>
              </a>
              <span className="inline-flex items-center gap-2">
                <MapPin size={13} />
                <span>{CONTACT_INFO.baseLocation}</span>
              </span>
            </div>

            {/* Academic Network Profiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-px bg-white/15 border border-white/15 print:border-black/20">
              {ACADEMIC_PROFILES.map((profile) => (
                <a
                  key={profile.label}
                  href={profile.href}
                  target={profile.href.startsWith('http') ? '_blank' : undefined}
                  rel={profile.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="bg-black print:bg-white p-4 flex items-center justify-between gap-3 group hover:bg-[#090909] transition-colors"
                >
                  <div className="min-w-0">
                    <span className="block font-sans text-[0.62rem] tracking-[0.22em] uppercase text-white/45 print:text-black/55 mb-1">
                      {profile.label}
                    </span>
                    <span className="block font-sans font-light text-xs text-white/85 print:text-black group-hover:text-white truncate">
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
          </div>
        </motion.header>

        {/* Scroll-Animated Vertical Timeline Container */}
        <div ref={spineRef} className="relative md:ml-4 mt-4">
          {/* Static Background Track Rail */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-0 top-12 bottom-12 w-px bg-white/15 print:hidden"
          />
          {/* Live Scroll-Drawn Glowing White Progress Rail */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: smoothProgress }}
            className="hidden md:block absolute left-0 top-12 bottom-12 w-[2px] -ml-[0.5px] bg-gradient-to-b from-white via-white to-white/60 origin-top print:hidden"
          />

          {/* CHAPTER 01: Work Experience */}
          <TimelineChapter
            chapterCode="01 · EXPERIENCE"
            title="Work Experience & Police Training"
            subtitle="University teaching positions, forensic serology instruction, and specialized police-academy training sessions."
            icon={Briefcase}
          >
            <div className="border-l border-white/15 pl-5 sm:pl-7 space-y-6">
              {CV_DOSSIER.experience.map((item, idx) => (
                <motion.div
                  key={`${item.period}-${item.role}`}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.24) }}
                  className="relative bg-[#050505] print:bg-white border border-white/10 print:border-black/15 p-5 sm:p-6 space-y-1.5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[25px] sm:-left-[33px] top-7 w-2.5 h-2.5 rounded-full bg-black border-2 border-white print:border-black"
                  />
                  <p className="font-mono text-[0.65rem] tracking-[0.2em] uppercase text-white/50 print:text-black/60">
                    {item.period}
                  </p>
                  <h3 className="font-serif text-lg sm:text-xl text-white print:text-black">
                    {item.role}
                  </h3>
                  <p className="font-sans font-light text-xs sm:text-sm text-white/80 print:text-black/85">
                    {item.institution}
                  </p>
                  <p className="font-sans font-light text-sm text-white/60 print:text-black/75 leading-relaxed pt-1">
                    {item.notes}
                  </p>
                </motion.div>
              ))}
            </div>
          </TimelineChapter>

          {/* CHAPTER 02: Academic Degrees */}
          <TimelineChapter
            chapterCode="02 · EDUCATION"
            title="Academic Degrees & Theses"
            subtitle="Doctoral chemometrics at SHUATS, M.Sc. neuro-toxicology at GFSU, and Honours bachelor's training at Amity."
            icon={GraduationCap}
          >
            <div className="border-l border-white/15 pl-5 sm:pl-7 space-y-6">
              {CV_DOSSIER.education.map((edu, idx) => (
                <motion.div
                  key={edu.degree}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="relative bg-[#050505] print:bg-white border border-white/10 print:border-black/15 p-5 sm:p-6 space-y-2"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[25px] sm:-left-[33px] top-7 w-2.5 h-2.5 rounded-full bg-white print:bg-black"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[0.65rem] tracking-[0.2em] uppercase text-white/50 print:text-black/60">
                      {edu.period}
                    </span>
                    <span className="font-mono text-[0.65rem] tracking-[0.16em] uppercase px-2.5 py-0.5 border border-white/25 print:border-black/30 text-white print:text-black">
                      {edu.score}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg sm:text-xl text-white print:text-black">
                    {edu.degree}
                  </h3>
                  <p className="font-sans font-light text-xs tracking-[0.12em] uppercase text-white/65 print:text-black/75">
                    {edu.institution}
                  </p>
                  <p className="font-sans font-light text-sm text-white/60 print:text-black/75 leading-relaxed">
                    {edu.notes}
                  </p>
                </motion.div>
              ))}
            </div>
          </TimelineChapter>

          {/* CHAPTER 03: Lab Internships & Instrumentation */}
          <TimelineChapter
            chapterCode="03 · LABORATORIES"
            title="Forensic Internships & Instrumentation"
            subtitle="Six state and regional laboratory attachments paired with hands-on chromatography, spectroscopy, and optical suites."
            icon={FlaskConical}
          >
            <div className="space-y-8">
              <div className="border-l border-white/15 pl-5 sm:pl-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {CV_DOSSIER.internships.map((intern, idx) => (
                  <motion.div
                    key={`${intern.period}-${intern.org}`}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: (idx % 4) * 0.05 }}
                    className="border border-white/15 print:border-black/20 bg-[#050505] print:bg-white p-4 space-y-1"
                  >
                    <span className="block font-mono text-[0.62rem] tracking-[0.18em] uppercase text-white/45 print:text-black/55">
                      {intern.period}
                    </span>
                    <p className="font-sans font-light text-xs sm:text-sm text-white/85 print:text-black leading-relaxed">
                      {intern.org}
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CV_DOSSIER.instrumentation.map((item, idx) => (
                  <div
                    key={item}
                    className="border border-white/10 print:border-black/15 p-4 font-sans font-light text-xs sm:text-sm text-white/75 print:text-black leading-relaxed"
                  >
                    <span className="block font-mono text-[0.6rem] text-white/40 print:text-black/50 mb-1">
                      EQUIPMENT SUITE 0{idx + 1}
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </TimelineChapter>

          {/* CHAPTER 04: Publications & Conferences */}
          <TimelineChapter
            chapterCode="04 · SCHOLARSHIP"
            title="Research Output, Articles & Conferences"
            subtitle="13 Peer-Reviewed Research Articles · 6 Book Chapters · 2 Vigyaan Science Articles · 1 Patent Filed."
            icon={BookOpen}
          >
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/15 border border-white/15 print:border-black/20">
                {PUBLICATION_METRICS.map((m) => (
                  <div key={m.label} className="bg-[#050505] print:bg-white p-4 space-y-1">
                    <span className="block font-serif italic text-2xl text-white print:text-black">
                      {m.count}
                    </span>
                    <span className="block font-mono text-[0.58rem] uppercase text-white/50 print:text-black/60 leading-snug">
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="divide-y divide-white/10 print:divide-black/15 border-y border-white/10">
                {PUBLICATIONS.map((pub, idx) => (
                  <motion.article
                    key={pub.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    className="py-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[0.65rem] tracking-[0.18em] uppercase text-white/45 print:text-black/60">
                      <span>{pub.year}</span>
                      <span>·</span>
                      <span>{pub.category}</span>
                      <span>·</span>
                      <span>{pub.modality}</span>
                    </div>
                    <h3 className="font-serif text-base sm:text-lg text-white print:text-black leading-snug">
                      {pub.title}
                    </h3>
                    <p className="font-sans font-light text-xs tracking-[0.1em] uppercase text-white/60 print:text-black/75">
                      {pub.coAuthors} — <span className="italic normal-case">{pub.journal}</span>
                    </p>
                  </motion.article>
                ))}
              </div>

              <div className="space-y-3">
                <h3 className="font-mono text-[0.68rem] tracking-[0.22em] uppercase text-white/50 print:text-black/65">
                  UGC-Listed Magazine Articles (Vigyaan) &amp; Conference Presentations
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-white/75 print:text-black/80 font-light">
                  {MAGAZINE_ARTICLES.map((art) => (
                    <li key={art.title}>
                      <span className="font-mono text-[0.68rem] text-white/45 print:text-black/60 mr-2">
                        [{art.year}]
                      </span>
                      “{art.title}” — <em>{art.journal}</em>
                    </li>
                  ))}
                  {CONFERENCES.map((conf) => (
                    <li key={conf.title}>
                      <span className="font-mono text-[0.68rem] text-white/45 print:text-black/60 mr-2">
                        [{conf.year}]
                      </span>
                      {conf.title}.{' '}
                      <span className="text-white/55 print:text-black/65">{conf.venue}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </TimelineChapter>

          {/* CHAPTER 05: Supervision, Honours, Competencies & Languages */}
          <TimelineChapter
            chapterCode="05 · RECOGNITION"
            title="Supervision, Honours & Competencies"
            subtitle="4 Ph.D. scholars supervised, Inter-Battalion PAC & SHUATS jury duties, international FIU workshops, and core competencies."
            icon={Award}
          >
            <div className="space-y-6">
              <ul className="space-y-3.5 font-sans font-light text-sm text-white/75 print:text-black/85 leading-relaxed list-disc pl-5">
                {CV_DOSSIER.supervisionAndService.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>

              <div className="border-t border-white/10 pt-5 space-y-3">
                <p className="font-mono text-[0.62rem] tracking-[0.22em] uppercase text-white/45 print:text-black/60">
                  Core Competencies
                </p>
                <div className="flex flex-wrap gap-2">
                  {CORE_COMPETENCIES.map((comp) => (
                    <span
                      key={comp}
                      className="font-mono text-[0.62rem] tracking-[0.14em] uppercase border border-white/15 print:border-black/20 px-2.5 py-1 text-white/75 print:text-black"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-white/10 pt-5 space-y-3">
                <p className="font-mono text-[0.62rem] tracking-[0.22em] uppercase text-white/45 print:text-black/60">
                  Languages
                </p>
                <div className="flex flex-wrap gap-2">
                  {ABOUT_PROFILE.languages.map((lang) => (
                    <span
                      key={lang}
                      className="font-mono text-[0.62rem] tracking-[0.14em] uppercase bg-[#080808] print:bg-white border border-white/15 print:border-black/20 px-2.5 py-1 text-white/80 print:text-black"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </TimelineChapter>

          {/* CHAPTER 06: Referees */}
          <TimelineChapter
            chapterCode="06 · REFERENCES"
            title="Academic & Forensic Referees"
            subtitle="Direct academic supervisors and state/regional forensic science laboratory directors."
            icon={Users}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CV_DOSSIER.references.map((ref, idx) => (
                <motion.div
                  key={ref.email}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="border border-white/15 print:border-black/20 bg-[#050505] print:bg-white p-5 space-y-1.5"
                >
                  <h3 className="font-serif text-lg text-white print:text-black">{ref.name}</h3>
                  <p className="font-sans font-light text-xs text-white/65 print:text-black/75 leading-relaxed">
                    {ref.role}
                  </p>
                  <p className="font-mono text-[0.68rem] text-white/55 print:text-black/70 pt-1">
                    {ref.email} · {ref.phone}
                  </p>
                </motion.div>
              ))}
            </div>
          </TimelineChapter>
        </div>
      </div>
    </div>
  )
}
