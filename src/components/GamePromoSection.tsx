import { motion } from 'motion/react'
import {
  Activity,
  ArrowUpRight,
  Eye,
  Flashlight,
  FlaskConical,
  Gamepad2,
  Microscope,
  Scale,
} from 'lucide-react'
import { Magnetic } from '@/components/Magnetic'
import type { GameId } from '@/components/games/gameProgress'

export type { GameId } from '@/components/games/gameProgress'

interface GamePromoSectionProps {
  onOpenGames: (gameId?: GameId) => void
}

const GAME_PREVIEWS: {
  id: GameId
  code: string
  mode: string
  levels: string
  title: string
  mechanic: string
  icon: typeof Microscope
}[] = [
  {
    id: 'diatom',
    code: 'LAB 01 · V3.0',
    mode: '40×/100× OCULAR',
    levels: 'LEVELS 01–03',
    title: 'Darkfield Diatom Hunter',
    mechanic:
      'Pan Saryu River slides with scan radar, tune Z-focus optics & match µm calipers',
    icon: Microscope,
  },
  {
    id: 'centrifuge',
    code: 'LAB 02 · V3.0',
    mode: 'ROTOR + ICP-MS',
    levels: 'LEVELS 01–03',
    title: 'Centrifuge & ICP-MS Lab',
    mechanic:
      'Aspirate acid digests, zero 8-well vector imbalance & lock energy drink m/z spikes',
    icon: FlaskConical,
  },
  {
    id: 'soil3d',
    code: 'LAB 03 · V3.0',
    mode: '3D WEBGL VERNIER',
    levels: 'LEVELS 01–03',
    title: '3D Pedology & Balance',
    mechanic:
      'Balance 3D draft-shield discs (±1 mg) & stratify 5-band Kerala soil columns',
    icon: Scale,
  },
  {
    id: 'vsc',
    code: 'LAB 04 · NEW',
    mode: 'UV / IR / OBLIQUE',
    levels: 'LEVELS 01–03',
    title: 'VSC Questioned Document',
    mechanic:
      'Sweep 254–880 nm spectral light & raking shadows to uncover forged ink & erasures',
    icon: Eye,
  },
  {
    id: 'ftir',
    code: 'LAB 05 · NEW',
    mode: 'FTIR & UV-VIS',
    levels: 'LEVELS 01–03',
    title: 'Spectral Interferometer',
    mechanic:
      'Align grating wavelength, slit width & gain to lock botanical poison & drink spectra',
    icon: Activity,
  },
  {
    id: 'luminol',
    code: 'LAB 06 · NEW',
    mode: '3D DARKROOM LASER',
    levels: 'LEVELS 01–03',
    title: '3D Luminol & Trajectory',
    mechanic:
      'Sweep 3D UV beam across evidence bench & converge trajectory lasers in darkroom',
    icon: Flashlight,
  },
]

export function GamePromoSection({ onOpenGames }: GamePromoSectionProps) {
  return (
    <section
      id="lab-games"
      className="py-16 sm:py-20 md:py-24 px-5 sm:px-8 md:px-16 bg-black"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.65 }}
        className="border border-white/15 bg-[#040404] p-6 sm:p-10 md:p-12"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
          <div>
            <p className="font-mono text-[0.68rem] tracking-[0.28em] uppercase text-white/50 mb-3 inline-flex items-center gap-2">
              <Gamepad2 size={14} />
              <span>TIME PASS GAMES · 6 LEVEL-WISE LABS (18 STAGES)</span>
            </p>
            <h2 className="font-serif italic text-3xl sm:text-4xl md:text-5xl text-white">
              Step Inside the Lab.
            </h2>
            <p className="mt-3 font-sans font-light text-sm text-white/60 max-w-2xl leading-relaxed">
              Six progressive, tactile 2D &amp; 3D forensic simulations across Levels 01–03—from
              Saryu River diatoms &amp; energy drink ICP-MS to VSC document inspection, FTIR optics,
              and 3D luminol triangulation.
            </p>
          </div>

          <Magnetic strength={3.5} className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenGames()}
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2.5 bg-white text-black px-7 py-4 font-sans font-medium text-xs tracking-[0.2em] uppercase hover:bg-white/90 transition-colors"
            >
              <span>Open 6-Lab Arcade (v3.0)</span>
              <ArrowUpRight size={15} />
            </button>
          </Magnetic>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 mt-8 border border-white/10">
          {GAME_PREVIEWS.map((game) => {
            const Icon = game.icon
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onOpenGames(game.id)}
                className="group bg-black hover:bg-[#080808] p-6 text-left flex flex-col justify-between gap-6 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className="font-mono text-[0.6rem] tracking-[0.2em] uppercase text-white/50">
                      {game.code} · {game.mode}
                    </span>
                    <Icon
                      size={16}
                      strokeWidth={1.5}
                      className="text-white/45 group-hover:text-white transition-colors"
                    />
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl text-white mb-2 group-hover:italic transition-all">
                    {game.title}
                  </h3>
                  <p className="font-sans font-light text-xs sm:text-sm text-white/55 leading-relaxed">
                    {game.mechanic}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <span className="font-mono text-[0.58rem] tracking-[0.18em] uppercase text-white/40">
                    {game.levels}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[0.65rem] tracking-[0.2em] uppercase text-white/75 group-hover:text-white">
                    <span>Launch Screen</span>
                    <ArrowUpRight size={13} />
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </motion.div>
    </section>
  )
}
