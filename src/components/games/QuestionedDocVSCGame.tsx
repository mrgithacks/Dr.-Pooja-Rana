import { useEffect, useRef, useState } from 'react'
import { Crosshair, Eye, Lock, RotateCw, Sparkles, Sun } from 'lucide-react'
import { playLabSfx, type LevelNumber } from '@/components/games/gameProgress'

interface QuestionedDocVSCGameProps {
  level: LevelNumber
  unlockedLevel: LevelNumber
  muted: boolean
  onSelectLevel: (lvl: LevelNumber) => void
  onComplete: (level: LevelNumber, score: number, detail: string) => void
  onNextGame: () => void
  onBackToHub: () => void
}

type FilterMode = 'uv' | 'ir' | 'oblique'

interface AnomalySpot {
  id: string
  label: string
  x: number
  y: number
  requiredMode: FilterMode
  hint: string
  revealedText: string
  tagged: boolean
}

function getLevelSpots(level: LevelNumber): AnomalySpot[] {
  if (level === 1) {
    return [
      {
        id: 'uv-1',
        label: 'Chemical Erasure Cloud',
        x: 245,
        y: 165,
        requiredMode: 'uv',
        hint: 'Bleach halo fluoresces around 300–370 nm UV',
        revealedText: 'SOLVENT WASH DETECTED',
        tagged: false,
      },
      {
        id: 'uv-2',
        label: 'Altered Date Seal',
        x: 525,
        y: 295,
        requiredMode: 'uv',
        hint: 'Optical brightener mismatch peaks in UV-A',
        revealedText: 'BRIGHTENER PATCH · UV',
        tagged: false,
      },
    ]
  }
  if (level === 2) {
    return [
      {
        id: 'ir-1',
        label: 'Metameric Receipt Amount',
        x: 540,
        y: 165,
        requiredMode: 'ir',
        hint: 'Dial Near-IR >= 760 nm to fade over-ink on Rs 50,000',
        revealedText: 'ORIG: ₹ 5,000',
        tagged: false,
      },
      {
        id: 'ir-2',
        label: 'Overwritten Clause Ink',
        x: 250,
        y: 290,
        requiredMode: 'ir',
        hint: 'Infrared penetrates forgeable gel ink',
        revealedText: 'ORIG: REFUSED',
        tagged: false,
      },
    ]
  }
  return [
    {
      id: 'm-uv',
      label: 'UV Erased Serial Block',
      x: 210,
      y: 150,
      requiredMode: 'uv',
      hint: 'Requires 280–375 nm UV fluorescence band',
      revealedText: 'UV HALO #441',
      tagged: false,
    },
    {
      id: 'm-ir',
      label: 'IR Metameric Cheque Digit',
      x: 545,
      y: 170,
      requiredMode: 'ir',
      hint: 'Requires >= 760 nm Near-Infrared ink separation',
      revealedText: 'ORIG: ₹ 12,000',
      tagged: false,
    },
    {
      id: 'm-obl',
      label: 'Oblique Indented Signature',
      x: 410,
      y: 315,
      requiredMode: 'oblique',
      hint: 'Requires Visible light + Low Oblique Angle (<= 16 deg)',
      revealedText: 'GROOVE TRACE VERIFIED',
      tagged: false,
    },
  ]
}

const LEVEL_TITLES: Record<LevelNumber, string> = {
  1: 'UV Chemical Erasure Audit',
  2: 'Near-IR Ink Metamerism',
  3: 'Full VSC Multi-Spectral Cheque',
}

