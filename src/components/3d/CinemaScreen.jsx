import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { HALL_DIMENSIONS } from '../../data/hallConfig'

export function CinemaScreen() {
  const { canvas, ctx } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 1024
    const ctx = canvas.getContext('2d')
    return { canvas, ctx }
  }, [])

  const texture = useMemo(() => new THREE.CanvasTexture(canvas), [canvas])

  useFrame(() => {
    const t = Date.now() / 1000
    const w = canvas.width
    const h = canvas.height

    const cx1 = w * 0.5 + Math.sin(t * 0.6) * w * 0.35
    const cy1 = h * 0.5 + Math.cos(t * 0.4) * h * 0.2
    const cx2 = w * 0.5 + Math.sin(t * 0.7 + 1.2) * w * 0.3
    const cy2 = h * 0.5 + Math.cos(t * 0.5 + 0.8) * h * 0.25

    const grad1 = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, w * 0.6)
    grad1.addColorStop(0, '#ffd966')
    grad1.addColorStop(0.4, '#ff8a3d')
    grad1.addColorStop(1, 'rgba(255,60,60,0)')
    ctx.fillStyle = grad1
    ctx.fillRect(0, 0, w, h)

    const grad2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, w * 0.5)
    grad2.addColorStop(0, '#9b6dff')
    grad2.addColorStop(0.5, '#4a9eff')
    grad2.addColorStop(1, 'rgba(10,40,80,0)')
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = grad2
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'

    const lineY = h * 0.5 + Math.sin(t * 0.5) * h * 0.08
    const grad3 = ctx.createLinearGradient(0, lineY, w, lineY)
    grad3.addColorStop(0, 'rgba(255,255,255,0)')
    grad3.addColorStop(0.5, 'rgba(255,255,255,0.15)')
    grad3.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = grad3
    ctx.fillRect(0, lineY - 4, w, 8)

    ctx.fillStyle = 'rgba(10,10,15,0.55)'
    ctx.fillRect(0, h - 60, w, 60)
    ctx.fillStyle = '#ffffff'
    ctx.font = '600 28px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('NOW SHOWING', w * 0.5, h - 30)

    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.35, w * 0.5, h * 0.5, w * 0.75)
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, 'rgba(0,0,0,0.55)')
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, w, h)

    const aspectW = w
    const aspectH = w / 2.39
    const frameY = (h - aspectH) / 2
    ctx.strokeStyle = 'rgba(255,255,255,0.40)'
    ctx.lineWidth = 2
    ctx.strokeRect(4, frameY + 4, aspectW - 8, aspectH - 8)

    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    ctx.font = '600 22px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('IMAX LASER PROJECTION', w * 0.5, h * 0.5)

    texture.needsUpdate = true
  })

  const { screen } = HALL_DIMENSIONS
  const width = screen.width
  const height = screen.height
  const bottomY = screen.bottomY
  const curveDepth = screen.curveDepth

  // Horizontal curvature: bulge along X. Plane width is X, height is Y.
  // For chord along X (width of screen), chord = width, sagitta = curveDepth.
  const chordX = width
  const radiusX = (chordX * chordX) / (8 * curveDepth) + curveDepth / 2
  const halfThetaX = Math.asin(chordX / (2 * radiusX))
  const thetaLengthX = 2 * halfThetaX

  const segW = 64
  const segH = 32
  const geo2 = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, height, segW, segH)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      // displace Z based on X: edges at Z=0, center at Z = -curveDepth (inward, toward -Z)
      // Circle center at (0,0, zc) with zc = radiusX - curveDepth (since radiusX is large)
      const zc = radiusX - curveDepth
      const z = zc - Math.sqrt(radiusX * radiusX - x * x)
      pos.setZ(i, -z)
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
    return g
  }, [width, height, segW, segH, radiusX, curveDepth])

  return (
    <group>
      {/* Тёплый отражённый свет от экрана на зал */}
      <pointLight
        position={[0, 4.5, 2.5]}
        intensity={25}
        distance={22}
        color="#fb923c"
        decay={1.2}
        castShadow={false}
      />

      {/* Мягкий безотражательный свет экрана */}
      <pointLight
        position={[0, 4.5, 0.5]}
        intensity={12}
        distance={18}
        color="#e0e7ff"
        decay={1.5}
        castShadow={false}
      />

      {/* Изогнутый экран */}
      <mesh geometry={geo2} position={[0, bottomY + height / 2, 0]}>
        <primitive object={texture} attach="map" />
        <meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
