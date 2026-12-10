import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { KeyRound, Sparkles, Volume2, VolumeX } from 'lucide-react'

const LOCAL_PASSCODE = '33445'
const MAX_USES = 3
const RETIRED_STORAGE_KEY = 'dr-pooja-gift-retired-v2'
const LOCAL_USES_KEY = 'dr-pooja-gift-local-uses-v2'

type OverlayPhase = 'checking' | 'passcode' | 'letter' | 'retired'

interface SkyRocket {
  x: number
  y: number
  vx: number
  vy: number
  targetY: number
  hueColor: string
  trail: { x: number; y: number }[]
}

interface CrackerSpark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
  gravity: number
  drag: number
  flicker: boolean
  px: number
  py: number
}

interface FireworksController {
  launchVolley: (count?: number) => void
  fireHeartBurst: () => void
}

let sharedAudioCtx: AudioContext | null = null
let masterGainNode: GainNode | null = null
let sharedNoiseBuffer: AudioBuffer | null = null

function getOrCreateAudioGraph(): {
  ctx: AudioContext
  master: GainNode
  noise: AudioBuffer
} | null {
  if (typeof window === 'undefined') return null
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null

    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx()
      const compressor = sharedAudioCtx.createDynamicsCompressor()
      compressor.threshold.setValueAtTime(-16, sharedAudioCtx.currentTime)
      compressor.knee.setValueAtTime(18, sharedAudioCtx.currentTime)
      compressor.ratio.setValueAtTime(6, sharedAudioCtx.currentTime)
      compressor.attack.setValueAtTime(0.003, sharedAudioCtx.currentTime)
      compressor.release.setValueAtTime(0.22, sharedAudioCtx.currentTime)

      masterGainNode = sharedAudioCtx.createGain()
      masterGainNode.gain.setValueAtTime(0.9, sharedAudioCtx.currentTime)

      masterGainNode.connect(compressor)
      compressor.connect(sharedAudioCtx.destination)

      // Reusable 1.6s white-noise buffer for cracker snaps, whistles, & firework booms
      const length = Math.floor(sharedAudioCtx.sampleRate * 1.6)
      sharedNoiseBuffer = sharedAudioCtx.createBuffer(1, length, sharedAudioCtx.sampleRate)
      const data = sharedNoiseBuffer.getChannelData(0)
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1
      }
    }

    if (!masterGainNode || !sharedNoiseBuffer) return null
    return { ctx: sharedAudioCtx, master: masterGainNode, noise: sharedNoiseBuffer }
  } catch {
    return null
  }
}

function unlockSharedAudioSync(): boolean {
  const graph = getOrCreateAudioGraph()
  if (!graph) return false
  if (graph.ctx.state === 'suspended') {
    void graph.ctx.resume().catch(() => {})
  }
  return graph.ctx.state === 'running'
}

function playSkyWhistle(muted: boolean, startOffset = 0, volume = 0.14) {
  if (muted) return
  const graph = getOrCreateAudioGraph()
  if (!graph || graph.ctx.state !== 'running') return
  const { ctx, master, noise } = graph
  const t = ctx.currentTime + startOffset

  // Airy whistling streak as rocket climbs
  const src = ctx.createBufferSource()
  src.buffer = noise
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.setValueAtTime(7, t)
  filter.frequency.setValueAtTime(580, t)
  filter.frequency.exponentialRampToValueAtTime(2100, t + 0.36)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.001, t)
  gain.gain.linearRampToValueAtTime(volume, t + 0.06)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42)

  src.connect(filter).connect(gain).connect(master)
  src.start(t)
  src.stop(t + 0.44)
}

function playCrackerExplosion(
  muted: boolean,
  intensity: 'light' | 'medium' | 'heavy' = 'medium',
  startOffset = 0
) {
  if (muted) return
  const graph = getOrCreateAudioGraph()
  if (!graph || graph.ctx.state !== 'running') return
  const { ctx, master, noise } = graph
  const t = ctx.currentTime + startOffset

  const boomScale = intensity === 'heavy' ? 1 : intensity === 'medium' ? 0.65 : 0.38

  // 1. Deep firework thump body (sub-bass drop)
  const bassOsc = ctx.createOscillator()
  const bassGain = ctx.createGain()
  bassOsc.type = 'sine'
  bassOsc.frequency.setValueAtTime(intensity === 'heavy' ? 135 : 115, t)
  bassOsc.frequency.exponentialRampToValueAtTime(30, t + 0.34)
  bassGain.gain.setValueAtTime(0.55 * boomScale, t)
  bassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.42)
  bassOsc.connect(bassGain).connect(master)
  bassOsc.start(t)
  bassOsc.stop(t + 0.44)

  // 2. Concussive boom noise tail
  const boomNoise = ctx.createBufferSource()
  boomNoise.buffer = noise
  const boomFilter = ctx.createBiquadFilter()
  boomFilter.type = 'lowpass'
  boomFilter.frequency.setValueAtTime(750, t)
  boomFilter.frequency.exponentialRampToValueAtTime(95, t + 0.55)
  const tailGain = ctx.createGain()
  tailGain.gain.setValueAtTime(0.45 * boomScale, t)
  tailGain.gain.exponentialRampToValueAtTime(0.001, t + 0.62)
  boomNoise.connect(boomFilter).connect(tailGain).connect(master)
  boomNoise.start(t)
  boomNoise.stop(t + 0.64)

  // 3. Sharp Phataka snaps / sparkling crackle pops
  const snapCount = intensity === 'heavy' ? 10 : intensity === 'medium' ? 6 : 3
  for (let i = 0; i < snapCount; i++) {
    const snapTime = t + 0.02 + Math.random() * (intensity === 'heavy' ? 0.55 : 0.38)
    const snapSrc = ctx.createBufferSource()
    snapSrc.buffer = noise
    const snapFilter = ctx.createBiquadFilter()
    snapFilter.type = 'bandpass'
    snapFilter.frequency.setValueAtTime(1900 + Math.random() * 2800, snapTime)
    snapFilter.Q.setValueAtTime(1.4, snapTime)
    const snapGain = ctx.createGain()
    snapGain.gain.setValueAtTime((0.28 + Math.random() * 0.22) * boomScale, snapTime)
    snapGain.gain.exponentialRampToValueAtTime(0.001, snapTime + 0.045 + Math.random() * 0.03)
    snapSrc.connect(snapFilter).connect(snapGain).connect(master)
    snapSrc.start(snapTime, Math.random() * 0.6, 0.085)
  }
}

