import { useState, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, Mesh, MeshStandardMaterial } from 'three'

interface Seat3DProps {
  kind: 'regular' | 'vip'
  position?: [number, number, number]
  seatId: string
  selected: boolean
  confirmed: boolean
  interactive: boolean
  onSelect: (id: string) => void
  visible?: boolean
  hideBack?: boolean
  hideArmrests?: boolean
}

export default function Seat3D({ kind, position = [0, 0, 0], seatId, selected, confirmed, interactive, onSelect, visible = true, hideBack, hideArmrests }: Seat3DProps) {
  const width = kind === 'vip' ? 0.7 : 0.5
  const baseColor = kind === 'vip' ? '#b8923a' : '#7a1f2b'
  const [hovered, setHovered] = useState(false)
  const groupRef = useRef<Group>(null)

  useFrame((state) => {
    if (groupRef.current && confirmed) {
      const targetY = 0.05 * Math.sin(state.clock.elapsedTime * 6)
      groupRef.current.position.y += (targetY - groupRef.current.position.y) * 0.1
      const seatMesh = groupRef.current.children[0] as Mesh
      if (seatMesh && seatMesh.material instanceof MeshStandardMaterial) {
        const mat = seatMesh.material
        mat.emissiveIntensity = 0.4 + 0.3 * Math.sin(state.clock.elapsedTime * 8)
      }
    }
  })

  const color = selected ? '#2e7d32' : hovered ? '#ffffff' : baseColor
  const emissiveColor = selected ? '#2e7d32' : hovered ? '#ffffff' : '#000000'
  const emissiveIntensity = selected ? 0.4 : hovered ? 0.3 : 0

  const seatMat = (emissive: string, intensity: number) => (
    <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={intensity} roughness={0.7} metalness={0.1} />
  )

  const pointerProps = interactive ? {
    onPointerOver: (e: any) => {
      e.stopPropagation()
      setHovered(true)
      document.body.style.cursor = 'pointer'
    },
    onPointerOut: () => {
      setHovered(false)
      document.body.style.cursor = 'default'
    },
    onPointerLeave: () => {
      setHovered(false)
      document.body.style.cursor = 'default'
    },
    onClick: () => onSelect(seatId),
  } : {}

  const backVisible = visible && !hideBack && !selected
  const armVisible = visible && !hideArmrests && !selected

  return (
    <group ref={groupRef} position={position} visible={visible}>
      <mesh
        position={[0, 0.45, 0]}
        {...pointerProps}
      >
        <boxGeometry args={[width, 0.1, 0.5]} />
        {seatMat(emissiveColor, emissiveIntensity)}
      </mesh>
      <mesh position={[0, 0.9, 0.3]} rotation={[0, 0, 0]} visible={backVisible}>
        <boxGeometry args={[width, 0.9, 0.1]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh position={[-width / 2 - 0.03, 0.5, 0]} visible={armVisible}>
        <boxGeometry args={[0.06, 0.08, 0.5]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />
      </mesh>
      <mesh position={[width / 2 + 0.03, 0.5, 0]} visible={armVisible}>
        <boxGeometry args={[0.06, 0.08, 0.5]} />
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.1} />
      </mesh>
    </group>
  )
}
