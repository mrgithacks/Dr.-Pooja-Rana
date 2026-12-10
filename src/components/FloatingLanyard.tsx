import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BadgeCheck, RotateCw, X } from 'lucide-react'
import { ABOUT_IMAGE } from '@/data/portfolioData'

const Lanyard = lazy(() => import('@/components/Lanyard'))

function buildStrapTexture(): string {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 192
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  ctx.fillStyle = '#121212'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.strokeStyle = 'rgba(255,255,255,0.16)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(0, 18)
  ctx.lineTo(canvas.width, 18)
  ctx.moveTo(0, canvas.height - 18)
  ctx.lineTo(canvas.width, canvas.height - 18)
  ctx.stroke()

  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.font = '600 32px Inter, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('DR. POOJA RANA   ·   PH.D., UGC-NET, JRF/SRF', canvas.width / 2, canvas.height / 2)

  return canvas.toDataURL('image/png')
}

function buildBackTexture(): string {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 900
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  ctx.fillStyle = '#090909'
  ctx.fillRect(0, 0, 640, 900)

  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 2
  ctx.strokeRect(26, 26, 588, 848)

  ctx.fillStyle = 'rgba(255,255,255,0.52)'
  ctx.font = '500 14px Inter, system-ui, sans-serif'
  ctx.fillText('ANALYTICAL CLEARANCE & SPECIALIZATION', 54, 114)

  ctx.strokeStyle = 'rgba(255,255,255,0.18)'
  ctx.beginPath()
  ctx.moveTo(54, 134)
  ctx.lineTo(586, 134)
  ctx.stroke()

  const specs = [
    ['01', 'FORENSIC CHEMISTRY & TOXICOLOGY', 'SHUATS Ph.D. · GFSU Lead Neurotoxicity'],
    ['02', 'FOOD FORENSICS & CHEMOMETRICS', 'Energy Drinks Nutrient & Metal Profiles'],
    ['03', 'ANALYTICAL INSTRUMENTATION', 'ICP-MS, LC-MS, HPLC, HS-GC-MS, FTIR'],
    ['04', 'DIATOM & SOIL TRACE EVIDENCE', 'Saryu River Ghats · Kerala Pedology'],
    ['05', 'SUPERVISION & OUTPUT', '4 Ph.D. Scholars · 13 Articles · 1 Patent'],
  ]

  let y = 192
  specs.forEach(([num, title, desc]) => {
    ctx.fillStyle = 'rgba(255,255,255,0.38)'
    ctx.font = '500 13px monospace'
    ctx.fillText(num, 54, y)

    ctx.fillStyle = '#ffffff'
    ctx.font = '600 16px Inter, system-ui, sans-serif'
    ctx.fillText(title, 96, y)

    ctx.fillStyle = 'rgba(255,255,255,0.62)'
    ctx.font = '300 14px Inter, system-ui, sans-serif'
    ctx.fillText(desc, 96, y + 25)

    ctx.strokeStyle = 'rgba(255,255,255,0.1)'
    ctx.beginPath()
    ctx.moveTo(54, y + 48)
    ctx.lineTo(586, y + 48)
    ctx.stroke()

    y += 90
  })

  ctx.fillStyle = 'rgba(255,255,255,0.72)'
  ctx.font = 'italic 18px Georgia, serif'
  ctx.fillText('“Applying chemometrics & analytical', 54, 694)
  ctx.fillText('instruments to forensic evidence.”', 54, 722)

  ctx.strokeStyle = 'rgba(255,255,255,0.2)'
  ctx.beginPath()
  ctx.moveTo(54, 788)
  ctx.lineTo(586, 788)
  ctx.stroke()

  ctx.fillStyle = 'rgba(255,255,255,0.48)'
  ctx.font = '500 13px Inter, system-ui, sans-serif'
  ctx.fillText('FACULTY PASS · FST-01', 54, 824)
  ctx.textAlign = 'right'
  ctx.fillText('CLICK TO FLIP', 586, 824)
  ctx.textAlign = 'left'

  return canvas.toDataURL('image/png')
}

