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
  Eye,
  Flashlight,
  HelpCircle,
  Lock,
  Microscope,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import {
  ALL_GAME_IDS,
  getClearanceTitle,
  getTotalStars,
  readArcadeProgress,
  readAudioMuted,
  recordLevelCompletion,
  writeArcadeProgress,
  writeAudioMuted,
  type ArcadeProgress,
  type GameId,
  type LevelNumber,
} from '@/components/games/gameProgress'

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
const QuestionedDocVSCGame = lazy(() =>
  import('@/components/games/QuestionedDocVSCGame').then((m) => ({
    default: m.QuestionedDocVSCGame,
  })),
)
const SpectralInterferometerGame = lazy(() =>
  import('@/components/games/SpectralInterferometerGame').then((m) => ({
    default: m.SpectralInterferometerGame,
  })),
)
const CrimeSceneLuminol3DGame = lazy(() =>
  import('@/components/games/CrimeSceneLuminol3DGame').then((m) => ({
    default: m.CrimeSceneLuminol3DGame,
  })),
)

interface GameMetadata {
  id: GameId
  code: string
  group: 'core' | 'new'
  title: string
  subtitle: string
  instrument: string
  modality: string
  description: string
  levelSummaries: Record<LevelNumber, string>
  instructions: string[]
}

