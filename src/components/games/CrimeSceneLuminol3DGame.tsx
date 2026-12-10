import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Crosshair, Flashlight, Lock, RotateCw, Sparkles } from 'lucide-react'
import { playLabSfx, type LevelNumber } from '@/components/games/gameProgress'

interface CrimeSceneLuminol3DGameProps {
  level: LevelNumber
  unlockedLevel: LevelNumber
  muted: boolean
  onSelectLevel: (lvl: LevelNumber) => void
  onComplete: (level: LevelNumber, score: number, detail: string) => void
  onNextGame: () => void
  onBackToHub: () => void
}

interface TraceTarget {
  id: string
  label: string
  x: number
  z: number
  found: boolean
}

function getLevelTraces(level: LevelNumber): TraceTarget[] {
  const all: TraceTarget[] = [
    { id: 'tr-1', label: 'Latent Boot Sole #1', x: -1.65, z: 0.75, found: false },
    { id: 'tr-2', label: 'SAECK Swab Residue', x: 1.55, z: -0.65, found: false },
    { id: 'tr-3', label: 'Acid Droplet Rim', x: -0.15, z: -1.15, found: false },
    { id: 'tr-4', label: 'Transfer Thread Cluster', x: 1.25, z: 1.05, found: false },
  ]
  return all.slice(0, level === 1 ? 2 : level === 2 ? 3 : 4)
}

const LEVEL_NAMES: Record<LevelNumber, string> = {
  1: 'UV Bench Sweep (2 Traces)',
  2: 'Chemiluminescence + Laser Vector',
  3: 'Full Darkroom Triad Convergence',
}

