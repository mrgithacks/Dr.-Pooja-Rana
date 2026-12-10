import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

interface ShutterPreloaderProps {
  onComplete?: () => void
}

export function ShutterPreloader({ onComplete }: ShutterPreloaderProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const delay = prefersReducedMotion ? 160 : 2100

    const timer = window.setTimeout(() => {
      setVisible(false)
    }, delay)

    return () => window.clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="shutter-preloader"
          initial={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: [0.77, 0, 0.175, 1] }}
          className="fixed inset-0 z-[9998] bg-black flex flex-col items-center justify-center px-6 select-none print:hidden"
          aria-hidden="true"
        >
          <div className="w-full max-w-md flex flex-col items-center gap-6 text-center">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15, ease: 'easeOut' }}
              className="font-sans font-light text-[0.68rem] sm:text-xs tracking-[0.32em] uppercase text-white/90"
            >
              DR. POOJA RANA · PH.D., UGC-NET, JRF/SRF
            </motion.p>

            <div className="w-full h-[1px] bg-white/15 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-white origin-left"
              />
            </div>

            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.55, ease: 'easeOut' }}
              className="font-serif italic text-xs sm:text-sm text-white/45"
            >
              Assistant Professor of Forensic Science · Toxicology &amp; Food Forensics
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
