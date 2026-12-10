import { useEffect, useRef, useState } from 'react'
import { Crosshair, Eye, Lock, RotateCw, Ruler, Sparkles, ZoomIn } from 'lucide-react'
import { playLabSfx, type LevelNumber } from '@/components/games/gameProgress'

interface DiatomHunterGameProps {
  level: LevelNumber
  unlockedLevel: LevelNumber
  muted: boolean
  onSelectLevel: (lvl: LevelNumber) => void
  onComplete: (level: LevelNumber, score: number, detail: string) => void
  onNextGame: () => void
  onBackToHub: () => void
}

type DiatomShape = 'navicula' | 'cyclotella' | 'fragilaria' | 'synedra'

interface TargetDiatom {
  id: string
  genus: string
  ghat: string
  shape: DiatomShape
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

interface LevelRule {
  title: string
  count: number
  debrisCount: number
  focusSlope: number
  minSharpness: number
  caliperTol: number
}

const LEVEL_RULES: Record<LevelNumber, LevelRule> = {
  1: {
    title: 'Clear Pond Reference',
    count: 2,
    debrisCount: 55,
    focusSlope: 3.8,
    minSharpness: 0.64,
    caliperTol: 9,
  },
  2: {
    title: 'Saryu Ghat Digest',
    count: 3,
    debrisCount: 110,
    focusSlope: 4.9,
    minSharpness: 0.72,
    caliperTol: 7,
  },
  3: {
    title: 'Deep Floodwater Survey',
    count: 4,
    debrisCount: 170,
    focusSlope: 5.9,
    minSharpness: 0.78,
    caliperTol: 5,
  },
}

const SLIDE_SIZE = 1280

function createLevelDiatoms(level: LevelNumber): TargetDiatom[] {
  const pool: TargetDiatom[] = [
    {
      id: 'd1',
      genus: 'Navicula',
      ghat: 'Guptar Ghat',
      shape: 'navicula',
      x: 320 + Math.random() * 140,
      y: 330 + Math.random() * 140,
      z: 0.34,
      angle: 0.48,
      lengthUm: 48,
      pixelSpan: 96,
      found: false,
    },
    {
      id: 'd2',
      genus: 'Cyclotella',
      ghat: 'Ram Ki Paidi',
      shape: 'cyclotella',
      x: 780 + Math.random() * 160,
      y: 410 + Math.random() * 180,
      z: 0.62,
      angle: 0.15,
      lengthUm: 36,
      pixelSpan: 76,
      found: false,
    },
    {
      id: 'd3',
      genus: 'Fragilaria',
      ghat: 'Naya Ghat',
      shape: 'fragilaria',
      x: 500 + Math.random() * 220,
      y: 840 + Math.random() * 160,
      z: 0.84,
      angle: -0.35,
      lengthUm: 62,
      pixelSpan: 112,
      found: false,
    },
    {
      id: 'd4',
      genus: 'Synedra',
      ghat: 'Raj Ghat',
      shape: 'synedra',
      x: 840 + Math.random() * 160,
      y: 860 + Math.random() * 150,
      z: 0.48,
      angle: -0.72,
      lengthUm: 72,
      pixelSpan: 124,
      found: false,
    },
  ]

  return pool.slice(0, LEVEL_RULES[level].count)
}

function createDebris(count: number): DebrisParticle[] {
  const list: DebrisParticle[] = []
  for (let i = 0; i < count; i++) {
    list.push({
      x: 80 + Math.random() * (SLIDE_SIZE - 160),
      y: 80 + Math.random() * (SLIDE_SIZE - 160),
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
  irisContrast: number,
) {
  ctx.save()
  ctx.translate(d.x, d.y)
  ctx.rotate(d.angle)

  const blurFactor = 1 - sharpness
  const alpha = Math.min(1, (d.found ? 0.98 : 0.22 + sharpness * 0.76) * irisContrast)
  const haloWidth = 1.5 + blurFactor * 14
  const haloAlpha = d.found ? 0.12 : Math.max(0.05, blurFactor * 0.28)
  const tintRgb = phaseContrast ? '205, 232, 255' : '255, 255, 255'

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
    } else if (d.shape === 'fragilaria') {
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
    } else {
      const hw = d.pixelSpan / 2
      const hh = 8.5
      ctx.beginPath()
      ctx.moveTo(-hw, 0)
      ctx.quadraticCurveTo(0, -hh, hw, 0)
      ctx.quadraticCurveTo(0, hh, -hw, 0)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      if (drawDetails) {
        ctx.beginPath()
        ctx.moveTo(-hw * 0.88, 0)
        ctx.lineTo(hw * 0.88, 0)
        for (let sx = -hw * 0.72; sx <= hw * 0.72; sx += 7) {
          ctx.moveTo(sx, -hh * 0.45)
          ctx.lineTo(sx, hh * 0.45)
        }
        ctx.stroke()
      }
    }
  }

  if (blurFactor > 0.14) {
    strokeValves(haloWidth, haloAlpha, false)
  }
  strokeValves(d.found ? 2 : 1.5, alpha, sharpness > 0.45 || d.found)

  if (d.found) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'
    ctx.setLineDash([4, 4])
    ctx.strokeRect(
      -d.pixelSpan / 2 - 10,
      -d.pixelSpan / 2 - 10,
      d.pixelSpan + 20,
      d.pixelSpan + 20,
    )
    ctx.setLineDash([])
  }

  ctx.restore()
}

export function DiatomHunterGame({
  level,
  unlockedLevel,
  muted,
  onSelectLevel,
  onComplete,
  onNextGame,
}: DiatomHunterGameProps) {
  const rule = LEVEL_RULES[level]
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [diatoms, setDiatoms] = useState<TargetDiatom[]>(() => createLevelDiatoms(level))
  const [focusDepth, setFocusDepth] = useState(0.18)
  const [caliperUm, setCaliperUm] = useState(40)
  const [phaseContrast, setPhaseContrast] = useState(false)
  const [oilImmersion, setOilImmersion] = useState(false)
  const [irisContrast, setIrisContrast] = useState(1.0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [elapsedSec, setElapsedSec] = useState(0)
  const [stagePos, setStagePos] = useState({ x: 380, y: 380 })
  const [statusMsg, setStatusMsg] = useState(
    `Level ${level} (${rule.title}): Isolate ${rule.count} Saryu River diatom genera within ±${rule.caliperTol} µm caliper tolerance.`,
  )

  const cameraRef = useRef({ x: 380, y: 380, dragActive: false, lastX: 0, lastY: 0, moved: false })
  const visitedSectorsRef = useRef<Set<string>>(new Set(['2,2']))
  const debrisRef = useRef<DebrisParticle[]>(createDebris(rule.debrisCount))
  const stateRef = useRef({
    diatoms,
    focusDepth,
    caliperUm,
    phaseContrast,
    oilImmersion,
    irisContrast,
    selectedId,
    focusSlope: rule.focusSlope,
  })
  stateRef.current = {
    diatoms,
    focusDepth,
    caliperUm,
    phaseContrast,
    oilImmersion,
    irisContrast,
    selectedId,
    focusSlope: rule.focusSlope,
  }

  // Re-initialize cleanly when switching levels
  useEffect(() => {
    const nextRule = LEVEL_RULES[level]
    setDiatoms(createLevelDiatoms(level))
    debrisRef.current = createDebris(nextRule.debrisCount)
    visitedSectorsRef.current = new Set(['2,2'])
    cameraRef.current = { x: 380, y: 380, dragActive: false, lastX: 0, lastY: 0, moved: false }
    setStagePos({ x: 380, y: 380 })
    setFocusDepth(0.18)
    setSelectedId(null)
    setElapsedSec(0)
    setStatusMsg(
      `Level ${level} (${nextRule.title}): Isolate ${nextRule.count} genera (±${nextRule.caliperTol} µm tolerance).`,
    )
  }, [level])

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

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const render = () => {
      const size = canvas.width
      const half = size / 2
      const {
        diatoms: list,
        focusDepth: f,
        caliperUm: cal,
        phaseContrast: pc,
        oilImmersion: oil,
        irisContrast: iris,
        selectedId: selId,
        focusSlope,
      } = stateRef.current
      const cam = cameraRef.current
      const zoom = oil ? 1.48 : 1.0

      ctx.clearRect(0, 0, size, size)

      ctx.save()
      ctx.beginPath()
      ctx.arc(half, half, half - 4, 0, Math.PI * 2)
      ctx.clip()

      const bg = ctx.createRadialGradient(half, half, 20, half, half, half)
      bg.addColorStop(0, pc ? '#101820' : '#0b0b0b')
      bg.addColorStop(1, '#020202')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, size, size)

      ctx.save()
      ctx.translate(half, half)
      ctx.scale(zoom, zoom)
      ctx.translate(-cam.x, -cam.y)

      ctx.strokeStyle = 'rgba(255,255,255,0.035)'
      ctx.lineWidth = 1 / zoom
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

      const cullRadius = (half + 40) / zoom
      const viewCullSq = cullRadius * cullRadius
      debrisRef.current.forEach((p) => {
        const dxCam = p.x - cam.x
        const dyCam = p.y - cam.y
        if (dxCam * dxCam + dyCam * dyCam > viewCullSq) return
        const dist = Math.abs(p.z - f)
        const sharp = Math.max(0, 1 - dist * 4.5)
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.globalAlpha = Math.min(0.65, (0.08 + sharp * 0.22) * iris)
        if (p.type === 'bubble') {
          ctx.strokeStyle = '#ffffff'
          ctx.lineWidth = 1 / zoom
          ctx.beginPath()
          ctx.arc(0, 0, p.r * (1 + dist * 2), 0, Math.PI * 2)
          ctx.stroke()
        } else {
          ctx.fillStyle = '#d4d4d4'
          ctx.fillRect(-p.r / 2, -p.r / 2, p.r * (1 + dist * 1.4), p.r * 0.7)
        }
        ctx.restore()
      })

      list.forEach((d) => {
        const dist = Math.abs(d.z - f)
        const sharpness = Math.max(0, 1 - dist * focusSlope)
        drawDiatomGeometry(ctx, d, sharpness, pc, iris)
      })

      ctx.restore()

      ctx.strokeStyle = 'rgba(255,255,255,0.22)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(half - 24, half)
      ctx.lineTo(half + 24, half)
      ctx.moveTo(half, half - 24)
      ctx.lineTo(half, half + 24)
      ctx.stroke()

      if (selId) {
        const jawSpan = cal * 1.95 * zoom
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

      const vig = ctx.createRadialGradient(half, half, half * 0.72, half, half, half)
      vig.addColorStop(0, 'rgba(0,0,0,0)')
      vig.addColorStop(1, 'rgba(0,0,0,0.88)')
      ctx.fillStyle = vig
      ctx.fillRect(0, 0, size, size)

      ctx.fillStyle = 'rgba(255,255,255,0.55)'
      ctx.font = '10px monospace'
      ctx.textAlign = 'center'
      ctx.fillText(
        `${oil ? '100× OIL' : '40× DRY'} · X:${Math.round(cam.x)} Y:${Math.round(cam.y)} µm`,
        half,
        42,
      )
      ctx.restore()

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

  const markVisitedSector = (cx: number, cy: number) => {
    const sx = Math.min(7, Math.max(0, Math.floor((cx / SLIDE_SIZE) * 8)))
    const sy = Math.min(7, Math.max(0, Math.floor((cy / SLIDE_SIZE) * 8)))
    visitedSectorsRef.current.add(`${sx},${sy}`)
  }

  const checkCenteredCandidate = (cx: number, cy: number, currentFocus: number) => {
    markVisitedSector(cx, cy)
    setStagePos({ x: Math.round(cx), y: Math.round(cy) })
    const hit = diatoms.find(
      (d) => !d.found && Math.hypot(d.x - cx, d.y - cy) < d.pixelSpan * 0.85,
    )
    if (!hit) {
      setSelectedId(null)
      return
    }
    setSelectedId(hit.id)
    const sharp = Math.max(0, 1 - Math.abs(hit.z - currentFocus) * rule.focusSlope)
    if (sharp >= rule.minSharpness) {
      setStatusMsg(
        `${hit.genus} (${hit.ghat}) sharp! Set micrometer jaws (~${hit.lengthUm} µm) & Lock.`,
      )
    } else {
      setStatusMsg(
        `${hit.genus} (${hit.ghat}) in reticle — turn Fine Focus Dial until silhouette sharpens!`,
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
    const panScale = oilImmersion ? 0.78 : 1.15
    cam.x = Math.max(160, Math.min(SLIDE_SIZE - 160, cam.x - dx * panScale))
    cam.y = Math.max(160, Math.min(SLIDE_SIZE - 160, cam.y - dy * panScale))
    markVisitedSector(cam.x, cam.y)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const cam = cameraRef.current
    if (!cam.dragActive) return
    cam.dragActive = false

    if (!cam.moved && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      const scale = canvasRef.current.width / rect.width
      const zoom = oilImmersion ? 1.48 : 1.0
      const clickWorldX =
        cam.x + ((e.clientX - rect.left) * scale - canvasRef.current.width / 2) / zoom
      const clickWorldY =
        cam.y + ((e.clientY - rect.top) * scale - canvasRef.current.height / 2) / zoom

      const tapped = diatoms.find(
        (d) => !d.found && Math.hypot(d.x - clickWorldX, d.y - clickWorldY) < 75,
      )
      if (tapped) {
        cam.x = tapped.x
        cam.y = tapped.y
        markVisitedSector(cam.x, cam.y)
        setStagePos({ x: Math.round(cam.x), y: Math.round(cam.y) })
        setSelectedId(tapped.id)
        const sharp = Math.max(0, 1 - Math.abs(tapped.z - focusDepth) * rule.focusSlope)
        playLabSfx('tick', muted)
        setStatusMsg(
          sharp >= rule.minSharpness
            ? `Centered ${tapped.genus} (${tapped.ghat})! Match caliper jaws & Lock.`
            : `Centered ${tapped.genus} (${tapped.ghat}). Tune Focus Depth for sharp striae.`,
        )
        return
      }
    }
    checkCenteredCandidate(cam.x, cam.y, focusDepth)
  }

  const handleLockSpecimen = () => {
    if (!activeTarget) return
    const sharp = Math.max(0, 1 - Math.abs(activeTarget.z - focusDepth) * rule.focusSlope)
    if (sharp < rule.minSharpness) {
      playLabSfx('error', muted)
      setStatusMsg(
        `Still blurred (${Math.round(sharp * 100)}%)! Need ≥${Math.round(rule.minSharpness * 100)}% focus sharpness.`,
      )
      return
    }
    const tol = oilImmersion ? rule.caliperTol + 1 : rule.caliperTol
    const calDiff = Math.abs(caliperUm - activeTarget.lengthUm)
    if (calDiff > tol) {
      playLabSfx('error', muted)
      setStatusMsg(`Caliper jaws misaligned (${caliperUm} µm). Need within ±${tol} µm!`)
      return
    }

    const updated = diatoms.map((d) =>
      d.id === activeTarget.id ? { ...d, found: true } : d,
    )
    setDiatoms(updated)
    setSelectedId(null)

    const doneCount = updated.filter((d) => d.found).length
    if (doneCount === updated.length) {
      playLabSfx('clear', muted)
      const precision = Math.min(100, Math.max(74, Math.round(100 - elapsedSec * 0.2)))
      setStatusMsg(`Level ${level} complete — all ${updated.length} Saryu genera verified!`)
      onComplete(
        level,
        precision,
        `L${level}: ${updated.length}/${updated.length} Genera · ${elapsedSec}s`,
      )
    } else {
      playLabSfx('lock', muted)
      setStatusMsg(
        `Locked ${activeTarget.genus} (${activeTarget.lengthUm} µm). ${updated.length - doneCount} genera remaining.`,
      )
    }
  }

  const resetCurrentLevel = () => {
    setDiatoms(createLevelDiatoms(level))
    debrisRef.current = createDebris(rule.debrisCount)
    visitedSectorsRef.current = new Set(['2,2'])
    cameraRef.current = { x: 380, y: 380, dragActive: false, lastX: 0, lastY: 0, moved: false }
    setStagePos({ x: 380, y: 380 })
    setFocusDepth(0.18)
    setSelectedId(null)
    setElapsedSec(0)
    setStatusMsg(`Reset Level ${level} (${rule.title}). Pan & calibrate ocular focus.`)
  }

  const activeSharpness = activeTarget
    ? Math.round(Math.max(0, 1 - Math.abs(activeTarget.z - focusDepth) * rule.focusSlope) * 100)
    : 0

  return (
    <div className="space-y-6">
      {/* Level Stepper Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/15 bg-[#050505] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 bg-white text-black font-mono text-[10px] tracking-[0.18em] uppercase font-semibold">
            V3.0 · LEVEL 0{level}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/65">
            {rule.title} · Shukla, Rana et al. (2023)
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {([1, 2, 3] as LevelNumber[]).map((lvl) => {
            const locked = lvl > unlockedLevel
            const active = lvl === level
            return (
              <button
                key={lvl}
                type="button"
                disabled={locked}
                onClick={() => onSelectLevel(lvl)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? 'bg-white text-black border-white font-semibold'
                    : locked
                      ? 'border-white/10 text-white/25 cursor-not-allowed'
                      : 'border-white/20 text-white/70 hover:text-white hover:border-white cursor-pointer'
                }`}
              >
                {locked && <Lock size={10} />}
                <span>Lvl 0{lvl}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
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
            <div className="pointer-events-none -mt-3 sm:mt-0 sm:absolute sm:-bottom-3 sm:left-1/2 sm:-translate-x-1/2 mx-auto max-w-[92%] bg-black border border-white/20 px-3 sm:px-4 py-1.5 font-mono text-[0.58rem] sm:text-[0.62rem] tracking-[0.16em] sm:tracking-[0.2em] uppercase text-white/65 text-center leading-tight">
              DRAG TO PAN SLIDE · SCROLL WHEEL / SLIDER TO FOCUS
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 border border-white/15 bg-[#050505] p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="font-mono text-[0.62rem] tracking-[0.24em] uppercase text-white/45">
                LEVEL 0{level} · {elapsedSec}S ELAPSED
              </p>
              <h2 className="font-serif italic text-2xl text-white">Saryu River Slide</h2>
            </div>

            <div className="flex items-center gap-3">
              <div
                aria-label="Slide scan radar"
                className="grid grid-cols-4 gap-0.5 p-1 border border-white/20 bg-black"
                title="Visited slide sectors"
              >
                {[0, 2, 4, 6].map((sy) =>
                  [0, 2, 4, 6].map((sx) => {
                    const visited =
                      visitedSectorsRef.current.has(`${sx},${sy}`) ||
                      visitedSectorsRef.current.has(`${sx + 1},${sy}`) ||
                      visitedSectorsRef.current.has(`${sx},${sy + 1}`)
                    const current =
                      Math.abs((stagePos.x / SLIDE_SIZE) * 8 - sx) < 2 &&
                      Math.abs((stagePos.y / SLIDE_SIZE) * 8 - sy) < 2
                    return (
                      <span
                        key={`${sx}-${sy}`}
                        className={`w-2 h-2 ${
                          current
                            ? 'bg-white'
                            : visited
                              ? 'bg-white/35'
                              : 'bg-white/10'
                        }`}
                      />
                    )
                  }),
                )}
              </div>
              <div className="text-right font-mono text-xs text-white/75">
                <span className="block text-[0.58rem] text-white/40 uppercase">Found</span>
                {foundCount}/{diatoms.length}
              </div>
            </div>
          </div>

          <p className="font-sans font-light text-xs sm:text-sm text-white/75 bg-black border border-white/10 p-3.5 leading-relaxed">
            {statusMsg}
          </p>

          <div className="space-y-2">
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
              <div className="space-y-1">
                <div className="flex items-center justify-between font-mono text-[0.62rem] uppercase text-white/50">
                  <span>
                    Target Sharpness ({activeTarget.genus} · {activeTarget.ghat})
                  </span>
                  <span
                    className={
                      activeSharpness >= Math.round(rule.minSharpness * 100)
                        ? 'text-white'
                        : 'text-white/45'
                    }
                  >
                    {activeSharpness}%
                  </span>
                </div>
                <div className="h-1 w-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-white transition-all duration-100"
                    style={{ width: `${activeSharpness}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[0.64rem] tracking-[0.16em] uppercase">
                <span className="inline-flex items-center gap-1 text-white/70">
                  <Ruler size={12} />
                  <span>Caliper</span>
                </span>
                <span className="text-white">{caliperUm} µm</span>
              </div>
              <input
                type="range"
                min={20}
                max={85}
                step={1}
                value={caliperUm}
                onChange={(e) => setCaliperUm(parseInt(e.target.value, 10))}
                className="w-full accent-white cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[0.64rem] tracking-[0.16em] uppercase">
                <span className="text-white/70">Condenser Iris</span>
                <span className="text-white">{Math.round(irisContrast * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.45}
                step={0.05}
                value={irisContrast}
                onChange={(e) => setIrisContrast(parseFloat(e.target.value))}
                className="w-full accent-white cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
            {diatoms.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  if (d.found) return
                  cameraRef.current.x = d.x + (Math.random() - 0.5) * 40
                  cameraRef.current.y = d.y + (Math.random() - 0.5) * 40
                  markVisitedSector(cameraRef.current.x, cameraRef.current.y)
                  setStagePos({
                    x: Math.round(cameraRef.current.x),
                    y: Math.round(cameraRef.current.y),
                  })
                  setSelectedId(d.id)
                  playLabSfx('tick', muted)
                  setStatusMsg(
                    `Slewed stage near ${d.genus} (${d.ghat}) — tune Focus & Caliper!`,
                  )
                }}
                className={`border p-2 text-left transition-colors ${
                  d.found
                    ? 'border-white bg-white text-black'
                    : selectedId === d.id
                      ? 'border-white/70 bg-black text-white'
                      : 'border-white/15 bg-black text-white/55 hover:border-white/40'
                }`}
              >
                <span className="block font-mono text-[0.55rem] uppercase opacity-70 truncate">
                  {d.found ? 'LOCKED' : d.ghat}
                </span>
                <span className="font-serif italic text-xs sm:text-sm block truncate">
                  {d.genus}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              disabled={!activeTarget || allFound}
              onClick={handleLockSpecimen}
              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 bg-white text-black px-4 py-3 font-sans text-xs tracking-[0.16em] uppercase disabled:opacity-35 hover:bg-white/90 transition-colors"
            >
              <Crosshair size={14} />
              <span>Lock Specimen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playLabSfx('tick', muted)
                setOilImmersion((v) => !v)
              }}
              className={`inline-flex items-center gap-1.5 border px-3.5 py-3 font-mono text-[0.65rem] tracking-[0.14em] uppercase transition-colors ${
                oilImmersion
                  ? 'border-white bg-white text-black font-semibold'
                  : 'border-white/25 text-white/75 hover:border-white hover:text-white'
              }`}
            >
              <ZoomIn size={13} />
              <span>{oilImmersion ? '100×' : '40×'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playLabSfx('tick', muted)
                setPhaseContrast((p) => !p)
              }}
              className={`border px-3.5 py-3 font-mono text-[0.65rem] tracking-[0.14em] uppercase transition-colors ${
                phaseContrast
                  ? 'border-white bg-white/15 text-white'
                  : 'border-white/25 text-white/75 hover:border-white hover:text-white'
              }`}
            >
              {phaseContrast ? 'Phase' : 'Dark'}
            </button>

            <button
              type="button"
              onClick={resetCurrentLevel}
              className="border border-white/25 p-3 text-white/70 hover:border-white hover:text-white transition-colors"
              aria-label="Reset slide"
            >
              <RotateCw size={15} />
            </button>
          </div>

          {allFound && (
            <div className="border border-white bg-black p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-white">
                <Sparkles size={16} />
                <span className="font-serif italic text-base">
                  Level 0{level} Cleared ({elapsedSec}s)
                </span>
              </div>
              {level < 3 ? (
                <button
                  type="button"
                  onClick={() => onSelectLevel((level + 1) as LevelNumber)}
                  className="bg-white text-black px-4 py-2 font-sans text-[0.68rem] tracking-[0.18em] uppercase"
                >
                  Next: Level 0{level + 1} →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNextGame}
                  className="bg-white text-black px-4 py-2 font-sans text-[0.68rem] tracking-[0.18em] uppercase"
                >
                  Next Lab: Centrifuge →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
