import {
  createContext,
  useCallback,
  useContext,
  type ReactNode,
} from 'react'

interface LenisContextValue {
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { offset?: number; immediate?: boolean },
  ) => void
  pauseScroll: () => void
  resumeScroll: () => void
}

const LenisContext = createContext<LenisContextValue>({
  scrollTo: () => {},
  pauseScroll: () => {},
  resumeScroll: () => {},
})

export function LenisProvider({ children }: { children: ReactNode }) {
  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { offset?: number; immediate?: boolean },
    ) => {
      const behavior: ScrollBehavior = options?.immediate ? 'auto' : 'smooth'
      const offset = options?.offset ?? 0

      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior })
        return
      }

      const el =
        typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
      if (!el) return

      const top = el.getBoundingClientRect().top + window.scrollY + offset
      window.scrollTo({ top: Math.max(0, top), behavior })
    },
    [],
  )

  const pauseScroll = useCallback(() => {
    document.documentElement.style.overflow = 'hidden'
  }, [])

  const resumeScroll = useCallback(() => {
    document.documentElement.style.overflow = ''
  }, [])

  return (
    <LenisContext.Provider value={{ scrollTo, pauseScroll, resumeScroll }}>
      {children}
    </LenisContext.Provider>
  )
}

export function useLenis() {
  return useContext(LenisContext)
}
