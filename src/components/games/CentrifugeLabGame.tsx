import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Activity, Droplets, RotateCw, ShieldAlert, Sparkles } from 'lucide-react'

interface CentrifugeLabGameProps {
  onComplete: (score: number, detail: string) => void
  onNextGame: () => void
}

type Stage = 'pipette' | 'centrifuge' | 'icpms' | 'done'

interface LabTube {
  id: string
  label: string
  mass: number
  isSample: boolean
}

const INITIAL_TUBES: LabTube[] = [
  { id: 't1', label: 'E1 · Energy Drink', mass: 18.6, isSample: true },
  { id: 't2', label: 'B1 · Acid Blank', mass: 18.6, isSample: false },
  { id: 'b1', label: 'E2 · Control Spike', mass: 14.2, isSample: true },
  { id: 'b2', label: 'B2 · Rhodium Blank', mass: 14.2, isSample: false },
]

interface IonPeak {
  id: string
  mz: number
  label: string
  locked: boolean
  driftPhase: number
}

const STANDARD_PEAKS: IonPeak[] = [
  { id: 'as', mz: 75, label: '75 As · Arsenic', locked: false, driftPhase: 0.4 },
  { id: 'caf', mz: 138, label: '138 CAF · Stimulant', locked: false, driftPhase: 2.1 },
  { id: 'pb', mz: 208, label: '208 Pb · Lead', locked: false, driftPhase: 4.0 },
]

const HIGH_RES_PEAKS: IonPeak[] = [
  { id: 'zn', mz: 64, label: '64 Zn · Nutrient', locked: false, driftPhase: 1.1 },
  ...STANDARD_PEAKS,
]

