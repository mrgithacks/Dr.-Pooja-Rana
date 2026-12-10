import { BookOpen, FileText, Gamepad2, Globe, GraduationCap, Linkedin, Mail } from 'lucide-react'
import { useLenis } from '@/context/LenisContext'
import { CONTACT_INFO } from '@/data/portfolioData'

interface FooterProps {
  activeView: 'portfolio' | 'cv' | 'games'
  onSwitchView: (view: 'portfolio' | 'cv' | 'games', scrollTarget?: string) => void
  onOpenInquiry: (track?: string) => void
}

export function Footer({ activeView, onSwitchView, onOpenInquiry }: FooterProps) {
  const { scrollTo } = useLenis()

  const navigateSection = (selector: string) => {
    if (activeView !== 'portfolio') {
      onSwitchView('portfolio', selector)
    } else {
      scrollTo(selector, { offset: -64 })
    }
  }

  return (
    <footer className="py-10 md:py-12 px-5 sm:px-8 md:px-16 bg-black print:hidden">
      <div className="flex flex-col md:flex-row justify-between items-center gap-5 md:gap-6">
        <span className="font-sans font-light text-xs tracking-[0.22em] sm:tracking-[0.25em] uppercase text-white text-center md:text-left">
          DR. POOJA RANA · PH.D., UGC-NET, JRF/SRF
        </span>

        <span className="font-sans font-light text-xs text-white/35 text-center leading-relaxed">
          © {new Date().getFullYear()} Dr. Pooja Rana · Assistant Professor of Forensic Science.
          All rights reserved.
        </span>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onSwitchView(activeView === 'games' ? 'portfolio' : 'games')}
            aria-label="Time Pass Forensic Lab Games"
            title="Time Pass Games"
            className={`p-2.5 transition-colors ${
              activeView === 'games' ? 'text-white' : 'text-white/50 hover:text-white'
            }`}
          >
            <Gamepad2 size={18} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => onSwitchView(activeView === 'cv' ? 'portfolio' : 'cv')}
            aria-label="Full CV and Academic Dossier"
            title="Full CV & Dossier"
            className="p-2.5 text-white/50 hover:text-white transition-colors"
          >
            <FileText size={18} strokeWidth={1.5} />
          </button>
          <a
            href="#publications"
            onClick={(e) => {
              e.preventDefault()
              navigateSection('#publications')
            }}
            aria-label="Academic Publications"
            title="Publications"
            className="p-2.5 text-white/50 hover:text-white transition-colors"
          >
            <BookOpen size={18} strokeWidth={1.5} />
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault()
              navigateSection('#about')
            }}
            aria-label="Academic Credentials"
            title="Academic Profile"
            className="p-2.5 text-white/50 hover:text-white transition-colors"
          >
            <GraduationCap size={18} strokeWidth={1.5} />
          </a>
          <a
            href={CONTACT_INFO.researchGateUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="ResearchGate Profile"
            title="ResearchGate"
            className="p-2.5 text-white/50 hover:text-white transition-colors"
          >
            <Globe size={18} strokeWidth={1.5} />
          </a>
          <a
            href={CONTACT_INFO.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn Profile"
            title="LinkedIn"
            className="p-2.5 text-white/50 hover:text-white transition-colors"
          >
            <Linkedin size={18} strokeWidth={1.5} />
          </a>
          <button
            type="button"
            onClick={() => onOpenInquiry('Direct Correspondence')}
            aria-label="Send Correspondence"
            title="Correspond"
            className="p-2.5 text-white/50 hover:text-white transition-colors"
          >
            <Mail size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </footer>
  )
}