function playAnaarCrackle(muted: boolean) {
  if (muted) return
  const graph = getOrCreateAudioGraph()
  if (!graph || graph.ctx.state !== 'running') return
  const { ctx, master, noise } = graph
  const t = ctx.currentTime

  // Crisp sizzling sparkle snaps for ground Anaar fountains
  const src = ctx.createBufferSource()
  src.buffer = noise
  const hp = ctx.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.setValueAtTime(2600 + Math.random() * 1800, t)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.14 + Math.random() * 0.08, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.065)
  src.connect(hp).connect(g).connect(master)
  src.start(t, Math.random() * 0.7, 0.07)
}

function playCelebrationAudio(type: 'unlock' | 'cracker' | 'chime', muted: boolean) {
  if (muted || typeof window === 'undefined') return
  try {
    const graph = getOrCreateAudioGraph()
    if (!graph) return

    const run = () => {
      const { ctx, master } = graph
      if (ctx.state !== 'running') return
      const now = ctx.currentTime

      if (type === 'unlock') {
        playCrackerExplosion(muted, 'medium', 0)
        ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(freq, now + i * 0.075)
          gain.gain.setValueAtTime(0.08, now + i * 0.075)
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.36)
          osc.connect(gain).connect(master)
          osc.start(now + i * 0.075)
          osc.stop(now + i * 0.075 + 0.38)
        })
      } else if (type === 'cracker') {
        // Big multi-shot cracker finale: whistles + booming sky bursts + shimmering chimes
        playSkyWhistle(muted, 0, 0.16)
        playSkyWhistle(muted, 0.14, 0.15)
        playCrackerExplosion(muted, 'heavy', 0.08)
        playCrackerExplosion(muted, 'heavy', 0.36)
        playCrackerExplosion(muted, 'medium', 0.72)
        playCrackerExplosion(muted, 'heavy', 1.04)

        ;[523.25, 659.25, 783.99, 987.77, 1174.66].forEach((freq, i) => {
          const t = now + 0.25 + i * 0.11
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(freq, t)
          gain.gain.setValueAtTime(0.07, t)
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65)
          osc.connect(gain).connect(master)
          osc.start(t)
          osc.stop(t + 0.68)
        })
      } else {
        ;[659.25, 987.77].forEach((freq, i) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(freq, now + i * 0.08)
          gain.gain.setValueAtTime(0.075, now + i * 0.08)
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.36)
          osc.connect(gain).connect(master)
          osc.start(now + i * 0.08)
          osc.stop(now + i * 0.08 + 0.4)
        })
      }
    }

    if (graph.ctx.state === 'suspended') {
      void graph.ctx.resume().then(run).catch(() => {})
    } else {
      run()
    }
  } catch {
    // Ignore blocked audio contexts cleanly
  }
}

