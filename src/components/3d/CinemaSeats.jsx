import { useMemo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { generateHallSeats } from '../../data/hallConfig'

const STD_WIDTH = 0.56
const VIP_WIDTH = 0.82
const ARMREST_GAP = 0.04

// geometry builders return ready-to-use geometries (no merge)
function makeSeatGeometry(width) {
  if (width === VIP_WIDTH) {
    return new RoundedBoxGeometry(width * 0.84, 0.16, 0.54, 4, 0.05)
  }
  return new RoundedBoxGeometry(width * 0.82, 0.14, 0.48, 4, 0.045)
}

function makeBackGeometry(width, isVip) {
  if (isVip) {
    return new RoundedBoxGeometry(width * 0.82, 0.78, 0.16, 4, 0.05)
  }
  return new RoundedBoxGeometry(width * 0.80, 0.64, 0.13, 4, 0.045)
}

function makeHeadrestGeometry(width) {
  if (width === VIP_WIDTH) {
    return new RoundedBoxGeometry(width * 0.62, 0.17, 0.15, 3, 0.045)
  }
  return new RoundedBoxGeometry(width * 0.56, 0.15, 0.14, 3, 0.04)
}

function makeArmrestGeometry(width) {
  if (width === VIP_WIDTH) {
    return new RoundedBoxGeometry(0.10, 0.09, 0.48, 3, 0.025)
  }
  return new RoundedBoxGeometry(0.07, 0.07, 0.42, 2, 0.02)
}

function makePedestalGeometry(width) {
  if (width === VIP_WIDTH) {
    return new THREE.BoxGeometry(0.24, 0.28, 0.26)
  }
  return new THREE.BoxGeometry(0.16, 0.28, 0.22)
}

const STATUS_COLORS = {
  occupied: new THREE.Color('#3f3f46'),
  selected: new THREE.Color('#f59e0b'),
  hovered: new THREE.Color('#fbbf24'),
  vip: new THREE.Color('#e11d48'),
  standard: new THREE.Color('#10b981'),
}

function buildGroup(seats, width, seatGeo, backGeo, headrestGeo, armrestGeo, pedestalGeo) {
  return {
    seats,
    width,
    count: seats.length,
    seatGeo,
    backGeo,
    headrestGeo,
    armrestGeo,
    pedestalGeo,
  }
}

function makeObject3DFromSeat(seat, width, isVip, seatsArr) {
  const [x, y, z] = seat.position
  const seatObj = new THREE.Object3D()
  seatObj.position.set(x, y + 0.28, z)
  seatObj.rotation.set(-0.06, 0, 0)
  seatObj.updateMatrix()

  const backObj = new THREE.Object3D()
  backObj.position.set(x, y + 0.62, z + 0.20)
  backObj.rotation.set(0.20, 0, 0)
  backObj.updateMatrix()

  const headrestObj = new THREE.Object3D()
  const headY = isVip ? y + 1.01 : y + 0.94
  headrestObj.position.set(x, headY, z + 0.25)
  headrestObj.rotation.set(0.16, 0, 0)
  headrestObj.updateMatrix()

  const armrestObjsL = []
  const armrestObjsR = []
  const pedestalObj = new THREE.Object3D()
  pedestalObj.position.set(x, y + 0.14, z + 0.04)
  pedestalObj.updateMatrix()

  for (let i = 0; i < seatsArr.length; i++) {
    const s = seatsArr[i]
    const [sx, sy, sz] = s.position
    const sw = s.type === 'vip' ? VIP_WIDTH : STD_WIDTH
    const armOffset = s.type === 'vip' ? sw * 0.45 : sw * 0.43
    const leftArm = new THREE.Object3D()
    leftArm.position.set(sx - armOffset, sy + 0.44, sz + 0.02)
    leftArm.updateMatrix()
    armrestObjsL.push(leftArm)

    const rightArm = new THREE.Object3D()
    rightArm.position.set(sx + armOffset, sy + 0.44, sz + 0.02)
    rightArm.updateMatrix()
    armrestObjsR.push(rightArm)
  }

  return {
    seatObj,
    backObj,
    headrestObj,
    armrestObjsL,
    armrestObjsR,
    pedestalObj,
  }
}

function InstanceGroup({
  seats,
  width,
  seatGeo,
  backGeo,
  headrestGeo,
  armrestGeo,
  pedestalGeo,
  material,
  frameMaterial,
  onSelect,
  selectedId,
  hoveredId,
  groupKey,
}) {
  const seatRef = useRef()
  const backRef = useRef()
  const headrestRef = useRef()
  const armrestLeftRef = useRef()
  const armrestRightRef = useRef()
  const pedestalRef = useRef()

  const seatMatricesRef = useRef(new Float32Array(seats.length * 16))
  const backMatricesRef = useRef(new Float32Array(seats.length * 16))
  const headrestMatricesRef = useRef(new Float32Array(seats.length * 16))
  const armrestLeftMatricesRef = useRef(new Float32Array(seats.length * 16))
  const armrestRightMatricesRef = useRef(new Float32Array(seats.length * 16))
  const pedestalMatricesRef = useRef(new Float32Array(seats.length * 16))

  useLayoutEffect(() => {
    const isVip = seats[0] && seats[0].type === 'vip'
    const objs = []
    for (let i = 0; i < seats.length; i++) {
      objs.push(makeObject3DFromSeat(seats[i], width, isVip, seats))
    }

    const seatMesh = seatRef.current
    const backMesh = backRef.current
    const headrestMesh = headrestRef.current
    const armrestLeftMesh = armrestLeftRef.current
    const armrestRightMesh = armrestRightRef.current
    const pedestalMesh = pedestalRef.current

    if (!seatMesh || !backMesh || !headrestMesh || !armrestLeftMesh || !armrestRightMesh || !pedestalMesh) return

    const seatMatrix = new THREE.Matrix4()
    const backMatrix = new THREE.Matrix4()
    const headrestMatrix = new THREE.Matrix4()
    const armrestLeftMatrix = new THREE.Matrix4()
    const armrestRightMatrix = new THREE.Matrix4()
    const pedestalMatrix = new THREE.Matrix4()

    const seatArray = new Float32Array(seats.length * 16)
    const backArray = new Float32Array(seats.length * 16)
    const headrestArray = new Float32Array(seats.length * 16)
    const armrestLeftArray = new Float32Array(seats.length * 16)
    const armrestRightArray = new Float32Array(seats.length * 16)
    const pedestalArray = new Float32Array(seats.length * 16)

    for (let i = 0; i < seats.length; i++) {
      const { seatObj, backObj, headrestObj, armrestObjsL, armrestObjsR, pedestalObj } = objs[i]
      seatMatrix.compose(seatObj.position, seatObj.quaternion, seatObj.scale)
      seatMatrix.toArray(seatArray, i * 16)
      backMatrix.compose(backObj.position, backObj.quaternion, backObj.scale)
      backMatrix.toArray(backArray, i * 16)
      headrestMatrix.compose(headrestObj.position, headrestObj.quaternion, headrestObj.scale)
      headrestMatrix.toArray(headrestArray, i * 16)
      const leftArm = armrestObjsL[i]
      armrestLeftMatrix.compose(leftArm.position, leftArm.quaternion, leftArm.scale)
      armrestLeftMatrix.toArray(armrestLeftArray, i * 16)
      const rightArm = armrestObjsR[i]
      armrestRightMatrix.compose(rightArm.position, rightArm.quaternion, rightArm.scale)
      armrestRightMatrix.toArray(armrestRightArray, i * 16)
      pedestalMatrix.compose(pedestalObj.position, pedestalObj.quaternion, pedestalObj.scale)
      pedestalMatrix.toArray(pedestalArray, i * 16)
    }

    seatMesh.instanceMatrix.set(seatArray)
    backMesh.instanceMatrix.set(backArray)
    headrestMesh.instanceMatrix.set(headrestArray)
    armrestLeftMesh.instanceMatrix.set(armrestLeftArray)
    armrestRightMesh.instanceMatrix.set(armrestRightArray)
    pedestalMesh.instanceMatrix.set(pedestalArray)

    seatMesh.instanceMatrix.needsUpdate = true
    backMesh.instanceMatrix.needsUpdate = true
    headrestMesh.instanceMatrix.needsUpdate = true
    armrestLeftMesh.instanceMatrix.needsUpdate = true
    armrestRightMesh.instanceMatrix.needsUpdate = true
    pedestalMesh.instanceMatrix.needsUpdate = true

    seatMesh.computeBoundingSphere()
    backMesh.computeBoundingSphere()
    headrestMesh.computeBoundingSphere()
    armrestLeftMesh.computeBoundingSphere()
    armrestRightMesh.computeBoundingSphere()
    pedestalMesh.computeBoundingSphere()
  }, [seats, width, seatGeo, backGeo, headrestGeo, armrestGeo, pedestalGeo])

  useLayoutEffect(() => {
    const seatMesh = seatRef.current
    const backMesh = backRef.current
    const headrestMesh = headrestRef.current
    const color = new THREE.Color()

    const baseColor = (s) => {
      if (s.status === 'occupied') return STATUS_COLORS.occupied
      if (s.id === selectedId) return STATUS_COLORS.selected
      if (s.id === hoveredId) return STATUS_COLORS.hovered
      return s.type === 'vip' ? STATUS_COLORS.vip : STATUS_COLORS.standard
    }

    if (seatMesh) {
      for (let i = 0; i < seats.length; i++) {
        const s = seats[i]
        seatMesh.setColorAt(i, baseColor(s))
      }
      if (seatMesh.instanceColor) seatMesh.instanceColor.needsUpdate = true
    }

    if (backMesh) {
      for (let i = 0; i < seats.length; i++) {
        const s = seats[i]
        backMesh.setColorAt(i, baseColor(s))
      }
      if (backMesh.instanceColor) backMesh.instanceColor.needsUpdate = true
    }

    if (headrestMesh) {
      for (let i = 0; i < seats.length; i++) {
        const s = seats[i]
        const c = baseColor(s)
        const darker = c.clone().multiplyScalar(0.82)
        headrestMesh.setColorAt(i, darker)
      }
      if (headrestMesh.instanceColor) headrestMesh.instanceColor.needsUpdate = true
    }
  }, [selectedId, hoveredId, seats])

  const handlePointerMove = (e, seatsArr) => {
    e.stopPropagation()
    const id = e.instanceId
    if (id === undefined) return
    const s = seatsArr[id]
    if (s) onSelect && onSelect('hover', s)
  }

  const handlePointerOut = () => {
    e.stopPropagation()
    onSelect && onSelect('hover', null)
  }

  const handleClick = (e, seatsArr) => {
    e.stopPropagation()
    if (e.instanceId === undefined) {
      console.log('Seat clicked: instanceId undefined (click not on an instance)')
      return
    }
    const seat = seatsArr[e.instanceId]
    console.log('Seat clicked: seat =', seat)
    if (seat && seat.status === 'available') {
      onSelect && onSelect('click', seat)
    } else if (!seat) {
      console.log('Seat clicked: seat not found for instanceId', e.instanceId)
    } else {
      console.log('Seat clicked: seat status =', seat.status, '(not available)')
    }
  }

  return (
    <group key={groupKey}>
      <instancedMesh
        ref={seatRef}
        args={[seatGeo, material, seats.length]}
        onPointerMove={(e) => handlePointerMove(e, seats)}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, seats)}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={backRef}
        args={[backGeo, material, seats.length]}
        onPointerMove={(e) => handlePointerMove(e, seats)}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, seats)}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={headrestRef}
        args={[headrestGeo, material, seats.length]}
        onPointerMove={(e) => handlePointerMove(e, seats)}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, seats)}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={armrestLeftRef}
        args={[armrestGeo, frameMaterial, seats.length]}
        onPointerMove={(e) => handlePointerMove(e, seats)}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, seats)}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={armrestRightRef}
        args={[armrestGeo, frameMaterial, seats.length]}
        onPointerMove={(e) => handlePointerMove(e, seats)}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, seats)}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={pedestalRef}
        args={[pedestalGeo, frameMaterial, seats.length]}
        onPointerMove={(e) => handlePointerMove(e, seats)}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, seats)}
        castShadow
      />
    </group>
  )
}

