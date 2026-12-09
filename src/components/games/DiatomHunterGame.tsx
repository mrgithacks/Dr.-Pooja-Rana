import { useEffect, useRef, useState } from 'react'
import { Crosshair, Eye, RotateCw, Ruler, Sparkles } from 'lucide-react'

interface DiatomHunterGameProps {
  onComplete: (score: number, detail: string) => void
  onNextGame: () => void
}

interface TargetDiatom {
  id: string
  genus: string
  shape: 'navicula' | 'cyclotella' | 'fragilaria'
  x: number
  y: number
  z: number
  angle: number
  lengthUm: number
  pixelSpan: number
  found: boolean
}

interface DebrisParticle {
  x: number
  y: number
  z: number
  r: number
  rot: number
  type: 'silt' | 'bubble'
}

const SLIDE_SIZE = 1280

function createInitialDiatoms(): TargetDiatom[] {
  return [
    {
      id: 'd1',
      genus: 'Navicula',
      shape: 'navicula',
      x: 340 + Math.random() * 140,
      y: 340 + Math.random() * 140,
      z: 0.34,
      angle: 0.48,
      lengthUm: 48,
      pixelSpan: 96,
      found: false,
    },
    {
      id: 'd2',
      genus: 'Cyclotella',
      shape: 'cyclotella',
      x: 780 + Math.random() * 160,
      y: 430 + Math.random() * 180,
      z: 0.62,
      angle: 0.15,
      lengthUm: 36,
      pixelSpan: 76,
      found: false,
    },
    {
      id: 'd3',
      genus: 'Fragilaria',
      shape: 'fragilaria',
      x: 520 + Math.random() * 220,
      y: 840 + Math.random() * 160,
      z: 0.84,
      angle: -0.35,
      lengthUm: 62,
      pixelSpan: 112,
      found: false,
    },
  ]
}

function createDebris(): DebrisParticle[] {
  const list: DebrisParticle[] = []
  for (let i = 0; i < 110; i++) {
    list.push({
      x: 90 + Math.random() * (SLIDE_SIZE - 180),
      y: 90 + Math.random() * (SLIDE_SIZE - 180),
      z: Math.random(),
      r: 2 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      type: i % 5 === 0 ? 'bubble' : 'silt',
    })
  }
  return list
}

function drawDiatomGeometry(
  ctx: CanvasRenderingContext2D,
  d: TargetDiatom,
  sharpness: number,
  phaseContrast: boolean,
) {
  ctx.save()
  ctx.translate(d.x, d.y)
  ctx.rotate(d.angle)

  const blurFactor = 1 - sharpness
  const alpha = d.found ? 0.96 : 0.24 + sharpness * 0.72
  const haloWidth = 1.5 + blurFactor * 14
  const haloAlpha = d.found ? 0.12 : Math.max(0.05, blurFactor * 0.28)
  const tintRgb = phaseContrast ? '210, 232, 255' : '255, 255, 255'

  const strokeValves = (lineW: number, strokeA: number, drawDetails: boolean) => {
    ctx.strokeStyle = `rgba(${tintRgb}, ${strokeA})`
    ctx.fillStyle = `rgba(255, 255, 255, ${strokeA * 0.1})`
    ctx.lineWidth = lineW

    if (d.shape === 'navicula') {
      const hw = d.pixelSpan / 2
      const hh = 19
      ctx.beginPath()
      ctx.moveTo(-hw, 0)
      ctx.quadraticCurveTo(0, -hh, hw, 0)
      ctx.quadraticCurveTo(0, hh, -hw, 0)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      if (drawDetails) {
        ctx.beginPath()
        ctx.moveTo(-hw * 0.8, 0)
        ctx.lineTo(hw * 0.8, 0)
        for (let sx = -hw * 0.65; sx <= hw * 0.65; sx += 9) {
          const ySpan = hh * (1 - (sx / hw) ** 2) * 0.48
          ctx.moveTo(sx, -ySpan)
          ctx.lineTo(sx, ySpan)
        }
        ctx.stroke()
      }
    } else if (d.shape === 'cyclotella') {
      const r = d.pixelSpan / 2
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      if (drawDetails) {
        ctx.beginPath()
        ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2)
        ctx.stroke()

        for (let a = 0; a < Math.PI * 2; a += Math.PI / 10) {
          ctx.beginPath()
          ctx.moveTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6)
          ctx.lineTo(Math.cos(a) * r * 0.94, Math.sin(a) * r * 0.94)
          ctx.stroke()
        }
      }
    } else {
      const hw = d.pixelSpan / 2
      const cellW = 14
      const h = 34
      for (let cx = -hw; cx <= hw - cellW; cx += cellW) {
        ctx.strokeRect(cx, -h / 2, cellW, h)
        ctx.fillRect(cx, -h / 2, cellW, h)
        if (drawDetails) {
          ctx.beginPath()
          ctx.moveTo(cx + 3, -h * 0.3)
          ctx.lineTo(cx + cellW - 3, -h * 0.3)
          ctx.moveTo(cx + 3, h * 0.3)
          ctx.lineTo(cx + cellW - 3, h * 0.3)
          ctx.stroke()
        }
      }
    }
  }

  // Zero-cost optical diffraction blur (avoids laggy ctx.filter passes at 60fps)
  if (blurFactor > 0.14) {
    strokeValves(haloWidth, haloAlpha, false)
  }
  strokeValves(d.found ? 2 : 1.5, alpha, sharpness > 0.45 || d.found)

  if (d.found) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'
    ctx.setLineDash([4, 4])
    ctx.strokeRect(-d.pixelSpan / 2 - 10, -d.pixelSpan / 2 - 10, d.pixelSpan + 20, d.pixelSpan + 20)
    ctx.setLineDash([])
  }

  ctx.restore()
}