const LETTER_STANZAS = [
  {
    id: 's1',
    text: 'Aaj jab aap is university se apne naye aur aur bhi roshan safar ki taraf kadam badha rahi hain, toh sach poochhein Ma’am… dil sach mein thoda bhaari ho gaya hai, par usse kahin zyada garv, izzat aur shukriya mehsoos ho raha hai. 🤍🌸 Kuch teachers aise hote hain jo sirf kitaabein aur syllabus nahi padhaate, balki apne shabdon, muskurahat aur confidence se zindagi bhar ke liye sochne ka nazariya badal dete hain — aur aap humesha unhi mein se ek rahi hain.',
  },
  {
    id: 's2',
    text: 'Mere (Chandan) aur Manish ke liye toh M.Sc. Digital Forensics ka ye bas pehla hi semester tha aapke saath… aur hum dono is baat par khud ko sach mein khushkismat maante hain ki pehle hi semester mein humein aapse Introduction to Forensic Science aur Cyber Law jaise subjects padhne ka mauka mila. 💻⚖️✨ Har lecture mein jis tarah aap mushkil topics aur legal concepts ko itni clarity, patience aur apnapan ke saath samjhaati thin, usne har class ko humesha ke liye yaadgar bana diya.',
  },
  {
    id: 's3',
    text: 'Shayad saath sirf isi ek semester ka tha, par us ek semester mein aapne jitni warmth, encouragement aur positive energy hum Digital Forensics ke students ko di, woh kisi bhi lambe safar se kam nahi rahi. 🕊️📚 Class mein har chhote doubt ko smile ke saath sunna, har student par barabar bharosa rakhna aur aage badhne ka honsla dena — hum dono ye pal kabhi nahi bhoolenge Ma’am.',
  },
  {
    id: 's4',
    text: 'Aur Kanika Chauhan, jo yahin se apni Ph.D. kar rahi hain — unke liye toh aap hamesha se sirf ek professor nahi, balki unki sabse favorite teacher, ek true mentor aur sabse badi strength rahi hain. 🎓💐 Unki Ph.D. journey ke har mushkil mod, har sawaal aur har guidance mein aapka saath, bharosa aur muskurahat hamesha unke liye ek inspiration bankar saath chalegi.',
  },
  {
    id: 's5',
    text: 'Aaj aapke is naye safar par, hum teeno ki taraf se ye ek chhoti si par dil se ki gayi koshish hai — taaki aapki poori mehnat, research papers, CV aur vision ko humesha ke liye ek khaas jagah saja sakein. Jahan bhi aap jaayein, dil se dua hai ki aapko har kadam par behisaab izzat, khushiyan aur kamyabi milti rahe — aur humari ye chhoti si yaad humesha aapke chehre par ek pyari si muskaan laati rahe. 🌟🫶✨',
  },
]

interface FarewellGiftOverlayProps {
  onPhaseChange?: (blocking: boolean, unlockedThisSession: boolean) => void
}

