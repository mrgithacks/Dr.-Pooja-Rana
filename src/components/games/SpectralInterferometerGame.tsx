import { useEffect, useRef, useState } from 'react'
import { Activity, Lock, RotateCw, Sliders, Sparkles } from 'lucide-react'
import { playLabSfx, type LevelNumber } from '@/components/games/gameProgress'

interface SpectralInterferometerGameProps {
  level: LevelNumber
  unlockedLevel: LevelNumber
  muted: boolean
  onSelectLevel: (lvl: LevelNumber) => void
  onComplete: (level: LevelNumber, score: number, detail: string) => void
  onNextGame: () => void
  onBackToHub: () => void
}

interface SpectralTarget {
  title: string
  subtitle: string
  peaks: { center: number; width: number; height: number }[]
  targetShift: number
  targetGain: number
  targetSlit: number
  targetBaseline: number
}

const TARGET_SPECTRA: Record<LevelNumber, SpectralTarget> = {
  1: {
    title: 'Plant Alkaloid UV-Vis Lock',
    subtitle: '2017 Botanical Extract Absorption Maxima',
    peaks: [{ center: 0.48, width: 0.08, height: 0.78 }],
    targetShift: 18,
    targetGain: 76,
    targetSlit: 48,
    targetBaseline: 0,
  },
  2: {
    title: 'Energy Drink Caffeine + Taurine FTIR',
    subtitle: 'SHUATS Chemometrics Dual-Band Fingerprint',
    peaks: [
      { center: 0.34, width: 0.065, height: 0.72 },
      { center: 0.68, width: 0.075, height: 0.64 },
    ],
    targetShift: -24,
    targetGain: 84,
    targetSlit: 36,
    targetBaseline: -8,
  },
  3: {
    title: 'Noisy Extract Deconvolution',
    subtitle: 'Tri-Peak Matrix Under Baseline Solvent Drift',
    peaks: [
      { center: 0.25, width: 0.055, height: 0.66 },
      { center: 0.54, width: 0.05, height: 0.82 },
      { center: 0.79, width: 0.06, height: 0.58 },
    ],
    targetShift: 31,
    targetGain: 68,
    targetSlit: 28,
    targetBaseline: 14,
  },
}

