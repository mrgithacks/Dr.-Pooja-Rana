import { BookOpen, GraduationCap, Linkedin, Mail } from 'lucide-react'

interface FooterProps {
  onOpenInquiry: (track?: string) => void
}

export function Footer({ onOpenInquiry }: FooterProps) {
  return (
    <footer className="py-10 md:py-12 px-5 sm:px-8 md:px-16 border-t border-white/10 bg-black">
      <div className="flex flex-col md:flex-row justify-between items-center gap-5 md:gap-6">
        <span className="font-sans font-light text-xs tracking-[0.22em] sm:tracking-[0.25em] uppercase text-white text-center md:text-left">
          DR. POOJA RANA · PH.D. TOXICOLOGY
        </span>

        <span className="font-sans font-light text-xs text-white/35 text-center leading-relaxed">
          © {new Date().getFullYear()} Dr. Pooja Rana · Professor of Forensic Science. All rights
          reserved.
        </span>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="#publications"
            onClick={(e) => {
              e.preventDefault()
              document.querySelector('#publications')?.scrollIntoView({ behavior: 'smooth' })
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
              document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' })
            }}
            aria-label="Academic Credentials"
            title="Academic Profile"
            className="p-2.5 text-white/50 hover:text-white transition-colors"
          >
            <GraduationCap size={18} strokeWidth={1.5} />
          </a>
          <a
            href="https://www.linkedin.com"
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
