import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  Award,
  Box,
  CheckCircle2,
  Compass,
  HelpCircle,
  Microscope,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react'
import type { GameId } from '@/components/GamePromoSection'

const DiatomHunterGame = lazy(() =>
  import('@/components/games/DiatomHunterGame').then((m) => ({
    default: m.DiatomHunterGame,
  })),
)
const CentrifugeLabGame = lazy(() =>
  import('@/components/games/CentrifugeLabGame').then((m) => ({
    default: m.CentrifugeLabGame,
  })),
)
const SoilBalance3DGame = lazy(() =>
  import('@/components/games/SoilBalance3DGame').then((m) => ({
    default: m.SoilBalance3DGame,
  })),
)

const SCORES_STORAGE_KEY = 'dr-pooja-lab-scores'

interface StoredScoreRecord {
  score: number
  detail: string
  updatedAt: string
}

type StoredScores = Partial<Record<GameId, StoredScoreRecord>>

interface GameMetadata {
  id: GameId
  code: string
  title: string
  subtitle: string
  instrument: string
  modality: string
  duration: string
  description: string
  instructions: string[]
}

const GAME_CATALOG: GameMetadata[] = [
  {
    id: 'diatom',
    code: 'SIM · 01',
    title: 'Darkfield Diatom Hunter',
    subtitle: 'Forensic Limnology · Z-Plane Micrometry',
    instrument: '2D Optical Ocular · Darkfield & Phase Contrast',
    modality: '2D HTML5 Canvas',
    duration: '~2 Min',
    description:
      'Pan across simulated post-mortem tissue digest slides, turn the Z-depth fine focus dial until frustule striations snap razor sharp, and match digital micrometer caliper jaws to valve length.',
    instructions: [
      'Drag inside the circular ocular eyepiece (or tap a genus sector) to center Navicula, Cyclotella, or Fragilaria under the reticle.',
      'Adjust Z-Depth Fine Focus until optical blur disappears and frustule sharpness peaks.',
      'Slide the Caliper Jaw Span (µm) across the valve length and tap Lock Specimen.',
      'Toggle Darkfield / Phase Contrast lighting whenever silt glare obscures faint frustule striae.',
    ],
  },
  {
    id: 'centrifuge',
    code: 'SIM · 02',
    title: 'Centrifuge & HR-ICP-MS Lab',
    subtitle: 'Sample Prep · Rotor Symmetry · Mass Spectrometry',
    instrument: 'GSAP Rotor Physics · Live m/z Oscilloscope',
    modality: 'GSAP + 2D Canvas',
    duration: '~3 Min',
    description:
      'Execute a three-stage heavy-metal digestion protocol: aspirate precise acid aliquots via press-and-hold pipetting, counter-balance an 8-bucket centrifuge rotor, and intercept live isotopic spikes.',
    instructions: [
      'Stage 01: Press and hold the Micropipette plunger until meniscus fill lands inside 475–525 µL, then release promptly.',
      'Stage 02: Place specimen tubes in opposing buckets around the 8-slot rotor so vector imbalance drops to zero before spinning.',
      'Stage 03: Watch the real-time HR-ICP-MS trace and tap Capture the instant Arsenic (75 As), Stimulant (138 CAF), or Lead (208 Pb) peaks cross the crosshair.',
    ],
  },
  {
    id: 'soil3d',
    code: 'SIM · 03',
    title: '3D Pedology & Analytical Balance',
    subtitle: 'Gravimetric Calibration · Bromoform Density Column',
    instrument: 'Three.js WebGL · Spring-Damped Lever & Settling Physics',
    modality: 'Real-Time 3D WebGL',
    duration: '~3 Min',
    description:
      'Step inside a real-time 3D WebGL bay: balance an enclosed analytical beam using stackable milligram weights, then throttle laminar pouring inside a 3D bromoform density-gradient column.',
    instructions: [
      'Stage 01: Tap +10, +25, +50, or +100 mg buttons to stack 3D disc weights onto the right pan until Delta equals 0 mg.',
      'Watch the spring-damped analytical beam settle and tap Lock Equilibrium at zero imbalance.',
      'Stage 02: Keep Laminar Pour Throttle inside 35–65% while holding Pour to stratify the 3D density column without turbulence.',
      'Tap Drop Evidence Grains once stratified to settle soil mineral octahedra into buoyant bands.',
    ],
  },
]

function readStoredScores(): StoredScores {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {}
    const raw = window.localStorage.getItem(SCORES_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed as StoredScores
  } catch {
    return {}
  }
}

function writeStoredScores(scores: StoredScores): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(SCORES_STORAGE_KEY, JSON.stringify(scores))
  } catch {
    // Ignore storage quota or private-browsing blocks silently
  }
}

