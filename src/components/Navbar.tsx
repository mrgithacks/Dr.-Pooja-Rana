import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Research', href: '#research' },
  { label: 'Disciplines', href: '#disciplines' },
  { label: 'About', href: '#about' },
  { label: 'Publications', href: '#publications' },
  { label: 'Advisory', href: '#advisory' },
  { label: 'Contact', href: '#contact' },
]

interface NavbarProps {
  onOpenInquiry: (track?: string) => void
}

export function Navbar({ onOpenInquiry }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 80)
    handler()
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const handleLinkClick = (href: string) => {
    setMobileOpen(false)
    const target = document.querySelector(href)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-black/95 backdrop-blur-md border-b border-white/10'
            : 'bg-transparent'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="px-5 sm:px-8 md:px-16 h-16 flex justify-between items-center"
        >
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault()
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="font-sans font-light text-xs sm:text-sm tracking-[0.22em] sm:tracking-[0.25em] uppercase text-white hover:opacity-80 transition-opacity truncate"
          >
            DR. POOJA RANA
          </a>

          <div className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleLinkClick(link.href)
                }}
                className="font-sans font-normal uppercase text-xs tracking-[0.12em] text-white/70 hover:text-white transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => onOpenInquiry('Academic & Forensic Inquiry')}
              className="font-sans font-normal uppercase text-xs tracking-[0.15em] border border-white/30 px-4 py-2 text-white hover:bg-white hover:text-black transition-all duration-200"
            >
              Correspond
            </button>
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
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 h-[100dvh] overflow-y-auto bg-black flex flex-col justify-between gap-8 px-6 py-6 sm:px-8 sm:py-8 lg:hidden"
          >
            <div className="flex items-center justify-between">
              <span className="font-sans font-light text-xs tracking-[0.25em] uppercase text-white/60">
                DR. POOJA RANA · PH.D.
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

            <div className="flex flex-col gap-6">
              {NAV_LINKS.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + idx * 0.05, duration: 0.35 }}
                  onClick={(e) => {
                    e.preventDefault()
                    handleLinkClick(link.href)
                  }}
                  className="font-serif italic text-3xl sm:text-4xl text-white/85 hover:text-white transition-colors"
                >
                  {link.label}
                </motion.a>
              ))}
            </div>

            <div className="border-t border-white/15 pt-6 flex flex-col gap-4">
              <p className="font-sans font-light text-xs tracking-[0.2em] uppercase text-white/45">
                Professor of Forensic Science · Toxicology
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
