import { motion } from 'motion/react'

interface ScrollDividerProps {
  className?: string
}

export function ScrollDivider({ className = '' }: ScrollDividerProps) {
  return (
    <div className={`w-full overflow-hidden ${className}`} aria-hidden="true">
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="h-[1px] w-full bg-white/15 origin-left"
      />
    </div>
  )
}
