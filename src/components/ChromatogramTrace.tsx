import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

interface ChromatogramTraceProps {
  className?: string
}

export function ChromatogramTrace({ className = '' }: ChromatogramTraceProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 90%', 'center 45%'],
  })

  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1440 220"
        fill="none"
        preserveAspectRatio="none"
        className="w-full h-full opacity-[0.08]"
      >
        {/* Retention time baseline grid */}
        <line x1="0" y1="185" x2="1440" y2="185" stroke="white" strokeWidth="1" strokeDasharray="4 6" />
        <line x1="220" y1="20" x2="220" y2="205" stroke="white" strokeWidth="0.6" strokeDasharray="2 6" />
        <line x1="560" y1="20" x2="560" y2="205" stroke="white" strokeWidth="0.6" strokeDasharray="2 6" />
        <line x1="890" y1="20" x2="890" y2="205" stroke="white" strokeWidth="0.6" strokeDasharray="2 6" />
        <line x1="1210" y1="20" x2="1210" y2="205" stroke="white" strokeWidth="0.6" strokeDasharray="2 6" />

        {/* Primary mass-spectrometry / chromatographic peak trace */}
        <motion.path
          d="M 0 185 L 130 185 Q 165 184 185 162 Q 204 132 220 68 Q 236 132 255 165 Q 275 184 315 185 L 430 185 Q 470 184 495 148 Q 525 110 560 32 Q 595 110 625 152 Q 652 184 695 185 L 780 185 Q 815 184 845 140 Q 868 98 890 88 Q 912 98 935 144 Q 962 184 1005 185 L 1110 185 Q 1148 184 1175 130 Q 1194 45 1210 18 Q 1226 45 1245 134 Q 1270 184 1315 185 L 1440 185"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ pathLength }}
        />

        {/* Secondary harmonic ion trace */}
        <motion.path
          d="M 0 192 L 170 192 Q 200 191 220 128 Q 240 191 270 192 L 500 192 Q 535 191 560 96 Q 585 191 620 192 L 1140 192 Q 1180 191 1210 82 Q 1240 191 1280 192 L 1440 192"
          stroke="white"
          strokeWidth="0.9"
          strokeOpacity="0.65"
          style={{ pathLength }}
        />
      </svg>
    </div>
  )
}