function buildFrontTexture(portrait?: HTMLImageElement): string {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 900
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  ctx.fillStyle = '#080808'
  ctx.fillRect(0, 0, 640, 900)

  ctx.strokeStyle = 'rgba(255,255,255,0.24)'
  ctx.lineWidth = 2
  ctx.strokeRect(26, 26, 588, 848)

  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.font = '500 13px Inter, system-ui, sans-serif'
  ctx.fillText('DEPARTMENT OF FORENSIC SCIENCE', 54, 108)

  ctx.textAlign = 'right'
  ctx.fillStyle = 'rgba(255,255,255,0.82)'
  ctx.fillText('LPU · FST', 586, 108)
  ctx.textAlign = 'left'

  ctx.strokeStyle = 'rgba(255,255,255,0.16)'
  ctx.beginPath()
  ctx.moveTo(54, 128)
  ctx.lineTo(586, 128)
  ctx.stroke()

  const px = 54
  const py = 152
  const pw = 532
  const ph = 460
  ctx.fillStyle = '#111111'
  ctx.fillRect(px, py, pw, ph)

  if (portrait && portrait.naturalWidth > 0) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(px, py, pw, ph)
    ctx.clip()

    const scale = Math.max(pw / portrait.naturalWidth, ph / portrait.naturalHeight)
    const dw = portrait.naturalWidth * scale
    const dh = portrait.naturalHeight * scale
    const dx = px + (pw - dw) / 2
    const dy = py + (ph - dh) * 0.16
    ctx.filter = 'grayscale(100%) contrast(112%)'
    ctx.drawImage(portrait, dx, dy, dw, dh)
    ctx.restore()

    const grad = ctx.createLinearGradient(0, py + ph - 120, 0, py + ph)
    grad.addColorStop(0, 'rgba(8,8,8,0)')
    grad.addColorStop(1, 'rgba(8,8,8,0.82)')
    ctx.fillStyle = grad
    ctx.fillRect(px, py + ph - 120, pw, 120)
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.strokeRect(px, py, pw, ph)

  ctx.fillStyle = '#ffffff'
  ctx.font = 'italic 44px Georgia, serif'
  ctx.fillText('Dr. Pooja Rana', 54, 682)

  ctx.fillStyle = 'rgba(255,255,255,0.75)'
  ctx.font = '500 15px Inter, system-ui, sans-serif'
  ctx.fillText('ASSISTANT PROFESSOR OF FORENSIC SCIENCE', 54, 718)

  ctx.fillStyle = 'rgba(255,255,255,0.52)'
  ctx.font = '400 14px Inter, system-ui, sans-serif'
  ctx.fillText('PH.D., UGC-NET, JRF/SRF (FORENSIC SCIENCE)', 54, 744)

  ctx.strokeStyle = 'rgba(255,255,255,0.18)'
  ctx.beginPath()
  ctx.moveTo(54, 786)
  ctx.lineTo(586, 786)
  ctx.stroke()

  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.font = '400 12px Inter, system-ui, sans-serif'
  ctx.fillText('LOVELY PROFESSIONAL UNIVERSITY', 54, 824)

  ctx.textAlign = 'right'
  ctx.fillStyle = 'rgba(255,255,255,0.68)'
  ctx.fillText('PHAGWARA · BIKANER', 586, 824)
  ctx.textAlign = 'left'

  return canvas.toDataURL('image/png')
}

interface FloatingLanyardProps {
  visibleOnView: boolean
  navbarHidden: boolean
}

