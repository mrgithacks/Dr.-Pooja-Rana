import { motion } from 'motion/react'
import { ArrowUpRight, Mail } from 'lucide-react'
import { Magnetic } from '@/components/Magnetic'
import { CONTACT_INFO } from '@/data/portfolioData'

interface ContactCTASectionProps {
  onOpenInquiry: (track?: string) => void
  onOpenCV: () => void
}

const DOSSIER_INDEX = [
  {
    code: '01',
    label: 'ACADEMIC APPOINTMENT',
    value: 'Assistant Professor, Dept. of Forensic Science · Lovely Professional University, Phagwara',
  },
  {
    code: '02',
    label: 'EDUCATION & FELLOWSHIP',
    value: 'Ph.D. (SHUATS Prayagraj) · M.Sc. (GFSU Gujarat) · UGC-JRF & 5× UGC-NET Qualifier',
  },
  {
    code: '03',
    label: 'DIRECT CORRESPONDENCE',
    value: `${CONTACT_INFO.email} · ${CONTACT_INFO.phone}`,
  },
  {
    code: '04',
    label: 'INSTRUMENTATION & DOMAIN',
    value: 'ICP-MS, LC-MS, HPLC, HS-GC-MS, FTIR · Forensic Chemistry, Food Forensics & Toxicology',
  },
]

export function ContactCTASection({ onOpenInquiry, onOpenCV }: ContactCTASectionProps) {
  return (
    <section
      id="contact"
      className="py-16 sm:py-20 md:py-28 px-5 sm:px-8 md:px-16 bg-black"
    >
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="grid grid-cols-1 lg:grid-cols-12 gap-px bg-white/15 border border-white/15"
      >
        {/* Left editorial call-to-action */}
        <div className="lg:col-span-7 bg-[#050505] p-7 sm:p-10 md:p-14 flex flex-col justify-between gap-10">
          <div>
            <p className="font-sans font-light text-[0.68rem] sm:text-xs tracking-[0.28em] uppercase text-white/50 mb-5">
              ACADEMIC &amp; FORENSIC CORRESPONDENCE
            </p>
            <h2
              className="font-serif italic text-white leading-[0.98] tracking-[-0.02em] mb-6"
              style={{ fontSize: 'clamp(2.35rem, 4.8vw, 4.35rem)' }}
            >
              Let&apos;s Advance
              <br />
              The Inquiry.
            </h2>
            <p className="font-sans font-light text-sm sm:text-base text-white/65 max-w-xl leading-[1.8]">
              Available for university keynote lectures, independent forensic toxicology
              evaluations, doctoral thesis committees, and peer-reviewed interdisciplinary
              research partnerships.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-4">
            <Magnetic strength={4} className="w-full sm:w-auto">
              <button
                type="button"
                onClick={() => onOpenInquiry('General Academic / Forensic Inquiry')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-white text-black px-8 py-4 font-sans font-medium text-xs tracking-[0.18em] uppercase hover:bg-white/90 transition-colors duration-200"
              >
                <Mail size={15} strokeWidth={1.6} />
                <span>Initiate Correspondence</span>
              </button>
            </Magnetic>

            <Magnetic strength={3.5} className="w-full sm:w-auto">
              <button
                type="button"
                onClick={onOpenCV}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-white/25 text-white px-7 py-4 font-sans font-light text-xs tracking-[0.18em] uppercase hover:border-white hover:bg-white/5 transition-all duration-200"
              >
                <span>Open Full CV &amp; Dossier</span>
                <ArrowUpRight size={15} strokeWidth={1.5} />
              </button>
            </Magnetic>
          </div>
        </div>

        {/* Right institutional & credentials ledger */}
        <div className="lg:col-span-5 bg-black p-7 sm:p-10 md:p-14 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <span className="font-sans font-light text-[0.68rem] tracking-[0.25em] uppercase text-white/45">
                OFFICE DOSSIER
              </span>
              <span className="font-sans font-light text-[0.68rem] tracking-[0.22em] uppercase text-white/45">
                INDIA · INTERNATIONAL
              </span>
            </div>

            <dl className="divide-y divide-white/10">
              {DOSSIER_INDEX.map((row) => (
                <div key={row.code} className="py-4 first:pt-1 last:pb-1 space-y-1">
                  <dt className="font-sans font-light text-[0.65rem] tracking-[0.24em] uppercase text-white/40">
                    {row.code} · {row.label}
                  </dt>
                  <dd className="font-sans font-light text-sm text-white/85 leading-relaxed">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="border-t border-white/10 pt-5 flex flex-wrap items-center justify-between gap-3 text-[0.68rem] tracking-[0.2em] uppercase text-white/45">
            <span>{CONTACT_INFO.baseLocation}</span>
            <a
              href={`mailto:${CONTACT_INFO.email}`}
              className="text-white/75 hover:text-white transition-colors"
            >
              {CONTACT_INFO.email}
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
