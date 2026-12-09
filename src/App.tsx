import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { GrainOverlay } from '@/components/GrainOverlay'
import { CustomCursor } from '@/components/CustomCursor'
import { ScrollProgress } from '@/components/ScrollProgress'
import { Navbar } from '@/components/Navbar'
import { HeroSection } from '@/components/HeroSection'
import { ResearchMasonry } from '@/components/ResearchMasonry'
import { SpecialtiesSection } from '@/components/SpecialtiesSection'
import { AboutSection } from '@/components/AboutSection'
import { PublicationsSection } from '@/components/PublicationsSection'
import { EngagementSection } from '@/components/EngagementSection'
import { TestimonialsSection } from '@/components/TestimonialsSection'
import { ContactCTASection } from '@/components/ContactCTASection'
import { Footer } from '@/components/Footer'
import { StudyModal } from '@/components/StudyModal'
import { InquiryModal } from '@/components/InquiryModal'
import type { ResearchPlate } from '@/data/portfolioData'

export function App() {
  const [selectedPlate, setSelectedPlate] = useState<ResearchPlate | null>(null)
  const [inquiryOpen, setInquiryOpen] = useState(false)
  const [inquirySubject, setInquirySubject] = useState<string>(
    'General Academic / Forensic Inquiry',
  )

  const openInquiry = (subject?: string) => {
    setInquirySubject(subject || 'General Academic / Forensic Inquiry')
    setInquiryOpen(true)
  }

  return (
    <div className="min-h-screen bg-black text-white relative">
      <GrainOverlay />
      <CustomCursor />
      <ScrollProgress />

      <Navbar onOpenInquiry={openInquiry} />

      <AnimatePresence mode="wait">
        <motion.main
          key="portfolio-main"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          <HeroSection />
          <ResearchMasonry onSelectPlate={(plate) => setSelectedPlate(plate)} />
          <SpecialtiesSection />
          <AboutSection />
          <PublicationsSection />
          <EngagementSection onSelectTrack={(track) => openInquiry(track)} />
          <TestimonialsSection />
          <ContactCTASection onOpenInquiry={openInquiry} />
        </motion.main>
      </AnimatePresence>

      <Footer onOpenInquiry={openInquiry} />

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

export default App
