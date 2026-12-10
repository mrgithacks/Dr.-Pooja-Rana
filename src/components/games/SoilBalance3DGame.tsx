import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Droplet, Lock, RotateCw, Scale, Sparkles } from 'lucide-react'
import { playLabSfx, type LevelNumber } from '@/components/games/gameProgress'

interface SoilBalance3DGameProps {
  level: LevelNumber
  unlockedLevel: LevelNumber
  muted: boolean
  onSelectLevel: (lvl: LevelNumber) => void
  onComplete: (level: LevelNumber, score: number, detail: string) => void
  onNextGame: () => void
  onBackToHub: () => void
}

type Stage3D = 'balance' | 'column' | 'done'
type CameraPreset = 'overview' | 'vernier' | 'pan'

interface SoilRule {
  title: string
  weights: number[]
  targets: number[]
  laminarMin: number
  laminarMax: number
  pourSpeed: number
  turbFactor: number
}

const SOIL_LEVEL_RULES: Record<LevelNumber, SoilRule> = {
  1: {
    title: 'Clay Matrix Calibration',
    weights: [10, 25, 50, 100],
    targets: [85, 110, 135],
    laminarMin: 30,
    laminarMax: 70,
    pourSpeed: 28,
    turbFactor: 14,
  },
  2: {
    title: 'Kottayam–Kollam Gradient',
    weights: [5, 10, 25, 50, 100],
    targets: [115, 145, 165, 195],
    laminarMin: 35,
    laminarMax: 65,
    pourSpeed: 24,
    turbFactor: 18,
  },
  3: {
    title: 'Ultra-Trace Pedology (±1 mg)',
    weights: [1, 2, 5, 10, 25, 50, 100],
    targets: [123, 148, 174, 187],
    laminarMin: 40,
    laminarMax: 60,
    pourSpeed: 21,
    turbFactor: 26,
  },
}

const SOIL_LEGEND = [
  { code: 'Q', label: 'Kottayam Crime Site', rho: '2.60 g/cm³', match: true },
  { code: 'S', label: 'Suspect Footwear Soil', rho: '2.60 g/cm³', match: true },
  { code: 'R', label: 'Kollam Reference Zone', rho: '2.25 g/cm³', match: false },
  { code: 'C', label: 'Basalt Control Matrix', rho: '2.85 g/cm³', match: false },
]