export function DiatomHunterGame({ onComplete, onNextGame }: DiatomHunterGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [diatoms, setDiatoms] = useState<TargetDiatom[]>(() => createInitialDiatoms())
  const [focusDepth, setFocusDepth] = useState(0.18)
  const [caliperUm, setCaliperUm] = useState(40)
  const [phaseContrast, setPhaseContrast] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [statusMsg, setStatusMsg] = useState(
    'Pan slide to locate glowing frustules, then tune Focus Depth.',
  )

  const cameraRef = useRef({ x: 380, y: 380, dragActive: false, lastX: 0, lastY: 0, moved: false })
  const debrisRef = useRef<DebrisParticle[]>(createDebris())
  const stateRef = useRef({ diatoms, focusDepth, caliperUm, phaseContrast, selectedId })
  stateRef.current = { diatoms, focusDepth, caliperUm, phaseContrast, selectedId }

  const foundCount = diatoms.filter((d) => d.found).length
  const allFound = foundCount === diatoms.length
  const activeTarget = diatoms.find((d) => d.id === selectedId) ?? null

  useEffect(() => {
    if (allFound) return
    const interval = window.setInterval(() => {
      setElapsedSec((s) => s + 1)
    }, 1000)
    return () => window.clearInterval(interval)
  }, [allFound])

  // Render loop for circular darkfield ocular
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const render = () => {
      const size = canvas.width
      const half = size / 2
      const { diatoms: list, focusDepth: f, caliperUm: cal, phaseContrast: pc, selectedId: selId } =
        stateRef.current
      const cam = cameraRef.current

      ctx.clearRect(0, 0, size, size)

      // Circular darkfield ocular mask
      ctx.save()
      ctx.beginPath()
      ctx.arc(half, half, half - 4, 0, Math.PI * 2)
      ctx.clip()

      // Field background gradient
      const bg = ctx.createRadialGradient(half, half, 20, half, half, half)
      bg.addColorStop(0, pc ? '#11161c' : '#0b0b0b')
      bg.addColorStop(1, '#020202')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, size, size)

      // Transform into slide world coordinates
      ctx.save()
      ctx.translate(half - cam.x, half - cam.y)

      // Subtle slide grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.035)'
      ctx.lineWidth = 1
      for (let gx = 0; gx <= SLIDE_SIZE; gx += 120) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, SLIDE_SIZE)
        ctx.stroke()
      }
      for (let gy = 0; gy <= SLIDE_SIZE; gy += 120) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(SLIDE_SIZE, gy)
        ctx.stroke()
      }

      // Render out-of-focus mineral silt and bubbles (culled to lens viewport)
      const viewCullSq = (half + 40) * (half + 40)
      debrisRef.current.forEach((p) => {
        const dxCam = p.x - cam.x
        const dyCam = p.y - cam.y
        if (dxCam * dxCam + dyCam * dyCam > viewCullSq) return
        const dist = Math.abs(p.z - f)
        const sharp = Math.max(0, 1 - dist * 4.5)
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.globalAlpha = 0.08 + sharp * 0.22
        if (p.type === 'bubble') {
          ctx.strokeStyle = '#ffffff'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(0, 0, p.r * (1 + dist * 2), 0, Math.PI * 2)
          ctx.stroke()
        } else {
          ctx.fillStyle = '#d4d4d4'
          ctx.fillRect(-p.r / 2, -p.r / 2, p.r * (1 + dist * 1.4), p.r * 0.7)
        }
        ctx.restore()
      })

      // Render target diatoms
      list.forEach((d) => {
        const dist = Math.abs(d.z - f)
        const sharpness = Math.max(0, 1 - dist * 5.2)
        drawDiatomGeometry(ctx, d, sharpness, pc)
      })

      ctx.restore()

      // Ocular center reticle & adjustable digital micrometer caliper jaws
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(half - 24, half)
      ctx.lineTo(half + 24, half)
      ctx.moveTo(half, half - 24)
      ctx.lineTo(half, half + 24)
      ctx.stroke()

      if (selId) {
        const jawSpan = cal * 1.95
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(half - jawSpan / 2, half - 28)
        ctx.lineTo(half - jawSpan / 2, half + 28)
        ctx.moveTo(half + jawSpan / 2, half - 28)
        ctx.lineTo(half + jawSpan / 2, half + 28)
        ctx.moveTo(half - jawSpan / 2, half)
        ctx.lineTo(half + jawSpan / 2, half)
        ctx.stroke()
      }

      // Vignette ring inside lens
      const vig = ctx.createRadialGradient(half, half, half * 0.72, half, half, half)
      vig.addColorStop(0, 'rgba(0,0,0,0)')
      vig.addColorStop(1, 'rgba(0,0,0,0.88)')
      ctx.fillStyle = vig
      ctx.fillRect(0, 0, size, size)
      ctx.restore()

      // Outer micrometer ring ticks
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(half, half, half - 4, 0, Math.PI * 2)
      ctx.stroke()

      raf = requestAnimationFrame(render)
    }

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      setFocusDepth((prev) =>
        Number(Math.max(0, Math.min(1, prev + e.deltaY * 0.0008)).toFixed(2)),
      )
    }

    canvas.addEventListener('wheel', handleWheel, { passive: false })
    raf = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('wheel', handleWheel)
    }
  }, [])

  const checkCenteredCandidate = (cx: number, cy: number, currentFocus: number) => {
    const hit = diatoms.find(
      (d) => !d.found && Math.hypot(d.x - cx, d.y - cy) < d.pixelSpan * 0.85,
    )
    if (!hit) {
      setSelectedId(null)
      return
    }
    setSelectedId(hit.id)
    const sharp = Math.max(0, 1 - Math.abs(hit.z - currentFocus) * 5.2)
    if (sharp > 0.72) {
      setStatusMsg(
        `${hit.genus} centered & in focus! Match the µm caliper jaw width (${hit.lengthUm} µm approx) and Lock.`,
      )
    } else {
      setStatusMsg(
        `${hit.genus} detected in field — adjust Fine Focus Dial until silhouette sharpens!`,
      )
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    cameraRef.current.dragActive = true
    cameraRef.current.lastX = e.clientX
    cameraRef.current.lastY = e.clientY
    cameraRef.current.moved = false
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cam = cameraRef.current
    if (!cam.dragActive) return
    const dx = e.clientX - cam.lastX
    const dy = e.clientY - cam.lastY
    if (Math.hypot(dx, dy) > 3) cam.moved = true
    cam.lastX = e.clientX
    cam.lastY = e.clientY
    cam.x = Math.max(180, Math.min(SLIDE_SIZE - 180, cam.x - dx * 1.15))
    cam.y = Math.max(180, Math.min(SLIDE_SIZE - 180, cam.y - dy * 1.15))
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cam = cameraRef.current
    if (!cam.dragActive) return
    cam.dragActive = false

    if (!cam.moved && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      const scale = canvasRef.current.width / rect.width
      const clickWorldX = cam.x + ((e.clientX - rect.left) * scale - canvasRef.current.width / 2)
      const clickWorldY = cam.y + ((e.clientY - rect.top) * scale - canvasRef.current.height / 2)

      const tapped = diatoms.find(
        (d) => !d.found && Math.hypot(d.x - clickWorldX, d.y - clickWorldY) < 75,
      )
      if (tapped) {
        cam.x = tapped.x
        cam.y = tapped.y
        setSelectedId(tapped.id)
        const sharp = Math.max(0, 1 - Math.abs(tapped.z - focusDepth) * 5.2)
        setStatusMsg(
          sharp > 0.72
            ? `Centered ${tapped.genus}! Align caliper jaws & Lock Specimen.`
            : `Centered ${tapped.genus}. Tune Focus Depth to bring frustule ribs sharp.`,
        )
        return
      }
    }
    checkCenteredCandidate(cam.x, cam.y, focusDepth)
  }

  const handleLockSpecimen = () => {
    if (!activeTarget) return
    const sharp = Math.max(0, 1 - Math.abs(activeTarget.z - focusDepth) * 5.2)
    if (sharp < 0.7) {
      setStatusMsg('Specimen is still blurred! Adjust Focus Depth before locking.')
      return
    }
    const calDiff = Math.abs(caliperUm - activeTarget.lengthUm)
    if (calDiff > 7) {
      setStatusMsg(
        `Caliper jaws misaligned (${caliperUm} µm). Adjust micrometer jaws cleanly across frustule ends!`,
      )
      return
    }

    const updated = diatoms.map((d) =>
      d.id === activeTarget.id ? { ...d, found: true } : d,
    )
    setDiatoms(updated)
    setSelectedId(null)

    const doneCount = updated.filter((d) => d.found).length
    if (doneCount === updated.length) {
      const precision = Math.max(78, Math.round(100 - elapsedSec * 0.25))
      setStatusMsg('All 3 Saryu River diatom genera isolated and measured!')
      onComplete(precision, `${elapsedSec}s · ${precision}% Optical Precision`)
    } else {
      setStatusMsg(
        `Locked ${activeTarget.genus} (${activeTarget.lengthUm} µm). Scan slide for remaining genera (${doneCount}/3).`,
      )
    }
  }

  const handleReset = () => {
    setDiatoms(createInitialDiatoms())
    debrisRef.current = createDebris()
    cameraRef.current = { x: 380, y: 380, dragActive: false, lastX: 0, lastY: 0, moved: false }
    setFocusDepth(0.18)
    setSelectedId(null)
    setElapsedSec(0)
    setStatusMsg('New Saryu River aquatic slide mounted. Pan & tune focus.')
  }

  const activeSharpness = activeTarget
    ? Math.round(Math.max(0, 1 - Math.abs(activeTarget.z - focusDepth) * 5.2) * 100)
    : 0

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      {/* Left: Circular Darkfield Ocular Canvas */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <div className="relative w-full max-w-[460px] aspect-square">
          <canvas
            ref={canvasRef}
            width={520}
            height={520}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-full touch-none cursor-grab active:cursor-grabbing rounded-full"
          />
          <div className="pointer-events-none -mt-3 sm:mt-0 sm:absolute sm:-bottom-3 sm:left-1/2 sm:-translate-x-1/2 mx-auto max-w-[92%] bg-black border border-white/20 px-3 sm:px-4 py-1.5 font-mono text-[0.58rem] sm:text-[0.62rem] tracking-[0.16em] sm:tracking-[0.22em] uppercase text-white/65 text-center leading-tight">
            DRAG TO PAN SLIDE · TAP DIATOM TO CENTER
          </div>
        </div>
      </div>

      {/* Right: Optical Console HUD */}
      <div className="lg:col-span-5 border border-white/15 bg-[#050505] p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.24em] uppercase text-white/45">
              SARYU RIVER AQUATIC SAMPLE
            </p>
            <h2 className="font-serif italic text-2xl text-white">Optical Console</h2>
          </div>
          <div className="text-right font-mono text-xs text-white/75">
            <span className="block text-[0.6rem] text-white/40 uppercase">Resolved</span>
            {foundCount} / {diatoms.length}
          </div>
        </div>

        <p className="font-sans font-light text-xs sm:text-sm text-white/75 bg-black border border-white/10 p-3.5 leading-relaxed">
          {statusMsg}
        </p>

        {/* Coarse/Fine Focus Z-Depth Dial */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[0.68rem] tracking-[0.18em] uppercase">
            <span className="inline-flex items-center gap-1.5 text-white/70">
              <Eye size={13} />
              <span>Z-Depth Fine Focus</span>
            </span>
            <span className="text-white">{(focusDepth * 100).toFixed(0)} µm</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={focusDepth}
            onChange={(e) => {
              const next = parseFloat(e.target.value)
              setFocusDepth(next)
              checkCenteredCandidate(cameraRef.current.x, cameraRef.current.y, next)
            }}
            className="w-full accent-white cursor-pointer"
          />
          {activeTarget && (
            <div className="flex items-center justify-between font-mono text-[0.62rem] uppercase text-white/50">
              <span>Target sharpness ({activeTarget.genus})</span>
              <span className={activeSharpness >= 72 ? 'text-white' : 'text-white/45'}>
                {activeSharpness}%
              </span>
            </div>
          )}
        </div>

        {/* Micrometer Caliper Jaws */}
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between font-mono text-[0.68rem] tracking-[0.18em] uppercase">
            <span className="inline-flex items-center gap-1.5 text-white/70">
              <Ruler size={13} />
              <span>Caliper Jaw Span</span>
            </span>
            <span className="text-white">{caliperUm} µm</span>
          </div>
          <input
            type="range"
            min={20}
            max={80}
            step={1}
            value={caliperUm}
            onChange={(e) => setCaliperUm(parseInt(e.target.value, 10))}
            className="w-full accent-white cursor-pointer"
          />
        </div>

        {/* Checklist */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
          {diatoms.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                if (d.found) return
                cameraRef.current.x = d.x + (Math.random() - 0.5) * 40
                cameraRef.current.y = d.y + (Math.random() - 0.5) * 40
                setSelectedId(d.id)
                setStatusMsg(`Slewed stage near ${d.genus} sector — tune Focus & Caliper!`)
              }}
              className={`border p-2.5 text-left transition-colors ${
                d.found
                  ? 'border-white bg-white text-black'
                  : selectedId === d.id
                    ? 'border-white/70 bg-black text-white'
                    : 'border-white/15 bg-black text-white/55 hover:border-white/40'
              }`}
            >
              <span className="block font-mono text-[0.58rem] uppercase opacity-70">
                {d.found ? 'LOCKED' : 'SCAN'}
              </span>
              <span className="font-serif italic text-xs sm:text-sm block truncate">
                {d.genus}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            disabled={!activeTarget || allFound}
            onClick={handleLockSpecimen}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-white text-black px-5 py-3.5 font-sans text-xs tracking-[0.18em] uppercase disabled:opacity-35 hover:bg-white/90 transition-colors"
          >
            <Crosshair size={14} />
            <span>Lock Specimen</span>
          </button>

          <button
            type="button"
            onClick={() => setPhaseContrast((p) => !p)}
            className="border border-white/25 px-4 py-3.5 font-mono text-[0.65rem] tracking-[0.16em] uppercase text-white/75 hover:border-white hover:text-white transition-colors"
            title="Toggle Darkfield / Phase Contrast"
          >
            {phaseContrast ? 'Phase' : 'Darkfield'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="border border-white/25 p-3.5 text-white/70 hover:border-white hover:text-white transition-colors"
            aria-label="Reset slide"
            title="New Slide"
          >
            <RotateCw size={15} />
          </button>
        </div>

        {allFound && (
          <div className="border border-white bg-black p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-white">
              <Sparkles size={16} />
              <span className="font-serif italic text-base">Slide Verified ({elapsedSec}s)</span>
            </div>
            <button
              type="button"
              onClick={onNextGame}
              className="bg-white text-black px-4 py-2 font-sans text-[0.68rem] tracking-[0.18em] uppercase"
            >
              Next: Centrifuge →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
