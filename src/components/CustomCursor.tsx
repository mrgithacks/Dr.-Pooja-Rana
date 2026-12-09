import { useEffect, useRef, useState } from 'react'

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hoverInteractive, setHoverInteractive] = useState(false)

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

    const move = (e: MouseEvent) => {
      if (!visible) setVisible(true)
      if (cursorRef.current) {
        const offset = hoverInteractive ? 28 : 20
        cursorRef.current.style.transform = `translate(${e.clientX - offset}px, ${e.clientY - offset}px)`
      }
      const target = e.target as HTMLElement | null
      const interactive = Boolean(
        target?.closest('a, button, [role="button"], [data-cursor="expand"]'),
      )
      setHoverInteractive(interactive)
    }

    const leave = () => setVisible(false)
    const enter = () => setVisible(true)

    window.addEventListener('mousemove', move)
    document.addEventListener('mouseleave', leave)
    document.addEventListener('mouseenter', enter)

    return () => {
      window.removeEventListener('mousemove', move)
      document.removeEventListener('mouseleave', leave)
      document.removeEventListener('mouseenter', enter)
    }
  }, [enabled, hoverInteractive, visible])

  if (!enabled) return null

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 rounded-full border border-white pointer-events-none z-[9999] transition-[width,height,opacity,transform] duration-150 ease-out ${
        hoverInteractive ? 'w-14 h-14' : 'w-10 h-10'
      } ${visible ? 'opacity-100' : 'opacity-0'}`}
      style={{
        mixBlendMode: 'difference',
        backgroundColor: 'white',
      }}
    />
  )
}