export function FloatingLanyard({ visibleOnView, navbarHidden }: FloatingLanyardProps) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [resetSeed, setResetSeed] = useState(0)
  const [textures, setTextures] = useState<{
    front: string
    back: string
    strap: string
  }>({
    front: '',
    back: '',
    strap: '',
  })

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const sync = () => setIsMobile(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 240
      setScrolledPastHero((prev) => (prev === next ? prev : next))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    let active = true
    let timeoutId = 0

    const generateAll = async () => {
      try {
        await document.fonts.ready
      } catch {
        // Proceed with system fallback fonts
      }

      const strap = buildStrapTexture()
      const back = buildBackTexture()

      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        if (!active) return
        setTextures({
          front: buildFrontTexture(img),
          back,
          strap,
        })
      }
      img.onerror = () => {
        if (!active) return
        setTextures({
          front: buildFrontTexture(),
          back,
          strap,
        })
      }
      img.src = ABOUT_IMAGE
    }

    // Defer PNG canvas generation slightly so initial Hero paint stays zero-jank
    timeoutId = window.setTimeout(() => {
      if (active) void generateAll()
    }, 650)

    return () => {
      active = false
      window.clearTimeout(timeoutId)
    }
  }, [])

  const isActive = visibleOnView && scrolledPastHero && Boolean(textures.front)

  return (
    <AnimatePresence>
      {isActive && (
        <div className="print:hidden">
          {/* Corner controls */}
          <motion.div
            key="lanyard-controls"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className={`fixed right-3 sm:right-6 z-40 flex items-center gap-1.5 transition-[top] duration-300 ${
              navbarHidden ? 'top-3.5' : 'top-[72px]'
            }`}
          >
            {minimized ? (
              <button
                type="button"
                onClick={() => {
                  setMinimized(false)
                  setResetSeed((s) => s + 1)
                }}
                className="inline-flex items-center gap-2 bg-black/90 border border-white/25 px-3 py-1.5 font-sans text-[0.62rem] tracking-[0.2em] uppercase text-white/85 hover:bg-white hover:text-black transition-all shadow-lg"
                aria-label="Drop 3D Faculty Credential Badge"
              >
                <BadgeCheck size={13} />
                <span>Pass · FST-01</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setResetSeed((s) => s + 1)}
                  className="p-1.5 bg-black/85 border border-white/20 text-white/60 hover:text-white hover:border-white/45 transition-colors"
                  aria-label="Re-drop 3D badge"
                  title="Re-drop badge"
                >
                  <RotateCw size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => setMinimized(true)}
                  className="p-1.5 bg-black/85 border border-white/20 text-white/60 hover:text-white hover:border-white/45 transition-colors"
                  aria-label="Minimize 3D badge"
                  title="Minimize badge"
                >
                  <X size={12} />
                </button>
              </>
            )}
          </motion.div>

          {/* Enlarged top-right hanging 3D Lanyard */}
          {!minimized && (
            <motion.div
              key="floating-lanyard-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`fixed right-0 sm:right-2 z-30 pointer-events-none transition-[top] duration-300 w-[154px] h-[238px] sm:w-[290px] sm:h-[440px] lg:w-[345px] lg:h-[520px] xl:w-[390px] xl:h-[575px] ${
                navbarHidden ? 'top-0' : 'top-16'
              }`}
            >
              <Suspense fallback={null}>
                <Lanyard
                  key={resetSeed}
                  frontImage={textures.front}
                  backImage={textures.back}
                  strapImage={textures.strap}
                  cardColor="#090909"
                  strapColor="#121212"
                  orientation="portrait"
                  finish="matte"
                  metal="graphite"
                  cornerRadius={0.08}
                  strapWidth={0.86}
                  strapLength={0.18}
                  size={isMobile ? 0.56 : 0.68}
                  anchor="center"
                  gravity={1}
                  damping={0.48}
                  elasticity={0.38}
                  breeze={0}
                  interactive={true}
                  intro={true}
                  passThrough={true}
                  className="w-full h-full"
                />
              </Suspense>
            </motion.div>
          )}
        </div>
      )}
    </AnimatePresence>
  )
}
