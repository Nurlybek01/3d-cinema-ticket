export default function Screen() {
  return (
    <mesh position={[0, 2, -6]} rotation={[-0.08, 0, 0]}>
      <boxGeometry args={[8, 4, 0.08]} />
      <meshStandardMaterial color="#e8e8e8" emissive="#ffffff" emissiveIntensity={0.3} />
    </mesh>
  )
}
