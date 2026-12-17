import { useMemo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { generateHallSeats } from '../../data/hallConfig'

const ROW_DEPTH = 1.25
const ROW_FRONT_START = 6.2
const rowStepY = 0.30
const BADGE_SIZE = 0.32
const badgeCanvasSize = 128

function createRowBadgeTexture(rowNumber, isVip) {
  const canvas = document.createElement('canvas')
  canvas.width = badgeCanvasSize
  canvas.height = badgeCanvasSize
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, badgeCanvasSize, badgeCanvasSize)

  const cx = badgeCanvasSize / 2
  const cy = badgeCanvasSize / 2
  const radius = 56
  const borderWidth = 2.5

  ctx.shadowColor = 'rgba(0,0,0,0)'
  ctx.fillStyle = 'rgba(9, 9, 11, 0.62)'
  ctx.beginPath()
  ctx.roundRect(0, 0, badgeCanvasSize, badgeCanvasSize, radius)
  ctx.fill()

  const borderColor = isVip ? '#fb7185' : '#f59e0b'
  ctx.shadowColor = borderColor
  ctx.shadowBlur = 14
  ctx.strokeStyle = borderColor
  ctx.lineWidth = borderWidth
  ctx.beginPath()
  ctx.roundRect(borderWidth / 2, borderWidth / 2, badgeCanvasSize - borderWidth, badgeCanvasSize - borderWidth, radius - borderWidth / 2)
  ctx.stroke()

  ctx.shadowColor = borderColor
  ctx.shadowBlur = 12
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const fontSize = badgeCanvasSize * 0.50
  ctx.font = `bold ${fontSize}px system-ui, -apple-system, sans-serif`
  ctx.fillText(rowNumber.toString(), cx, cy)

  ctx.shadowBlur = 0
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function HallArchitecture() {
  const seats = useMemo(() => generateHallSeats(), [])
  const badgesRef = useRef([])

  useEffect(() => {
    return () => {
      badgesRef.current.forEach((tex) => {
        if (tex && typeof tex === 'object' && tex.dispose) {
          tex.dispose()
        }
      })
      badgesRef.current = []
    }
  }, [])

  const rowData = [
    { row: 1, count: 26, width: 0.58, pitch: 1.10 },
    { row: 2, count: 26, width: 0.58, pitch: 1.10 },
    { row: 3, count: 26, width: 0.58, pitch: 1.10 },
    { row: 4, count: 26, width: 0.58, pitch: 1.10 },
    { row: 5, count: 17, type: 'vip', price: 4500, width: 0.88, pitch: 1.50 },
    { row: 6, count: 26, width: 0.58, pitch: 1.10 },
    { row: 7, count: 26, width: 0.58, pitch: 1.10 },
    { row: 8, count: 26, width: 0.58, pitch: 1.10 },
    { row: 9, count: 26, width: 0.58, pitch: 1.10 },
    { row: 10, count: 30, width: 0.58, pitch: 1.10 },
  ]

  const totalWidth = 14.5
  const yTop10 = (10 - 1) * rowStepY
  const zEnd10 = ROW_FRONT_START + 10 * ROW_DEPTH
  const backEdgeZ = zEnd10

  const steps = rowData.map((r) => {
    const zStart = ROW_FRONT_START + (r.row - 1) * ROW_DEPTH
    const zEnd = zStart + ROW_DEPTH
    const depth = zEnd - zStart
    const yTop = (r.row - 1) * rowStepY
    const w = totalWidth + 4
    return {
      row: r.row,
      zStart,
      zEnd,
      depth,
      yTop,
      w,
    }
  })

  const badgeTextures = useMemo(() => {
    const arr = []
    for (let r = 1; r <= 10; r++) {
      const isVip = r === 5
      const tex = createRowBadgeTexture(r, isVip)
      arr.push(tex)
    }
    return arr
  }, [])

  useEffect(() => {
    return () => {
      badgeTextures.forEach((tex) => {
        if (tex && typeof tex === 'object' && tex.dispose) {
          tex.dispose()
        }
      })
    }
  }, [badgeTextures])

  const barrierZ = ROW_FRONT_START + 4 * ROW_DEPTH + 0.05
  const barrierY = 1.625

  const raycastNone = { raycast: () => null }

  return (
    <group>
      {/* Floor — ends exactly at back wall */}
      <mesh {...raycastNone} position={[0, -0.18, backEdgeZ / 2]} receiveShadow>
        <boxGeometry args={[20, 0.2, backEdgeZ + 0.25]} />
        <meshStandardMaterial color="#27272a" roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Steps — no gaps, zStart to zEnd */}
      {steps.map((s) => {
        if (s.depth <= 0) return null
        const height = Math.max(0.02, s.yTop - s.yBot)
        const yCenter = s.yBot + height / 2
        const zCenter = (s.zStart + s.zEnd) / 2
        return (
          <mesh
            key={s.row}
            {...raycastNone}
            position={[0, yCenter, zCenter]}
            receiveShadow
            castShadow
          >
            <boxGeometry args={[s.w, height, s.depth]} />
            <meshStandardMaterial color="#27272a" roughness={0.95} metalness={0.02} />
          </mesh>
        )
      })}

      {/* Back wall behind row 10 — tight against row 10 */}
      <mesh
        {...raycastNone}
        position={[0, (-0.08 + (yTop10 + 0.45 - (-0.08))) / 2, backEdgeZ + 0.125]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[totalWidth + 4, yTop10 + 0.45 + 0.08, 0.25]} />
        <meshStandardMaterial color="#27272a" roughness={0.95} metalness={0.02} />
      </mesh>

      {/* Glowing row number badges on both side stairs */}
      {rowData.map((r) => {
        const index = r.row - 1
        const tex = badgeTextures[index]
        const yTop = (r.row - 1) * rowStepY
        const badgeY = yTop === 0 ? 0.14 : yTop - 0.16
        const zStart = ROW_FRONT_START + (r.row - 1) * ROW_DEPTH
        const zBadge = zStart - 0.015
        return [
          <mesh
            key={`badge-left-${r.row}`}
            {...raycastNone}
            position={[ -totalWidth / 2 - 0.5 - BADGE_SIZE / 2, badgeY, zBadge ]}
            rotation={[0, Math.PI, 0]}
          >
            <planeGeometry args={[BADGE_SIZE, BADGE_SIZE]} />
            <meshBasicMaterial map={tex} transparent toneMapped={false} side={THREE.DoubleSide} />
          </mesh>,
          <mesh
            key={`badge-right-${r.row}`}
            {...raycastNone}
            position={[totalWidth / 2 + 0.5 + BADGE_SIZE / 2, badgeY, zBadge ]}
            rotation={[0, Math.PI, 0]}
          >
            <planeGeometry args={[BADGE_SIZE, BADGE_SIZE]} />
            <meshBasicMaterial map={tex} transparent toneMapped={false} side={THREE.DoubleSide} />
          </mesh>,
        ]
      })}

      {/* Glass barrier panels before row 5 */}
      {Array.from({ length: 20 }).map((_, i) => {
        const x = -totalWidth / 2 - 1 + (i + 0.5) * ((totalWidth + 2) / 20)
        return (
          <mesh
            key={`glass-${i}`}
            {...raycastNone}
            position={[x, barrierY, barrierZ]}
            receiveShadow
          >
            <boxGeometry args={[0.12, 0.85, 0.02]} />
            <meshStandardMaterial color="#8ab4f8" roughness={0.05} metalness={0.1} transparent opacity={0.25} side={THREE.DoubleSide} />
          </mesh>
        )
      })}

      {/* Metal rail */}
      <mesh {...raycastNone} position={[0, barrierY, barrierZ]} receiveShadow>
        <boxGeometry args={[18.5, 0.02, 0.04]} />
        <meshStandardMaterial color="#9aa0a6" roughness={0.3} metalness={0.9} />
      </mesh>

      {/* Vertical posts */}
      {Array.from({ length: 8 }).map((_, i) => {
        const x = -totalWidth / 2 - 1 + (i + 0.5) * ((totalWidth + 2) / 8)
        return (
          <mesh
            key={`post-${i}`}
            {...raycastNone}
            position={[x, barrierY, barrierZ]}
            receiveShadow
          >
            <boxGeometry args={[0.03, 0.85, 0.03]} />
            <meshStandardMaterial color="#9aa0a6" roughness={0.3} metalness={0.9} />
          </mesh>
        )
      })}

      {/* Side stairs left and right — tight against rows */}
      {[[-1, 'left'], [1, 'right']].map(([side, label]) => {
        const stairX = side * (totalWidth / 2 + 0.5)
        const stepsList = []
        for (let r = 1; r <= 10; r++) {
          const zStart = ROW_FRONT_START + (r - 1) * ROW_DEPTH
          const zEnd = zStart + ROW_DEPTH
          const depth = zEnd - zStart
          const yTop = (r - 1) * rowStepY
          const yBot = -0.08
          if (depth <= 0) continue
          const height = Math.max(0.02, yTop - yBot)
          const yCenter = yBot + height / 2
          const zCenter = (zStart + zEnd) / 2
          stepsList.push(
            <mesh
              key={`stair-${label}-${r}`}
              {...raycastNone}
              position={[stairX, yCenter, zCenter]}
              receiveShadow
            >
              <boxGeometry args={[0.8, height, depth]} />
              <meshStandardMaterial color="#3f3f46" roughness={0.95} metalness={0.02} />
            </mesh>,
          )
        }
        return <group key={label}>{stepsList}</group>
      })}
    </group>
  )
}
