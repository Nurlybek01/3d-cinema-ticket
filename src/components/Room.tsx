export default function Room() {
  const halfFloorWidth = 6
  const halfFloorDepth = 7
  const wallHeight = 4.8
  const wallThick = 0.2

  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[halfFloorWidth * 2, 0.01, halfFloorDepth * 2]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.92} metalness={0} envMapIntensity={0.2} />
      </mesh>

      <mesh position={[0, wallHeight / 2, -7]}>
        <boxGeometry args={[halfFloorWidth * 2, wallHeight, wallThick]} />
        <meshStandardMaterial color="#2a2020" />
      </mesh>

      <ambientLight intensity={0.3} />
    </group>
  )
}