export function CentrifugeLabGame({ onComplete, onNextGame }: CentrifugeLabGameProps) {
  const [highPrecision, setHighPrecision] = useState(false)
  const [stage, setStage] = useState<Stage>('pipette')
  const [mistakes, setMistakes] = useState(0)

  // Stage 1: Pipette state
  const [volumeUl, setVolumeUl] = useState(0)
  const [aspirating, setAspirating] = useState(false)
  const [pipetteMsg, setPipetteMsg] = useState(
    'Hold Aspirate to draw 475–525 µL of digested energy drink matrix.',
  )
  const aspRafRef = useRef(0)

  // Stage 2: 8-well centrifuge rotor state
  const [selectedTubeId, setSelectedTubeId] = useState<string | null>('t1')
  const [rotorSlots, setRotorSlots] = useState<(string | null)[]>(Array(8).fill(null))
  const [centrifugeMsg, setCentrifugeMsg] = useState(
    'Balance all 4 tubes radially inside the 8-well rotor so vector imbalance = 0.00 g.',
  )
  const [spinning, setSpinning] = useState(false)
  const [rpmReadout, setRpmReadout] = useState(0)
  const rotorRef = useRef<HTMLDivElement>(null)

  // Stage 3: Live ICP-MS canvas peak lock state
  const scopeCanvasRef = useRef<HTMLCanvasElement>(null)
  const scopeDragRef = useRef(false)
  const [gateMz, setGateMz] = useState(125)
  const [peaks, setPeaks] = useState<IonPeak[]>(() => STANDARD_PEAKS)
  const [icpMsg, setIcpMsg] = useState(
    'Scrub Mass Gate crosshair over each drifting ICP-MS peak and tap Capture.',
  )
  const [snrDb, setSnrDb] = useState(28)
  const scopeStateRef = useRef({ gateMz, peaks, highPrecision })
  scopeStateRef.current = { gateMz, peaks, highPrecision }

  const minTarget = highPrecision ? 485 : 475
  const maxTarget = highPrecision ? 515 : 525
  const drawSpeedUlPerSec = highPrecision ? 310 : 260

  // Stage 1 hold-to-aspirate loop
  useEffect(() => {
    if (!aspirating || stage !== 'pipette') return
    let last = performance.now()
    const step = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      setVolumeUl((prev) => {
        const next = prev + dt * drawSpeedUlPerSec
        if (next >= 620) {
          setAspirating(false)
          setMistakes((m) => m + 1)
          setPipetteMsg(`Over-aspirated (>${maxTarget} µL)! Purge fault — reset pipette tip.`)
          return 620
        }
        return next
      })
      aspRafRef.current = requestAnimationFrame(step)
    }
    aspRafRef.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(aspRafRef.current)
  }, [aspirating, stage, drawSpeedUlPerSec, maxTarget])

  const stopAspirate = () => {
    if (!aspirating) return
    setAspirating(false)
    if (volumeUl >= minTarget && volumeUl <= maxTarget) {
      setPipetteMsg(
        `Calibrated draw locked (${Math.round(volumeUl)} µL)! Proceed to centrifugation.`,
      )
    } else if (volumeUl < minTarget) {
      setMistakes((m) => m + 1)
      setPipetteMsg(
        `Insufficient draw (${Math.round(volumeUl)} µL). Target ${minTarget}–${maxTarget} µL.`,
      )
    } else {
      setMistakes((m) => m + 1)
      setPipetteMsg(
        `Overfill fault (${Math.round(volumeUl)} µL). Reset tip and draw ${minTarget}–${maxTarget} µL.`,
      )
    }
  }

  // Stage 2: Radial vector imbalance calculation
  const placedTubeIds = new Set(rotorSlots.filter(Boolean) as string[])
  const remainingTubes = INITIAL_TUBES.filter((t) => !placedTubeIds.has(t.id))

  let vecX = 0
  let vecY = 0
  rotorSlots.forEach((tubeId, idx) => {
    if (!tubeId) return
    const tube = INITIAL_TUBES.find((t) => t.id === tubeId)
    if (!tube) return
    const angle = (idx * Math.PI) / 4 - Math.PI / 2
    vecX += tube.mass * Math.cos(angle)
    vecY += tube.mass * Math.sin(angle)
  })
  const imbalanceGrams = Math.hypot(vecX, vecY)
  const allLoaded = placedTubeIds.size === INITIAL_TUBES.length
  const isBalanced = allLoaded && imbalanceGrams < 0.2

  const handleSlotClick = (slotIdx: number) => {
    if (spinning) return
    const existing = rotorSlots[slotIdx]
    if (existing) {
      const next = [...rotorSlots]
      next[slotIdx] = null
      setRotorSlots(next)
      setSelectedTubeId(existing)
      setCentrifugeMsg(`Unloaded ${existing.toUpperCase()} from bucket ${slotIdx + 1}.`)
      return
    }
    if (!selectedTubeId) return
    const next = rotorSlots.map((id) => (id === selectedTubeId ? null : id))
    next[slotIdx] = selectedTubeId
    setRotorSlots(next)

    const nextRemaining = INITIAL_TUBES.filter((t) => !next.includes(t.id))
    setSelectedTubeId(nextRemaining[0]?.id ?? null)
    setCentrifugeMsg('Continue loading tubes diagonally across the rotor hub.')
  }

  const handleSpinRotor = () => {
    if (!allLoaded) {
      setCentrifugeMsg('Seat all 4 tubes inside opposing wells before engaging centrifuge lock.')
      return
    }
    if (!isBalanced) {
      setMistakes((m) => m + 1)
      setCentrifugeMsg(
        `ROTOR IMBALANCE (${imbalanceGrams.toFixed(2)} g)! Align red vector arrow to zero.`,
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

    setSpinning(true)
    setCentrifugeMsg('Engaging 12,000 RPM (15,400 × g) — separating heavy-metal digestate…')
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

  // Stage 3: Live ICP-MS Waveform Canvas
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
      const { gateMz: gate, peaks: list, highPrecision: hi } = scopeStateRef.current
      const driftRate = hi ? 2.1 : 1.45
      const driftAmp = hi ? 4.6 : 3.8

      ctx.fillStyle = '#040404'
      ctx.fillRect(0, 0, w, h)

      // Oscilloscope calibration grid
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

      // Signal curve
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
          const liveMz = p.mz + Math.sin(t * driftRate + p.driftPhase) * driftAmp
          const amp = p.locked ? 0.92 : 0.65 + Math.sin(t * 2.2 + p.driftPhase) * 0.25
          const dist = mz - liveMz
          intensity += amp * Math.exp(-(dist * dist) / (hi ? 10 : 14))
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

      // Locked ion markers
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

      // User Mass Gate Crosshair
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
  }, [stage])

  const handleCapturePeak = () => {
    const t = performance.now() / 1000
    const driftRate = highPrecision ? 2.1 : 1.45
    const driftAmp = highPrecision ? 4.6 : 3.8
    const match = peaks.find((p) => {
      if (p.locked) return false
      const liveMz = p.mz + Math.sin(t * driftRate + p.driftPhase) * driftAmp
      return Math.abs(liveMz - gateMz) <= (highPrecision ? 4.8 : 5.6)
    })

    if (!match) {
      setMistakes((m) => m + 1)
      setIcpMsg(`No active peak at m/z ${gateMz}! Align crosshair squarely on an ion spike.`)
      return
    }

    const updated = peaks.map((p) => (p.id === match.id ? { ...p, locked: true } : p))
    setPeaks(updated)

    const remaining = updated.filter((p) => !p.locked)
    if (remaining.length === 0) {
      const modeBonus = highPrecision ? 5 : 0
      const score = Math.min(100, Math.max(70, 95 + modeBonus - mistakes * 6))
      setStage('done')
      onComplete(
        score,
        `${updated.length}/${updated.length} Ions (${highPrecision ? 'High-Res' : 'Std'}) · ${score}%`,
      )
    } else {
      setIcpMsg(`Captured ${match.label}! ${remaining.length} peak(s) remaining.`)
    }
  }

  const resetAll = (nextHighPrecision = highPrecision) => {
    setHighPrecision(nextHighPrecision)
    setStage('pipette')
    setMistakes(0)
    setVolumeUl(0)
    setAspirating(false)
    const min = nextHighPrecision ? 485 : 475
    const max = nextHighPrecision ? 515 : 525
    setPipetteMsg(`Hold Aspirate smoothly to draw ${min}–${max} µL without air bubbles.`)
    setRotorSlots(Array(8).fill(null))
    setSelectedTubeId('t1')
    setRpmReadout(0)
    setCentrifugeMsg('Balance all 4 tubes radially so vector imbalance equals 0.00 g.')
    setPeaks(nextHighPrecision ? HIGH_RES_PEAKS : STANDARD_PEAKS)
    setIcpMsg('Scrub Mass Gate crosshair over each drifting ICP-MS peak and tap Capture.')
  }

  // Normalized imbalance direction for rotor indicator line
  const maxVecR = 32
  const vecNorm = imbalanceGrams > 0.1 ? Math.min(1, imbalanceGrams / 32) : 0
  const vecLineX = imbalanceGrams > 0.1 ? (vecX / imbalanceGrams) * maxVecR * vecNorm : 0
  const vecLineY = imbalanceGrams > 0.1 ? (vecY / imbalanceGrams) * maxVecR * vecNorm : 0

  return (
    <div className="space-y-6">
      {/* v2.0 Rig Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/15 bg-[#050505] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 bg-white text-black font-mono text-[10px] tracking-[0.18em] uppercase font-semibold">
            V2.0 RIG
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">
            Rana et al. (2022–2023) · Energy Drink Heavy-Metal ICP-MS Protocol
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => resetAll(false)}
            className={`px-3 py-1.5 border font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
              !highPrecision
                ? 'bg-white text-black border-white font-semibold'
                : 'border-white/20 text-white/60 hover:text-white'
            }`}
          >
            Standard · 3 Ions
          </button>
          <button
            type="button"
            onClick={() => resetAll(true)}
            className={`px-3 py-1.5 border font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
              highPrecision
                ? 'bg-white text-black border-white font-semibold'
                : 'border-white/20 text-white/60 hover:text-white'
            }`}
          >
            High-Res · 4 Ions
          </button>
        </div>
      </div>

      {/* Phase Progress Header */}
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

      {/* STAGE 1: PIPETTE */}
      {stage === 'pipette' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border border-white/15 bg-[#050505] p-6 sm:p-10">
          <div className="lg:col-span-6 flex items-center justify-center py-4 sm:py-6">
            <div className="relative flex items-center gap-4">
              <div className="relative w-32 h-72 border border-white/25 bg-black flex flex-col justify-end overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 border-y border-dashed border-white/75 bg-white/15 pointer-events-none flex items-center justify-center"
                  style={{
                    bottom: `${(minTarget / 620) * 100}%`,
                    height: `${((maxTarget - minTarget) / 620) * 100}%`,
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
                    {minTarget}–{maxTarget} µL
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
                disabled={volumeUl < minTarget || volumeUl > maxTarget || aspirating}
                onClick={() => setStage('centrifuge')}
                className="flex-1 min-w-[180px] border border-white px-6 py-4 font-sans text-xs tracking-[0.2em] uppercase text-white hover:bg-white hover:text-black disabled:opacity-30 transition-all"
              >
                Dispense &amp; Proceed →
              </button>

              <button
                type="button"
                onClick={() => {
                  setVolumeUl(0)
                  setAspirating(false)
                  setPipetteMsg(`Tip purged. Hold Aspirate to draw ${minTarget}–${maxTarget} µL.`)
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

      {/* STAGE 2: CENTRIFUGE */}
      {stage === 'centrifuge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border border-white/15 bg-[#050505] p-6 sm:p-10">
          <div className="lg:col-span-6 flex flex-col items-center justify-center gap-4 py-4">
            <div
              ref={rotorRef}
              className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full border border-white/25 bg-black flex items-center justify-center"
            >
              {/* Center imbalance vector hub with live directional needle */}
              <div className="relative w-24 h-24 rounded-full border border-white/20 bg-[#080808] flex flex-col items-center justify-center text-center">
                {imbalanceGrams >= 0.2 && (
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
                const tube = INITIAL_TUBES.find((t) => t.id === tubeId)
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
                : 'Target Imbalance: 0.00 g · 12,000 RPM Interlock'}
            </p>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="font-mono text-[0.65rem] tracking-[0.25em] uppercase text-white/45 mb-2">
                STAGE 02 · HIGH-SPEED REFRIGERATED CENTRIFUGE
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
                {INITIAL_TUBES.map((tube) => {
                  const placed = placedTubeIds.has(tube.id)
                  const selected = selectedTubeId === tube.id
                  return (
                    <button
                      key={tube.id}
                      type="button"
                      disabled={placed || spinning}
                      onClick={() => setSelectedTubeId(tube.id)}
                      className={`border p-3 text-left transition-all ${
                        placed
                          ? 'border-white/10 bg-black text-white/25 opacity-45'
                          : selected
                            ? 'border-white bg-white text-black'
                            : 'border-white/25 bg-black text-white hover:border-white/60'
                      }`}
                    >
                      <span className="block font-mono text-[0.62rem] uppercase">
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
                  All tubes seated — status:{' '}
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

      {/* STAGE 3: ICP-MS & DONE */}
      {(stage === 'icpms' || stage === 'done') && (
        <div className="border border-white/15 bg-[#050505] p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[0.65rem] tracking-[0.25em] uppercase text-white/45 mb-2">
                STAGE 03 · ICP-MS ION CAPTURE (ENERGY DRINK / TOXICANT ASSAY)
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
                  <h3 className="font-serif italic text-xl">ICP-MS Assay Completed</h3>
                  <p className="font-mono text-xs text-white/60">
                    All {peaks.length} ion targets isolated · Protocol faults: {mistakes}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => resetAll(highPrecision)}
                  className="border border-white/30 px-5 py-3 font-sans text-xs tracking-[0.18em] uppercase text-white hover:border-white"
                >
                  Replay Run
                </button>
                <button
                  type="button"
                  onClick={onNextGame}
                  className="bg-white text-black px-6 py-3 font-sans text-xs tracking-[0.18em] uppercase"
                >
                  Next: 3D Soil Lab →
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