const GAME_CATALOG: GameMetadata[] = [
  {
    id: 'diatom',
    code: 'LAB 01',
    group: 'core',
    title: 'Darkfield Diatom Hunter',
    subtitle: 'Saryu River Limnology · Levels 01–03',
    instrument: '40× / 100× Oil Objective · Stage Scan Radar',
    modality: '2D Ocular v3.0',
    description:
      'Isolate post-mortem Saryu River diatom genera across escalating silt density and optical tolerance levels using Z-depth focus rings & digital calipers.',
    levelSummaries: {
      1: 'L1: Clear Pond (2 Genera)',
      2: 'L2: Saryu Ghat Digest (3 Genera)',
      3: 'L3: Deep Floodwater (4 Genera · Synedra)',
    },
    instructions: [
      'Drag inside the circular eyepiece (or tap a sector card) to sweep across the slide.',
      'Dial Z-Depth Fine Focus until frustule striae sharpen past threshold.',
      'Toggle 100× Oil Immersion and Condenser Iris whenever silt obscures thin valves.',
      'Match Caliper Jaw Span (µm) to lock each specimen and unlock Levels 02 and 03.',
    ],
  },
  {
    id: 'centrifuge',
    code: 'LAB 02',
    group: 'core',
    title: 'Centrifuge & ICP-MS Lab',
    subtitle: 'Energy Drink Digest · Rotor Physics · Levels 01–03',
    instrument: '8-Well Vector Radar · Live m/z Oscilloscope',
    modality: 'GSAP + Canvas v3.0',
    description:
      'Progress from basic 4-tube nutrient prep to a tight 8-tube counterbalancing puzzle & 4-ion high-drift ICP-MS peak lock.',
    levelSummaries: {
      1: 'L1: Macro Prep (4 Tubes · 2 Ions)',
      2: 'L2: Beverage Metals (6 Tubes · 3 Ions)',
      3: 'L3: Ultra-Trace Matrix (8 Tubes · 4 Ions)',
    },
    instructions: [
      'Hold Aspirate cleanly inside each level µL band without triggering overfill.',
      'Place matching tube weights across opposite wells until the central imbalance vector reaches 0.00 g.',
      'Scrub the Mass Gate crosshair across live drifting m/z spikes and tap Capture Ion Peak.',
    ],
  },
  {
    id: 'soil3d',
    code: 'LAB 03',
    group: 'core',
    title: '3D Pedology & Balance',
    subtitle: 'Kottayam–Kollam Gradient · Levels 01–03',
    instrument: 'Three.js Draft-Shield Balance · Turbulent 3D Column',
    modality: '3D WebGL v3.0',
    description:
      'Calibrate enclosed 3D micro-weights down to ±1 mg resolution and pour bromoform density layers within narrow laminar flow bands.',
    levelSummaries: {
      1: 'L1: Basic Clay (±10mg · 30–70% Flow)',
      2: 'L2: Kerala Gradient (±5mg · 35–65% Flow)',
      3: 'L3: Ultra-Trace Soil (±1mg · 40–60% Flow)',
    },
    instructions: [
      'Stack brass micro-weights on the right 3D pan until the Vernier needle locks at 0 mg.',
      'Switch camera angles with presets or drag directly to inspect the 3D beam.',
      'Hold Pour inside the green-light laminar window to avoid 3D swirling sediment turbidity.',
    ],
  },
  {
    id: 'vsc',
    code: 'LAB 04',
    group: 'new',
    title: 'VSC Questioned Document Lab',
    subtitle: 'Video Spectral Comparator · UV / IR · Levels 01–03',
    instrument: '254–880 nm Tunable Filter · Oblique Raking Lamp',
    modality: '2D Optical Shader',
    description:
      'Operate a virtual VSC optical stage: sweep the spectral lens and tune UV, Near-IR, and oblique shadows to uncover hidden document forgeries.',
    levelSummaries: {
      1: 'L1: UV Chemical Erasure Patches',
      2: 'L2: Near-IR Metameric Ink Reveal',
      3: 'L3: Full UV + IR + Oblique Indentation',
    },
    instructions: [
      'Drag the circular VSC optical lens smoothly across the questioned ledger exhibit.',
      'Move Wavelength below 385 nm for UV fluorescence or above 755 nm for Near-IR ink separation.',
      'Drop Oblique Lamp below 16° in visible light to cast shadow relief on indented signatures, then Tag Anomaly.',
    ],
  },
  {
    id: 'ftir',
    code: 'LAB 05',
    group: 'new',
    title: 'FTIR & UV-Vis Interferometer',
    subtitle: 'Botanical Poisons & Beverage Spectra · Levels 01–03',
    instrument: 'Fourier Wavenumber Tuner · Slit Width & Gain',
    modality: '2D Wave Physics',
    description:
      'Lock real-time FTIR and UV-Vis absorption waveforms onto forensic reference fingerprints across single, dual, and noisy tri-peak mixtures.',
    levelSummaries: {
      1: 'L1: UV-Vis Alkaloid Absorption Lock',
      2: 'L2: Caffeine + Taurine FTIR Bands',
      3: 'L3: Tri-Peak Noisy Matrix Deconvolution',
    },
    instructions: [
      'Watch the solid white live scan trace against the dashed forensic reference curve.',
      'Adjust Grating Shift, Detector Gain, Slit Width, and Baseline Trim simultaneously.',
      'Push Spectral Overlap to >=92% correlation and tap Lock Spectral Signature.',
    ],
  },
  {
    id: 'luminol',
    code: 'LAB 06',
    group: 'new',
    title: '3D Luminol & Laser Darkroom',
    subtitle: 'Crime Scene UV & Vector Convergence · Levels 01–03',
    instrument: 'Three.js UV Spotlight · 3D Laser Yaw/Pitch Rig',
    modality: '3D Darkroom WebGL',
    description:
      'Sweep a 3D darkroom table with your UV torch to charge fading chemiluminescent stains, then align a 3D laser beam into the origin zone.',
    levelSummaries: {
      1: 'L1: Darkroom UV Bench Sweep (2 Traces)',
      2: 'L2: Chemiluminescence + Laser Convergence',
      3: 'L3: Timed Fast-Decay Triad Convergence',
    },
    instructions: [
      'Move your cursor or finger across the 3D darkroom bench to aim the cyan UV spotlight.',
      'Hold the UV beam on hidden transfers until they charge brightly and tap Tag Lit UV Stain.',
      'In Levels 2 & 3, adjust Azimuth Yaw and Elevation Pitch so the 3D laser intersects the target sphere.',
    ],
  },
]

function GameCardIcon({ id }: { id: GameId }) {
  if (id === 'diatom') return <Microscope className="w-5 h-5" />
  if (id === 'centrifuge') return <Activity className="w-5 h-5" />
  if (id === 'soil3d') return <Box className="w-5 h-5" />
  if (id === 'vsc') return <Eye className="w-5 h-5" />
  if (id === 'ftir') return <Activity className="w-5 h-5" />
  return <Flashlight className="w-5 h-5" />
}

