import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { ResearchPlate } from '@/data/portfolioData'

interface StudyModalProps {
  plate: ResearchPlate | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onRequestConsultation: (subject: string) => void
}

export function StudyModal({
  plate,
  open,
  onOpenChange,
  onRequestConsultation,
}: StudyModalProps) {
  if (!plate) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl border-white/20 bg-black p-0 overflow-y-auto md:overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="relative bg-neutral-950 h-64 sm:h-72 md:h-auto md:min-h-[460px] overflow-hidden border-b md:border-b-0 md:border-r border-white/15">
            <img
              src={plate.image}
              alt={plate.alt}
              className="w-full h-full object-cover grayscale contrast-110"
            />
            <div className="absolute top-4 left-4 bg-black/80 px-3 py-1 border border-white/15">
              <span className="font-sans text-[0.65rem] tracking-[0.25em] uppercase text-white/80">
                {plate.plateNumber} · {plate.year}
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6 md:p-10 flex flex-col justify-between gap-6 md:gap-8">
            <div>
              <DialogHeader>
                <p className="font-sans font-light text-[0.7rem] tracking-[0.25em] uppercase text-white/45 mb-2">
                  {plate.category}
                </p>
                <DialogTitle className="font-serif italic text-2xl md:text-3xl leading-snug text-white">
                  {plate.title}
                </DialogTitle>
                <DialogDescription className="pt-3 font-sans font-light text-sm leading-relaxed text-white/75">
                  {plate.summary}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-8 space-y-5 border-t border-white/10 pt-6">
                <div>
                  <h4 className="font-sans text-[0.68rem] tracking-[0.22em] uppercase text-white/45 mb-1.5">
                    Analytical Instrumentation
                  </h4>
                  <p className="font-sans font-light text-sm text-white/85">
                    {plate.instrument}
                  </p>
                </div>

                <div>
                  <h4 className="font-sans text-[0.68rem] tracking-[0.22em] uppercase text-white/45 mb-1.5">
                    Methodology
                  </h4>
                  <p className="font-sans font-light text-sm text-white/70 leading-relaxed">
                    {plate.methodology}
                  </p>
                </div>

                <div>
                  <h4 className="font-sans text-[0.68rem] tracking-[0.22em] uppercase text-white/45 mb-1.5">
                    Forensic Significance
                  </h4>
                  <p className="font-sans font-light text-sm text-white/70 leading-relaxed">
                    {plate.findings}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false)
                  onRequestConsultation(`Research Inquiry: ${plate.title}`)
                }}
                className="w-full sm:w-auto font-sans text-xs tracking-[0.18em] uppercase bg-white text-black px-5 py-3.5 hover:bg-white/90 transition-colors text-center"
              >
                Inquire About Study →
              </button>
              <span className="font-sans text-[0.68rem] tracking-[0.2em] uppercase text-white/35">
                Archive Record
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
