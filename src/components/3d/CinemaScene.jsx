import { Canvas } from '@react-three/fiber'
import { CinemaScreen } from './CinemaScreen'
import { HallArchitecture } from './HallArchitecture'
import { CinemaSeats } from './CinemaSeats'
import { CameraRig } from './CameraRig'
import { useRef, useEffect, useState } from 'react'
import * as THREE from 'three'

export function CinemaScene({ seats, selectedSeat, viewMode, onSeatSelect, onEscape }) {
  const cameraRef = useRef()
  const ambientRef = useRef()
  const hemiRef = useRef()
  const dirRef = useRef()
  const pointRef = useRef()

  const [dimmed, setDimmed] = useState(viewMode === 'pov')

  useEffect(() => {
    const targetDim = viewMode === 'pov'
    if (targetDim === dimmed) return
    setDimmed(targetDim)
  }, [viewMode])

  useEffect(() => {
    if (!ambientRef.current || !hemiRef.current) return
    const targetAmbient = dimmed ? 0.4 * 1.8 : 1.8
    const targetHemi = dimmed ? 0.4 * 1.6 : 1.6
    ambientRef.current.intensity = targetAmbient
    hemiRef.current.intensity = targetHemi
  }, [dimmed])

  const [dirIntensity, setDirIntensity] = useState(2.0)
  const [pointIntensity, setPointIntensity] = useState(40)

  useEffect(() => {
    if (dimmed) {
      setDirIntensity(3.2)
      setPointIntensity(80)
    } else {
      setDirIntensity(2.0)
      setPointIntensity(40)
    }
  }, [dimmed])

  return (
    <Canvas
      ref={cameraRef}
      style={{ width: '100%', height: '100%' }}
      camera={{
        position: [13, 12, 23],
        fov: 50,
        near: 0.1,
        far: 100,
      }}
      background="#111827"
      shadows
      dpr={[1, 2]}
    >
      <color attach="background" args={['#111827']} />

      <ambientLight ref={ambientRef} intensity={1.8} />
      <hemisphereLight ref={hemiRef} args={['#f8fafc', '#334155', 1.6]} />
      <directionalLight
        ref={dirRef}
        position={[12, 25, 18]}
        intensity={2.0}
        color="#ffe9c2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={80}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
      />
      <pointLight
        ref={pointRef}
        position={[0, 8, 12]}
        intensity={40}
        distance={35}
        color="#e0e7ff"
        decay={1.5}
      />

      <CinemaScreen />
      <HallArchitecture />
      <CinemaSeats seats={seats} selectedSeatId={selectedSeat?.id ?? null} onSeatSelect={onSeatSelect} />

      <CameraRig viewMode={viewMode} selectedSeat={selectedSeat} onEscape={onEscape} />
    </Canvas>
  )
}
