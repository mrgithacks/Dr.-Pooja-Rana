import { Suspense, lazy, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { LenisProvider, useLenis } from '@/context/LenisContext'
import { ShutterPreloader } from '@/components/ShutterPreloader'
import { FarewellGiftOverlay } from '@/components/FarewellGiftOverlay'
import { GrainOverlay } from '@/components/GrainOverlay'
import { CustomCursor } from '@/components/CustomCursor'
import { ScrollProgress } from '@/components/ScrollProgress'
import { ScrollDivider } from '@/components/ScrollDivider'
import { TelemetryTicker } from '@/components/TelemetryTicker'
import { Navbar } from '@/components/Navbar'
import { FloatingLanyard } from '@/components/FloatingLanyard'
import { HeroSection } from '@/components/HeroSection'
import { ResearchMasonry } from '@/components/ResearchMasonry'
import { SpecialtiesSection } from '@/components/SpecialtiesSection'
import { AboutSection } from '@/components/AboutSection'
import { PublicationsSection } from '@/components/PublicationsSection'
import { EngagementSection } from '@/components/EngagementSection'
import { TestimonialsSection } from '@/components/TestimonialsSection'
import { ContactCTASection } from '@/components/ContactCTASection'
import { GamePromoSection, type GameId } from '@/components/GamePromoSection'
import { Footer } from '@/components/Footer'
import { CVDossierView } from '@/components/CVDossierView'
import { StudyModal } from '@/components/StudyModal'
import { InquiryModal } from '@/components/InquiryModal'

const GamesHubView = lazy(() =>
  import('@/components/games/GamesHubView').then((m) => ({
    default: m.GamesHubView,
  })),
)
import type {
  DisciplineTag,
  PublicationCategory,
  ResearchCategory,
  ResearchPlate,
} from '@/data/portfolioData'

function PortfolioShell() {
  const [selectedPlate, setSelectedPlate] = useState<ResearchPlate | null>(null)
  const [inquiryOpen, setInquiryOpen] = useState(false)
  const [inquirySubject, setInquirySubject] = useState<string>(
    'General Academic / Forensic Inquiry',
  )
  const [activeView, setActiveView] = useState<'portfolio' | 'cv' | 'games'>('portfolio')
  const [activeGame, setActiveGame] = useState<GameId | null>(null)
  const [curtainState, setCurtainState] = useState<'idle' | 'entering' | 'exiting'>('idle')
  const [curtainLabel, setCurtainLabel] = useState('CURRICULUM VITAE')
  const [researchCategory, setResearchCategory] = useState<ResearchCategory>('All')
  const [publicationCategory, setPublicationCategory] = useState<PublicationCategory>('All')
  const [navbarHidden, setNavbarHidden] = useState(false)
  const [giftBlocking, setGiftBlocking] = useState(true)
  const [giftSeenThisSession, setGiftSeenThisSession] = useState(false)

  const { scrollTo, pauseScroll, resumeScroll } = useLenis()

  useEffect(() => {
    if (giftBlocking || selectedPlate || inquiryOpen || curtainState !== 'idle') {
      pauseScroll()
    } else {
      resumeScroll()
    }
  }, [giftBlocking, selectedPlate, inquiryOpen, curtainState, pauseScroll, resumeScroll])

  const openInquiry = (subject?: string) => {
    setInquirySubject(subject || 'General Academic / Forensic Inquiry')
    setInquiryOpen(true)
  }

  const switchView = (
    targetView: 'portfolio' | 'cv' | 'games',
    scrollTarget?: string,
    targetGame: GameId | null = null,
  ) => {
    if (curtainState !== 'idle') return
    if (targetView === activeView && !scrollTarget) {
      if (targetView === 'games') {
        setActiveGame(targetGame)
      }
      scrollTo(0)
      return
    }
    if (targetView === activeView && scrollTarget) {
      scrollTo(scrollTarget, { offset: -64 })
      return
    }

    setCurtainLabel(
      targetView === 'cv'
        ? 'CURRICULUM VITAE · DOSSIER'
        : targetView === 'games'
          ? 'FORENSIC CASE LAB · SIMULATIONS'
          : 'PORTFOLIO MONOGRAPH',
    )
    setCurtainState('entering')

    window.setTimeout(() => {
      if (targetView === 'games') {
        setActiveGame(targetGame)
      } else {
        setActiveGame(null)
      }
      setActiveView(targetView)
      window.scrollTo(0, 0)
      scrollTo(0, { immediate: true })
      setCurtainState('exiting')

      window.setTimeout(() => {
        setCurtainState('idle')
        if (scrollTarget && targetView === 'portfolio') {
          window.setTimeout(() => scrollTo(scrollTarget, { offset: -64 }), 120)
        }
      }, 480)
    }, 380)
  }

  const handleDisciplineTagSelect = (tag: DisciplineTag) => {
    if (tag.researchCategory) {
      setResearchCategory(tag.researchCategory)
    }
    if (tag.publicationCategory) {
      setPublicationCategory(tag.publicationCategory)
    }
    scrollTo(tag.targetSection, { offset: -64 })
  }

  return (
    <div className="min-h-screen bg-black text-white relative">
      <FarewellGiftOverlay
        onPhaseChange={(blocking, seenNow) => {
          setGiftBlocking(blocking)
          if (seenNow) setGiftSeenThisSession(true)
        }}
      />
      {!giftBlocking && !giftSeenThisSession && <ShutterPreloader />}
      <GrainOverlay />
      <CustomCursor />
      <ScrollProgress />

      {/* Full-height black wipe curtain between Portfolio & CV Dossier */}
      <AnimatePresence>
        {curtainState !== 'idle' && (
          <motion.div
            key="view-transition-curtain"
            initial={{ y: '100%' }}
            animate={{ y: curtainState === 'entering' ? '0%' : '-100%' }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.42, ease: [0.77, 0, 0.175, 1] }}
            className="fixed inset-0 z-[9990] bg-black border-y border-white/20 flex flex-col items-center justify-center px-6 pointer-events-auto print:hidden"
          >
            <p className="font-sans font-light text-xs tracking-[0.32em] uppercase text-white/80 mb-3">
              DR. POOJA RANA
            </p>
            <p className="font-serif italic text-xl sm:text-2xl text-white">
              {curtainLabel}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <Navbar
        activeView={activeView}
        onSwitchView={switchView}
        onOpenInquiry={openInquiry}
        onHiddenChange={setNavbarHidden}
      />

      <FloatingLanyard
        visibleOnView={activeView === 'portfolio' && !selectedPlate && !inquiryOpen && !giftBlocking}
        navbarHidden={navbarHidden}
      />

      <AnimatePresence mode="wait">
        {activeView === 'cv' ? (
          <motion.main
            key="cv-dossier-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
          >
            <CVDossierView
              onBack={() => switchView('portfolio')}
              onOpenInquiry={openInquiry}
            />
          </motion.main>
        ) : activeView === 'games' ? (
          <motion.main
            key="games-lab-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
          >
            <Suspense
              fallback={
                <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-4">
                  <div className="w-8 h-8 border border-white/25 border-t-white rounded-full animate-spin" />
                  <p className="text-[11px] font-mono uppercase tracking-[0.26em] text-white/60">
                    Initializing Forensic Case Lab…
                  </p>
                </div>
              }
            >
              <GamesHubView
                activeGame={activeGame}
                onSelectGame={(game) => setActiveGame(game)}
                onBackToPortfolio={() => switchView('portfolio')}
              />
            </Suspense>
          </motion.main>
        ) : (
          <motion.main
            key="portfolio-main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
          >
            <HeroSection />
            <TelemetryTicker />
            <ResearchMasonry
              activeCategory={researchCategory}
              onCategoryChange={setResearchCategory}
              onSelectPlate={(plate) => setSelectedPlate(plate)}
            />
            <ScrollDivider />
            <SpecialtiesSection onSelectTag={handleDisciplineTagSelect} />
            <ScrollDivider />
            <AboutSection
              onOpenCV={() => switchView('cv')}
              onOpenInquiry={openInquiry}
            />
            <ScrollDivider />
            <PublicationsSection
              activeCategory={publicationCategory}
              onCategoryChange={setPublicationCategory}
            />
            <ScrollDivider />
            <EngagementSection onSelectTrack={(track) => openInquiry(track)} />
            <ScrollDivider />
            <TestimonialsSection />
            <ScrollDivider />
            <ContactCTASection
              onOpenInquiry={openInquiry}
              onOpenCV={() => switchView('cv')}
            />
            <GamePromoSection
              onOpenGames={(gameId) => switchView('games', undefined, gameId ?? null)}
            />
          </motion.main>
        )}
      </AnimatePresence>

      <ScrollDivider className="print:hidden" />
      <Footer
        activeView={activeView}
        onSwitchView={switchView}
        onOpenInquiry={openInquiry}
      />

      <StudyModal
        plate={selectedPlate}
        open={Boolean(selectedPlate)}
        onOpenChange={(open) => {
          if (!open) setSelectedPlate(null)
        }}
        onRequestConsultation={(subject) => openInquiry(subject)}
      />

      <InquiryModal
        open={inquiryOpen}
        onOpenChange={setInquiryOpen}
        initialSubject={inquirySubject}
      />
    </div>
  )
}

export function App() {
  return (
    <LenisProvider>
      <PortfolioShell />
    </LenisProvider>
  )
}

export default App