export function FarewellGiftOverlay({ onPhaseChange }: FarewellGiftOverlayProps) {
  const [phase, setPhase] = useState<OverlayPhase>(() => {
    try {
      if (window.localStorage.getItem(RETIRED_STORAGE_KEY) === '1') {
        return 'retired'
      }
      const localUses = parseInt(window.localStorage.getItem(LOCAL_USES_KEY) || '0', 10)
      if (localUses >= MAX_USES) {
        return 'retired'
      }
    } catch {
      // Ignore storage failures
    }
    return 'checking'
  })

  const [code, setCode] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [shakeError, setShakeError] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [usesInfo, setUsesInfo] = useState<{ uses: number; remaining: number } | null>(null)
  const [envelopeStep, setEnvelopeStep] = useState<'peeking' | 'rising'>('peeking')
  const [muted, setMuted] = useState(false)
  const [audioUnlocked, setAudioUnlocked] = useState(false)
  const unlockedSessionRef = useRef(false)
  const mutedRef = useRef(muted)
  mutedRef.current = muted

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fireworksRef = useRef<FireworksController | null>(null)
  const revealTimeoutRef = useRef<number | null>(null)
  const onPhaseChangeRef = useRef(onPhaseChange)
  onPhaseChangeRef.current = onPhaseChange
  const phaseRef = useRef<OverlayPhase>(phase)
  phaseRef.current = phase

  const isVisible = phase !== 'retired'
  const canvasActive = phase === 'passcode' || phase === 'letter'

  // Clear pending transition timeout only on unmount
  useEffect(() => {
    return () => {
      if (revealTimeoutRef.current !== null) {
        window.clearTimeout(revealTimeoutRef.current)
      }
    }
  }, [])

  // Unlock shared Web Audio context on first tap, click, or keypress so crackers play continuously
  useEffect(() => {
    if (!isVisible) return
    const tryUnlock = () => {
      const graph = getOrCreateAudioGraph()
      if (!graph) return
      if (graph.ctx.state === 'suspended') {
        void graph.ctx.resume().then(() => {
          setAudioUnlocked(graph.ctx.state === 'running')
        })
      } else if (graph.ctx.state === 'running') {
        setAudioUnlocked(true)
      }
    }
    window.addEventListener('pointerdown', tryUnlock, { passive: true })
    window.addEventListener('click', tryUnlock, { passive: true })
    window.addEventListener('keydown', tryUnlock, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', tryUnlock)
      window.removeEventListener('click', tryUnlock)
      window.removeEventListener('keydown', tryUnlock)
    }
  }, [isVisible])

  useEffect(() => {
    onPhaseChangeRef.current?.(phase !== 'retired', unlockedSessionRef.current)
  }, [phase])

  // Check global 3-use retirement state strictly ONCE on mount (never overwrite after unlock)
  useEffect(() => {
    if (phaseRef.current === 'retired') return

    let active = true
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 1600)

    const checkGate = async () => {
      try {
        const res = await fetch('/.netlify/functions/gift-gate', {
          method: 'GET',
          signal: controller.signal,
          cache: 'no-store',
        })
        const isJson = res.headers.get('content-type')?.includes('application/json')
        if (res.ok && isJson) {
          const data = (await res.json()) as {
            retired?: boolean
            uses?: number
            remaining?: number
          }
          if (!active) return
          if (data.retired) {
            try {
              window.localStorage.setItem(RETIRED_STORAGE_KEY, '1')
            } catch {
              // ignore
            }
            setPhase('retired')
            return
          }
          setUsesInfo({
            uses: data.uses ?? 0,
            remaining: data.remaining ?? MAX_USES,
          })
          setPhase('passcode')
          return
        }
      } catch {
        // Fallback to localStorage counter on local Vite dev server
      }

      if (!active) return
      try {
        const localUses = parseInt(window.localStorage.getItem(LOCAL_USES_KEY) || '0', 10)
        if (localUses >= MAX_USES) {
          window.localStorage.setItem(RETIRED_STORAGE_KEY, '1')
          setPhase('retired')
          return
        }
        setUsesInfo({ uses: localUses, remaining: MAX_USES - localUses })
      } catch {
        setUsesInfo({ uses: 0, remaining: MAX_USES })
      }
      setPhase('passcode')
    }

    void checkGate()
    return () => {
      active = false
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [])

  // Upgraded Full-Background Sky Fireworks, Aerial Rockets & Cracker Fountains Canvas
  useEffect(() => {
    if (!canvasActive) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rockets: SkyRocket[] = []
    let sparks: CrackerSpark[] = []
    const palette = [
      '#fbbf24', // Rich celebratory gold
      '#f472b6', // Rose pink matching heart wax seal
      '#ffffff', // Starlight diamond white
      '#fb7185', // Crimson spark
      '#fde68a', // Warm champagne shimmer
      '#38bdf8', // Festive electric blue highlight
    ]

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    let lastBoomAt = 0
    let lastWhistleAt = 0

    const detonate = (
      bx: number,
      by: number,
      count: number,
      ringScale = 1,
      burstColor?: string,
      withSound = true
    ) => {
      const nowMs = performance.now()
      if (withSound && nowMs - lastBoomAt > 440) {
        lastBoomAt = nowMs
        playCrackerExplosion(mutedRef.current, ringScale >= 1.25 ? 'heavy' : 'medium')
      }
      const baseColor = burstColor ?? palette[Math.floor(Math.random() * palette.length)]
      const altColor = palette[Math.floor(Math.random() * palette.length)]
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25
        const speed = (1.8 + Math.random() * 5.2) * ringScale
        sparks.push({
          x: bx,
          y: by,
          px: bx,
          py: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 48 + Math.random() * 44,
          size: 1.3 + Math.random() * 2.2,
          color: i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? baseColor : altColor,
          gravity: 0.068,
          drag: 0.972,
          flicker: i % 4 === 0,
        })
      }
    }

    const launchRocket = (xRatio?: number, withWhistle = true) => {
      const nowMs = performance.now()
      if (withWhistle && nowMs - lastWhistleAt > 780) {
        lastWhistleAt = nowMs
        playSkyWhistle(mutedRef.current, 0, 0.1)
      }
      const startX = canvas.width * (xRatio ?? 0.1 + Math.random() * 0.8)
      const startY = canvas.height + 10
      const targetY = canvas.height * (0.14 + Math.random() * 0.34)
      const vx = (Math.random() - 0.5) * 1.9
      const vy = -(7.6 + Math.random() * 3.4)
      rockets.push({
        x: startX,
        y: startY,
        vx,
        vy,
        targetY,
        hueColor: palette[Math.floor(Math.random() * palette.length)],
        trail: [],
      })
    }

    fireworksRef.current = {
      launchVolley: (count = 4) => {
        for (let i = 0; i < count; i++) {
          window.setTimeout(() => {
            launchRocket(0.12 + (i / Math.max(1, count - 1)) * 0.76, i < 2)
          }, i * 110)
        }
      },
      fireHeartBurst: () => {
        const cx = canvas.width * 0.5
        const cy = canvas.height * 0.44
        detonate(cx, cy, 78, 1.35, '#fb7185', false)
        detonate(canvas.width * 0.18, canvas.height * 0.28, 52, 1.1, '#fbbf24', false)
        detonate(canvas.width * 0.82, canvas.height * 0.28, 52, 1.1, '#fde68a', false)
      },
    }

    // Initial welcome fireworks burst immediately upon passcode or envelope view
    launchRocket(0.16, false)
    launchRocket(0.84, false)

    let frame = 0
    let raf = 0

    const tick = () => {
      frame++
      // Soft dark motion trail fade rather than harsh wipe
      ctx.fillStyle = 'rgba(4, 4, 6, 0.24)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const curPhase = phaseRef.current
      const isPasscode = curPhase === 'passcode'
      const isMobile = canvas.width < 640

      // Continuous ground cracker fountains (Anaar) on Left & Right edges
      const fountainCadence = isPasscode ? 4 : 3
      if (frame % fountainCadence === 0) {
        if (frame % 24 === 0) {
          playAnaarCrackle(mutedRef.current)
        }
        const leftX = canvas.width * (isMobile ? 0.06 : 0.08)
        const rightX = canvas.width * (isMobile ? 0.94 : 0.92)
        const baseY = canvas.height * 0.9
        ;[leftX, rightX].forEach((fx, idx) => {
          const sparksPerTick = 2
          for (let i = 0; i < sparksPerTick; i++) {
            const inward = idx === 0 ? 0.85 : -0.85
            sparks.push({
              x: fx + (Math.random() - 0.5) * 14,
              y: baseY,
              px: fx,
              py: baseY,
              vx: inward + (Math.random() - 0.5) * 2.4,
              vy: -(5.2 + Math.random() * 5.2),
              life: 0,
              maxLife: 44 + Math.random() * 34,
              size: 1.5 + Math.random() * 2.2,
              color: palette[Math.floor(Math.random() * palette.length)],
              gravity: 0.095,
              drag: 0.985,
              flicker: true,
            })
          }
        })
      }

      // Autonomous Sky Cracker Rockets
      const rocketInterval = isPasscode ? 46 : 36
      if (frame % rocketInterval === 0) {
        launchRocket()
      }

      // Update rockets ascending
      const activeRockets: SkyRocket[] = []
      for (const r of rockets) {
        r.trail.push({ x: r.x, y: r.y })
        if (r.trail.length > 7) r.trail.shift()
        r.x += r.vx
        r.y += r.vy
        r.vy += 0.055

        ctx.save()
        ctx.strokeStyle = r.hueColor
        ctx.lineWidth = 2
        ctx.beginPath()
        r.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y)
          else ctx.lineTo(pt.x, pt.y)
        })
        ctx.lineTo(r.x, r.y)
        ctx.stroke()
        ctx.restore()

        if (r.y <= r.targetY || r.vy >= -0.8) {
          detonate(r.x, r.y, isPasscode ? 36 : 56, isPasscode ? 0.9 : 1.15, r.hueColor)
        } else {
          activeRockets.push(r)
        }
      }
      rockets = activeRockets

      // Update exploding sparks
      const activeSparks: CrackerSpark[] = []
      for (const s of sparks) {
        s.life++
        if (s.life >= s.maxLife) continue
        s.px = s.x
        s.py = s.y
        s.x += s.vx
        s.y += s.vy
        s.vy += s.gravity
        s.vx *= s.drag
        s.vy *= s.drag

        const progress = s.life / s.maxLife
        let alpha = Math.max(0, 1 - progress)
        if (s.flicker && frame % 3 === 0) alpha *= 0.45

        ctx.save()
        ctx.globalAlpha = alpha
        ctx.strokeStyle = s.color
        ctx.lineWidth = s.size
        ctx.beginPath()
        ctx.moveTo(s.px, s.py)
        ctx.lineTo(s.x, s.y)
        ctx.stroke()

        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size * 0.75, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        activeSparks.push(s)
      }
      sparks = activeSparks
      if (sparks.length > 650) {
        sparks = sparks.slice(-650)
      }

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      fireworksRef.current = null
    }
  }, [canvasActive])

  const triggerErrorShake = (msg: string) => {
    setErrorMsg(msg)
    setShakeError(true)
    window.setTimeout(() => setShakeError(false), 500)
  }

  const beginLetterReveal = () => {
    inputRef.current?.blur()
    playCelebrationAudio('cracker', muted)
    unlockedSessionRef.current = true
    setEnvelopeStep('rising')
    fireworksRef.current?.fireHeartBurst()
    fireworksRef.current?.launchVolley(6)

    if (revealTimeoutRef.current !== null) {
      window.clearTimeout(revealTimeoutRef.current)
    }
    revealTimeoutRef.current = window.setTimeout(() => {
      setPhase('letter')
      fireworksRef.current?.launchVolley(6)
    }, 900)
  }

  const submitUnlock = async () => {
    if (submitting || envelopeStep === 'rising') return
    // Synchronously unlock Web Audio inside the click/Enter gesture BEFORE any async fetch!
    unlockSharedAudioSync()
    setAudioUnlocked(true)
    const clean = code.trim()
    if (!clean) {
      triggerErrorShake('Type key above first, then click ♥')
      inputRef.current?.focus()
      return
    }
    setSubmitting(true)
    setErrorMsg('')

    try {
      const res = await fetch('/.netlify/functions/gift-gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean }),
      })

      const isJson = res.headers.get('content-type')?.includes('application/json')
      if (isJson && (res.status === 200 || res.status === 401 || res.status === 410)) {
        const data = (await res.json()) as {
          ok?: boolean
          uses?: number
          remaining?: number
          retired?: boolean
          error?: string
        }
        if (res.ok && data.ok) {
          setUsesInfo({
            uses: data.uses ?? 1,
            remaining: data.remaining ?? 0,
          })
          beginLetterReveal()
          setSubmitting(false)
          return
        }

        if (data.retired) {
          try {
            window.localStorage.setItem(RETIRED_STORAGE_KEY, '1')
          } catch {
            // ignore
          }
          setPhase('retired')
          setSubmitting(false)
          return
        }

        triggerErrorShake(data.error || 'Wrong code — try again')
        inputRef.current?.focus()
        setSubmitting(false)
        return
      }
    } catch {
      // Fallback smoothly on localhost dev or unavailable serverless storage
    }

    if (clean !== LOCAL_PASSCODE) {
      triggerErrorShake('Wrong key — try again')
      inputRef.current?.focus()
      setSubmitting(false)
      return
    }

    try {
      const cur = parseInt(window.localStorage.getItem(LOCAL_USES_KEY) || '0', 10)
      const next = cur + 1
      window.localStorage.setItem(LOCAL_USES_KEY, String(next))
      setUsesInfo({ uses: next, remaining: Math.max(0, MAX_USES - next) })
    } catch {
      setUsesInfo({ uses: 1, remaining: 2 })
    }
    beginLetterReveal()
    setSubmitting(false)
  }

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void submitUnlock()
  }

  const handleEnterPortfolio = () => {
    playCelebrationAudio('chime', muted)
    window.scrollTo({ top: 0, behavior: 'auto' })
    try {
      const isLocalhost =
        window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
      if (!isLocalhost || (usesInfo && usesInfo.uses >= MAX_USES)) {
        window.localStorage.setItem(RETIRED_STORAGE_KEY, '1')
      }
    } catch {
      // ignore
    }
    setPhase('retired')
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="farewell-gift-root"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: 'easeInOut' } }}
          className="fixed inset-0 z-[9998] bg-[#040406] text-white overflow-y-auto print:hidden"
        >
        {/* Continuous 60fps Sky Fireworks & Cracker Fountains Backdrop Canvas */}
        {phase !== 'checking' && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="fixed inset-0 pointer-events-none z-10"
          />
        )}

        {/* Top Bar: Counter + Sound Toggle */}
        {phase !== 'checking' && (
          <div className="fixed top-4 left-4 right-4 z-40 flex items-center justify-between gap-2 pointer-events-none">
            <span className="pointer-events-auto font-mono text-[10px] tracking-[0.2em] uppercase text-[#fde68a]/85 border border-[#f5c26b]/30 bg-black/75 px-3 py-1.5 backdrop-blur-md">
              {usesInfo
                ? `Gift Unlock ${usesInfo.uses} / ${MAX_USES}`
                : 'Farewell Gift Access'}
            </span>

            <button
              type="button"
              onClick={() => {
                const graph = getOrCreateAudioGraph()
                if (!audioUnlocked && graph) {
                  void graph.ctx.resume().then(() => {
                    setAudioUnlocked(true)
                    setMuted(false)
                    playCrackerExplosion(false, 'medium')
                  })
                  return
                }
                setMuted((m) => {
                  const next = !m
                  if (!next) {
                    unlockSharedAudioSync()
                    playCrackerExplosion(false, 'light')
                  }
                  return next
                })
              }}
              className="pointer-events-auto inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] uppercase text-white/85 hover:text-white border border-white/25 bg-black/75 px-3 py-1.5 backdrop-blur-md transition-colors cursor-pointer"
              aria-label={muted ? 'Unmute celebratory cracker sound' : 'Mute celebratory cracker sound'}
            >
              {muted || !audioUnlocked ? <VolumeX size={13} /> : <Volume2 size={13} />}
              <span>
                {muted ? 'Sound Off' : !audioUnlocked ? 'Tap for Cracker Sound' : 'Cracker Sound On'}
              </span>
            </button>
          </div>
        )}

        {/* PHASE 0: Checking state */}
        {phase === 'checking' && (
          <div className="min-h-screen flex flex-col items-center justify-center px-6">
            <div className="w-7 h-7 border border-white/20 border-t-white rounded-full animate-spin mb-4" />
            <p className="font-mono text-[10px] tracking-[0.28em] uppercase text-white/45">
              Checking Farewell Gift Gate…
            </p>
          </div>
        )}

        {/* PHASE 1: HONEY-GOLD ENVELOPE + PEEKING IVORY PASSCODE LETTER + HEART WAX SEAL */}
        {phase === 'passcode' && (
          <div className="relative z-20 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 pt-20 pb-12 overflow-hidden">
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.95 }}
              animate={{
                opacity: 1,
                y: envelopeStep === 'peeking' ? [0, -6, 0] : 16,
                scale: envelopeStep === 'rising' ? 1.04 : 1,
                x: shakeError ? [-8, 8, -6, 6, -3, 0] : 0,
              }}
              transition={
                shakeError
                  ? { duration: 0.36 }
                  : envelopeStep === 'peeking'
                    ? { y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.6 }, scale: { duration: 0.6 } }
                    : { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
              }
              className="relative w-full max-w-[355px] sm:max-w-[445px] pt-[58px] sm:pt-[68px]"
            >
              {/* Top Open Envelope Flap Peak Rising Behind Letter Card */}
              <svg
                viewBox="0 0 445 96"
                preserveAspectRatio="none"
                className="absolute top-0 left-0 right-0 w-full h-[64px] sm:h-[74px] pointer-events-none z-0"
              >
                <polygon
                  points="0,96 222.5,6 445,96"
                  fill="#ebb05b"
                  stroke="#2b132b"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
                <polygon points="18,96 222.5,18 427,96" fill="#d38732" />
              </svg>

              {/* Outer Seamless Honey-Kraft Back Sleeve (eliminates side seam gaps just like reference art) */}
              <div className="relative bg-[#c97e2c] border-[3px] border-[#2b132b] shadow-[0_26px_80px_rgba(0,0,0,0.85)] pt-3">
                {/* Peeking Ivory Stationery Card Inside Envelope */}
                <motion.div
                  animate={
                    envelopeStep === 'rising'
                      ? { y: -135, scale: 1.06, opacity: 1 }
                      : { y: -28, scale: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 mx-4 sm:mx-6 bg-[#fffdf8] text-[#1b1410] border-[3px] border-[#2b132b] shadow-[0_14px_38px_rgba(0,0,0,0.35)] px-5 sm:px-7 pt-6 sm:pt-7 pb-[118px] sm:pb-[132px]"
                >
                  {/* Pale blue subtle paper crease tint matching envelope art */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#dbeafe]/75 via-[#dbeafe]/20 to-transparent"
                  />

                  <div className="relative z-10 text-center mb-5">
                    <h1 className="font-serif italic text-2xl sm:text-3xl text-[#1b1410] leading-tight">
                      A Sealed Farewell Gift
                    </h1>
                  </div>

                  <form onSubmit={handlePasscodeSubmit} className="relative z-10 space-y-2.5">
                    <div className="relative">
                      <KeyRound
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7c5c43]"
                      />
                      <input
                        ref={inputRef}
                        type="password"
                        inputMode="numeric"
                        maxLength={10}
                        autoFocus
                        disabled={envelopeStep === 'rising'}
                        value={code}
                        onChange={(e) => {
                          setCode(e.target.value)
                          if (errorMsg) setErrorMsg('')
                        }}
                        placeholder="• • • • •"
                        aria-label="Gift passcode"
                        className="w-full bg-[#f7efe0] border-2 border-[#2b132b]/30 focus:border-[#e11d64] px-9 py-3 text-center font-mono tracking-[0.35em] text-base text-[#1b1410] placeholder:tracking-[0.22em] placeholder:text-sm placeholder:text-[#8c7058] focus:outline-none transition-colors"
                      />
                    </div>

                    {errorMsg && (
                      <p className="font-mono text-[11px] text-[#be123c] text-center font-medium">
                        {errorMsg}
                      </p>
                    )}
                  </form>
                </motion.div>

                {/* Front Honey-Gold Envelope Pocket Overlay + Interactive Clickable Pink Wax Heart Seal */}
                <motion.div
                  animate={
                    envelopeStep === 'rising'
                      ? { y: 42, opacity: 0.45 }
                      : { y: 0, opacity: 1 }
                  }
                  transition={{ duration: 0.72 }}
                  className="relative z-20 -mt-[106px] sm:-mt-[118px] h-[155px] sm:h-[178px] w-full pointer-events-none"
                >
                  <svg
                    viewBox="0 0 445 178"
                    preserveAspectRatio="none"
                    className="w-full h-full block"
                  >
                    <polygon
                      points="0,0 222.5,105 0,178"
                      fill="#f4be70"
                      stroke="#2b132b"
                      strokeWidth="4"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="445,0 222.5,105 445,178"
                      fill="#f4be70"
                      stroke="#2b132b"
                      strokeWidth="4"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points="0,178 222.5,64 445,178"
                      fill="#ebb05b"
                      stroke="#2b132b"
                      strokeWidth="4"
                      strokeLinejoin="round"
                    />
                    <polygon points="10,20 150,95 10,160" fill="rgba(255,255,255,0.16)" />
                    <polygon points="435,20 295,95 435,160" fill="rgba(255,255,255,0.14)" />
                  </svg>

                  {/* Interactive Clickable Glossy Heart Seal Button Centered on Seam */}
                  <motion.button
                    type="button"
                    onClick={() => void submitUnlock()}
                    disabled={submitting || envelopeStep === 'rising'}
                    aria-label="Click heart seal to animate open letter"
                    whileHover={{ scale: 1.18 }}
                    whileTap={{ scale: 0.92 }}
                    animate={
                      envelopeStep === 'peeking'
                        ? {
                            scale: code.trim().length >= 5 ? [1.05, 1.22, 1.05] : [1, 1.1, 1],
                          }
                        : { scale: [1.35, 0], opacity: 0 }
                    }
                    transition={
                      envelopeStep === 'peeking'
                        ? { duration: code.trim().length >= 5 ? 0.9 : 1.6, repeat: Infinity, ease: 'easeInOut' }
                        : { duration: 0.35 }
                    }
                    className="pointer-events-auto cursor-pointer absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 p-2 focus:outline-none drop-shadow-[0_6px_18px_rgba(225,29,72,0.58)]"
                  >
                    <svg width="62" height="58" viewBox="0 0 64 60" fill="none">
                      <path
                        d="M32 54.5C32 54.5 6 37.8 6 18.8C6 10.6 12.6 4.5 20.4 4.5C25.5 4.5 29.8 7.1 32 11C34.2 7.1 38.5 4.5 43.6 4.5C51.4 4.5 58 10.6 58 18.8C58 37.8 32 54.5 32 54.5Z"
                        fill="#e11d64"
                        stroke="#2b132b"
                        strokeWidth="4"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M14.5 18.5C14.5 13.8 18 10.5 22 10.5"
                        stroke="#fda4af"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </motion.button>

                  <p className="absolute bottom-3 left-0 right-0 text-center font-mono text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-[#2b132b]/85 font-semibold">
                    {envelopeStep === 'rising' ? 'OPENING… ✨' : 'CLICK ♥ TO OPEN'}
                  </p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        )}

        {/* PHASE 3: LUXURY IVORY PARCHMENT LETTER POPUP + FULL SKY FIREWORKS */}
        {phase === 'letter' && (
          <div className="relative z-20 min-h-screen flex items-center justify-center px-4 sm:px-8 py-16 sm:py-20">
            <motion.article
              initial={{ opacity: 0, y: 90, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-2xl bg-[#fffaf0] text-[#1b1410] border-[3px] border-[#2b132b] p-6 sm:p-10 md:p-12 shadow-[0_32px_120px_rgba(0,0,0,0.92),0_0_80px_rgba(251,191,36,0.28)]"
            >
              {/* Embossed Double Gold Stationery Trim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 border border-[#c98b32]/45"
              />

              {/* Top Wax Heart Crest */}
              <motion.div
                initial={{ scale: 0, rotate: -18 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 18 }}
                className="relative z-10 flex items-center justify-between border-b border-[#2b132b]/15 pb-5 mb-6"
              >
                <div>
                  <p className="inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#9d4217] font-semibold mb-1.5">
                    <Sparkles size={13} />
                    <span>FAREWELL LETTER · WITH ENDLESS RESPECT 🌸</span>
                  </p>
                  <h2 className="font-serif italic text-2xl sm:text-4xl text-[#18120e] leading-tight">
                    Respected Dr. Pooja Rana Ma&apos;am, 🤍
                  </h2>
                </div>

                <svg
                  width="36"
                  height="34"
                  viewBox="0 0 64 60"
                  fill="none"
                  className="shrink-0 hidden sm:block"
                >
                  <path
                    d="M32 54.5C32 54.5 6 37.8 6 18.8C6 10.6 12.6 4.5 20.4 4.5C25.5 4.5 29.8 7.1 32 11C34.2 7.1 38.5 4.5 43.6 4.5C51.4 4.5 58 10.6 58 18.8C58 37.8 32 54.5 32 54.5Z"
                    fill="#e11d64"
                    stroke="#2b132b"
                    strokeWidth="4"
                  />
                </svg>
              </motion.div>

              {/* Kinetic Staggered Animated Hinglish Paragraphs */}
              <div className="relative z-10 space-y-4 sm:space-y-5 text-sm sm:text-[0.98rem] font-sans leading-[1.85] text-[#2a211b]">
                {LETTER_STANZAS.map((stanza, index) => (
                  <motion.p
                    key={stanza.id}
                    initial={{ opacity: 0, y: 18, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{
                      delay: 0.3 + index * 0.45,
                      duration: 0.58,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {stanza.text}
                  </motion.p>
                ))}
              </div>

              {/* Final Gift Box & Signatures */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.65, duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 mt-7 border-2 border-[#c98b32]/65 bg-gradient-to-r from-[#fef3c7]/80 via-[#fffbeb] to-[#fef3c7]/80 p-5 sm:p-6 space-y-3"
              >
                <p className="font-serif italic text-lg sm:text-xl text-[#832811] leading-snug">
                  🎁 &ldquo;Ma&apos;am, it&apos;s your gift from our side to you — aapki poori
                  mehnat, papers aur yaadein hamesha ke liye is portfolio mein zinda
                  rahengi.&rdquo; 🤍
                </p>

                <div className="pt-3 border-t border-[#2b132b]/15">
                  <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#6e5544] mb-1">
                    Hamesha aapke students &amp; admirers 🫶
                  </p>
                  <p className="font-serif text-sm sm:text-base text-[#18120e] font-medium leading-relaxed">
                    Chandan Pandey{' '}
                    <span className="text-[#6e5544] text-xs">
                      (M.Sc. Digital Forensics · 1st Sem)
                    </span>{' '}
                    · Kanika Chauhan{' '}
                    <span className="text-[#6e5544] text-xs">(Ph.D. Scholar)</span> · Manish Kr.
                    Singh{' '}
                    <span className="text-[#6e5544] text-xs">
                      (M.Sc. Digital Forensics · 1st Sem)
                    </span>
                  </p>
                </div>
              </motion.div>

              {/* Festive CTA Row: Replay Sky Crackers + Enter Gifted Portfolio */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 3.05, duration: 0.5 }}
                className="relative z-10 mt-7 flex flex-col sm:flex-row items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    unlockSharedAudioSync()
                    setAudioUnlocked(true)
                    setMuted(false)
                    playCelebrationAudio('cracker', false)
                    fireworksRef.current?.fireHeartBurst()
                    fireworksRef.current?.launchVolley(5)
                  }}
                  className="w-full sm:w-auto border border-[#2b132b]/35 hover:border-[#2b132b] px-5 py-3.5 font-mono text-[11px] tracking-[0.18em] uppercase text-[#2b132b] transition-colors cursor-pointer"
                >
                  🎆 Celebrate More Crackers
                </button>

                <button
                  type="button"
                  onClick={handleEnterPortfolio}
                  className="w-full sm:w-auto bg-[#18120e] text-[#fffaf0] hover:bg-[#e11d64] hover:text-white px-7 py-4 font-sans font-medium text-xs tracking-[0.2em] uppercase transition-colors cursor-pointer"
                >
                  Open Your Website Gift →
                </button>
              </motion.div>
            </motion.article>
          </div>
        )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