export function SpectralInterferometerGame({
  level,
  unlockedLevel,
  muted,
  onSelectLevel,
  onComplete,
  onNextGame,
}: SpectralInterferometerGameProps) {
  const target = TARGET_SPECTRA[level]
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [shift, setShift] = useState(0)
  const [gain, setGain] = useState(55)
  const [slit, setSlit] = useState(65)
  const [baseline, setBaseline] = useState(0)
  const [matchPct, setMatchPct] = useState(0)
  const [locked, setLocked] = useState(false)
  const [statusMsg, setStatusMsg] = useState(
    `Level ${level} (${target.title}): Tune Grating Shift, Gain, Slit & Baseline until spectral match exceeds 92%.`,
  )

  const stateRef = useRef({ target, shift, gain, slit, baseline, level })
  stateRef.current = { target, shift, gain, slit, baseline, level }

  useEffect(() => {
    const t = TARGET_SPECTRA[level]
    setShift(0)
    setGain(55)
    setSlit(65)
    setBaseline(0)
    setLocked(false)
    setStatusMsg(
      `Level ${level} (${t.title}): Align live interferogram over dashed reference signature (≥92%).`,
    )
  }, [level])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const startT = performance.now()

    const renderWave = (now: number) => {
      const timeSec = (now - startT) / 1000
      const w = canvas.width
      const h = canvas.height
      const s = stateRef.current

      ctx.fillStyle = '#040404'
      ctx.fillRect(0, 0, w, h)

      // Calibrated Wavenumber / Wavelength grid
      ctx.strokeStyle = 'rgba(255,255,255,0.065)'
      ctx.lineWidth = 1
      for (let gx = 0; gx <= w; gx += w / 10) {
        ctx.beginPath()
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, h)
        ctx.stroke()
      }
      for (let gy = 0; gy <= h; gy += h / 6) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(w, gy)
        ctx.stroke()
      }

      const evalReference = (u: number) => {
        let y = 0.08
        s.target.peaks.forEach((pk) => {
          const d = u - pk.center
          y += pk.height * Math.exp(-(d * d) / (2 * pk.width * pk.width))
        })
        return Math.min(0.95, y)
      }

      const evalUser = (u: number) => {
        const shiftDelta = (s.shift - s.target.targetShift) * 0.0042
        const gainRatio = s.gain / Math.max(20, s.target.targetGain)
        const slitScale = 0.65 + ((s.slit - s.target.targetSlit) / 100) * 0.85
        const baseBias = (s.baseline - s.target.targetBaseline) * 0.005
        const harmonic =
          s.level === 3 ? Math.sin(u * 26 + timeSec * 1.4) * 0.012 : Math.sin(u * 16 + timeSec) * 0.005

        let y = 0.08 + baseBias + harmonic
        s.target.peaks.forEach((pk) => {
          const effW = Math.max(0.02, pk.width * slitScale)
          const d = u - (pk.center + shiftDelta)
          y += pk.height * gainRatio * Math.exp(-(d * d) / (2 * effW * effW))
        })
        return Math.max(0.02, Math.min(0.96, y))
      }

      // Draw Target Dashed Curve + Compute Overlap Error
      ctx.save()
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'
      ctx.setLineDash([6, 5])
      ctx.lineWidth = 1.6
      ctx.beginPath()
      let errSqSum = 0
      const samples = 160
      for (let i = 0; i <= samples; i++) {
        const u = i / samples
        const ry = evalReference(u)
        const uy = evalUser(u)
        errSqSum += (ry - uy) * (ry - uy)
        const px = u * w
        const py = h - 28 - ry * (h - 60)
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.restore()

      // Draw Live Tunable Spectrometer Curve
      ctx.save()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2.2
      ctx.beginPath()
      for (let i = 0; i <= samples; i++) {
        const u = i / samples
        const uy = evalUser(u)
        const px = u * w
        const py = h - 28 - uy * (h - 60)
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.restore()

      const rms = Math.sqrt(errSqSum / (samples + 1))
      const overlap = Math.max(0, Math.min(100, Math.round((1 - rms * 2.8) * 100)))
      if (Math.round(now / 120) !== Math.round((now - 16) / 120)) {
        setMatchPct(overlap)
      }

      ctx.fillStyle = 'rgba(255,255,255,0.55)'
      ctx.font = '11px monospace'
      ctx.fillText(`SPECTRAL OVERLAP: ${overlap}%`, 18, 26)
      ctx.fillText(
        s.level === 1 ? 'UV-VIS 200–400 nm' : 'FTIR FINGERPRINT 1800–600 cm⁻¹',
        w - 220,
        26,
      )

      raf = requestAnimationFrame(renderWave)
    }

    raf = requestAnimationFrame(renderWave)
    return () => cancelAnimationFrame(raf)
  }, [])

  const handleLockSpectrum = () => {
    if (matchPct < 92) {
      playLabSfx('error', muted)
      setStatusMsg(
        `Match only ${matchPct}%! Fine-tune Grating, Gain, Slit, and Baseline until overlap hits ≥92%.`,
      )
      return
    }
    setLocked(true)
    playLabSfx('clear', muted)
    setStatusMsg(`Level ${level} complete — FTIR/UV-Vis signature locked at ${matchPct}% match!`)
    onComplete(level, matchPct, `L${level}: ${matchPct}% Spectral Correlation`)
  }

  const resetLevel = () => {
    setShift(0)
    setGain(55)
    setSlit(65)
    setBaseline(0)
    setLocked(false)
    setStatusMsg(`Reset L${level}. Re-align white scan trace with dashed forensic standard.`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/15 bg-[#050505] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 bg-white text-black font-mono text-[10px] tracking-[0.18em] uppercase font-semibold">
            LAB 05 · LEVEL 0{level}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/65">
            {target.title} · {target.subtitle}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {([1, 2, 3] as LevelNumber[]).map((lvl) => {
            const isLocked = lvl > unlockedLevel
            const active = lvl === level
            return (
              <button
                key={lvl}
                type="button"
                disabled={isLocked}
                onClick={() => onSelectLevel(lvl)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? 'bg-white text-black border-white font-semibold'
                    : isLocked
                      ? 'border-white/10 text-white/25 cursor-not-allowed'
                      : 'border-white/20 text-white/70 hover:text-white hover:border-white cursor-pointer'
                }`}
              >
                {isLocked && <Lock size={10} />}
                <span>Lvl 0{lvl}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="border border-white/15 bg-[#050505] p-5 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[0.62rem] tracking-[0.22em] uppercase text-white/45">
              INTERFEROMETER TRACE OVERLAY
            </p>
            <h2 className="font-serif italic text-2xl sm:text-3xl text-white">
              {target.title}
            </h2>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-white/50">CORRELATION:</span>
            <span
              className={`px-3 py-1 border ${
                matchPct >= 92
                  ? 'border-white bg-white text-black font-bold'
                  : 'border-white/25 text-white'
              }`}
            >
              {matchPct}%
            </span>
          </div>
        </div>

        <p className="font-sans font-light text-xs sm:text-sm text-white/75 bg-black border border-white/10 p-3.5">
          {statusMsg}
        </p>

        <canvas
          ref={canvasRef}
          width={920}
          height={290}
          className="w-full h-52 sm:h-72 border border-white/15 block"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
          <div className="space-y-2">
            <div className="flex justify-between font-mono text-[11px] uppercase text-white/70">
              <span className="inline-flex items-center gap-1">
                <Sliders size={12} />
                <span>Grating Shift</span>
              </span>
              <span className="text-white">{shift > 0 ? `+${shift}` : shift}</span>
            </div>
            <input
              type="range"
              min={-45}
              max={45}
              value={shift}
              disabled={locked}
              onChange={(e) => setShift(parseInt(e.target.value, 10))}
              className="w-full accent-white cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between font-mono text-[11px] uppercase text-white/70">
              <span>Detector Gain</span>
              <span className="text-white">{gain}%</span>
            </div>
            <input
              type="range"
              min={30}
              max={105}
              value={gain}
              disabled={locked}
              onChange={(e) => setGain(parseInt(e.target.value, 10))}
              className="w-full accent-white cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between font-mono text-[11px] uppercase text-white/70">
              <span>Slit Width</span>
              <span className="text-white">{slit}</span>
            </div>
            <input
              type="range"
              min={15}
              max={95}
              value={slit}
              disabled={locked}
              onChange={(e) => setSlit(parseInt(e.target.value, 10))}
              className="w-full accent-white cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between font-mono text-[11px] uppercase text-white/70">
              <span>Baseline Trim</span>
              <span className="text-white">{baseline > 0 ? `+${baseline}` : baseline}</span>
            </div>
            <input
              type="range"
              min={-25}
              max={25}
              value={baseline}
              disabled={locked}
              onChange={(e) => setBaseline(parseInt(e.target.value, 10))}
              className="w-full accent-white cursor-pointer"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            disabled={locked}
            onClick={handleLockSpectrum}
            className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 bg-white text-black py-4 px-6 font-sans text-xs tracking-[0.2em] uppercase disabled:opacity-40 hover:bg-white/90"
          >
            <Activity size={15} />
            <span>{locked ? 'Spectral Match Locked ✓' : 'Lock Spectral Signature'}</span>
          </button>

          <button
            type="button"
            onClick={resetLevel}
            className="border border-white/25 p-4 text-white/70 hover:border-white hover:text-white"
            aria-label="Reset interferometer"
          >
            <RotateCw size={15} />
          </button>
        </div>

        {locked && (
          <div className="border border-white bg-black p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-white">
              <Sparkles size={16} />
              <span className="font-serif italic text-base">
                Level 0{level} Matched ({matchPct}%)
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
                Next Lab: 3D Luminol →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
