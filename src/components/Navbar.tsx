import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FlaskConical, Menu, X } from 'lucide-react'
import { useLenis } from '@/context/LenisContext'
import { Magnetic } from '@/components/Magnetic'

const NAV_LINKS = [
  { label: 'Research', href: '#research' },
  { label: 'Disciplines', href: '#disciplines' },
  { label: 'About', href: '#about' },
  { label: 'Publications', href: '#publications' },
  { label: 'Advisory', href: '#advisory' },
  { label: 'Contact', href: '#contact' },
]

interface NavbarProps {
  activeView: 'portfolio' | 'cv' | 'games'
  onSwitchView: (view: 'portfolio' | 'cv' | 'games', scrollTarget?: string) => void
  onOpenInquiry: (track?: string) => void
  onHiddenChange?: (hidden: boolean) => void
}

export function Navbar({
  activeView,
  onSwitchView,
  onOpenInquiry,
  onHiddenChange,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const lastScrollY = useRef(0)
  const { scrollTo, pauseScroll, resumeScroll } = useLenis()

  useEffect(() => {
    lastScrollY.current = window.scrollY
    const handler = () => {
      const currentY = window.scrollY
      const delta = currentY - lastScrollY.current

      setScrolled(currentY > 80)

      if (activeView !== 'portfolio' || currentY < 100) {
        setHidden(false)
        onHiddenChange?.(false)
      } else if (delta > 8 && currentY > 110) {
        setHidden(true)
        onHiddenChange?.(true)
      } else if (delta < -8) {
        setHidden(false)
        onHiddenChange?.(false)
      }

      lastScrollY.current = currentY
    }

    handler()
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [activeView, onHiddenChange])

  useEffect(() => {
    if (mobileOpen) {
      setHidden(false)
      onHiddenChange?.(false)
      document.body.style.overflow = 'hidden'
      pauseScroll()
    } else {
      document.body.style.overflow = ''
      resumeScroll()
    }
    return () => {
      document.body.style.overflow = ''
      resumeScroll()
    }
  }, [mobileOpen, pauseScroll, resumeScroll, onHiddenChange])

  const handleLinkClick = (href: string) => {
    setMobileOpen(false)
    if (activeView !== 'portfolio') {
      onSwitchView('portfolio', href)
      return
    }
    scrollTo(href, { offset: 0 })
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 will-change-transform print:hidden ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled || activeView !== 'portfolio'
            ? 'bg-black/95 border-b border-white/10'
            : 'bg-transparent'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="px-5 sm:px-8 lg:px-10 xl:px-16 h-16 flex justify-between items-center gap-4"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              if (activeView !== 'portfolio') {
                onSwitchView('portfolio')
              } else {
                scrollTo(0)
              }
            }}
            className="font-sans font-light text-xs xl:text-sm tracking-[0.2em] xl:tracking-[0.25em] uppercase text-white hover:opacity-80 transition-opacity shrink-0"
          >
            DR. POOJA RANA
          </a>

          <div className="hidden lg:flex items-center gap-3.5 xl:gap-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleLinkClick(link.href)
                }}
                className="font-sans font-normal uppercase text-[11px] xl:text-xs tracking-[0.08em] xl:tracking-[0.12em] text-white/70 hover:text-white transition-colors duration-200 whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}

            <Magnetic strength={2.5}>
              <button
                type="button"
                onClick={() => onSwitchView(activeView === 'games' ? 'portfolio' : 'games')}
                className={`inline-flex items-center gap-1.5 font-sans font-normal uppercase text-[11px] xl:text-xs tracking-[0.1em] xl:tracking-[0.14em] transition-colors duration-200 py-1 whitespace-nowrap ${
                  activeView === 'games'
                    ? 'text-white underline underline-offset-4'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5 opacity-80" />
                <span>{activeView === 'games' ? 'Portfolio' : 'Lab Games'}</span>
              </button>
            </Magnetic>

            <Magnetic strength={2.5}>
              <button
                type="button"
                onClick={() => onSwitchView(activeView === 'cv' ? 'portfolio' : 'cv')}
                className={`font-sans font-normal uppercase text-[11px] xl:text-xs tracking-[0.1em] xl:tracking-[0.14em] transition-colors duration-200 py-1 whitespace-nowrap ${
                  activeView === 'cv'
                    ? 'text-white underline underline-offset-4'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {activeView === 'cv' ? 'Portfolio' : 'CV Dossier'}
              </button>
            </Magnetic>

            <Magnetic strength={3}>
              <button
                type="button"
                onClick={() => onOpenInquiry('Academic & Forensic Inquiry')}
                className="font-sans font-normal uppercase text-[11px] xl:text-xs tracking-[0.12em] xl:tracking-[0.15em] border border-white/30 px-3 xl:px-4 py-2 text-white hover:bg-white hover:text-black transition-all duration-200 whitespace-nowrap"
              >
                Correspond
              </button>
            </Magnetic>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 -mr-2 text-white/85 hover:text-white transition-colors"
          >
            {mobileOpen ? <X size={24} strokeWidth={1.5} /> : <Menu size={24} strokeWidth={1.5} />}
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 h-[100dvh] overflow-y-auto bg-black flex flex-col justify-between gap-8 px-6 py-6 sm:px-8 sm:py-8 lg:hidden print:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="font-sans font-light text-xs tracking-[0.25em] uppercase text-white/60">
                DR. POOJA RANA · PH.D., UGC-NET, JRF/SRF
              </span>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="p-2 -mr-2 text-white"
              >
                <X size={24} strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex flex-col gap-5">
              {NAV_LINKS.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + idx * 0.04, duration: 0.3 }}
                  onClick={(e) => {
                    e.preventDefault()
                    handleLinkClick(link.href)
                  }}
                  className="font-serif italic text-3xl sm:text-4xl text-white/85 hover:text-white transition-colors"
                >
                  {link.label}
                </motion.a>
              ))}
              <motion.button
                type="button"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.28, duration: 0.3 }}
                onClick={() => {
                  setMobileOpen(false)
                  onSwitchView(activeView === 'games' ? 'portfolio' : 'games')
                }}
                className="text-left font-serif italic text-3xl sm:text-4xl text-white inline-flex items-center gap-3 underline underline-offset-8 decoration-white/30"
              >
                <FlaskConical className="w-6 h-6 text-white/75" />
                <span>{activeView === 'games' ? 'Portfolio View' : 'Time Pass Games'}</span>
              </motion.button>
              <motion.button
                type="button"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.32, duration: 0.3 }}
                onClick={() => {
                  setMobileOpen(false)
                  onSwitchView(activeView === 'cv' ? 'portfolio' : 'cv')
                }}
                className="text-left font-serif italic text-3xl sm:text-4xl text-white underline underline-offset-8 decoration-white/30"
              >
                {activeView === 'cv' ? 'Portfolio View' : 'Full CV & Dossier'}
              </motion.button>
            </div>

            <div className="border-t border-white/15 pt-6 flex flex-col gap-4">
              <p className="font-sans font-light text-xs tracking-[0.2em] uppercase text-white/45">
                Assistant Professor of Forensic Science · LPU Phagwara
              </p>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  onOpenInquiry('Academic & Forensic Inquiry')
                }}
                className="w-full bg-white text-black py-4 font-sans text-xs tracking-[0.18em] uppercase"
              >
                Initiate Correspondence
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
