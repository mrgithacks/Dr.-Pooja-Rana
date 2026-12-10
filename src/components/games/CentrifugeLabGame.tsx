import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Activity, Droplets, Lock, RotateCw, ShieldAlert, Sparkles } from 'lucide-react'
import { playLabSfx, type LevelNumber } from '@/components/games/gameProgress'

interface CentrifugeLabGameProps {
  level: LevelNumber
  unlockedLevel: LevelNumber
  muted: boolean
  onSelectLevel: (lvl: LevelNumber) => void
  onComplete: (level: LevelNumber, score: number, detail: string) => void
  onNextGame: () => void
  onBackToHub: () => void
}

type Stage = 'pipette' | 'centrifuge' | 'icpms' | 'done'

interface LabTube {
  id: string
  label: string
  mass: number
}

interface IonPeak {
  id: string
  mz: number
  label: string
  locked: boolean
  driftPhase: number
}

const ALL_TUBES: LabTube[] = [
  { id: 't1', label: 'E1 · Beverage', mass: 18.6 },
  { id: 't2', label: 'B1 · Acid Blank', mass: 18.6 },
  { id: 'b1', label: 'E2 · Control', mass: 14.2 },
  { id: 'b2', label: 'B2 · Rh Blank', mass: 14.2 },
  { id: 'c1', label: 'E3 · Digest', mass: 22.4 },
  { id: 'c2', label: 'B3 · Wash', mass: 22.4 },
  { id: 'd1', label: 'E4 · Matrix', mass: 11.0 },
  { id: 'd2', label: 'B4 · Ref', mass: 11.0 },
]

const ALL_PEAKS: IonPeak[] = [
  { id: 'zn', mz: 64, label: '64 Zn · Nutrient', locked: false, driftPhase: 1.1 },
  { id: 'as', mz: 75, label: '75 As · Arsenic', locked: false, driftPhase: 0.4 },
  { id: 'caf', mz: 138, label: '138 CAF · Stimulant', locked: false, driftPhase: 2.1 },
  { id: 'pb', mz: 208, label: '208 Pb · Lead', locked: false, driftPhase: 4.0 },
]

interface CentrifugeRule {
  title: string
  minUl: number
  maxUl: number
  drawSpeed: number
  tubeCount: 4 | 6 | 8
  peakIds: string[]
  driftAmp: number
  driftRate: number
  captureTol: number
}

const LEVEL_RULES: Record<LevelNumber, CentrifugeRule> = {
  1: {
    title: 'Macro Nutrient Aliquot',
    minUl: 465,
    maxUl: 535,
    drawSpeed: 235,
    tubeCount: 4,
    peakIds: ['as', 'pb'],
    driftAmp: 2.8,
    driftRate: 1.2,
    captureTol: 6.5,
  },
  2: {
    title: 'Energy Drink Heavy Metals',
    minUl: 480,
    maxUl: 520,
    drawSpeed: 275,
    tubeCount: 6,
    peakIds: ['as', 'caf', 'pb'],
    driftAmp: 3.8,
    driftRate: 1.65,
    captureTol: 5.5,
  },
  3: {
    title: 'Ultra-Trace 8-Well Matrix',
    minUl: 488,
    maxUl: 512,
    drawSpeed: 320,
    tubeCount: 8,
    peakIds: ['zn', 'as', 'caf', 'pb'],
    driftAmp: 4.8,
    driftRate: 2.15,
    captureTol: 4.8,
  },
}

