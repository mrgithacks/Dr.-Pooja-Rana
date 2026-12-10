export type GameId = 'diatom' | 'centrifuge' | 'soil3d' | 'vsc' | 'ftir' | 'luminol'
export type LevelNumber = 1 | 2 | 3

export interface LevelScoreRecord {
  score: number
  stars: 1 | 2 | 3
  detail: string
  updatedAt: string
}

export interface GameProgressRecord {
  unlockedLevel: LevelNumber
  levels: Partial<Record<LevelNumber, LevelScoreRecord>>
}

export type ArcadeProgress = Partial<Record<GameId, GameProgressRecord>>

const ARCADE_STORAGE_KEY = 'dr-pooja-arcade-v3'
const MUTED_STORAGE_KEY = 'dr-pooja-arcade-muted-v1'

export const ALL_GAME_IDS: GameId[] = [
  'diatom',
  'centrifuge',
  'soil3d',
  'vsc',
  'ftir',
  'luminol',
]

export function computeStars(score: number): 1 | 2 | 3 {
  if (score >= 92) return 3
  if (score >= 82) return 2
  return 1
}

export function readArcadeProgress(): ArcadeProgress {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {}
    const raw = window.localStorage.getItem(ARCADE_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed as ArcadeProgress
  } catch {
    return {}
  }
}

export function writeArcadeProgress(progress: ArcadeProgress): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(ARCADE_STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Ignore private mode / storage quota restrictions
  }
}

export function recordLevelCompletion(
  prev: ArcadeProgress,
  gameId: GameId,
  level: LevelNumber,
  rawScore: number,
  detail: string,
): { next: ArcadeProgress; stars: 1 | 2 | 3; score: number } {
  const score = Math.max(0, Math.min(100, Math.round(rawScore)))
  const stars = computeStars(score)
  const existingGame = prev[gameId] ?? { unlockedLevel: 1 as LevelNumber, levels: {} }
  const existingLevel = existingGame.levels[level]

  const bestScore = existingLevel ? Math.max(existingLevel.score, score) : score
  const bestStars = computeStars(bestScore)
  const bestDetail =
    !existingLevel || score >= existingLevel.score ? detail : existingLevel.detail

  const unlockedNext =
    level === 1 && existingGame.unlockedLevel < 2
      ? (2 as LevelNumber)
      : level === 2 && existingGame.unlockedLevel < 3
        ? (3 as LevelNumber)
        : existingGame.unlockedLevel

  const next: ArcadeProgress = {
    ...prev,
    [gameId]: {
      unlockedLevel: unlockedNext,
      levels: {
        ...existingGame.levels,
        [level]: {
          score: bestScore,
          stars: bestStars,
          detail: bestDetail,
          updatedAt: new Date().toISOString(),
        },
      },
    },
  }

  writeArcadeProgress(next)
  return { next, stars, score }
}

export function getTotalStars(progress: ArcadeProgress): number {
  let sum = 0
  ALL_GAME_IDS.forEach((id) => {
    const levels = progress[id]?.levels
    if (!levels) return
    ;([1, 2, 3] as LevelNumber[]).forEach((lvl) => {
      sum += levels[lvl]?.stars ?? 0
    })
  })
  return sum
}

export function getClearanceTitle(totalStars: number): string {
  if (totalStars >= 16) return 'Principal Forensic Examiner'
  if (totalStars >= 11) return 'Senior Toxicology Specialist'
  if (totalStars >= 6) return 'Analytical Bench Fellow'
  if (totalStars >= 1) return 'Junior Forensic Analyst'
  return 'Bench Induction Ready'
}

export function readAudioMuted(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false
    return window.localStorage.getItem(MUTED_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function writeAudioMuted(muted: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(MUTED_STORAGE_KEY, muted ? '1' : '0')
  } catch {
    // ignore
  }
}

let sharedCtx: AudioContext | null = null

export type LabSfxKind = 'tick' | 'lock' | 'error' | 'clear'

export function playLabSfx(kind: LabSfxKind, muted?: boolean): void {
  const isMuted = muted ?? readAudioMuted()
  if (isMuted || typeof window === 'undefined') return
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    if (!sharedCtx || sharedCtx.state === 'closed') {
      sharedCtx = new AudioCtx()
    }
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume()
    }
    const ctx = sharedCtx
    const now = ctx.currentTime

    if (kind === 'tick') {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(640, now)
      gain.gain.setValueAtTime(0.025, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.05)
    } else if (kind === 'lock') {
      ;[660, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, now + idx * 0.06)
        gain.gain.setValueAtTime(0.045, now + idx * 0.06)
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.14)
        osc.connect(gain).connect(ctx.destination)
        osc.start(now + idx * 0.06)
        osc.stop(now + idx * 0.06 + 0.16)
      })
    } else if (kind === 'error') {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(190, now)
      osc.frequency.linearRampToValueAtTime(140, now + 0.14)
      gain.gain.setValueAtTime(0.035, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16)
      osc.connect(gain).connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.18)
    } else {
      ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now + idx * 0.075)
        gain.gain.setValueAtTime(0.05, now + idx * 0.075)
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.32)
        osc.connect(gain).connect(ctx.destination)
        osc.start(now + idx * 0.075)
        osc.stop(now + idx * 0.075 + 0.35)
      })
    }
  } catch {
    // Never break gameplay on restricted audio environments
  }
}
