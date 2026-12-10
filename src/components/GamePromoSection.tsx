import { motion } from 'motion/react'
import { ArrowUpRight, FlaskConical, Gamepad2, Microscope, Scale } from 'lucide-react'
import { Magnetic } from '@/components/Magnetic'

export type GameId = 'diatom' | 'centrifuge' | 'soil3d'

interface GamePromoSectionProps {
  onOpenGames: (gameId?: GameId) => void
}

const GAME_PREVIEWS: {
  id: GameId
  code: string
  mode: string
  title: string
  mechanic: string
  icon: typeof Microscope
}[] = [
  {
    id: 'diatom',
    code: 'LAB 01 · v2.0',
    mode: '40×/100× OCULAR',
    title: 'Darkfield Diatom Hunter',
    mechanic:
      'Pan Saryu River slides with scan radar, toggle 100× oil immersion & dial µm calipers',
    icon: Microscope,
  },
  {
    id: 'centrifuge',
    code: 'LAB 02 · v2.0',
    mode: 'VECTOR + ICP-MS',
    title: 'Centrifuge & ICP-MS Lab',
    mechanic:
      'Aspirate acid digests, zero 8-well vector imbalance & lock energy drink m/z spikes',
    icon: FlaskConical,
  },
  {
    id: 'soil3d',
    code: 'LAB 03 · v2.0',
    mode: '3D WEBGL VERNIER',
    title: '3D Pedology & Balance',
    mechanic:
      'Equilibrate 3D draft-shield pan weights & stratify 5-band Kerala soil columns',
    icon: Scale,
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
              <span>TIME PASS GAMES · V2.0 EDITION</span>
            </p>
            <h2 className="font-serif italic text-3xl sm:text-4xl md:text-5xl text-white">
              Step Inside the Lab.
            </h2>
            <p className="mt-3 font-sans font-light text-sm text-white/60 max-w-2xl leading-relaxed">
              Three v2.0 tactile 2D &amp; 3D forensic simulations built around Dr. Pooja Rana&apos;s
              published Saryu River diatom, energy drink ICP-MS, and Kerala pedology research.
            </p>
          </div>

          <Magnetic strength={3.5} className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenGames()}
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2.5 bg-white text-black px-7 py-4 font-sans font-medium text-xs tracking-[0.2em] uppercase hover:bg-white/90 transition-colors"
            >
              <span>Time Pass Games</span>
              <ArrowUpRight size={15} />
            </button>
          </Magnetic>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 mt-8 border border-white/10">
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
                    <span className="font-mono text-[0.62rem] tracking-[0.22em] uppercase text-white/45">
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

                <span className="inline-flex items-center gap-1.5 font-mono text-[0.65rem] tracking-[0.2em] uppercase text-white/70 group-hover:text-white">
                  <span>Launch Screen</span>
                  <ArrowUpRight size={13} />
                </span>
              </button>
            )
          })}
        </div>
      </motion.div>
    </section>
  )
}