export function CinemaSeats({ selectedSeatId: externalSelectedSeatId, onSeatSelect }) {
  const { lang, t } = useLanguage()
  const locale = lang === 'ru' ? 'ru-RU' : 'en-US'

  const seats = useMemo(() => {
    const data = generateHallSeats()
    if (process.env.NODE_ENV !== 'production') {
      console.log('[CinemaSeats] seats count =', data.length, 'first seat position =', data[0]?.position)
    }
    return data
  }, [])

  const standardSeats = useMemo(() => seats.filter((s) => s.type === 'standard'), [seats])
  const vipSeats = useMemo(() => seats.filter((s) => s.type === 'vip'), [seats])

  const standardSeatGeo = useMemo(() => makeSeatGeometry(STD_WIDTH), [STD_WIDTH])
  const standardBackGeo = useMemo(() => makeBackGeometry(STD_WIDTH, false), [STD_WIDTH])
  const standardHeadrestGeo = useMemo(() => makeHeadrestGeometry(STD_WIDTH), [STD_WIDTH])
  const standardArmrestGeo = useMemo(() => makeArmrestGeometry(STD_WIDTH), [STD_WIDTH])
  const standardPedestalGeo = useMemo(() => makePedestalGeometry(STD_WIDTH), [STD_WIDTH])
  const standardGroup = useMemo(() =>
    buildGroup(standardSeats, STD_WIDTH, standardSeatGeo, standardBackGeo, standardHeadrestGeo, standardArmrestGeo, standardPedestalGeo),
    [standardSeats, STD_WIDTH, standardSeatGeo, standardBackGeo, standardHeadrestGeo, standardArmrestGeo, standardPedestalGeo],
  )

  const vipSeatGeo = useMemo(() => makeSeatGeometry(VIP_WIDTH), [VIP_WIDTH])
  const vipBackGeo = useMemo(() => makeBackGeometry(VIP_WIDTH, true), [VIP_WIDTH])
  const vipHeadrestGeo = useMemo(() => makeHeadrestGeometry(VIP_WIDTH), [VIP_WIDTH])
  const vipArmrestGeo = useMemo(() => makeArmrestGeometry(VIP_WIDTH), [VIP_WIDTH])
  const vipPedestalGeo = useMemo(() => makePedestalGeometry(VIP_WIDTH), [VIP_WIDTH])
  const vipGroup = useMemo(() =>
    buildGroup(vipSeats, VIP_WIDTH, vipSeatGeo, vipBackGeo, vipHeadrestGeo, vipArmrestGeo, vipPedestalGeo),
    [vipSeats, VIP_WIDTH, vipSeatGeo, vipBackGeo, vipHeadrestGeo, vipArmrestGeo, vipPedestalGeo],
  )

  const [hoveredSeat, setHoveredSeat] = useState(null)
  const selectedSeatId = externalSelectedSeatId

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.82,
      metalness: 0.08,
      toneMapped: false,
    })
  }, [])

  const frameMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#18181b',
      roughness: 0.65,
      metalness: 0.25,
      toneMapped: false,
    })
  }, [])

  const handleSelect = (action, seat) => {
    if (action === 'hover') {
      setHoveredSeat(seat)
    } else if (action === 'click') {
      onSeatSelect && onSeatSelect(seat)
    }
  }

  useEffect(() => {
    document.body.style.cursor = hoveredSeat
      ? (hoveredSeat.status === 'available' ? 'pointer' : 'not-allowed')
      : 'auto'
    return () => { document.body.style.cursor = 'auto' }
  }, [hoveredSeat])

  const tooltipTitle = hoveredSeat && hoveredSeat.status !== 'occupied'
    ? `${t('row')} ${hoveredSeat.row}, ${t('seat')} ${hoveredSeat.seat}`
    : null

  const tooltipPrice = hoveredSeat
    ? hoveredSeat.price.toLocaleString(locale)
    : null

  const tooltipLine = hoveredSeat && hoveredSeat.status === 'occupied'
    ? t('occupied')
    : `${tooltipTitle} • ${tooltipPrice} ${t('currency')}`

  return (
    <group>
      <InstanceGroup
        seats={standardGroup.seats}
        width={standardGroup.width}
        seatGeo={standardGroup.seatGeo}
        backGeo={standardGroup.backGeo}
        headrestGeo={standardGroup.headrestGeo}
        armrestGeo={standardGroup.armrestGeo}
        pedestalGeo={standardGroup.pedestalGeo}
        material={material}
        frameMaterial={frameMaterial}
        onSelect={handleSelect}
        selectedId={selectedSeatId}
        hoveredId={hoveredSeat?.id ?? null}
        groupKey="std"
      />
      <InstanceGroup
        seats={vipGroup.seats}
        width={vipGroup.width}
        seatGeo={vipGroup.seatGeo}
        backGeo={vipGroup.backGeo}
        headrestGeo={vipGroup.headrestGeo}
        armrestGeo={vipGroup.armrestGeo}
        pedestalGeo={vipGroup.pedestalGeo}
        material={material}
        frameMaterial={frameMaterial}
        onSelect={handleSelect}
        selectedId={selectedSeatId}
        hoveredId={hoveredSeat?.id ?? null}
        groupKey="vip"
      />

      {hoveredSeat !== null && (() => {
        return (
          <Html center distanceFactor={15}>
            <div style={{ background: '#0b0b0f', color: '#f1f1f1', padding: '6px 10px', borderRadius: '8px', fontSize: '13px', fontFamily: 'system-ui, sans-serif', boxShadow: '0 4px 12px rgba(0,0,0,0.4)', border: '1px solid #2a2a35', pointerEvents: 'none', whiteSpace: 'nowrap' }}>
              {tooltipLine}
            </div>
          </Html>
        )
      })()}
    </group>
  )
}