function StarRow({ count, size = 11 }: { count: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          size={size}
          className={n <= count ? 'fill-white text-white' : 'text-white/25'}
        />
      ))}
    </span>
  )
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
  const [progress, setProgress] = useState<ArcadeProgress>(() => readArcadeProgress())
  const [activeLevel, setActiveLevel] = useState<LevelNumber>(1)
  const [muted, setMuted] = useState<boolean>(() => readAudioMuted())
  const [guideOpen, setGuideOpen] = useState(false)
  const [lastBanner, setLastBanner] = useState<{
    gameId: GameId
    level: LevelNumber
    score: number
    stars: 1 | 2 | 3
    detail: string
  } | null>(null)
  const [resetNonce, setResetNonce] = useState(0)

  const currentMeta = GAME_CATALOG.find((g) => g.id === activeGame) ?? null
  const unlockedForCurrent: LevelNumber = activeGame
    ? (progress[activeGame]?.unlockedLevel ?? 1)
    : 1

  const launchGameLevel = (gameId: GameId, requestedLevel?: LevelNumber) => {
    const unlocked = progress[gameId]?.unlockedLevel ?? 1
    const targetLvl =
      requestedLevel && requestedLevel <= unlocked ? requestedLevel : unlocked
    setActiveLevel(targetLvl)
    onSelectGame(gameId)
  }

  useEffect(() => {
    setGuideOpen(false)
    setLastBanner(null)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [activeGame, activeLevel])

  const handleCompleteLevel = useCallback(
    (gameId: GameId, level: LevelNumber, rawScore: number, detail: string) => {
      setProgress((prev) => {
        const result = recordLevelCompletion(prev, gameId, level, rawScore, detail)
        setLastBanner({
          gameId,
          level,
          score: result.score,
          stars: result.stars,
          detail,
        })
        return result.next
      })
    },
    [],
  )

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev
      writeAudioMuted(next)
      return next
    })
  }

  const handleResetAll = () => {
    setProgress({})
    writeArcadeProgress({})
    setActiveLevel(1)
  }

  const totalStars = getTotalStars(progress)
  const rankTitle = getClearanceTitle(totalStars)

  const getNextGameId = (id: GameId): GameId => {
    const idx = ALL_GAME_IDS.indexOf(id)
    return ALL_GAME_IDS[(idx + 1) % ALL_GAME_IDS.length]
  }

  const renderGameCard = (game: GameMetadata, index: number) => {
    const record = progress[game.id]
    const unlocked = record?.unlockedLevel ?? 1
    const gameStars = ([1, 2, 3] as LevelNumber[]).reduce(
      (s, lvl) => s + (record?.levels[lvl]?.stars ?? 0),
      0,
    )

    return (
      <motion.article
        key={game.id}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: (index % 3) * 0.07 }}
        className="group relative border border-white/15 bg-neutral-950/95 hover:border-white/55 transition-colors flex flex-col justify-between p-6 sm:p-7"
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-6">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.2em] text-white/60">
              <span className="w-9 h-9 border border-white/20 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-colors">
                <GameCardIcon id={game.id} />
              </span>
              <span>{game.code}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 border border-white/15 text-[10px] font-mono uppercase text-white/60">
                {game.modality}
              </span>
              <span className="px-2 py-0.5 border border-white/25 text-[10px] font-mono text-white">
                {gameStars}/9 ★
              </span>
            </div>
          </div>

          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45 mb-1.5">
            {game.subtitle}
          </p>
          <h3 className="font-serif italic text-2xl text-white mb-3">{game.title}</h3>
          <p className="text-xs sm:text-sm text-white/65 font-light leading-relaxed mb-5">
            {game.description}
          </p>

          {/* 3-Level Selector Strip Directly Inside Hub Card */}
          <div className="space-y-1.5 border-t border-white/10 pt-4 mb-6">
            <span className="block text-[10px] font-mono uppercase tracking-[0.2em] text-white/40 mb-2">
              Select Mission Level
            </span>
            {([1, 2, 3] as LevelNumber[]).map((lvl) => {
              const isLocked = lvl > unlocked
              const lvlRec = record?.levels[lvl]
              return (
                <button
                  key={lvl}
                  type="button"
                  disabled={isLocked}
                  onClick={() => launchGameLevel(game.id, lvl)}
                  className={`w-full px-3 py-2 border flex items-center justify-between gap-2 text-left text-[11px] font-mono transition-colors ${
                    isLocked
                      ? 'border-white/10 text-white/30 bg-black/50 cursor-not-allowed'
                      : 'border-white/20 bg-black text-white/85 hover:bg-white hover:text-black cursor-pointer'
                  }`}
                >
                  <span className="truncate flex items-center gap-2">
                    {isLocked && <Lock size={11} />}
                    <span>{game.levelSummaries[lvl]}</span>
                  </span>
                  <span className="shrink-0 flex items-center gap-2">
                    {lvlRec ? (
                      <>
                        <span>{lvlRec.score}%</span>
                        <StarRow count={lvlRec.stars} size={10} />
                      </>
                    ) : isLocked ? (
                      <span className="text-[9px]">LOCKED</span>
                    ) : (
                      <span className="text-[9px]">PLAY →</span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => launchGameLevel(game.id, unlocked)}
          className="w-full min-h-[46px] bg-white text-black hover:bg-white/90 px-5 py-3 flex items-center justify-between text-xs font-mono uppercase tracking-[0.2em] font-medium transition-colors cursor-pointer"
        >
          <span>Continue Level 0{unlocked}</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </motion.article>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white pt-16 pb-20">
      {/* Sticky Top Arcade Toolbar */}
      <div className="sticky top-16 z-30 border-b border-white/10 bg-black/90 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-16 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            {activeGame ? (
              <button
                type="button"
                onClick={() => onSelectGame(null)}
                className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 border border-white/20 bg-white/[0.03] hover:bg-white hover:text-black text-[11px] font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All 6 Labs</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onBackToPortfolio}
                className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 border border-white/20 bg-white/[0.03] hover:bg-white hover:text-black text-[11px] font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Portfolio</span>
              </button>
            )}

            {activeGame && (
              <button
                type="button"
                onClick={onBackToPortfolio}
                className="min-h-[42px] hidden md:inline-flex items-center px-3 py-2 text-white/55 hover:text-white text-[11px] font-mono uppercase tracking-[0.16em] cursor-pointer"
              >
                Portfolio
              </button>
            )}
          </div>

          {currentMeta ? (
            <div className="hidden lg:flex items-center gap-3 text-center">
              <span className="px-2 py-0.5 bg-white text-black text-[10px] font-mono uppercase tracking-[0.16em] font-semibold">
                {currentMeta.code} · L0{activeLevel}
              </span>
              <span className="font-serif italic text-base text-white">
                {currentMeta.title}
              </span>
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <span className="text-[10px] font-mono tracking-[0.16em] text-white/45 uppercase">
                {currentMeta.instrument}
              </span>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-white/55">
              <Compass className="w-3.5 h-3.5 text-white/60" />
              <span>
                Arcade v3.0 · {totalStars}/18 ★ · {rankTitle}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto sm:ml-0">
            <button
              type="button"
              onClick={toggleMute}
              title={muted ? 'Unmute Lab SFX' : 'Mute Lab SFX'}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3 border border-white/20 text-[10px] font-mono uppercase tracking-[0.16em] text-white/75 hover:border-white hover:text-white cursor-pointer"
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span className="hidden sm:inline">{muted ? 'Muted' : 'SFX On'}</span>
            </button>

            {currentMeta ? (
              <>
                <div className="px-3 py-2 border border-white/15 bg-white/[0.02] text-[10px] font-mono uppercase text-white/80 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-white/60" />
                  <span>
                    L{activeLevel}:{' '}
                    {progress[currentMeta.id]?.levels[activeLevel]?.score !== undefined
                      ? `${progress[currentMeta.id]!.levels[activeLevel]!.score}%`
                      : '—'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setGuideOpen((v) => !v)}
                  aria-expanded={guideOpen}
                  className={`min-h-[42px] inline-flex items-center gap-1.5 px-3 border text-[10px] font-mono uppercase tracking-[0.16em] cursor-pointer ${
                    guideOpen
                      ? 'bg-white text-black border-white'
                      : 'border-white/20 text-white/80 hover:border-white hover:text-white'
                  }`}
                >
                  {guideOpen ? <X size={14} /> : <HelpCircle size={14} />}
                  <span className="hidden sm:inline">Guide</span>
                </button>

                <button
                  type="button"
                  onClick={() => setResetNonce((n) => n + 1)}
                  title="Restart Current Level"
                  className="min-h-[42px] min-w-[42px] inline-flex items-center justify-center border border-white/15 hover:border-white text-white/70 hover:text-white cursor-pointer"
                >
                  <RotateCcw size={14} />
                </button>
              </>
            ) : (
              <div className="px-3 py-2 border border-white/15 bg-white/[0.02] text-[11px] font-mono uppercase text-white/80 flex items-center gap-2">
                <Star size={12} className="fill-white text-white" />
                <span>{totalStars} / 18 Stars</span>
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {currentMeta && guideOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-white/10 bg-neutral-950"
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-16 py-5 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {currentMeta.instructions.map((step, idx) => (
                  <div
                    key={idx}
                    className="border border-white/10 bg-white/[0.02] p-4 space-y-1.5"
                  >
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/45">
                      Step 0{idx + 1}
                    </span>
                    <p className="text-xs leading-relaxed text-white/80 font-light">{step}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content: Active Level-Wise Game Screen OR 6-Lab Arcade Lobby */}
      <AnimatePresence mode="wait">
        {activeGame && currentMeta ? (
          <motion.section
            key={`game-screen-${activeGame}-${activeLevel}-${resetNonce}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-16 pt-6"
          >
            <div className="lg:hidden mb-4 pb-3 border-b border-white/10">
              <span className="text-[10px] font-mono tracking-[0.2em] text-white/50 uppercase">
                {currentMeta.code} · LEVEL 0{activeLevel} · {currentMeta.modality}
              </span>
              <h1 className="font-serif italic text-2xl sm:text-3xl text-white mt-0.5">
                {currentMeta.title}
              </h1>
            </div>

            <AnimatePresence>
              {lastBanner &&
                lastBanner.gameId === activeGame &&
                lastBanner.level === activeLevel && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mb-5 border border-white/40 bg-white/[0.05] px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                      <div className="text-xs flex flex-wrap items-center gap-2">
                        <span className="font-mono uppercase tracking-[0.16em] text-white">
                          Level 0{lastBanner.level} Record · {lastBanner.score}%
                        </span>
                        <StarRow count={lastBanner.stars} size={12} />
                        <span className="text-white/65">{lastBanner.detail}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectGame(null)}
                      className="px-3 py-1.5 border border-white/25 text-[10px] font-mono uppercase tracking-[0.18em] hover:bg-white hover:text-black cursor-pointer"
                    >
                      All 6 Labs
                    </button>
                  </motion.div>
                )}
            </AnimatePresence>

            {/* 6-Lab Station Quick Bar */}
            <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {GAME_CATALOG.map((item) => {
                const isSelected = item.id === activeGame
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => launchGameLevel(item.id)}
                    className={`min-h-[42px] shrink-0 inline-flex items-center gap-2 px-3.5 py-2 border text-[11px] font-mono uppercase tracking-[0.14em] transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-black border-white font-medium'
                        : 'bg-white/[0.02] text-white/65 border-white/15 hover:border-white/40 hover:text-white'
                    }`}
                  >
                    <GameCardIcon id={item.id} />
                    <span>{item.code}</span>
                    <span className="hidden sm:inline">· {item.title}</span>
                  </button>
                )
              })}
            </div>

            <Suspense
              fallback={
                <div className="min-h-[540px] border border-white/15 bg-neutral-950 flex flex-col items-center justify-center gap-4">
                  <div className="w-8 h-8 border border-white/25 border-t-white rounded-full animate-spin" />
                  <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-white/60">
                    Booting {currentMeta.title} · Level 0{activeLevel}…
                  </p>
                </div>
              }
            >
              {activeGame === 'diatom' && (
                <DiatomHunterGame
                  level={activeLevel}
                  unlockedLevel={unlockedForCurrent}
                  muted={muted}
                  onSelectLevel={(l) => setActiveLevel(l)}
                  onComplete={(l, s, d) => handleCompleteLevel('diatom', l, s, d)}
                  onNextGame={() => launchGameLevel(getNextGameId('diatom'))}
                  onBackToHub={() => onSelectGame(null)}
                />
              )}
              {activeGame === 'centrifuge' && (
                <CentrifugeLabGame
                  level={activeLevel}
                  unlockedLevel={unlockedForCurrent}
                  muted={muted}
                  onSelectLevel={(l) => setActiveLevel(l)}
                  onComplete={(l, s, d) => handleCompleteLevel('centrifuge', l, s, d)}
                  onNextGame={() => launchGameLevel(getNextGameId('centrifuge'))}
                  onBackToHub={() => onSelectGame(null)}
                />
              )}
              {activeGame === 'soil3d' && (
                <SoilBalance3DGame
                  level={activeLevel}
                  unlockedLevel={unlockedForCurrent}
                  muted={muted}
                  onSelectLevel={(l) => setActiveLevel(l)}
                  onComplete={(l, s, d) => handleCompleteLevel('soil3d', l, s, d)}
                  onNextGame={() => launchGameLevel(getNextGameId('soil3d'))}
                  onBackToHub={() => onSelectGame(null)}
                />
              )}
              {activeGame === 'vsc' && (
                <QuestionedDocVSCGame
                  level={activeLevel}
                  unlockedLevel={unlockedForCurrent}
                  muted={muted}
                  onSelectLevel={(l) => setActiveLevel(l)}
                  onComplete={(l, s, d) => handleCompleteLevel('vsc', l, s, d)}
                  onNextGame={() => launchGameLevel(getNextGameId('vsc'))}
                  onBackToHub={() => onSelectGame(null)}
                />
              )}
              {activeGame === 'ftir' && (
                <SpectralInterferometerGame
                  level={activeLevel}
                  unlockedLevel={unlockedForCurrent}
                  muted={muted}
                  onSelectLevel={(l) => setActiveLevel(l)}
                  onComplete={(l, s, d) => handleCompleteLevel('ftir', l, s, d)}
                  onNextGame={() => launchGameLevel(getNextGameId('ftir'))}
                  onBackToHub={() => onSelectGame(null)}
                />
              )}
              {activeGame === 'luminol' && (
                <CrimeSceneLuminol3DGame
                  level={activeLevel}
                  unlockedLevel={unlockedForCurrent}
                  muted={muted}
                  onSelectLevel={(l) => setActiveLevel(l)}
                  onComplete={(l, s, d) => handleCompleteLevel('luminol', l, s, d)}
                  onNextGame={() => launchGameLevel(getNextGameId('luminol'))}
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
            transition={{ duration: 0.35 }}
            className="max-w-[1440px] mx-auto px-4 sm:px-8 md:px-16 pt-10 sm:pt-14 space-y-12"
          >
            {/* Header + 18-Star Career Progress Meter */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-white/15 items-end">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2.5 text-[11px] font-mono uppercase tracking-[0.28em] text-white/55 mb-4">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>FORENSIC BENCH ARCADE v3.0 · 6 LEVEL-WISE LABS (18 STAGES)</span>
                </div>
                <h1 className="font-serif italic text-4xl sm:text-6xl md:text-7xl tracking-tight leading-[0.96] text-white">
                  Level-Wise
                  <br />
                  Forensic Arcade.
                </h1>
              </div>

              <div className="lg:col-span-4 space-y-4">
                <p className="text-sm text-white/65 font-light leading-relaxed">
                  Clear progressive Levels 01 → 03 across six pure instrumentation benches
                  modeled on Dr. Pooja Rana&apos;s toxicological &amp; document research—with live
                  2D optics, Web Audio feedback, and Three.js 3D rigs.
                </p>
                <div className="border border-white/20 bg-white/[0.03] p-4 space-y-2">
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase">
                    <span className="text-white/60">Career Clearance</span>
                    <span className="text-white font-semibold">{rankTitle}</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-white transition-all duration-300"
                      style={{ width: `${(totalStars / 18) * 100}%` }}
                    />
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
                    {totalStars} / 18 Total Stars Unlocked
                  </p>
                </div>
              </div>
            </div>

            {/* Section A: Foundational Toxicology & Soil (Upgraded Levels 1-3) */}
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="font-mono text-xs tracking-[0.24em] uppercase text-white/65">
                  WING I · TOXICOLOGY, LIMNOLOGY &amp; PEDOLOGY (UPGRADED LEVELS 01–03)
                </h2>
                <span className="font-mono text-[11px] text-white/40">LABS 01–03</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {GAME_CATALOG.filter((g) => g.group === 'core').map((g, idx) =>
                  renderGameCard(g, idx),
                )}
              </div>
            </div>

            {/* Section B: New VSC, FTIR & 3D Luminol Additions (Levels 1-3) */}
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="font-mono text-xs tracking-[0.24em] uppercase text-white/65">
                  WING II · DOCUMENT FORENSICS, SPECTROSCOPY &amp; 3D DARKROOM (NEW)
                </h2>
                <span className="font-mono text-[11px] text-white/40">LABS 04–06</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {GAME_CATALOG.filter((g) => g.group === 'new').map((g, idx) =>
                  renderGameCard(g, idx),
                )}
              </div>
            </div>

            <div className="border-t border-white/10 pt-8 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs font-mono uppercase tracking-[0.18em] text-white/45">
                All 18 mission stages run locally in browser with persistent star progression.
              </p>
              {totalStars > 0 && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 border border-white/15 hover:border-white/50 text-[11px] font-mono uppercase tracking-[0.18em] text-white/60 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset 18-Star Progress</span>
                </button>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  )
}
