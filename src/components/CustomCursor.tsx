import { useEffect, useRef, useState } from 'react'

type CursorVariant = 'default' | 'interactive' | 'inspect' | 'drag'

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [variant, setVariant] = useState<CursorVariant>('default')

  const cursorRef = useRef<HTMLDivElement>(null)
  const glassRef = useRef<HTMLDivElement>(null)
  const posRef = useRef({
    x: -120,
    y: -120,
    tilt: 0,
    dirty: false,
  })
  const variantRef = useRef<CursorVariant>('default')
  const visibleRef = useRef(false)
  const lastTargetRef = useRef<EventTarget | null>(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
    const syncPointerSupport = () => {
      const supported = mediaQuery.matches
      setEnabled(supported)
      if (supported) {
        document.body.classList.add('custom-cursor-active')
      } else {
        document.body.classList.remove('custom-cursor-active')
      }
    }

    syncPointerSupport()
    mediaQuery.addEventListener('change', syncPointerSupport)

    return () => {
      mediaQuery.removeEventListener('change', syncPointerSupport)
      document.body.classList.remove('custom-cursor-active')
    }
  }, [])

  useEffect(() => {
    if (!enabled) return

    let rafId = 0
    const decay = () => {
      if (!glassRef.current || !cursorRef.current) return
      const p = posRef.current
      cursorRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`
      p.tilt *= 0.84
      glassRef.current.style.transform = `rotate(${p.tilt.toFixed(2)}deg)`
      if (Math.abs(p.tilt) > 0.12) {
        rafId = requestAnimationFrame(decay)
      } else {
        p.tilt = 0
        glassRef.current.style.transform = 'rotate(0deg)'
        rafId = 0
      }
    }

    const move = (e: MouseEvent) => {
      const p = posRef.current
      const dx = p.x > -100 ? e.clientX - p.x : 0
      p.x = e.clientX
      p.y = e.clientY
      p.tilt = Math.max(-18, Math.min(18, dx * 0.55))
      if (!rafId) {
        rafId = requestAnimationFrame(decay)
      }

      if (!visibleRef.current) {
        visibleRef.current = true
        setVisible(true)
      }

      if (document.body.dataset.lanyardHover === 'true') {
        if (variantRef.current !== 'drag') {
          variantRef.current = 'drag'
          setVariant('drag')
        }
        return
      }

      if (e.target === lastTargetRef.current && variantRef.current !== 'drag') {
        return
      }
      lastTargetRef.current = e.target

      const target = e.target as HTMLElement | null
      const cursorTarget = target?.closest('[data-cursor]') as HTMLElement | null
      const cursorType = cursorTarget?.getAttribute('data-cursor')

      let nextVariant: CursorVariant = 'default'
      if (cursorType === 'inspect' || cursorType === 'expand') {
        nextVariant = 'inspect'
      } else if (target?.closest('a, button, [role="button"], input, select, textarea')) {
        nextVariant = 'interactive'
      }

      if (nextVariant !== variantRef.current) {
        variantRef.current = nextVariant
        setVariant(nextVariant)
      }
    }

    const down = () => setPressed(true)
    const up = () => setPressed(false)
    const leave = () => {
      visibleRef.current = false
      setVisible(false)
    }
    const enter = () => {
      visibleRef.current = true
      setVisible(true)
    }

    window.addEventListener('mousemove', move, { passive: true })
    window.addEventListener('mousedown', down, { passive: true })
    window.addEventListener('mouseup', up, { passive: true })
    document.addEventListener('mouseleave', leave)
    document.addEventListener('mouseenter', enter)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mousedown', down)
      window.removeEventListener('mouseup', up)
      document.removeEventListener('mouseleave', leave)
      document.removeEventListener('mouseenter', enter)
    }
  }, [enabled])

  if (!enabled) return null

  const isInspect = variant === 'inspect'
  const isInteractive = variant === 'interactive'
  const isDrag = variant === 'drag'

  const scale = pressed
    ? 0.86
    : isInspect
      ? 1.42
      : isInteractive || isDrag
        ? 1.18
        : 1

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-[9999] print:hidden transition-opacity duration-200 will-change-transform"
      style={{
        opacity: visible ? 1 : 0,
        transform: 'translate3d(-120px, -120px, 0)',
      }}
    >
      {/* Offset so optical center of the circular glass lens aligns directly on pointer (0,0) */}
      <div
        ref={glassRef}
        className="relative -translate-x-[17px] -translate-y-[17px] transition-transform duration-150 ease-out"
      >
        <div
          className="transition-transform duration-200 ease-out origin-[17px_17px]"
          style={{ transform: `scale(${scale})` }}
        >
          <svg
            width="54"
            height="54"
            viewBox="0 0 64 64"
            fill="none"
            className="drop-shadow-[0_3px_10px_rgba(0,0,0,0.65)] overflow-visible"
          >
            <defs>
              <radialGradient id="forensicLensGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
                <stop offset="55%" stopColor="rgba(255,255,255,0.06)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
              </radialGradient>
            </defs>

            {/* Tapered Magnifying Glass Handle angled at 45 deg bottom-right */}
            <g transform="rotate(45 17 17)">
              {/* Handle collar */}
              <rect
                x="33.5"
                y="14"
                width="4"
                height="6"
                rx="1"
                fill="#18181b"
                stroke="#ffffff"
                strokeOpacity="0.7"
                strokeWidth="1"
              />
              {/* Main cylindrical ergonomic handle */}
              <rect
                x="37.5"
                y="13.5"
                width="20"
                height="7"
                rx="3.5"
                fill="#09090b"
                stroke="#ffffff"
                strokeOpacity="0.88"
                strokeWidth="1.25"
              />
              {/* Metallic highlight ridge on handle */}
              <line
                x1="40"
                y1="15.8"
                x2="54.5"
                y2="15.8"
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </g>

            {/* Glass Lens Interior Tint + Specular Reflection */}
            <circle
              cx="17"
              cy="17"
              r="14.5"
              fill="url(#forensicLensGrad)"
            />

            {/* Outer dark bezel backing for contrast on pure white CTA sections */}
            <circle
              cx="17"
              cy="17"
              r="16.2"
              stroke="rgba(0,0,0,0.75)"
              strokeWidth="3.2"
            />

            {/* Primary Optical Chrome/White Frame Ring */}
            <circle
              cx="17"
              cy="17"
              r="15.2"
              stroke={isInspect || isInteractive ? '#ffffff' : 'rgba(255,255,255,0.92)'}
              strokeWidth={isInspect ? '2' : '1.6'}
            />

            {/* Curved optical glass reflection glint (top-left arc) */}
            <path
              d="M 9.5 11.2 A 10.5 10.5 0 0 1 20.5 7.4"
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M 8 14 A 10.5 10.5 0 0 1 8.8 11.8"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* Rotating Micrometer Reticle ticks on Inspect / Drag states */}
            {(isInspect || isDrag) && (
              <g>
                <circle
                  cx="17"
                  cy="17"
                  r="11.2"
                  stroke="rgba(255,255,255,0.55)"
                  strokeWidth="0.85"
                  strokeDasharray="2.5 3.5"
                >
                  <animateTransform
                    attributeName="transform"
                    type="rotate"
                    from="0 17 17"
                    to="360 17 17"
                    dur="6s"
                    repeatCount="indefinite"
                  />
                </circle>
              </g>
            )}

            {/* Center pinpoint crosshair / lens focal point */}
            {isInspect ? (
              <g stroke="#ffffff" strokeWidth="1" strokeOpacity="0.9">
                <line x1="12.5" y1="17" x2="21.5" y2="17" />
                <line x1="17" y1="12.5" x2="17" y2="21.5" />
              </g>
            ) : (
              <circle
                cx="17"
                cy="17"
                r={isInteractive ? '2.2' : '1.4'}
                fill="#ffffff"
                stroke="#000000"
                strokeWidth="0.6"
              />
            )}
          </svg>

          {/* Compact Mode Badge beside Magnifier */}
          {(isInspect || isDrag) && (
            <span className="absolute left-[40px] -top-[4px] bg-black/90 border border-white/40 px-1.5 py-0.5 font-mono text-[8px] tracking-[0.18em] uppercase text-white whitespace-nowrap">
              {isDrag ? 'DRAG 3D' : 'INSPECT'}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