export function SoilBalance3DGame({
  level,
  unlockedLevel,
  muted,
  onSelectLevel,
  onComplete,
  onNextGame,
}: SoilBalance3DGameProps) {
  const rule = SOIL_LEVEL_RULES[level]
  const mountRef = useRef<HTMLDivElement>(null)
  const [stage, setStage] = useState<Stage3D>('balance')
  const [camPreset, setCamPreset] = useState<CameraPreset>('overview')
  const [targetMg, setTargetMg] = useState<number>(
    () => rule.targets[Math.floor(Math.random() * rule.targets.length)],
  )
  const [placedWeights, setPlacedWeights] = useState<number[]>([])
  const [flowRate, setFlowRate] = useState(50)
  const [pouring, setPouring] = useState(false)
  const [layerProgress, setLayerProgress] = useState(0)
  const [grainsDropped, setGrainsDropped] = useState(false)
  const [turbidityPenalty, setTurbidityPenalty] = useState(0)
  const [statusMsg, setStatusMsg] = useState(
    `Level ${level} (${rule.title}): Zero the 3D Vernier beam at 0 mg delta.`,
  )

  useEffect(() => {
    const r = SOIL_LEVEL_RULES[level]
    setTargetMg(r.targets[Math.floor(Math.random() * r.targets.length)])
    setPlacedWeights([])
    setStage('balance')
    setCamPreset('overview')
    setLayerProgress(0)
    setPouring(false)
    setGrainsDropped(false)
    setTurbidityPenalty(0)
    setFlowRate(50)
    setStatusMsg(
      `Level ${level} (${r.title}): Stack micro-weights to reach 0 mg equilibrium.`,
    )
  }, [level])

  const currentMassMg = placedWeights.reduce((sum, w) => sum + w, 0)
  const massDeltaMg = targetMg - currentMassMg
  const isEquilibrium = massDeltaMg === 0

  const stateRef = useRef({
    stage,
    massDeltaMg,
    placedWeights,
    layerProgress,
    pouring,
    flowRate,
    grainsDropped,
    camPreset,
    laminarMin: rule.laminarMin,
    laminarMax: rule.laminarMax,
  })
  stateRef.current = {
    stage,
    massDeltaMg,
    placedWeights,
    layerProgress,
    pouring,
    flowRate,
    grainsDropped,
    camPreset,
    laminarMin: rule.laminarMin,
    laminarMax: rule.laminarMax,
  }

  useEffect(() => {
    if (!pouring || stage !== 'column') return
    let last = performance.now()
    let raf = 0

    const stepPour = (now: number) => {
      const dt = (now - last) / 1000
      last = now
      const inLaminarBand = flowRate >= rule.laminarMin && flowRate <= rule.laminarMax

      if (!inLaminarBand) {
        setTurbidityPenalty((p) => p + dt * rule.turbFactor)
      }

      setLayerProgress((prev) => {
        const speed = inLaminarBand ? rule.pourSpeed : rule.pourSpeed + 10
        const next = Math.min(100, prev + dt * speed)
        if (next >= 100) {
          setPouring(false)
          playLabSfx('lock', muted)
          setStatusMsg(
            '5-band density column stratified! Tap Drop Evidence Grains to settle trace minerals.',
          )
        }
        return next
      })

      raf = requestAnimationFrame(stepPour)
    }

    raf = requestAnimationFrame(stepPour)
    return () => cancelAnimationFrame(raf)
  }, [pouring, stage, flowRate, rule.laminarMin, rule.laminarMax, rule.pourSpeed, rule.turbFactor, muted])

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setClearColor(0x040404, 1)
    const canvas = renderer.domElement
    canvas.className = 'w-full h-full block'
    container.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
    camera.position.set(0, 2.2, 7.6)
    camera.lookAt(0, 0.4, 0)

    const ambient = new THREE.AmbientLight(0xffffff, 0.5)
    const key = new THREE.DirectionalLight(0xffffff, 1.55)
    key.position.set(-4, 6, 5)
    const rim = new THREE.DirectionalLight(0xffffff, 0.7)
    rim.position.set(4, 2, -3)
    scene.add(ambient, key, rim)

    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.2, 5.2),
      new THREE.MeshStandardMaterial({ color: 0x0d0d0d, roughness: 0.85 }),
    )
    bench.position.y = -1.25
    scene.add(bench)

    const balanceGroup = new THREE.Group()
    scene.add(balanceGroup)

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.85,
      roughness: 0.24,
    })
    const graphiteMat = new THREE.MeshStandardMaterial({
      color: 0x262626,
      metalness: 0.6,
      roughness: 0.4,
    })

    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 2.5, 24), graphiteMat)
    pillar.position.y = 0.05
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.8), graphiteMat)
    basePlate.position.y = -1.1
    balanceGroup.add(pillar, basePlate)

    const shieldGeo = new THREE.BoxGeometry(4.8, 2.95, 2.2)
    const shieldEdges = new THREE.EdgesGeometry(shieldGeo)
    const shieldLines = new THREE.LineSegments(
      shieldEdges,
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 }),
    )
    shieldLines.position.y = 0.35
    balanceGroup.add(shieldLines)

    const vernierMat = new THREE.MeshStandardMaterial({
      color: 0x52525b,
      emissive: 0x111111,
      roughness: 0.3,
    })
    const vernierPlate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.06), vernierMat)
    vernierPlate.position.set(0, -0.55, 0.06)
    balanceGroup.add(vernierPlate)

    const beamPivot = new THREE.Group()
    beamPivot.position.y = 1.25
    balanceGroup.add(beamPivot)

    const beamBar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.09, 0.14), chromeMat)
    beamPivot.add(beamBar)

    const fulcrumNeedle = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.95, 16), chromeMat)
    fulcrumNeedle.rotation.z = Math.PI
    fulcrumNeedle.position.y = -0.5
    beamPivot.add(fulcrumNeedle)

    const leftPanGroup = new THREE.Group()
    leftPanGroup.position.set(-1.65, 0, 0)
    beamPivot.add(leftPanGroup)

    const rodL = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 10), chromeMat)
    rodL.position.y = -0.58
    const panL = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.55, 0.06, 28), chromeMat)
    panL.position.y = -1.18
    const soilChunk = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28, 0),
      new THREE.MeshStandardMaterial({ color: 0xa3a3a3, roughness: 0.9 }),
    )
    soilChunk.position.y = -0.92
    leftPanGroup.add(rodL, panL, soilChunk)

    const rightPanGroup = new THREE.Group()
    rightPanGroup.position.set(1.65, 0, 0)
    beamPivot.add(rightPanGroup)

    const rodR = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.15, 10), chromeMat)
    rodR.position.y = -0.58
    const panR = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.55, 0.06, 28), chromeMat)
    panR.position.y = -1.18
    const weightsStackGroup = new THREE.Group()
    weightsStackGroup.position.y = -1.12
    rightPanGroup.add(rodR, panR, weightsStackGroup)

    const columnGroup = new THREE.Group()
    columnGroup.visible = false
    scene.add(columnGroup)

    const glassCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(0.64, 0.64, 3.4, 32, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.2,
        roughness: 0.1,
        metalness: 0.2,
        side: THREE.DoubleSide,
      }),
    )
    glassCyl.position.y = 0.5
    const cylBase = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.94, 0.14, 32), graphiteMat)
    cylBase.position.y = -1.14
    columnGroup.add(glassCyl, cylBase)

    const stratumColors = [0x1c1c1e, 0x3b3b3f, 0x626266, 0x99999f, 0xd4d4d8]
    const strataMeshes = stratumColors.map((col, idx) => {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 0.6, 0.62, 28),
        new THREE.MeshStandardMaterial({
          color: col,
          transparent: true,
          opacity: 0.72,
          roughness: 0.25,
        }),
      )
      m.position.y = -0.78 + idx * 0.62
      m.scale.y = 0.001
      m.visible = false
      columnGroup.add(m)
      return m
    })

    const grainTargetsY = [-0.16, -0.16, 0.46, -0.78]
    const grains = [-0.28, -0.08, 0.14, 0.32].map((gx, idx) => {
      const isMatch = idx < 2
      const g = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.082, 0),
        new THREE.MeshStandardMaterial({
          color: isMatch ? 0xffffff : 0x71717a,
          emissive: isMatch ? 0x444444 : 0x111111,
        }),
      )
      g.position.set(gx, 2.25, 0)
      g.visible = false
      columnGroup.add(g)
      return g
    })

    const turbSpecks: THREE.Mesh[] = []
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.03, 0.03),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }),
      )
      m.position.set(
        (Math.random() - 0.5) * 0.85,
        -0.7 + Math.random() * 2.2,
        (Math.random() - 0.5) * 0.85,
      )
      m.visible = false
      columnGroup.add(m)
      turbSpecks.push(m)
    }

    const resize = () => {
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(container)
    resize()

    let beamAngle = 0
    let beamVel = 0
    let lastCount = -1
    let lastDropState = false
    let dropTime = 0
    let orbitYaw = 0
    let orbitPitch = 0
    let dragging = false
    let lastPtrX = 0
    let lastPtrY = 0
    let last = performance.now()
    let raf = 0

    const onDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId)
      dragging = true
      lastPtrX = e.clientX
      lastPtrY = e.clientY
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      orbitYaw = Math.max(-1.05, Math.min(1.05, orbitYaw + (e.clientX - lastPtrX) * 0.008))
      orbitPitch = Math.max(-0.45, Math.min(0.65, orbitPitch + (e.clientY - lastPtrY) * 0.006))
      lastPtrX = e.clientX
      lastPtrY = e.clientY
    }
    const onUp = (e: PointerEvent) => {
      dragging = false
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId)
      }
    }

    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)

    const animate = (now: number) => {
      if (document.hidden) {
        last = now
        raf = requestAnimationFrame(animate)
        return
      }
      const dt = Math.min(0.04, (now - last) / 1000)
      last = now
      const s = stateRef.current

      let targetDist = 7.6
      let lookY = 0.4
      let baseY = 2.2
      let baseYaw = orbitYaw
      if (s.stage === 'balance' && s.camPreset === 'vernier') {
        targetDist = 4.8
        lookY = -0.15
        baseY = 0.55
      } else if (s.stage === 'balance' && s.camPreset === 'pan') {
        targetDist = 5.4
        lookY = 0.05
        baseY = 1.9
        baseYaw = orbitYaw + 0.42
      }

      camera.position.x = Math.sin(baseYaw) * targetDist
      camera.position.z = Math.cos(baseYaw) * targetDist
      camera.position.y = baseY + orbitPitch * 2.2
      camera.lookAt(s.camPreset === 'pan' && s.stage === 'balance' ? 1.1 : 0, lookY, 0)

      balanceGroup.visible = s.stage === 'balance'
      columnGroup.visible = s.stage === 'column' || s.stage === 'done'

      if (s.stage === 'balance') {
        vernierMat.emissive.setHex(s.massDeltaMg === 0 ? 0x666666 : 0x111111)
        vernierMat.color.setHex(s.massDeltaMg === 0 ? 0xffffff : 0x52525b)

        if (s.placedWeights.length !== lastCount) {
          lastCount = s.placedWeights.length
          while (weightsStackGroup.children.length > 0) {
            const child = weightsStackGroup.children.pop()!
            weightsStackGroup.remove(child)
          }
          let curY = 0
          s.placedWeights.forEach((w, idx) => {
            const radius = 0.085 + (w / 100) * 0.22
            const h = 0.045 + (w / 100) * 0.045
            const disc = new THREE.Mesh(
              new THREE.CylinderGeometry(radius, radius, h, 20),
              chromeMat,
            )
            disc.position.set(((idx % 2) - 0.5) * 0.16, curY + h / 2, 0)
            curY += h + 0.005
            weightsStackGroup.add(disc)
          })
        }

        const targetAngle = Math.max(-0.28, Math.min(0.28, s.massDeltaMg * 0.0032))
        const accel = (targetAngle - beamAngle) * 28 - beamVel * 5.2
        beamVel += accel * dt
        beamAngle += beamVel * dt

        beamPivot.rotation.z = beamAngle
        leftPanGroup.rotation.z = -beamAngle
        rightPanGroup.rotation.z = -beamAngle
        soilChunk.rotation.y += dt * 0.35
      } else {
        const pct = s.layerProgress / 100
        strataMeshes.forEach((mesh, idx) => {
          const start = idx * 0.2
          const local = Math.max(0, Math.min(1, (pct - start) / 0.2))
          mesh.visible = local > 0.01
          mesh.scale.y = Math.max(0.001, local)
        })

        const turbulent = s.pouring && (s.flowRate < s.laminarMin || s.flowRate > s.laminarMax)
        turbSpecks.forEach((sp, i) => {
          sp.visible = turbulent
          if (turbulent) {
            sp.rotation.x += dt * 6
            sp.position.x = Math.sin(now * 0.008 + i) * 0.38
            sp.position.z = Math.cos(now * 0.007 + i * 2) * 0.38
          }
        })

        if (s.grainsDropped && !lastDropState) {
          lastDropState = true
          dropTime = 0
        }
        if (!s.grainsDropped) {
          lastDropState = false
          grains.forEach((g) => {
            g.visible = false
            g.position.y = 2.25
          })
        } else {
          dropTime += dt
          grains.forEach((g, idx) => {
            g.visible = true
            const targetY = grainTargetsY[idx]
            const settle =
              targetY + Math.sin(dropTime * 4 + idx) * Math.exp(-dropTime * 1.4) * 0.18
            g.position.y += (settle - g.position.y) * Math.min(1, dt * 4)
            g.rotation.y += dt * 1.15
          })
        }

        columnGroup.rotation.y = Math.sin(now * 0.0004) * 0.18
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }

    raf = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose()
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose())
          } else {
            obj.material?.dispose()
          }
        }
      })
      renderer.dispose()
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas)
    }
  }, [])

  const addWeight = (mg: number) => {
    if (stage !== 'balance') return
    playLabSfx('tick', muted)
    setPlacedWeights((prev) => [...prev, mg])
  }

  const removeLastWeight = () => {
    if (stage !== 'balance') return
    playLabSfx('tick', muted)
    setPlacedWeights((prev) => prev.slice(0, -1))
  }

  const handleLockEquilibrium = () => {
    if (!isEquilibrium) {
      playLabSfx('error', muted)
      setStatusMsg(
        `Imbalance remaining: ${massDeltaMg > 0 ? `+${massDeltaMg}` : massDeltaMg} mg. Center beam at 0 mg!`,
      )
      return
    }
    playLabSfx('lock', muted)
    setStage('column')
    setStatusMsg(
      `Equilibrium locked! Keep flow inside ${rule.laminarMin}–${rule.laminarMax}% while holding Pour.`,
    )
  }

  const handleDropGrains = () => {
    if (layerProgress < 100 || grainsDropped) return
    setGrainsDropped(true)
    const precision = Math.min(100, Math.max(70, Math.round(100 - turbidityPenalty)))
    setStage('done')
    playLabSfx('clear', muted)
    setStatusMsg(
      `Level ${level} complete — Suspect Boot (S) matched Kottayam Site (Q) at 2.60 g/cm³ (${precision}% clarity).`,
    )
    onComplete(level, precision, `L${level}: ${targetMg} mg · ${precision}% Clarity`)
  }

  const resetCurrentLevel = () => {
    setTargetMg(rule.targets[Math.floor(Math.random() * rule.targets.length)])
    setPlacedWeights([])
    setStage('balance')
    setCamPreset('overview')
    setLayerProgress(0)
    setPouring(false)
    setGrainsDropped(false)
    setTurbidityPenalty(0)
    setStatusMsg(`Reset L${level} (${rule.title}). Balance 3D beam to 0 mg delta.`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/15 bg-[#050505] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 bg-white text-black font-mono text-[10px] tracking-[0.18em] uppercase font-semibold">
            V3.0 · LEVEL 0{level}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/65">
            {rule.title} · Laminar Window {rule.laminarMin}–{rule.laminarMax}%
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {([1, 2, 3] as LevelNumber[]).map((lvl) => {
            const locked = lvl > unlockedLevel
            const active = lvl === level
            return (
              <button
                key={lvl}
                type="button"
                disabled={locked}
                onClick={() => onSelectLevel(lvl)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? 'bg-white text-black border-white font-semibold'
                    : locked
                      ? 'border-white/10 text-white/25 cursor-not-allowed'
                      : 'border-white/20 text-white/70 hover:text-white hover:border-white cursor-pointer'
                }`}
              >
                {locked && <Lock size={10} />}
                <span>Lvl 0{lvl}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 border border-white/15 bg-[#040404] relative min-h-[300px] sm:min-h-[450px] overflow-hidden">
          <div
            ref={mountRef}
            className="w-full h-[300px] sm:h-[450px] touch-none cursor-grab active:cursor-grabbing"
          />
          <div className="pointer-events-none absolute top-4 left-4 right-4 flex justify-between gap-2 font-mono text-[0.58rem] sm:text-[0.62rem] tracking-[0.16em] sm:tracking-[0.22em] uppercase text-white/50">
            <span className="truncate">
              {stage === 'balance'
                ? '3D ENCLOSED ANALYTICAL BALANCE'
                : '3D 5-STRATA DENSITY COLUMN'}
            </span>
            <span className="shrink-0">DRAG TO ORBIT · WEBGL</span>
          </div>

          {stage === 'balance' && (
            <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
              {(
                [
                  ['overview', 'Overview'],
                  ['vernier', 'Fulcrum Arc'],
                  ['pan', 'Pan Stack'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCamPreset(id)}
                  className={`px-2.5 py-1 border font-mono text-[9px] uppercase tracking-[0.16em] transition-colors ${
                    camPreset === id
                      ? 'bg-white text-black border-white'
                      : 'bg-black/80 text-white/65 border-white/20 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 border border-white/15 bg-[#050505] p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-mono text-[0.62rem] tracking-[0.22em] uppercase text-white/45">
                  {stage === 'balance' ? 'PHASE 01 · GRAVIMETRIC' : 'PHASE 02 · PEDOLOGY'}
                </p>
                <h2 className="font-serif italic text-2xl sm:text-3xl text-white">
                  {stage === 'balance' ? 'Equilibrium Lock' : '5-Strata Soil Column'}
                </h2>
              </div>
              <Scale size={20} className="text-white/50" />
            </div>

            <p className="font-sans font-light text-xs sm:text-sm text-white/75 bg-black border border-white/10 p-3.5 leading-relaxed">
              {statusMsg}
            </p>

            {stage === 'balance' ? (
              <div className="space-y-5">
                <div className="grid grid-cols-3 gap-2 border border-white/15 bg-black p-3 font-mono text-center">
                  <div>
                    <span className="block text-[0.58rem] text-white/40 uppercase">Target</span>
                    <span className="text-sm text-white">{targetMg} mg</span>
                  </div>
                  <div>
                    <span className="block text-[0.58rem] text-white/40 uppercase">Right Pan</span>
                    <span className="text-sm text-white">{currentMassMg} mg</span>
                  </div>
                  <div>
                    <span className="block text-[0.58rem] text-white/40 uppercase">Delta</span>
                    <span
                      className={`text-sm ${isEquilibrium ? 'text-white font-bold' : 'text-white/60'}`}
                    >
                      {massDeltaMg > 0 ? `+${massDeltaMg}` : massDeltaMg} mg
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-mono text-[0.62rem] tracking-[0.2em] uppercase text-white/45">
                    Tap 3D Calibration Discs to Add (mg)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {rule.weights.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => addWeight(w)}
                        className="flex-1 min-w-[54px] border border-white/25 bg-black hover:bg-white hover:text-black py-3 font-mono text-xs transition-colors"
                      >
                        +{w}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!isEquilibrium}
                    onClick={handleLockEquilibrium}
                    className="flex-1 bg-white text-black py-3.5 font-sans text-xs tracking-[0.18em] uppercase disabled:opacity-30 hover:bg-white/90 transition-colors"
                  >
                    Lock Equilibrium →
                  </button>
                  <button
                    type="button"
                    disabled={placedWeights.length === 0}
                    onClick={removeLastWeight}
                    className="border border-white/25 px-4 py-3.5 font-mono text-xs uppercase text-white/70 hover:border-white hover:text-white disabled:opacity-30"
                  >
                    Undo
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-xs uppercase text-white/65">
                    <span>
                      Laminar Pour ({rule.laminarMin}–{rule.laminarMax}%)
                    </span>
                    <span
                      className={
                        flowRate >= rule.laminarMin && flowRate <= rule.laminarMax
                          ? 'text-white'
                          : 'text-white/50'
                      }
                    >
                      {flowRate}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={flowRate}
                    disabled={layerProgress >= 100}
                    onChange={(e) => setFlowRate(parseInt(e.target.value, 10))}
                    className="w-full accent-white cursor-pointer"
                  />
                  <div className="h-1.5 w-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-white transition-all duration-100"
                      style={{ width: `${layerProgress}%` }}
                    />
                  </div>
                  <p className="font-mono text-[0.62rem] text-white/45 uppercase">
                    Stratification: {Math.round(layerProgress)}% · Turbidity:{' '}
                    {Math.round(turbidityPenalty)}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {SOIL_LEGEND.map((item) => (
                    <div
                      key={item.code}
                      className={`border px-2.5 py-2 text-[10px] font-mono ${
                        grainsDropped && item.match
                          ? 'border-white bg-white text-black'
                          : 'border-white/15 bg-black text-white/65'
                      }`}
                    >
                      <span className="font-bold mr-1">{item.code}·</span>
                      <span className="truncate">{item.rho}</span>
                      <span className="block opacity-75 truncate">{item.label}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  {layerProgress < 100 ? (
                    <button
                      type="button"
                      onPointerDown={() => setPouring(true)}
                      onPointerUp={() => setPouring(false)}
                      onPointerLeave={() => setPouring(false)}
                      onPointerCancel={() => setPouring(false)}
                      className="flex-1 select-none touch-none inline-flex items-center justify-center gap-2 bg-white text-black py-4 px-5 font-sans text-xs tracking-[0.18em] uppercase"
                    >
                      <Droplet size={15} />
                      <span>{pouring ? 'Pouring Strata…' : 'Hold to Pour Gradient'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={grainsDropped}
                      onClick={handleDropGrains}
                      className="flex-1 bg-white text-black py-4 px-5 font-sans text-xs tracking-[0.18em] uppercase disabled:opacity-40"
                    >
                      {grainsDropped ? 'Buoyancy Matched ✓' : 'Drop Evidence Grains'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={resetCurrentLevel}
                    className="border border-white/25 p-4 text-white/70 hover:border-white hover:text-white"
                    aria-label="Reset 3D lab"
                  >
                    <RotateCw size={15} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {stage === 'done' && (
            <div className="border border-white bg-black p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-white">
                <Sparkles size={16} />
                <span className="font-serif italic text-base">
                  Level 0{level} Verified
                </span>
              </div>
              {level < 3 ? (
                <button
                  type="button"
                  onClick={() => onSelectLevel((level + 1) as LevelNumber)}
                  className="bg-white text-black px-4 py-2 font-sans text-[0.68rem] tracking-[0.18em] uppercase"
                >
                  Next: Level 0{level + 1} →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onNextGame}
                  className="bg-white text-black px-4 py-2 font-sans text-[0.68rem] tracking-[0.18em] uppercase"
                >
                  Next Lab: VSC Document →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
