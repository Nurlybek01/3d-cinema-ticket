import { Canvas } from '@react-three/fiber'
import { useRef, useEffect } from 'react'
import { OrbitControls, Stage } from '@react-three/drei'
import { ACESFilmicToneMapping } from 'three'
import SeatRows from '../components/SeatRows'
import Screen from '../components/Screen'
import Room from '../components/Room'
import CameraRig from './CameraRig'

interface HallSceneProps {
  selectedSeat: string | null
  onSelect: (id: string) => void
  confirmed: boolean
  interactive: boolean
  mode: 'intro' | 'selecting'
  seatPosition: [number, number, number]
  rows: number
  seatsPerRow: number
}

export default function HallScene({
  selectedSeat,
  onSelect,
  confirmed,
  interactive,
  mode,
  seatPosition,
  rows,
  seatsPerRow,
}: HallSceneProps) {
  const controlsRef = useRef<any>(null)

  useEffect(() => {
    const c = controlsRef.current
    if (!c) return

    c.target.set(0, 1, -1)
    c.minDistance = 10
    c.maxDistance = 40
    c.maxPolarAngle = 1.2
    c.enabled = false
    c.enableZoom = false
    c.enablePan = false
    c.autoRotate = false
    c.autoRotateSpeed = 0.3

    c.update()
  }, [])

  useEffect(() => {
    const c = controlsRef.current
    if (!c) return

    const isViewing = selectedSeat !== null
    const modeActive = mode === 'selecting'
    const orbitActive = modeActive && selectedSeat === null

    c.enabled = orbitActive
    c.enableZoom = orbitActive
    c.autoRotate = !orbitActive && !isViewing
    c.autoRotateSpeed = 0.3
  }, [mode, selectedSeat])

  return (
    <Canvas
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 0 }}
      camera={{ position: [0, 7, 11], fov: 45, near: 0.05 }}
      gl={{ antialias: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
      onPointerDown={(e: any) => { if (!interactive) e.stopPropagation() }}
      onPointerOver={(e: any) => { if (!interactive) e.stopPropagation() }}
    >
      <color attach="background" args={['#0a0a0f']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} intensity={0.6} />
      <pointLight position={[0, 2, -5]} color="#cfd8ff" intensity={0.8} distance={14} />
      <CameraRig controlsRef={controlsRef} interactive={interactive} selectedSeat={selectedSeat} onSelect={onSelect} mode={mode} seatPosition={seatPosition} />
      <Stage>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[30, 40]} />
          <meshStandardMaterial color="#2a2a32" roughness={0.92} metalness={0} envMapIntensity={0.2} polygonOffset={true} polygonOffsetFactor={1} polygonOffsetUnits={1} />
        </mesh>
        <Screen />
        <Room />
        <SeatRows rows={rows} seatsPerRow={seatsPerRow} selectedSeat={selectedSeat} onSelect={onSelect} confirmed={confirmed} interactive={interactive || (selectedSeat !== null)} />
        <mesh position={[0, 0, 0]} visible={false}>
          <boxGeometry args={[0, 0, 0]} />
        </mesh>
      </Stage>
      <OrbitControls
        ref={controlsRef}
        maxPolarAngle={1.2}
        minDistance={10}
        maxDistance={40}
        enablePan={false}
        target={[0, 1, -1]}
        enabled={false}
      />
    </Canvas>
  )
}