export function QuestionedDocVSCGame({
  level,
  unlockedLevel,
  muted,
  onSelectLevel,
  onComplete,
  onNextGame,
}: QuestionedDocVSCGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [wavelengthNm, setWavelengthNm] = useState(550)
  const [obliqueDeg, setObliqueDeg] = useState(32)
  const [spots, setSpots] = useState<AnomalySpot[]>(() => getLevelSpots(level))
  const [mistakes, setMistakes] = useState(0)
  const [lensPos, setLensPos] = useState({ x: 370, y: 210 })
  const [statusMsg, setStatusMsg] = useState(
    `Level ${level} (${LEVEL_TITLES[level]}): Drag VSC lens across exhibit, tune spectrum & oblique lamp, then Tag Anomalies.`,
  )

  const dragRef = useRef(false)
  const stateRef = useRef({ wavelengthNm, obliqueDeg, spots, lensPos })
  stateRef.current = { wavelengthNm, obliqueDeg, spots, lensPos }

  useEffect(() => {
    setSpots(getLevelSpots(level))
    setWavelengthNm(550)
    setObliqueDeg(32)
    setMistakes(0)
    setLensPos({ x: 370, y: 210 })
    setStatusMsg(
      `Level ${level} (${LEVEL_TITLES[level]}): Drag lens & tune NM / Oblique dials to isolate all alterations.`,
    )
  }, [level])

  const getActiveMode = (wl: number, obl: number): FilterMode | 'visible' => {
    if (wl <= 385) return 'uv'
    if (wl >= 755) return 'ir'
    if (obl <= 16) return 'oblique'
    return 'visible'
  }

  const taggedCount = spots.filter((s) => s.tagged).length
  const allTagged = taggedCount === spots.length

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    const renderDoc = () => {
      const w = canvas.width
      const h = canvas.height
      const { wavelengthNm: wl, obliqueDeg: obl, spots: list, lensPos: lp } = stateRef.current
      const activeMode = getActiveMode(wl, obl)

      // Dark VSC platen backdrop
      ctx.fillStyle = '#050506'
      ctx.fillRect(0, 0, w, h)

      // Base Forensic Document Sheet
      const docX = 55
      const docY = 38
      const docW = w - 110
      const docH = h - 76

      ctx.fillStyle = '#161618'
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'
      ctx.lineWidth = 1.5
      ctx.fillRect(docX, docY, docW, docH)
      ctx.strokeRect(docX, docY, docW, docH)

      // Decorative forensic ruled ledger lines
      ctx.strokeStyle = 'rgba(255,255,255,0.08)'
      ctx.lineWidth = 1
      for (let ly = docY + 48; ly < docY + docH - 20; ly += 32) {
        ctx.beginPath()
        ctx.moveTo(docX + 24, ly)
        ctx.lineTo(docX + docW - 24, ly)
        ctx.stroke()
      }

      // Base Visible Document Text (stays static when outside special spectrum lens)
      ctx.fillStyle = 'rgba(255,255,255,0.72)'
      ctx.font = 'bold 12px monospace'
      ctx.fillText('EXHIBIT DOC-VSC · FORENSIC LEDGER RECORD', docX + 26, docY + 30)

      ctx.font = '13px Georgia, serif'
      ctx.fillStyle = 'rgba(255,255,255,0.58)'
      ctx.fillText('Serial Ref: FST/09-B', docX + 120, docY + 110)
      ctx.fillText('Disbursed Amt: ₹ 50,000', docX + 410, docY + 130)
      ctx.fillText('Clause Status: APPROVED BY BOARD', docX + 120, docY + 250)
      ctx.fillText('Date Stamp: 14 / OCT / 2025', docX + 400, docY + 258)

      // Clip Optical VSC Lens Circle
      const lensR = 88
      ctx.save()
      ctx.beginPath()
      ctx.arc(lp.x, lp.y, lensR, 0, Math.PI * 2)
      ctx.clip()

      // Inside lens spectral tint
      ctx.fillStyle =
        activeMode === 'uv'
          ? '#0b1026'
          : activeMode === 'ir'
            ? '#1d1d22'
            : activeMode === 'oblique'
              ? '#0b0b0c'
              : '#1e1e21'
      ctx.fillRect(0, 0, w, h)

      // Oblique Raking Shadow Lines across document texture when oblique angle is low
      if (activeMode === 'oblique') {
        ctx.strokeStyle = 'rgba(255,255,255,0.14)'
        ctx.lineWidth = 1
        for (let sx = docX; sx < docX + docW; sx += 14) {
          ctx.beginPath()
          ctx.moveTo(sx, docY)
          ctx.lineTo(sx - obl * 2, docY + docH)
          ctx.stroke()
        }
      }

      // Render Hidden Anomalies Revealed Only by Correct Spectral Mode!
      list.forEach((spot) => {
        const revealed = activeMode === spot.requiredMode || spot.tagged
        if (!revealed) return

        ctx.save()
        ctx.translate(spot.x, spot.y)

        if (spot.requiredMode === 'uv') {
          const grd = ctx.createRadialGradient(0, 0, 4, 0, 0, 52)
          grd.addColorStop(0, 'rgba(185, 215, 255, 0.72)')
          grd.addColorStop(0.6, 'rgba(130, 175, 255, 0.25)')
          grd.addColorStop(1, 'rgba(130, 175, 255, 0)')
          ctx.fillStyle = grd
          ctx.beginPath()
          ctx.arc(0, 0, 52, 0, Math.PI * 2)
          ctx.fill()
        } else if (spot.requiredMode === 'ir') {
          ctx.strokeStyle = 'rgba(255,255,255,0.85)'
          ctx.setLineDash([4, 3])
          ctx.strokeRect(-65, -20, 130, 40)
          ctx.setLineDash([])
        } else {
          // Indented relief signature strokes
          ctx.strokeStyle = 'rgba(255,255,255,0.75)'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(-55, 8)
          ctx.bezierCurveTo(-20, -18, 12, 20, 58, -6)
          ctx.stroke()
        }

        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 11px monospace'
        ctx.textAlign = 'center'
        ctx.fillText(spot.revealedText, 0, -24)
        ctx.restore()
      })

      ctx.restore()

      // Draw Tagged Check Badges Always Visible Outside/Over Document
      list.forEach((spot) => {
        if (!spot.tagged) return
        ctx.save()
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.arc(spot.x, spot.y, 16, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = '#ffffff'
        ctx.font = 'bold 10px monospace'
        ctx.textAlign = 'center'
        ctx.fillText('TAGGED', spot.x, spot.y + 30)
        ctx.restore()
      })

      // Outer VSC Lens Bezel Ring + Crosshair
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.arc(lp.x, lp.y, lensR, 0, Math.PI * 2)
      ctx.stroke()

      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(lp.x - 16, lp.y)
      ctx.lineTo(lp.x + 16, lp.y)
      ctx.moveTo(lp.x, lp.y - 16)
      ctx.lineTo(lp.x, lp.y + 16)
      ctx.stroke()

      ctx.fillStyle = 'rgba(255,255,255,0.75)'
      ctx.font = '10px monospace'
      ctx.textAlign = 'center'
      ctx.fillText(`${wl}nm · ${obl}°`, lp.x, lp.y + lensR - 12)

      raf = requestAnimationFrame(renderDoc)
    }

    raf = requestAnimationFrame(renderDoc)
    return () => cancelAnimationFrame(raf)
  }, [])

  const moveLensToPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const scaleX = e.currentTarget.width / rect.width
    const scaleY = e.currentTarget.height / rect.height
    const x = Math.max(70, Math.min(e.currentTarget.width - 70, (e.clientX - rect.left) * scaleX))
    const y = Math.max(55, Math.min(e.currentTarget.height - 55, (e.clientY - rect.top) * scaleY))
    setLensPos({ x, y })
  }

  const handleTagAnomaly = () => {
    const activeMode = getActiveMode(wavelengthNm, obliqueDeg)
    const hit = spots.find(
      (s) =>
        !s.tagged &&
        s.requiredMode === activeMode &&
        Math.hypot(s.x - lensPos.x, s.y - lensPos.y) <= 68,
    )

    if (!hit) {
      setMistakes((m) => m + 1)
      playLabSfx('error', muted)
      setStatusMsg(
        `No exposed tampering under ${wavelengthNm}nm / ${obliqueDeg}° crosshair! Tune wavelength/angle & sweep over concealed zone.`,
      )
      return
    }

    const updated = spots.map((s) => (s.id === hit.id ? { ...s, tagged: true } : s))
    setSpots(updated)
    const remaining = updated.filter((s) => !s.tagged).length

    if (remaining === 0) {
      playLabSfx('clear', muted)
      const score = Math.min(100, Math.max(72, 100 - mistakes * 7))
      setStatusMsg(`Level ${level} verified — all questioned document tampering isolated!`)
      onComplete(level, score, `L${level}: ${updated.length}/${updated.length} Forgeries · ${score}%`)
    } else {
      playLabSfx('lock', muted)
      setStatusMsg(`Tagged "${hit.label}"! ${remaining} anomaly zone(s) remaining.`)
    }
  }

  const resetLevel = () => {
    setSpots(getLevelSpots(level))
    setWavelengthNm(550)
    setObliqueDeg(32)
    setMistakes(0)
    setLensPos({ x: 370, y: 210 })
    setStatusMsg(`Reset L${level} VSC exhibit. Tune UV / IR / Oblique light to expose tampering.`)
  }

  const modeLabel =
    wavelengthNm <= 385
      ? 'UV FLUORESCENCE (254–385 nm)'
      : wavelengthNm >= 755
        ? 'NEAR-INFRARED (755–880 nm)'
        : obliqueDeg <= 16
          ? `OBLIQUE RAKING (${obliqueDeg}°)`
          : 'VISIBLE AMBIENT (UNFILTERED)'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/15 bg-[#050505] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 bg-white text-black font-mono text-[10px] tracking-[0.18em] uppercase font-semibold">
            LAB 04 · LEVEL 0{level}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/65">
            {LEVEL_TITLES[level]} · Video Spectral Comparator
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 border border-white/15 bg-[#040404] p-3">
          <canvas
            ref={canvasRef}
            width={740}
            height={420}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              dragRef.current = true
              moveLensToPointer(e)
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return
              moveLensToPointer(e)
            }}
            onPointerUp={(e) => {
              dragRef.current = false
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId)
              }
            }}
            onPointerCancel={() => {
              dragRef.current = false
            }}
            className="w-full h-auto touch-none cursor-crosshair block"
          />
          <div className="pt-2.5 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-white/50">
            <span>ACTIVE FILTER: {modeLabel}</span>
            <span>DRAG OPTICAL LENS TO SCAN</span>
          </div>
        </div>

        <div className="lg:col-span-5 border border-white/15 bg-[#050505] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="font-mono text-[0.62rem] tracking-[0.22em] uppercase text-white/45">
                VSC SPECTRAL CONSOLE
              </p>
              <h2 className="font-serif italic text-2xl text-white">Document Inspector</h2>
            </div>
            <span className="font-mono text-xs text-white/75">
              {taggedCount} / {spots.length} Tagged
            </span>
          </div>

          <p className="font-sans font-light text-xs sm:text-sm text-white/75 bg-black border border-white/10 p-3.5 leading-relaxed">
            {statusMsg}
          </p>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between font-mono text-xs uppercase text-white/70">
                <span className="inline-flex items-center gap-1.5">
                  <Eye size={13} />
                  <span>Wavelength Band</span>
                </span>
                <span className="text-white">{wavelengthNm} nm</span>
              </div>
              <input
                type="range"
                min={254}
                max={880}
                step={2}
                value={wavelengthNm}
                onChange={(e) => setWavelengthNm(parseInt(e.target.value, 10))}
                className="w-full accent-white cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[9px] text-white/40 uppercase">
                <span>254nm UV</span>
                <span>Visible 550nm</span>
                <span>880nm Near-IR</span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex justify-between font-mono text-xs uppercase text-white/70">
                <span className="inline-flex items-center gap-1.5">
                  <Sun size={13} />
                  <span>Oblique Raking Lamp</span>
                </span>
                <span className="text-white">{obliqueDeg}°</span>
              </div>
              <input
                type="range"
                min={6}
                max={45}
                step={1}
                value={obliqueDeg}
                onChange={(e) => setObliqueDeg(parseInt(e.target.value, 10))}
                className="w-full accent-white cursor-pointer"
              />
            </div>
          </div>

          {/* Clue List for Required Level Hotspots */}
          <div className="space-y-2 border-t border-white/10 pt-3">
            {spots.map((s) => (
              <div
                key={s.id}
                className={`border p-2.5 text-xs ${
                  s.tagged
                    ? 'border-white bg-white text-black'
                    : 'border-white/15 bg-black text-white/65'
                }`}
              >
                <div className="flex justify-between font-mono text-[10px] uppercase">
                  <span>{s.label}</span>
                  <span>{s.tagged ? 'VERIFIED ✓' : s.requiredMode.toUpperCase()}</span>
                </div>
                {!s.tagged && (
                  <p className="font-sans text-[11px] opacity-65 mt-0.5">{s.hint}</p>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              disabled={allTagged}
              onClick={handleTagAnomaly}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-white text-black py-3.5 px-4 font-sans text-xs tracking-[0.18em] uppercase disabled:opacity-40 hover:bg-white/90"
            >
              <Crosshair size={14} />
              <span>Tag Anomaly</span>
            </button>
            <button
              type="button"
              onClick={resetLevel}
              className="border border-white/25 p-3.5 text-white/70 hover:border-white hover:text-white"
              aria-label="Reset VSC exhibit"
            >
              <RotateCw size={15} />
            </button>
          </div>

          {allTagged && (
            <div className="border border-white bg-black p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-white">
                <Sparkles size={16} />
                <span className="font-serif italic text-base">
                  Level 0{level} Verified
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
                  Next Lab: FTIR Optics →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