export function CentrifugeLabGame({
  level,
  unlockedLevel,
  muted,
  onSelectLevel,
  onComplete,
  onNextGame,
}: CentrifugeLabGameProps) {
  const rule = LEVEL_RULES[level]
  const levelTubes = ALL_TUBES.slice(0, rule.tubeCount)
  const makePeaks = (lvl: LevelNumber): IonPeak[] =>
    ALL_PEAKS.filter((p) => LEVEL_RULES[lvl].peakIds.includes(p.id)).map((p) => ({
      ...p,
      locked: false,
    }))

  const [stage, setStage] = useState<Stage>('pipette')
  const [mistakes, setMistakes] = useState(0)
  const [volumeUl, setVolumeUl] = useState(0)
  const [aspirating, setAspirating] = useState(false)
  const [pipetteMsg, setPipetteMsg] = useState(
    `Level ${level} (${rule.title}): Hold Aspirate to draw ${rule.minUl}–${rule.maxUl} µL.`,
  )
  const aspRafRef = useRef(0)

  const [selectedTubeId, setSelectedTubeId] = useState<string | null>('t1')
  const [rotorSlots, setRotorSlots] = useState<(string | null)[]>(Array(8).fill(null))
  const [centrifugeMsg, setCentrifugeMsg] = useState(
    `Load all ${rule.tubeCount} tubes symmetrically into the rotor (0.00 g imbalance).`,
  )
  const [spinning, setSpinning] = useState(false)
  const [rpmReadout, setRpmReadout] = useState(0)
  const rotorRef = useRef<HTMLDivElement>(null)

  const scopeCanvasRef = useRef<HTMLCanvasElement>(null)
  const scopeDragRef = useRef(false)
  const [gateMz, setGateMz] = useState(125)
  const [peaks, setPeaks] = useState<IonPeak[]>(() => makePeaks(level))
  const [icpMsg, setIcpMsg] = useState(
    `Scrub Mass Gate over all ${rule.peakIds.length} drifting ICP-MS peaks & tap Capture.`,
  )
  const [snrDb, setSnrDb] = useState(28)
  const scopeStateRef = useRef({ gateMz, peaks, rule })
  scopeStateRef.current = { gateMz, peaks, rule }

  useEffect(() => {
    const r = LEVEL_RULES[level]
    setStage('pipette')
    setMistakes(0)
    setVolumeUl(0)
    setAspirating(false)
    setPipetteMsg(`Level ${level} (${r.title}): Hold Aspirate to draw ${r.minUl}–${r.maxUl} µL.`)
    setRotorSlots(Array(8).fill(null))
    setSelectedTubeId('t1')
    setRpmReadout(0)
    setCentrifugeMsg(`Balance all ${r.tubeCount} tubes diagonally inside the 8-well rotor.`)
    setPeaks(makePeaks(level))
    setIcpMsg(`Scrub Mass Gate over all ${r.peakIds.length} drifting ICP-MS peaks & tap Capture.`)
  }, [level])

  useEffect(() => {
    if (!aspirating || stage !== 'pipette') return
    let last = performance.now()
    const step = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setVolumeUl((prev) => {
        const next = prev + dt * rule.drawSpeed
        if (next >= 620) {
          setAspirating(false)
          setMistakes((m) => m + 1)
          playLabSfx('error', muted)
          setPipetteMsg(`Over-aspirated (>${rule.maxUl} µL)! Purge fault — reset tip.`)
          return 620
        }
        return next
      })
      aspRafRef.current = requestAnimationFrame(step)
    }
    aspRafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(aspRafRef.current)
  }, [aspirating, stage, rule.drawSpeed, rule.maxUl, muted])

  const stopAspirate = () => {
    if (!aspirating) return
    setAspirating(false)
    if (volumeUl >= rule.minUl && volumeUl <= rule.maxUl) {
      playLabSfx('lock', muted)
      setPipetteMsg(`Precision draw locked (${Math.round(volumeUl)} µL)! Proceed to rotor.`)
    } else if (volumeUl < rule.minUl) {
      setMistakes((m) => m + 1)
      playLabSfx('error', muted)
      setPipetteMsg(
        `Insufficient draw (${Math.round(volumeUl)} µL). Need ${rule.minUl}–${rule.maxUl} µL.`,
      )
    } else {
      setMistakes((m) => m + 1)
      playLabSfx('error', muted)
      setPipetteMsg(
        `Overfill fault (${Math.round(volumeUl)} µL). Target ${rule.minUl}–${rule.maxUl} µL.`,
      )
    }
  }

  const placedTubeIds = new Set(rotorSlots.filter(Boolean) as string[])
  const remainingTubes = levelTubes.filter((t) => !placedTubeIds.has(t.id))

  let vecX = 0
  let vecY = 0
  rotorSlots.forEach((tubeId, idx) => {
    if (!tubeId) return
    const tube = ALL_TUBES.find((t) => t.id === tubeId)
    if (!tube) return
    const angle = (idx * Math.PI) / 4 - Math.PI / 2
    vecX += tube.mass * Math.cos(angle)
    vecY += tube.mass * Math.sin(angle)
  })
  const imbalanceGrams = Math.hypot(vecX, vecY)
  const allLoaded = placedTubeIds.size === levelTubes.length
  const isBalanced = allLoaded && imbalanceGrams < 0.25

  const handleSlotClick = (slotIdx: number) => {
    if (spinning) return
    const existing = rotorSlots[slotIdx]
    if (existing) {
      const next = [...rotorSlots]
      next[slotIdx] = null
      setRotorSlots(next)
      setSelectedTubeId(existing)
      playLabSfx('tick', muted)
      setCentrifugeMsg(`Unloaded ${existing.toUpperCase()} from well ${slotIdx + 1}.`)
      return
    }
    if (!selectedTubeId) return
    const next = rotorSlots.map((id) => (id === selectedTubeId ? null : id))
    next[slotIdx] = selectedTubeId
    setRotorSlots(next)
    playLabSfx('tick', muted)

    const nextRemaining = levelTubes.filter((t) => !next.includes(t.id))
    setSelectedTubeId(nextRemaining[0]?.id ?? null)
    setCentrifugeMsg('Continue loading matching-weight pairs across opposite wells.')
  }

  const handleSpinRotor = () => {
    if (!allLoaded) {
      playLabSfx('error', muted)
      setCentrifugeMsg(`Seat all ${levelTubes.length} tubes before spinning.`)
      return
    }
    if (!isBalanced) {
      setMistakes((m) => m + 1)
      playLabSfx('error', muted)
      setCentrifugeMsg(
        `ROTOR IMBALANCE (${imbalanceGrams.toFixed(2)} g)! Align central vector needle to zero.`,
      )
      if (rotorRef.current) {
        gsap.fromTo(
          rotorRef.current,
          { x: -10 },
          { x: 0, duration: 0.45, ease: 'elastic.out(1.2, 0.25)' },
        )
      }
      return
    }

    playLabSfx('lock', muted)
    setSpinning(true)
    setCentrifugeMsg('12,000 RPM (15,400 × g) engaged — separating digestate…')
    const counter = { rpm: 0 }
    gsap.to(counter, {
      rpm: 12000,
      duration: 2.2,
      ease: 'power2.inOut',
      onUpdate: () => setRpmReadout(Math.round(counter.rpm)),
    })

    if (rotorRef.current) {
      gsap.to(rotorRef.current, {
        rotation: '+=2160',
        duration: 2.3,
        ease: 'power2.inOut',
        onComplete: () => {
          setSpinning(false)
          setRpmReadout(0)
          setStage('icpms')
        },
      })
    } else {
      setSpinning(false)
      setRpmReadout(0)
      setStage('icpms')
    }
  }

  useEffect(() => {
    if (stage !== 'icpms') return
    const canvas = scopeCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const startT = performance.now()

    const renderScope = (now: number) => {
      const t = (now - startT) / 1000
      const w = canvas.width
      const h = canvas.height
      const { gateMz: gate, peaks: list, rule: curRule } = scopeStateRef.current

      ctx.fillStyle = '#040404'
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(255,255,255,0.07)'
      ctx.lineWidth = 1
      for (let gx = 0; gx <= w; gx += w / 8) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, h)
        ctx.stroke()
      }
      for (let gy = 0; gy <= h; gy += h / 5) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(w, gy)
        ctx.stroke()
      }

      const mzToX = (mz: number) => ((mz - 40) / 200) * w

      ctx.beginPath()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2
      let gateSignal = 0
      for (let px = 0; px <= w; px += 2) {
        const mz = 40 + (px / w) * 200
        let intensity =
          0.06 +
          Math.sin(mz * 0.65 + t * 5.2) * 0.018 +
          Math.cos(mz * 1.4 - t * 3.1) * 0.012

        list.forEach((p) => {
          const liveMz = p.mz + Math.sin(t * curRule.driftRate + p.driftPhase) * curRule.driftAmp
          const amp = p.locked ? 0.92 : 0.65 + Math.sin(t * 2.2 + p.driftPhase) * 0.25
          const dist = mz - liveMz
          intensity += amp * Math.exp(-(dist * dist) / (level === 3 ? 10 : 14))
        })

        if (Math.abs(mz - gate) < 1.5) gateSignal = intensity
        const py = h - 24 - Math.min(0.95, intensity) * (h - 52)
        if (px === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()

      if (Math.round(now / 150) !== Math.round((now - 16) / 150)) {
        setSnrDb(Math.round(24 + gateSignal * 52))
      }

      list.forEach((p) => {
        if (!p.locked) return
        const lx = mzToX(p.mz)
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'
        ctx.setLineDash([4, 4])
        ctx.beginPath()
        ctx.moveTo(lx, 12)
        ctx.lineTo(lx, h - 18)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.fillStyle = '#ffffff'
        ctx.font = '11px monospace'
        ctx.fillText(`LOCKED ${p.mz}`, Math.min(w - 82, lx + 6), 24)
      })

      const gx = mzToX(gate)
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(gx, 0)
      ctx.lineTo(gx, h)
      ctx.stroke()

      ctx.fillStyle = 'rgba(255,255,255,0.14)'
      ctx.fillRect(gx - 10, 0, 20, h)

      raf = requestAnimationFrame(renderScope)
    }

    raf = requestAnimationFrame(renderScope)
    return () => cancelAnimationFrame(raf)
  }, [stage, level])

  const handleCapturePeak = () => {
    const t = performance.now() / 1000
    const match = peaks.find((p) => {
      if (p.locked) return false
      const liveMz = p.mz + Math.sin(t * rule.driftRate + p.driftPhase) * rule.driftAmp
      return Math.abs(liveMz - gateMz) <= rule.captureTol
    })

    if (!match) {
      setMistakes((m) => m + 1)
      playLabSfx('error', muted)
      setIcpMsg(`No active peak at m/z ${gateMz}! Align crosshair squarely over a drifting spike.`)
      return
    }

    const updated = peaks.map((p) => (p.id === match.id ? { ...p, locked: true } : p))
    setPeaks(updated)

    const remaining = updated.filter((p) => !p.locked)
    if (remaining.length === 0) {
      playLabSfx('clear', muted)
      const score = Math.min(100, Math.max(70, 100 - mistakes * 6))
      setStage('done')
      onComplete(level, score, `L${level}: ${updated.length}/${updated.length} Ions · ${score}%`)
    } else {
      playLabSfx('lock', muted)
      setIcpMsg(`Captured ${match.label}! ${remaining.length} peak(s) remaining.`)
    }
  }

  const resetCurrentLevel = () => {
    setStage('pipette')
    setMistakes(0)
    setVolumeUl(0)
    setAspirating(false)
    setPipetteMsg(`Reset L${level}: Hold Aspirate to draw ${rule.minUl}–${rule.maxUl} µL.`)
    setRotorSlots(Array(8).fill(null))
    setSelectedTubeId('t1')
    setRpmReadout(0)
    setCentrifugeMsg(`Load all ${rule.tubeCount} tubes radially (0.00 g imbalance).`)
    setPeaks(makePeaks(level))
    setIcpMsg(`Scrub Mass Gate over all ${rule.peakIds.length} drifting ICP-MS peaks & Capture.`)
  }

  const maxVecR = 32
  const vecNorm = imbalanceGrams > 0.1 ? Math.min(1, imbalanceGrams / 32) : 0
  const vecLineX = imbalanceGrams > 0.1 ? (vecX / imbalanceGrams) * maxVecR * vecNorm : 0
  const vecLineY = imbalanceGrams > 0.1 ? (vecY / imbalanceGrams) * maxVecR * vecNorm : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/15 bg-[#050505] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 bg-white text-black font-mono text-[10px] tracking-[0.18em] uppercase font-semibold">
            V3.0 · LEVEL 0{level}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/65">
            {rule.title} · {rule.tubeCount} Tubes · {rule.peakIds.length} ICP-MS Ions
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

      <div className="grid grid-cols-3 gap-px bg-white/15 border border-white/15">
        {(
          [
            ['pipette', '01 · Pipette', '01 · Pipette Aspiration'],
            ['centrifuge', '02 · Rotor', '02 · Rotor Symmetry'],
            ['icpms', '03 · ICP-MS', '03 · ICP-MS Peak Lock'],
          ] as const
        ).map(([key, shortLabel, label]) => {
          const active = stage === key
          const completed =
            stage === 'done' ||
            (key === 'pipette' && (stage === 'centrifuge' || stage === 'icpms')) ||
            (key === 'centrifuge' && stage === 'icpms')
          return (
            <div
              key={key}
              className={`px-2 py-3 sm:p-4 font-mono text-[0.58rem] sm:text-xs tracking-[0.12em] sm:tracking-[0.18em] uppercase text-center transition-colors ${
                active
                  ? 'bg-white text-black font-semibold'
                  : completed
                    ? 'bg-[#0b0b0b] text-white'
                    : 'bg-black text-white/35'
              }`}
            >
              <span className="sm:hidden">{shortLabel}</span>
              <span className="hidden sm:inline">{label}</span>
            </div>
          )
        })}
      </div>

      {stage === 'pipette' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border border-white/15 bg-[#050505] p-6 sm:p-10">
          <div className="lg:col-span-6 flex items-center justify-center py-4 sm:py-6">
            <div className="relative flex items-center gap-4">
              <div className="relative w-32 h-72 border border-white/25 bg-black flex flex-col justify-end overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 border-y border-dashed border-white/75 bg-white/15 pointer-events-none flex items-center justify-center"
                  style={{
                    bottom: `${(rule.minUl / 620) * 100}%`,
                    height: `${((rule.maxUl - rule.minUl) / 620) * 100}%`,
                  }}
                >
                  <span className="sm:hidden font-mono text-[0.5rem] tracking-[0.14em] text-white/80 uppercase">
                    500 µL
                  </span>
                </div>

                <div
                  className="w-full bg-white/80 transition-none"
                  style={{ height: `${(volumeUl / 620) * 100}%` }}
                />

                <span className="absolute top-3 left-0 right-0 text-center font-mono text-xs text-white mix-blend-difference">
                  {Math.round(volumeUl)} µL
                </span>
              </div>

              <div className="relative h-72 w-28 pointer-events-none hidden sm:block">
                <div
                  className="absolute left-0 right-0 flex items-center gap-1.5 -translate-y-1/2"
                  style={{ bottom: `${(500 / 620) * 100}%` }}
                >
                  <span className="w-3 h-px bg-white/60 shrink-0" />
                  <span className="font-mono text-[0.6rem] tracking-[0.12em] text-white/75 uppercase whitespace-nowrap">
                    {rule.minUl}–{rule.maxUl} µL
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="font-mono text-[0.65rem] tracking-[0.25em] uppercase text-white/45 mb-2">
                STAGE 01 · ACID DIGESTION ALIQUOT
              </p>
              <h2 className="font-serif italic text-3xl text-white mb-2">
                Micropipette Aspiration
              </h2>
              <p className="font-sans font-light text-sm text-white/70 bg-black border border-white/10 p-4 leading-relaxed">
                {pipetteMsg}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onPointerDown={() => {
                  if (volumeUl > 0) setVolumeUl(0)
                  setAspirating(true)
                }}
                onPointerUp={stopAspirate}
                onPointerLeave={stopAspirate}
                onPointerCancel={stopAspirate}
                className="flex-1 min-w-[180px] select-none touch-none inline-flex items-center justify-center gap-2 bg-white text-black px-6 py-4 font-sans font-medium text-xs tracking-[0.2em] uppercase active:scale-[0.98] transition-transform"
              >
                <Droplets size={15} />
                <span>{aspirating ? 'Drawing Solvent…' : 'Hold to Aspirate'}</span>
              </button>

              <button
                type="button"
                disabled={volumeUl < rule.minUl || volumeUl > rule.maxUl || aspirating}
                onClick={() => {
                  playLabSfx('tick', muted)
                  setStage('centrifuge')
                }}
                className="flex-1 min-w-[180px] border border-white px-6 py-4 font-sans text-xs tracking-[0.2em] uppercase text-white hover:bg-white hover:text-black disabled:opacity-30 transition-all"
              >
                Dispense &amp; Proceed →
              </button>

              <button
                type="button"
                onClick={() => {
                  setVolumeUl(0)
                  setAspirating(false)
                  setPipetteMsg(`Tip purged. Target ${rule.minUl}–${rule.maxUl} µL.`)
                }}
                className="border border-white/20 p-4 text-white/65 hover:text-white hover:border-white transition-colors"
                aria-label="Reset pipette tip"
              >
                <RotateCw size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {stage === 'centrifuge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border border-white/15 bg-[#050505] p-6 sm:p-10">
          <div className="lg:col-span-6 flex flex-col items-center justify-center gap-4 py-4">
            <div
              ref={rotorRef}
              className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full border border-white/25 bg-black flex items-center justify-center"
            >
              <div className="relative w-24 h-24 rounded-full border border-white/20 bg-[#080808] flex flex-col items-center justify-center text-center">
                {imbalanceGrams >= 0.25 && (
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    viewBox="-48 -48 96 96"
                  >
                    <line
                      x1="0"
                      y1="0"
                      x2={vecLineX}
                      y2={vecLineY}
                      stroke="rgba(255,255,255,0.65)"
                      strokeWidth="1.5"
                    />
                    <circle cx={vecLineX} cy={vecLineY} r="3" fill="#ffffff" />
                  </svg>
                )}
                <span className="font-mono text-[0.55rem] tracking-[0.2em] uppercase text-white/40 z-10">
                  {spinning ? 'RPM' : 'IMBALANCE'}
                </span>
                <span className="font-mono text-sm text-white z-10">
                  {spinning ? rpmReadout.toLocaleString() : `${imbalanceGrams.toFixed(2)} g`}
                </span>
              </div>

              {rotorSlots.map((tubeId, idx) => {
                const angle = (idx * Math.PI) / 4 - Math.PI / 2
                const r = 108
                const x = Math.cos(angle) * r
                const y = Math.sin(angle) * r
                const tube = ALL_TUBES.find((t) => t.id === tubeId)
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSlotClick(idx)}
                    style={{ transform: `translate(${x}px, ${y}px)` }}
                    className={`absolute w-12 h-12 rounded-full border flex flex-col items-center justify-center transition-colors ${
                      tube
                        ? 'border-white bg-white text-black'
                        : 'border-white/25 bg-[#0a0a0a] text-white/45 hover:border-white/70'
                    }`}
                    aria-label={`Rotor well ${idx + 1}`}
                  >
                    <span className="font-mono text-[0.58rem] font-semibold">
                      {tube ? tube.id.toUpperCase() : idx + 1}
                    </span>
                    {tube && (
                      <span className="font-mono text-[0.5rem] opacity-75">
                        {tube.mass}g
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            <p className="font-mono text-[0.62rem] tracking-[0.18em] uppercase text-white/45">
              {spinning
                ? `Centrifugal RCF: ${Math.round(rpmReadout * 1.28).toLocaleString()} × g`
                : `Target Imbalance: 0.00 g · ${rule.tubeCount} Tubes`}
            </p>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="font-mono text-[0.65rem] tracking-[0.25em] uppercase text-white/45 mb-2">
                STAGE 02 · HIGH-SPEED ROTOR PHYSICS
              </p>
              <h2 className="font-serif italic text-3xl text-white mb-2">
                Radial Vector Balancing
              </h2>
              <p className="font-sans font-light text-sm text-white/70 bg-black border border-white/10 p-4 leading-relaxed">
                {centrifugeMsg}
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-[0.62rem] tracking-[0.2em] uppercase text-white/45">
                Select Tube → Tap Rotor Well (Tap loaded well to unload)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {levelTubes.map((tube) => {
                  const placed = placedTubeIds.has(tube.id)
                  const selected = selectedTubeId === tube.id
                  return (
                    <button
                      key={tube.id}
                      type="button"
                      disabled={placed || spinning}
                      onClick={() => setSelectedTubeId(tube.id)}
                      className={`border p-2.5 text-left transition-all ${
                        placed
                          ? 'border-white/10 bg-black text-white/25 opacity-45'
                          : selected
                            ? 'border-white bg-white text-black'
                            : 'border-white/25 bg-black text-white hover:border-white/60'
                      }`}
                    >
                      <span className="block font-mono text-[0.6rem] uppercase">
                        {tube.mass} g
                      </span>
                      <span className="font-serif italic text-xs sm:text-sm block truncate">
                        {tube.label}
                      </span>
                    </button>
                  )
                })}
              </div>
              {remainingTubes.length === 0 && (
                <p className="font-mono text-[0.62rem] text-white/55">
                  Status:{' '}
                  {isBalanced ? 'SYMMETRY VERIFIED (0.00 g)' : 'IMBALANCED — ALIGN OPPOSING PAIRS'}
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                disabled={spinning}
                onClick={handleSpinRotor}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-white text-black px-6 py-4 font-sans font-medium text-xs tracking-[0.2em] uppercase hover:bg-white/90 disabled:opacity-40 transition-colors"
              >
                <ShieldAlert size={15} />
                <span>{spinning ? `Spinning ${rpmReadout} RPM…` : 'Spin 12,000 RPM'}</span>
              </button>
              <button
                type="button"
                disabled={spinning}
                onClick={() => {
                  setRotorSlots(Array(8).fill(null))
                  setSelectedTubeId('t1')
                }}
                className="border border-white/25 px-5 py-4 font-mono text-xs uppercase text-white/65 hover:text-white hover:border-white"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {(stage === 'icpms' || stage === 'done') && (
        <div className="border border-white/15 bg-[#050505] p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[0.65rem] tracking-[0.25em] uppercase text-white/45 mb-2">
                STAGE 03 · ICP-MS ION CAPTURE (LEVEL 0{level})
              </p>
              <h2 className="font-serif italic text-3xl text-white">Spectral Peak Lock</h2>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs text-white/65">
              <span>SNR: {snrDb} dB</span>
              <span>·</span>
              <span>
                LOCKED: {peaks.filter((p) => p.locked).length} / {peaks.length}
              </span>
            </div>
          </div>

          <p className="font-sans font-light text-sm text-white/75 bg-black border border-white/10 p-4">
            {icpMsg}
          </p>

          <canvas
            ref={scopeCanvasRef}
            width={920}
            height={260}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              scopeDragRef.current = true
              const rect = e.currentTarget.getBoundingClientRect()
              const mz = Math.round(40 + ((e.clientX - rect.left) / rect.width) * 200)
              setGateMz(Math.max(45, Math.min(235, mz)))
            }}
            onPointerMove={(e) => {
              if (!scopeDragRef.current) return
              const rect = e.currentTarget.getBoundingClientRect()
              const mz = Math.round(40 + ((e.clientX - rect.left) / rect.width) * 200)
              setGateMz(Math.max(45, Math.min(235, mz)))
            }}
            onPointerUp={(e) => {
              scopeDragRef.current = false
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId)
              }
            }}
            onPointerCancel={() => {
              scopeDragRef.current = false
            }}
            className="w-full h-48 sm:h-64 border border-white/15 cursor-crosshair touch-none"
          />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-8 space-y-2">
              <div className="flex justify-between font-mono text-xs uppercase text-white/65">
                <span>Mass Gate Crosshair (m/z)</span>
                <span className="text-white">{gateMz} m/z</span>
              </div>
              <input
                type="range"
                min={45}
                max={235}
                step={1}
                value={gateMz}
                onChange={(e) => setGateMz(parseInt(e.target.value, 10))}
                className="w-full accent-white cursor-pointer"
              />
            </div>

            <div className="md:col-span-4">
              <button
                type="button"
                disabled={stage === 'done'}
                onClick={handleCapturePeak}
                className="w-full inline-flex items-center justify-center gap-2 bg-white text-black px-6 py-4 font-sans font-medium text-xs tracking-[0.2em] uppercase disabled:opacity-40 hover:bg-white/90 transition-colors"
              >
                <Activity size={15} />
                <span>Capture Ion Peak</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {peaks.map((p) => (
              <div
                key={p.id}
                className={`border p-3 font-mono text-xs uppercase flex items-center justify-between ${
                  p.locked
                    ? 'border-white bg-white text-black'
                    : 'border-white/15 bg-black text-white/60'
                }`}
              >
                <span className="truncate">{p.label}</span>
                <span className="shrink-0 ml-2">{p.locked ? 'LOCKED' : 'DRIFT'}</span>
              </div>
            ))}
          </div>

          {stage === 'done' && (
            <div className="border border-white bg-black p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-white">
                <Sparkles size={18} />
                <div>
                  <h3 className="font-serif italic text-xl">
                    Level 0{level} Assay Completed
                  </h3>
                  <p className="font-mono text-xs text-white/60">
                    All {peaks.length} ion species isolated · Faults: {mistakes}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={resetCurrentLevel}
                  className="border border-white/30 px-5 py-3 font-sans text-xs tracking-[0.18em] uppercase text-white hover:border-white"
                >
                  Replay Lvl 0{level}
                </button>
                {level < 3 ? (
                  <button
                    type="button"
                    onClick={() => onSelectLevel((level + 1) as LevelNumber)}
                    className="bg-white text-black px-6 py-3 font-sans text-xs tracking-[0.18em] uppercase"
                  >
                    Next: Level 0{level + 1} →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onNextGame}
                    className="bg-white text-black px-6 py-3 font-sans text-xs tracking-[0.18em] uppercase"
                  >
                    Next Lab: 3D Soil →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