function GameCardIcon({ id }: { id: GameId }) {
  if (id === 'diatom') return <Microscope className="w-5 h-5" />
  if (id === 'centrifuge') return <Activity className="w-5 h-5" />
  return <Box className="w-5 h-5" />
}

interface GamesHubViewProps {
  activeGame: GameId | null
  onSelectGame: (game: GameId | null) => void
  onBackToPortfolio: () => void
}

export function GamesHubView({
  activeGame,
  onSelectGame,
  onBackToPortfolio,
}: GamesHubViewProps) {
  const [scores, setScores] = useState<StoredScores>(() => readStoredScores())
  const [guideOpen, setGuideOpen] = useState(false)
  const [lastCompletionBanner, setLastCompletionBanner] = useState<{
    gameId: GameId
    score: number
    detail: string
  } | null>(null)
  const [gameResetNonce, setGameResetNonce] = useState(0)

  const currentMeta = GAME_CATALOG.find((g) => g.id === activeGame) ?? null

  useEffect(() => {
    setGuideOpen(false)
    setLastCompletionBanner(null)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [activeGame])

  const handleGameComplete = useCallback(
    (gameId: GameId, score: number, detail: string) => {
      const clampedScore = Math.max(0, Math.min(100, Math.round(score)))
      setLastCompletionBanner({ gameId, score: clampedScore, detail })
      setScores((prev) => {
        const existing = prev[gameId]
        const bestScore = existing ? Math.max(existing.score, clampedScore) : clampedScore
        const next: StoredScores = {
          ...prev,
          [gameId]: {
            score: bestScore,
            detail:
              !existing || clampedScore >= existing.score ? detail : existing.detail,
            updatedAt: new Date().toISOString(),
          },
        }
        writeStoredScores(next)
        return next
      })
    },
    [],
  )

  const handleResetScores = () => {
    setScores({})
    writeStoredScores({})
  }

  const completedCount = GAME_CATALOG.filter(
    (g) => typeof scores[g.id]?.score === 'number',
  ).length

  const averagePrecision =
    completedCount > 0
      ? Math.round(
          GAME_CATALOG.reduce((sum, g) => sum + (scores[g.id]?.score ?? 0), 0) /
            completedCount,
        )
      : null

  return (
    <div className="min-h-screen bg-black text-white pt-16 pb-20">
      {/* Sticky Sub-Toolbar inside Dedicated Games Page */}
      <div className="sticky top-16 z-30 border-b border-white/10 bg-black/90 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-16 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            {activeGame ? (
              <button
                type="button"
                onClick={() => onSelectGame(null)}
                className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 border border-white/20 bg-white/[0.03] hover:bg-white hover:text-black text-[11px] font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Lab Games</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onBackToPortfolio}
                className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 border border-white/20 bg-white/[0.03] hover:bg-white hover:text-black text-[11px] font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Portfolio</span>
              </button>
            )}

            {activeGame && (
              <button
                type="button"
                onClick={onBackToPortfolio}
                className="min-h-[44px] hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-white/55 hover:text-white text-[11px] font-mono uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                <span>Portfolio</span>
              </button>
            )}
          </div>

          {/* Center / Title Context when inside an active game */}
          {currentMeta ? (
            <div className="hidden lg:flex items-center gap-3 text-center">
              <span className="text-[10px] font-mono tracking-[0.22em] text-white/45 uppercase">
                {currentMeta.code}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <span className="font-serif italic text-base text-white">
                {currentMeta.title}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <span className="text-[10px] font-mono tracking-[0.18em] text-white/45 uppercase">
                {currentMeta.instrument}
              </span>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-white/50">
              <Compass className="w-3.5 h-3.5 text-white/60" />
              <span>Tactile Simulation Suite · Zero Multiple Choice</span>
            </div>
          )}

          {/* Right HUD Controls */}
          <div className="flex items-center gap-2 sm:gap-3 ml-auto sm:ml-0">
            {currentMeta ? (
              <>
                <div className="px-3 py-1.5 border border-white/15 bg-white/[0.02] text-[11px] font-mono tracking-[0.16em] uppercase text-white/75 flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-white/60" />
                  <span>
                    Best:{' '}
                    <strong className="text-white">
                      {scores[currentMeta.id]?.score !== undefined
                        ? `${scores[currentMeta.id]!.score}%`
                        : '—'}
                    </strong>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setGuideOpen((v) => !v)}
                  aria-expanded={guideOpen}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 border text-[11px] font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                    guideOpen
                      ? 'bg-white text-black border-white'
                      : 'border-white/20 text-white/80 hover:border-white hover:text-white'
                  }`}
                >
                  {guideOpen ? (
                    <X className="w-3.5 h-3.5" />
                  ) : (
                    <HelpCircle className="w-3.5 h-3.5" />
                  )}
                  <span>How to Play</span>
                </button>

                <button
                  type="button"
                  onClick={() => setGameResetNonce((n) => n + 1)}
                  title="Restart Simulation"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-white/15 hover:border-white/50 text-white/70 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <div className="px-3.5 py-2 border border-white/15 bg-white/[0.02] text-[11px] font-mono tracking-[0.16em] uppercase text-white/70 flex items-center gap-3">
                <span>
                  Cleared: <strong className="text-white">{completedCount}/3</strong>
                </span>
                {averagePrecision !== null && (
                  <>
                    <span className="w-px h-3 bg-white/20" />
                    <span>
                      Mean Precision:{' '}
                      <strong className="text-white">{averagePrecision}%</strong>
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Collapsible How-to-Play Protocol Drawer inside active game */}
        <AnimatePresence>
          {currentMeta && guideOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-white/10 bg-neutral-950"
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-16 py-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {currentMeta.instructions.map((step, idx) => (
                  <div
                    key={idx}
                    className="border border-white/10 bg-white/[0.02] p-4 flex flex-col gap-2"
                  >
                    <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-white/45">
                      Step 0{idx + 1}
                    </span>
                    <p className="text-xs leading-relaxed text-white/80 font-light">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content Area: Either Dedicated Full-Screen Game OR Games Hub Lobby */}
      <AnimatePresence mode="wait">
        {activeGame && currentMeta ? (
          <motion.section
            key={`game-screen-${activeGame}-${gameResetNonce}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-16 pt-6 sm:pt-8"
          >
            {/* Mobile / Tablet Game Header */}
            <div className="lg:hidden mb-5 pb-4 border-b border-white/10">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-mono tracking-[0.22em] text-white/50 uppercase">
                  {currentMeta.code} · {currentMeta.modality}
                </span>
                <span className="text-[10px] font-mono tracking-[0.18em] text-white/45 uppercase">
                  {currentMeta.duration}
                </span>
              </div>
              <h1 className="font-serif italic text-2xl sm:text-3xl text-white">
                {currentMeta.title}
              </h1>
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-white/50 mt-1">
                {currentMeta.subtitle}
              </p>
            </div>

            {/* Optional Live Record Banner upon completing a simulation */}
            <AnimatePresence>
              {lastCompletionBanner && lastCompletionBanner.gameId === activeGame && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-5 border border-white/25 bg-white/[0.04] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                    <div className="text-xs">
                      <span className="font-mono uppercase tracking-[0.18em] text-white mr-2">
                        Bench Record Logged · {lastCompletionBanner.score}% Precision
                      </span>
                      <span className="text-white/65">{lastCompletionBanner.detail}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectGame(null)}
                      className="px-3 py-1.5 border border-white/25 text-[10px] font-mono uppercase tracking-[0.18em] hover:bg-white hover:text-black transition-colors cursor-pointer"
                    >
                      All Simulations
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Station Switcher Pills */}
            <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {GAME_CATALOG.map((item) => {
                const isSelected = item.id === activeGame
                const best = scores[item.id]?.score
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectGame(item.id)}
                    className={`min-h-[44px] shrink-0 inline-flex items-center gap-2.5 px-4 py-2 border text-[11px] font-mono uppercase tracking-[0.18em] transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-black border-white font-medium'
                        : 'bg-white/[0.02] text-white/65 border-white/15 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    <GameCardIcon id={item.id} />
                    <span>{item.code}</span>
                    <span className="hidden sm:inline">· {item.title}</span>
                    {typeof best === 'number' && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 ${
                          isSelected
                            ? 'bg-black text-white'
                            : 'bg-white/10 text-white/80'
                        }`}
                      >
                        {best}%
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Dedicated Full-Width Simulation Viewport */}
            <Suspense
              fallback={
                <div className="min-h-[540px] border border-white/15 bg-neutral-950 flex flex-col items-center justify-center gap-4">
                  <div className="w-8 h-8 border border-white/25 border-t-white rounded-full animate-spin" />
                  <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-white/60">
                    Calibrating {currentMeta.title}…
                  </p>
                </div>
              }
            >
              {activeGame === 'diatom' && (
                <DiatomHunterGame
                  onComplete={(score, detail) =>
                    handleGameComplete('diatom', score, detail)
                  }
                  onNextGame={() => onSelectGame('centrifuge')}
                />
              )}

              {activeGame === 'centrifuge' && (
                <CentrifugeLabGame
                  onComplete={(score, detail) =>
                    handleGameComplete('centrifuge', score, detail)
                  }
                  onNextGame={() => onSelectGame('soil3d')}
                />
              )}

              {activeGame === 'soil3d' && (
                <SoilBalance3DGame
                  onComplete={(score, detail) =>
                    handleGameComplete('soil3d', score, detail)
                  }
                  onBackToHub={() => onSelectGame(null)}
                />
              )}
            </Suspense>
          </motion.section>
        ) : (
          <motion.section
            key="games-hub-lobby"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-16 pt-10 sm:pt-14"
          >
            {/* Editorial Hub Hero Header */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-white/15 items-end">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.28em] text-white/55 mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>INTERACTIVE BENCH · TIME PASS GAMES</span>
                </div>
                <h1 className="font-serif italic text-4xl sm:text-6xl md:text-7xl tracking-tight leading-[0.96] text-white">
                  Forensic Bench
                  <br />
                  Simulations.
                </h1>
              </div>

              <div className="lg:col-span-4 space-y-4">
                <p className="text-sm sm:text-base text-white/65 font-light leading-relaxed">
                  Three tactile laboratory workstations modeled after Dr. Pooja Rana&apos;s
                  doctoral and toxicological methods — pure optical focusing, mechanical
                  balancing, mass-spectrometry capture, and 3D WebGL gravimetric physics.
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono uppercase tracking-[0.2em] text-white/50">
                  <span>Zero Multiple Choice</span>
                  <span>·</span>
                  <span>2D Canvas + GSAP + Three.js</span>
                </div>
              </div>
            </div>

            {/* 3 Dedicated Simulation Launch Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 py-12">
              {GAME_CATALOG.map((game, index) => {
                const record = scores[game.id]
                return (
                  <motion.article
                    key={game.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative border border-white/15 bg-neutral-950/90 hover:border-white/55 transition-colors flex flex-col justify-between p-7 sm:p-8"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-7">
                        <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.22em] text-white/55">
                          <span className="w-9 h-9 border border-white/20 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-colors">
                            <GameCardIcon id={game.id} />
                          </span>
                          <span>{game.code}</span>
                        </div>
                        <span className="px-2.5 py-1 border border-white/15 text-[10px] font-mono uppercase tracking-[0.18em] text-white/60">
                          {game.modality}
                        </span>
                      </div>

                      <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/45 mb-2">
                        {game.subtitle}
                      </p>
                      <h2 className="font-serif italic text-2xl sm:text-3xl text-white mb-4 group-hover:translate-x-0.5 transition-transform">
                        {game.title}
                      </h2>
                      <p className="text-sm text-white/65 font-light leading-relaxed mb-6">
                        {game.description}
                      </p>

                      {/* Mini step highlights */}
                      <div className="space-y-2 border-t border-white/10 pt-5 mb-8">
                        <span className="block text-[10px] font-mono uppercase tracking-[0.22em] text-white/40 mb-2">
                          Instrument Controls
                        </span>
                        {game.instructions.slice(0, 2).map((line, i) => (
                          <p
                            key={i}
                            className="text-xs text-white/55 leading-relaxed flex items-start gap-2"
                          >
                            <span className="font-mono text-white/35 mt-0.5">
                              0{i + 1}
                            </span>
                            <span>{line}</span>
                          </p>
                        ))}
                      </div>
                    </div>

                    <div className="pt-5 border-t border-white/10 space-y-4">
                      <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.16em]">
                        <span className="text-white/45">
                          {record ? 'Best Recorded Precision' : `Est. Run · ${game.duration}`}
                        </span>
                        <span className="text-white font-medium">
                          {record ? `${record.score}%` : 'Ready on Bench'}
                        </span>
                      </div>

                      {record?.detail && (
                        <p className="text-[11px] text-white/50 font-mono truncate">
                          {record.detail}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => onSelectGame(game.id)}
                        className="w-full min-h-[48px] bg-white text-black hover:bg-white/90 px-5 py-3 flex items-center justify-between text-xs font-mono uppercase tracking-[0.2em] font-medium transition-colors cursor-pointer"
                      >
                        <span>{record ? 'Replay Full Screen' : 'Enter Full Screen'}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.article>
                )
              })}
            </div>

            {/* Bench Telemetry Footer Strip */}
            <div className="border-t border-white/10 pt-8 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs font-mono uppercase tracking-[0.18em] text-white/45">
                All simulations run locally in your browser with client-side scoring.
              </div>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetScores}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 border border-white/15 hover:border-white/50 text-[11px] font-mono uppercase tracking-[0.18em] text-white/60 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Bench Records</span>
                </button>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