export function CrimeSceneLuminol3DGame({
  level,
  unlockedLevel,
  muted,
  onSelectLevel,
  onComplete,
  onBackToHub,
}: CrimeSceneLuminol3DGameProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [traces, setTraces] = useState<TraceTarget[]>(() => getLevelTraces(level))
  const [needsLaser, setNeedsLaser] = useState(level >= 2)
  const [laserDone, setLaserDone] = useState(level === 1)
  const [beamYaw, setBeamYaw] = useState(-18)
  const [beamPitch, setBeamPitch] = useState(14)
  const [mistakes, setMistakes] = useState(0)
  const [activeLitId, setActiveLitId] = useState<string | null>(null)
  const [laserAligned, setLaserAligned] = useState(false)
  const [statusMsg, setStatusMsg] = useState(
    `Level ${level} (${LEVEL_NAMES[level]}): Sweep darkroom with your 3D UV beam to charge glowing traces, then Tag!`,
  )

  const spotPosRef = useRef({ x: 0, z: 0 })
  const stateRef = useRef({ traces, needsLaser, laserDone, beamYaw, beamPitch, level })
  stateRef.current = { traces, needsLaser, laserDone, beamYaw, beamPitch, level }

  useEffect(() => {
    setTraces(getLevelTraces(level))
    setNeedsLaser(level >= 2)
    setLaserDone(level === 1)
    setBeamYaw(-20)
    setBeamPitch(14)
    setMistakes(0)
    setActiveLitId(null)
    setLaserAligned(false)
    setStatusMsg(
      `Level ${level} (${LEVEL_NAMES[level]}): Drag across the 3D darkroom table to charge luminescent stains.`,
    )
  }, [level])

  const allTracesFound = traces.every((t) => t.found)
  const levelComplete = allTracesFound && laserDone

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
    renderer.setClearColor(0x020203, 1)
    const canvas = renderer.domElement
    canvas.className = 'w-full h-full block'
    container.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100)
    camera.position.set(0, 4.2, 5.2)
    camera.lookAt(0, 0, 0)

    const ambient = new THREE.AmbientLight(0xffffff, 0.12)
    scene.add(ambient)

    // Steerable 3D UV-Luminol Torch SpotLight
    const uvSpot = new THREE.SpotLight(0xa5d8ff, 4.2, 12, Math.PI / 7, 0.55, 1)
    uvSpot.position.set(0, 4.0, 1.5)
    scene.add(uvSpot)
    scene.add(uvSpot.target)

    // Evidence Table Floor & Perimeter Grid
    const benchMesh = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.14, 3.8),
      new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 }),
    )
    benchMesh.position.y = -0.1
    scene.add(benchMesh)

    const grid = new THREE.GridHelper(6, 12, 0x3f3f46, 0x18181b)
    grid.position.y = -0.02
    scene.add(grid)

    // Torch Ring Footprint Indicator on Table
    const ringCursor = new THREE.Mesh(
      new THREE.RingGeometry(0.48, 0.54, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide,
      }),
    )
    ringCursor.rotation.x = -Math.PI / 2
    ringCursor.position.y = 0.01
    scene.add(ringCursor)

    // Trace Evidence Luminous Clusters on Bench
    const traceMeshes = new Map<
      string,
      { group: THREE.Group; mat: THREE.MeshStandardMaterial; charge: number }
    >()
    const allPossible = getLevelTraces(3)
    allPossible.forEach((tr) => {
      const grp = new THREE.Group()
      grp.position.set(tr.x, 0.04, tr.z)
      const mat = new THREE.MeshStandardMaterial({
        color: 0xdbeafe,
        emissive: 0x60a5fa,
        emissiveIntensity: 0.05,
        roughness: 0.3,
      })
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.04, 24), mat)
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.015, 8, 28), mat)
      rim.rotation.x = Math.PI / 2
      grp.add(core, rim)
      scene.add(grp)
      traceMeshes.set(tr.id, { group: grp, mat, charge: 0 })
    })

    // Stage 2: 3D Trajectory Laser Beam + Target Sphere in Space
    const targetOriginPos = new THREE.Vector3(0.45, 1.05, -0.35)
    const originSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x52525b,
        transparent: true,
        opacity: 0.8,
        wireframe: true,
      }),
    )
    originSphere.position.copy(targetOriginPos)
    scene.add(originSphere)

    const laserEmitterOrigin = new THREE.Vector3(-1.85, 0.05, 1.05)
    const laserPivot = new THREE.Group()
    laserPivot.position.copy(laserEmitterOrigin)
    const laserBeamMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
    const laserBeamGeo = new THREE.CylinderGeometry(0.022, 0.022, 4.8, 12)
    laserBeamGeo.translate(0, 2.4, 0)
    laserBeamGeo.rotateX(Math.PI / 2)
    const laserRod = new THREE.Mesh(laserBeamGeo, laserBeamMat)
    laserPivot.add(laserRod)
    scene.add(laserPivot)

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

    const mapPointerToTable = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
      const nz = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1
      spotPosRef.current.x = Math.max(-2.6, Math.min(2.6, nx * 2.8))
      spotPosRef.current.z = Math.max(-1.6, Math.min(1.6, nz * 1.85))
    }

    canvas.addEventListener('pointermove', mapPointerToTable, { passive: true })
    canvas.addEventListener('pointerdown', mapPointerToTable, { passive: true })

    let last = performance.now()
    let raf = 0

    const animate = (now: number) => {
      if (document.hidden) {
        last = now
        raf = requestAnimationFrame(animate)
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const s = stateRef.current

      // Move UV beam target smoothly
      uvSpot.target.position.set(spotPosRef.current.x, 0, spotPosRef.current.z)
      ringCursor.position.set(spotPosRef.current.x, 0.015, spotPosRef.current.z)

      let brightestLit: string | null = null
      s.traces.forEach((tr) => {
        const entry = traceMeshes.get(tr.id)
        if (!entry) return
        entry.group.visible = true
        const d = Math.hypot(tr.x - spotPosRef.current.x, tr.z - spotPosRef.current.z)
        if (tr.found) {
          entry.charge = 1
          entry.mat.emissive.setHex(0xffffff)
          entry.mat.emissiveIntensity = 1.15
        } else if (d < 0.72) {
          entry.charge = Math.min(1, entry.charge + dt * 2.4)
          brightestLit = tr.id
          entry.mat.emissive.setHex(0x93c5fd)
          entry.mat.emissiveIntensity = 0.25 + entry.charge * 1.1
        } else {
          entry.charge = Math.max(0, entry.charge - dt * (s.level === 3 ? 0.9 : 0.45))
          entry.mat.emissive.setHex(0x60a5fa)
          entry.mat.emissiveIntensity = 0.03 + entry.charge * 0.85
        }
      })

      // Hide unused traces in levels 1 and 2
      allPossible.forEach((p) => {
        const active = s.traces.some((t) => t.id === p.id)
        const entry = traceMeshes.get(p.id)
        if (entry) entry.group.visible = active
      })

      // Update Laser Trajectory Vector & Convergence check
      const showLaser = s.needsLaser
      laserPivot.visible = showLaser
      originSphere.visible = showLaser
      let converged = false
      if (showLaser) {
        const yawRad = THREE.MathUtils.degToRad(s.beamYaw)
        const pitchRad = THREE.MathUtils.degToRad(s.beamPitch)
        const dir = new THREE.Vector3(
          Math.cos(pitchRad) * Math.sin(yawRad),
          Math.sin(pitchRad),
          -Math.cos(pitchRad) * Math.cos(yawRad),
        ).normalize()

        laserPivot.lookAt(
          laserEmitterOrigin.x + dir.x,
          laserEmitterOrigin.y + dir.y,
          laserEmitterOrigin.z + dir.z,
        )

        // Compute minimum distance from laser ray to targetOriginPos
        const toOrigin = new THREE.Vector3().subVectors(targetOriginPos, laserEmitterOrigin)
        const proj = toOrigin.dot(dir)
        const closest = laserEmitterOrigin.clone().addScaledVector(dir, Math.max(0, proj))
        const dist = closest.distanceTo(targetOriginPos)
        converged = dist < (s.level === 3 ? 0.22 : 0.28)
        ;(originSphere.material as THREE.MeshStandardMaterial).emissive.setHex(
          converged ? 0xffffff : 0x3f3f46,
        )
        laserBeamMat.color.setHex(converged ? 0xffffff : 0xa1a1aa)
      }

      if (Math.round(now / 120) !== Math.round((now - 16) / 120)) {
        setActiveLitId(brightestLit)
        setLaserAligned(converged)
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }

    raf = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('pointermove', mapPointerToTable)
      canvas.removeEventListener('pointerdown', mapPointerToTable)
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

  const handleTagLitTrace = () => {
    const target = traces.find((t) => !t.found && t.id === activeLitId)
    if (!target) {
      setMistakes((m) => m + 1)
      playLabSfx('error', muted)
      setStatusMsg('Sweep the UV ring squarely onto an illuminated trace cluster before tagging!')
      return
    }
    const updated = traces.map((t) => (t.id === target.id ? { ...t, found: true } : t))
    setTraces(updated)
    const remaining = updated.filter((t) => !t.found).length
    if (remaining === 0 && !needsLaser) {
      playLabSfx('clear', muted)
      const score = Math.min(100, Math.max(75, 100 - mistakes * 7))
      setStatusMsg(`Level ${level} cleared — all latent chemiluminescent traces tagged!`)
      onComplete(level, score, `L${level}: ${updated.length}/${updated.length} UV Traces · ${score}%`)
    } else if (remaining === 0) {
      playLabSfx('lock', muted)
      setStatusMsg('All UV traces tagged! Now orient 3D Laser Yaw & Pitch to converge on sphere.')
    } else {
      playLabSfx('lock', muted)
      setStatusMsg(`Tagged "${target.label}"! ${remaining} trace cluster(s) remaining.`)
    }
  }

  const handleLockLaser = () => {
    if (!allTracesFound) {
      playLabSfx('error', muted)
      setStatusMsg('Sweep and tag all UV trace evidence clusters before locking the trajectory laser.')
      return
    }
    if (!laserAligned) {
      setMistakes((m) => m + 1)
      playLabSfx('error', muted)
      setStatusMsg('Laser vector misses origin sphere! Tune Azimuth Yaw° & Elevation Pitch°.')
      return
    }
    setLaserDone(true)
    playLabSfx('clear', muted)
    const score = Math.min(100, Math.max(74, 100 - mistakes * 6))
    setStatusMsg(`Level ${level} complete — UV luminol & 3D trajectory convergence verified!`)
    onComplete(level, score, `L${level}: Luminol + Laser · ${score}% Precision`)
  }

  const resetLevel = () => {
    setTraces(getLevelTraces(level))
    setNeedsLaser(level >= 2)
    setLaserDone(level === 1)
    setBeamYaw(-20)
    setBeamPitch(14)
    setMistakes(0)
    setStatusMsg(`Reset L${level} Darkroom bench. Sweep UV torch across exhibit clusters.`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-white/15 bg-[#050505] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="px-2 py-0.5 bg-white text-black font-mono text-[10px] tracking-[0.18em] uppercase font-semibold">
            LAB 06 · LEVEL 0{level}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/65">
            {LEVEL_NAMES[level]} · U.P. Police Academy &amp; SAECK Suite
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {([1, 2, 3] as LevelNumber[]).map((lvl) => {
            const isLocked = lvl > unlockedLevel
            const active = lvl === level
            return (
              <button
                key={lvl}
                type="button"
                disabled={isLocked}
                onClick={() => onSelectLevel(lvl)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? 'bg-white text-black border-white font-semibold'
                    : isLocked
                      ? 'border-white/10 text-white/25 cursor-not-allowed'
                      : 'border-white/20 text-white/70 hover:text-white hover:border-white cursor-pointer'
                }`}
              >
                {isLocked && <Lock size={10} />}
                <span>Lvl 0{lvl}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 border border-white/15 bg-[#020203] relative min-h-[300px] sm:min-h-[430px] overflow-hidden">
          <div
            ref={mountRef}
            className="w-full h-[300px] sm:h-[430px] touch-none cursor-crosshair"
          />
          <div className="pointer-events-none absolute top-4 left-4 right-4 flex justify-between text-[0.58rem] sm:text-[0.62rem] font-mono tracking-[0.18em] uppercase text-white/55">
            <span>3D UV-LUMINOL &amp; LASER DARKROOM</span>
            <span>MOVE CURSOR / FINGER TO SWEEP UV</span>
          </div>
        </div>

        <div className="lg:col-span-5 border border-white/15 bg-[#050505] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="font-mono text-[0.62rem] tracking-[0.22em] uppercase text-white/45">
                CRIME SCENE RECONSTRUCTION
              </p>
              <h2 className="font-serif italic text-2xl text-white">Luminol &amp; Trajectory</h2>
            </div>
            <Flashlight size={20} className="text-white/50" />
          </div>

          <p className="font-sans font-light text-xs sm:text-sm text-white/75 bg-black border border-white/10 p-3.5 leading-relaxed">
            {statusMsg}
          </p>

          <div className="grid grid-cols-2 gap-2">
            {traces.map((tr) => (
              <div
                key={tr.id}
                className={`border p-2.5 font-mono text-[10px] uppercase ${
                  tr.found
                    ? 'border-white bg-white text-black'
                    : activeLitId === tr.id
                      ? 'border-white/80 bg-white/10 text-white'
                      : 'border-white/15 bg-black text-white/55'
                }`}
              >
                <span className="block truncate">{tr.label}</span>
                <span className="opacity-75">
                  {tr.found ? 'TAGGED ✓' : activeLitId === tr.id ? 'CHARGING…' : 'DARK'}
                </span>
              </div>
            ))}
          </div>

          {!allTracesFound ? (
            <button
              type="button"
              onClick={handleTagLitTrace}
              className="w-full inline-flex items-center justify-center gap-2 bg-white text-black py-3.5 px-5 font-sans text-xs tracking-[0.18em] uppercase hover:bg-white/90"
            >
              <Crosshair size={14} />
              <span>Tag Lit UV Stain ({traces.filter((t) => t.found).length}/{traces.length})</span>
            </button>
          ) : needsLaser && !laserDone ? (
            <div className="space-y-4 border-t border-white/10 pt-4">
              <div className="space-y-2">
                <div className="flex justify-between font-mono text-xs uppercase text-white/70">
                  <span>Laser Azimuth (Yaw)</span>
                  <span className="text-white">{beamYaw}°</span>
                </div>
                <input
                  type="range"
                  min={-45}
                  max={85}
                  value={beamYaw}
                  onChange={(e) => setBeamYaw(parseInt(e.target.value, 10))}
                  className="w-full accent-white cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between font-mono text-xs uppercase text-white/70">
                  <span>Laser Elevation (Pitch)</span>
                  <span className="text-white">{beamPitch}°</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={50}
                  value={beamPitch}
                  onChange={(e) => setBeamPitch(parseInt(e.target.value, 10))}
                  className="w-full accent-white cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={handleLockLaser}
                className={`w-full py-3.5 px-5 font-sans text-xs tracking-[0.18em] uppercase transition-colors ${
                  laserAligned
                    ? 'bg-white text-black font-semibold'
                    : 'border border-white/40 text-white hover:bg-white hover:text-black'
                }`}
              >
                {laserAligned ? 'Convergence Ready · Lock Vector →' : 'Lock Trajectory Beam'}
              </button>
            </div>
          ) : null}

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={resetLevel}
              className="inline-flex items-center gap-2 border border-white/25 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/70 hover:border-white hover:text-white"
            >
              <RotateCw size={13} />
              <span>Reset Lvl 0{level}</span>
            </button>
            <span className="font-mono text-[10px] uppercase text-white/45">
              Faults: {mistakes}
            </span>
          </div>

          {levelComplete && (
            <div className="border border-white bg-black p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-white">
                <Sparkles size={16} />
                <span className="font-serif italic text-base">
                  Level 0{level} Cleared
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
                  onClick={onBackToHub}
                  className="bg-white text-black px-4 py-2 font-sans text-[0.68rem] tracking-[0.18em] uppercase"
                >
                  All 6 Labs Complete →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
