import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface InquiryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialSubject?: string
}

const SUBJECT_OPTIONS = [
  'General Academic / Forensic Inquiry',
  'Guest Lecture (Academic Keynote)',
  'Toxicology Advisory (Scientific Review)',
  'Research Collaboration (Doctoral & Grant)',
  'Departmental & Research Collaboration',
]

export function InquiryModal({
  open,
  onOpenChange,
  initialSubject = 'General Academic / Forensic Inquiry',
}: InquiryModalProps) {
  const [name, setName] = useState('')
  const [institution, setInstitution] = useState('')
  const [email, setEmail] = useState('')
  const [subject, setSubject] = useState(initialSubject)
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submittedName, setSubmittedName] = useState('')

  useEffect(() => {
    if (open) {
      setSubject(initialSubject)
      setSubmitted(false)
    }
  }, [open, initialSubject])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmittedName(name.trim() || 'Colleague')
    setSubmitted(true)
    setName('')
    setInstitution('')
    setEmail('')
    setMessage('')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl border-white/20 bg-black p-6 sm:p-8 md:p-10">
        <DialogHeader>
          <p className="font-sans font-light text-[0.7rem] tracking-[0.28em] uppercase text-white/45 mb-1">
            OFFICE OF DR. POOJA RANA
          </p>
          <DialogTitle className="font-serif italic text-3xl text-white">
            Correspondence
          </DialogTitle>
          <DialogDescription className="font-sans font-light text-sm text-white/60">
            Submit details regarding academic keynotes, toxicology reviews, or research
            collaborations.
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="py-10 border-t border-white/10 mt-6 space-y-5">
            <div className="inline-flex items-center justify-center w-10 h-10 border border-white/30 text-white">
              <Check size={18} />
            </div>
            <h3 className="font-serif italic text-2xl text-white">
              Correspondence Recorded
            </h3>
            <p className="font-sans font-light text-sm text-white/65 leading-relaxed">
              Thank you, {submittedName}. Your inquiry regarding{' '}
              <span className="text-white">{subject}</span> has been prepared for Dr.
              Pooja Rana&apos;s academic desk.
            </p>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="bg-white text-black px-8 py-3 font-sans text-xs tracking-[0.18em] uppercase hover:bg-white/90 transition-colors"
            >
              Return to Portfolio
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 mt-6 border-t border-white/10 pt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inq-name"
                  className="block font-sans text-[0.68rem] tracking-[0.2em] uppercase text-white/50 mb-2"
                >
                  Full Name
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. / Prof. / Advocate"
                  className="w-full bg-transparent border border-white/20 px-4 py-3 text-base sm:text-sm text-white placeholder:text-white/25 focus:border-white focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="inq-inst"
                  className="block font-sans text-[0.68rem] tracking-[0.2em] uppercase text-white/50 mb-2"
                >
                  Institution / Organization
                </label>
                <input
                  id="inq-inst"
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="University or Forensic Bureau"
                  className="w-full bg-transparent border border-white/20 px-4 py-3 text-base sm:text-sm text-white placeholder:text-white/25 focus:border-white focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inq-email"
                className="block font-sans text-[0.68rem] tracking-[0.2em] uppercase text-white/50 mb-2"
              >
                Email Address
              </label>
              <input
                id="inq-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@institution.edu"
                className="w-full bg-transparent border border-white/20 px-4 py-3 text-base sm:text-sm text-white placeholder:text-white/25 focus:border-white focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="inq-subject"
                className="block font-sans text-[0.68rem] tracking-[0.2em] uppercase text-white/50 mb-2"
              >
                Inquiry Domain
              </label>
              <select
                id="inq-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-black border border-white/20 px-4 py-3 text-base sm:text-sm text-white focus:border-white focus:outline-none transition-colors"
              >
                {!SUBJECT_OPTIONS.includes(subject) && (
                  <option value={subject}>{subject}</option>
                )}
                {SUBJECT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="inq-msg"
                className="block font-sans text-[0.68rem] tracking-[0.2em] uppercase text-white/50 mb-2"
              >
                Brief &amp; Scope
              </label>
              <textarea
                id="inq-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Outline the academic program, toxicological method review, or collaborative study..."
                className="w-full bg-transparent border border-white/20 px-4 py-3 text-base sm:text-sm text-white placeholder:text-white/25 focus:border-white focus:outline-none transition-colors resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-white text-black py-4 font-sans text-xs tracking-[0.2em] uppercase hover:bg-white/90 transition-colors"
            >
              Send Correspondence
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
