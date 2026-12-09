import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Move } from 'lucide-react'

type CursorVariant = 'default' | 'interactive' | 'inspect' | 'drag'

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [variant, setVariant] = useState<CursorVariant>('default')

  const cursorRef = useRef<HTMLDivElement>(null)
  const posRef = useRef({ x: -100, y: -100, dirty: false })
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
    const flushPosition = () => {
      rafId = 0
      if (posRef.current.dirty && cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0) translate(-50%, -50%)`
        posRef.current.dirty = false
      }
    }

    const move = (e: MouseEvent) => {
      posRef.current.x = e.clientX
      posRef.current.y = e.clientY
      posRef.current.dirty = true
      if (!rafId) {
        rafId = requestAnimationFrame(flushPosition)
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
  const isDrag = variant === 'drag'
  const isInteractive = variant === 'interactive'
  const isPill = isInspect || isDrag
  const isShown = visible && !(isDrag && pressed)

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none z-[9999] print:hidden will-change-transform transition-opacity duration-150"
      style={{
        transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
        mixBlendMode: isPill ? 'normal' : 'difference',
        opacity: isShown ? 1 : 0,
      }}
    >
      {isInspect ? (
        <div className="px-3.5 py-1.5 rounded-full bg-white text-black shadow-2xl border border-black/15 flex items-center gap-1.5">
          <span className="font-sans font-medium text-[0.62rem] tracking-[0.22em] uppercase">
            Inspect
          </span>
          <ArrowUpRight size={11} strokeWidth={2} />
        </div>
      ) : isDrag ? (
        <div className="px-3.5 py-1.5 rounded-full bg-white text-black shadow-2xl border border-black/15 flex items-center gap-1.5">
          <Move size={11} strokeWidth={2} />
          <span className="font-sans font-medium text-[0.62rem] tracking-[0.2em] uppercase">
            Drag · Flip
          </span>
        </div>
      ) : (
        <div
          className={`rounded-full bg-white border border-white transition-[width,height] duration-150 ease-out ${
            isInteractive ? 'w-12 h-12' : 'w-8 h-8'
          }`}
        />
      )}
    </div>
  )
}
