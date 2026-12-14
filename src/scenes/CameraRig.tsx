import { useFrame, useThree } from '@react-three/fiber'
import { useRef, useEffect, useCallback } from 'react'
import { Vector3, Quaternion, Euler } from 'three'

// В режиме зрителя камера каждый кадр ставится на eyePos кресла.
// SCREEN_CENTER использует ту же плоскость z, что и кресла, чтобы базовый yaw
// оставался правильным при драге. Экран по центру зала: x=0, y=2, z=-6.
const SCREEN_CENTER = new Vector3(0, 2, -6)
const DEFAULT_EYE = new Vector3(0, 7, 11)
const DEFAULT_TARGET = new Vector3(0, 1, -1)

const TRANSITION_DURATION = 0.7

const FOV_ORBIT  = 50
const FOV_VIEWER = 72
const BASE_PITCH_VIEWER = 0.06

// Для первых рядов отодвинем взгляд назад, чтобы экран не заполнял весь кадр.
// Сдвиг по z задаётся в зависимости от ряда: ряд 1 — заметнее всего.
function viewerZShiftFor(row: number): number {
  return row <= 1 ? 0.22 : 0
}

export default function CameraRig({
  controlsRef,
  interactive: _interactive,
  selectedSeat: _selectedSeat,
  mode: _mode,
  seatPosition,
  onSelect: _onSelect,
}: CameraRigProps) {
  const { camera } = useThree()
  const isViewer = _selectedSeat !== null

  const state = useRef<{
    baseYaw: number
    basePitch: number
    yawOffset: number
    pitchOffset: number
    transitioning: boolean
    enterDone: boolean
    exitDone: boolean
    startPos: Vector3
    startFov: number
    endPos: Vector3
    endFov: number
    endQuat: Quaternion
    tStart: number
    tEnd: number
  }>({
    baseYaw: 0,
    basePitch: 0,
    yawOffset: 0,
    pitchOffset: 0,
    transitioning: false,
    enterDone: false,
    exitDone: false,
    startPos: new Vector3(),
    startFov: FOV_ORBIT,
    endPos: new Vector3(),
    endFov: FOV_ORBIT,
    endQuat: new Quaternion(),
    tStart: 0,
    tEnd: 0,
  })

  function computeEyePos(sp: [number, number, number] | undefined): Vector3 {
    const x = sp ? sp[0] : 0
    const z = sp ? sp[2] : 0
    const seatY = sp ? sp[1] : 0.5
    const eyeY = Math.max(seatY + 1.0, seatY)
    // Сдвиг назад для первых рядов: немного отодвинем точку обзора,
    // чтобы передняя спинка была видна и экран не заполнял все 100% кадра.
    const row = sp ? Math.round(sp[1]) : 0
    const shiftZ = viewerZShiftFor(row)
    const eyeZ = z + shiftZ
    return new Vector3(x, eyeY, eyeZ)
  }

  function computeBaseAngles(eye: Vector3, _row: number): { yaw: number; pitch: number } {
    // Camera with rotation.order = 'YXZ' and pitch = 0 looks along:
    //   forward = (-sin(yaw), 0, -cos(yaw)).
    // We want forward == dir = normalize(SCREEN_CENTER - eye).
    //   -sin(yaw) = dir.x  =>  sin(yaw) = eye.x - SCREEN_CENTER.x
    //   -cos(yaw) = dir.z  =>  cos(yaw) = eye.z - SCREEN_CENTER.z
    // So: yaw = atan2(eye.x - SCREEN_CENTER.x, eye.z - SCREEN_CENTER.z)
    const yaw = Math.atan2(eye.x - SCREEN_CENTER.x, eye.z - SCREEN_CENTER.z)
    // В режиме зрителя чуть поднимаем взгляд, чтобы в кадр попал верх экрана
    // и немного пространства над ним — это даёт ощущение масштаба.
    const pitch = BASE_PITCH_VIEWER
    return { yaw, pitch }
  }

  function quatYXZ(pitch: number, yaw: number, roll: number): Quaternion {
    const e = new Euler(pitch, yaw, roll, 'YXZ')
    return new Quaternion().setFromEuler(e)
  }

  function easeInOut(t: number): number {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
  }

  const disableControls = useCallback(() => {
    const c = controlsRef.current
    if (!c) return
    c.enabled = false
    c.enableZoom = false
    c.enablePan = false
  }, [controlsRef])

  const enableControls = useCallback(() => {
    const c = controlsRef.current
    if (!c) return
    c.enabled = true
    c.enableZoom = true
    c.enablePan = false
    c.target.set(0, 1, -1)
    c.update()
  }, [controlsRef])

  useEffect(() => {
    if (!controlsRef.current) return
    if (isViewer) {
      disableControls()
    } else {
      enableControls()
    }
    camera.near = 0.05
    camera.updateProjectionMatrix()
  }, [isViewer])

  useEffect(() => {
    if (!isViewer) return
    disableControls()
  }, [isViewer])

  useEffect(() => {
    const r = state.current
    if (isViewer) {
      if (!r.transitioning && !r.enterDone) {
        const sp = seatPosition
        const row = sp ? Math.round(sp[1]) : 0
        const eye = computeEyePos(sp)
        const a = computeBaseAngles(eye, row)
        r.startPos.copy(camera.position)
        r.startFov = (camera as any).fov
        r.endPos.copy(eye)
        r.endFov = FOV_VIEWER
        r.baseYaw = a.yaw
        r.basePitch = a.pitch
        r.yawOffset = 0
        r.pitchOffset = 0
        r.endQuat.copy(quatYXZ(r.basePitch, r.baseYaw, 0))
        r.tStart = performance.now()
        r.tEnd = r.tStart + TRANSITION_DURATION * 1000
        r.transitioning = true
        r.enterDone = false
        r.exitDone = false
      }
    } else {
      if (r.enterDone && !r.transitioning) {
        r.startPos.copy(camera.position)
        r.startFov = (camera as any).fov
        r.endPos.copy(DEFAULT_EYE)
        r.endFov = FOV_ORBIT
        r.endQuat.copy(quatYXZ(0, 0, 0))
        r.tStart = performance.now()
        r.tEnd = r.tStart + TRANSITION_DURATION * 1000
        r.transitioning = true
        r.enterDone = false
        r.exitDone = false
      }
    }
  }, [isViewer, seatPosition])

  useFrame(() => {
    if (!camera || !camera.position || isNaN(camera.position.x)) return
    const r = state.current

    if (r.transitioning) {
      const now = performance.now()
      const raw = (now - r.tStart) / (r.tEnd - r.tStart)
      const t = Math.min(1, raw)
      const e = easeInOut(t)

      camera.position.lerpVectors(r.startPos, r.endPos, e)
      camera.quaternion.slerp(r.endQuat, e)
      ;(camera as any).fov = e * (r.endFov - r.startFov) + r.startFov
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld(true)

      if (t >= 1) {
        camera.position.copy(r.endPos)
        camera.quaternion.copy(r.endQuat)
        ;(camera as any).fov = r.endFov
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld(true)
        if (isViewer) {
          r.enterDone = true
          r.transitioning = false
        } else {
          camera.lookAt(DEFAULT_TARGET)
          camera.rotation.order = 'XYZ'
          r.exitDone = true
          r.transitioning = false
          r.yawOffset = 0
          r.pitchOffset = 0
          enableControls()
        }
      }
      return
    }

    if (!isViewer) {
      return
    }

    const eye = computeEyePos(seatPosition)
    camera.position.copy(eye)
    camera.rotation.order = 'YXZ'
    const yaw = r.baseYaw + r.yawOffset
    const pitch = r.basePitch + r.pitchOffset
    camera.rotation.set(pitch, yaw, 0)
  })

  useEffect(() => {
    if (!camera || !isViewer || !state.current.enterDone) return
    const dom = (camera as any).domElement
    if (!dom) return
    const drag = useRef<{
      active: boolean
      lastX: number
      lastY: number
    }>({ active: false, lastX: 0, lastY: 0 })

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      if (!state.current.enterDone) return
      drag.current = { active: true, lastX: e.clientX, lastY: e.clientY }
    }
    const onMove = (e: PointerEvent) => {
      if (!drag.current.active) return
      const dx = e.clientX - drag.current.lastX
      const dy = e.clientY - drag.current.lastY
      const sens = 0.004
      let ny = state.current.yawOffset + dx * sens
      let np = state.current.pitchOffset + dy * sens
      ny = Math.max(-0.9, Math.min(0.9, ny))
      np = Math.max(-0.35, Math.min(0.35, np))
      state.current.yawOffset = ny
      state.current.pitchOffset = np
      drag.current.lastX = e.clientX
      drag.current.lastY = e.clientY
    }
    const onUp = () => {
      drag.current.active = false
    }

    dom.addEventListener('pointerdown', onDown)
    dom.addEventListener('pointermove', onMove)
    dom.addEventListener('pointerup', onUp)
    dom.addEventListener('pointercancel', onUp)

    return () => {
      dom.removeEventListener('pointerdown', onDown)
      dom.removeEventListener('pointermove', onMove)
      dom.removeEventListener('pointerup', onUp)
      dom.removeEventListener('pointercancel', onUp)
    }
  }, [camera, isViewer])

  return null
}

interface CameraRigProps {
  controlsRef: React.RefObject<any>
  interactive: boolean
  seatPosition?: [number, number, number]
  selectedSeat: string | null
  mode: 'intro' | 'selecting'
  onSelect: (id: string) => void
}
