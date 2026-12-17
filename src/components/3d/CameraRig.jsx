import { useRef, useEffect, useState } from 'react'
import { useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import gsap from 'gsap'
import * as THREE from 'three'

export function CameraRig({ viewMode, selectedSeat, onEscape }) {
  const controlsRef = useRef(null)
  const lookAtRef = useRef(new THREE.Vector3(0, 4.5, 0))
  const povTargetRef = useRef(new THREE.Vector3())
  const [isFlying, setIsFlying] = useState(false)
  const { camera } = useThree()

  const savedOverviewPos = useRef(new THREE.Vector3(13, 12, 23))
  const savedOverviewTarget = useRef(new THREE.Vector3(0, 2.5, 6))
  const prevModeRef = useRef('overview')

  const SCREEN_CENTER = new THREE.Vector3(0, 4.5, 0)
  const tempDir = new THREE.Vector3()

  useEffect(() => {
    const currentView = viewMode
    const currentSeat = selectedSeat
    const isPov = currentView === 'pov' && currentSeat != null

    const goingToPov = prevModeRef.current === 'overview' && currentView === 'pov'
    if (goingToPov) {
      if (camera) {
        savedOverviewPos.current.copy(camera.position)
      }
      if (controlsRef.current) {
        savedOverviewTarget.current.copy(controlsRef.current.target)
      }
      prevModeRef.current = currentView
    }

    setIsFlying(true)

    if (!camera) {
      setIsFlying(false)
      return
    }

    const targetPos = new THREE.Vector3(
      isPov
        ? currentSeat.position[0]
        : savedOverviewPos.current.x,
      isPov
        ? currentSeat.position[1] + 1.15
        : savedOverviewPos.current.y,
      isPov
        ? currentSeat.position[2] + 0.12
        : savedOverviewPos.current.z,
    )

    const targetLook = new THREE.Vector3(
      isPov ? SCREEN_CENTER.x : savedOverviewTarget.current.x,
      isPov ? SCREEN_CENTER.y : savedOverviewTarget.current.y,
      isPov ? SCREEN_CENTER.z : savedOverviewTarget.current.z,
    )

    // Синхронизируем lookAtRef перед стартом GSAP, чтобы взгляд не прыгал
    if (controlsRef.current) {
      lookAtRef.current.copy(controlsRef.current.target)
    } else {
      camera.getWorldDirection(tempDir)
      tempDir.multiplyScalar(5)
      const curLook = camera.position.clone().add(tempDir)
      lookAtRef.current.copy(curLook)
    }

    gsap.killTweensOf(camera.position)
    gsap.killTweensOf(lookAtRef.current)

    gsap.to(camera.position, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: 1.0,
      ease: 'power3.inOut',
      onUpdate: () => {
        camera.lookAt(lookAtRef.current)
      },
      onComplete: () => {
        if (camera) {
          camera.position.copy(targetPos)
          camera.lookAt(targetLook)
        }
        setIsFlying(false)
      },
    })

    gsap.to(lookAtRef.current, {
      x: targetLook.x,
      y: targetLook.y,
      z: targetLook.z,
      duration: 1.0,
      ease: 'power3.inOut',
      onUpdate: () => {
        if (camera) camera.lookAt(lookAtRef.current)
      },
      onComplete: () => {
        if (camera) camera.lookAt(targetLook)
        setIsFlying(false)
      },
    })

    return () => {
      gsap.killTweensOf(camera.position)
      gsap.killTweensOf(lookAtRef.current)
      setIsFlying(false)
    }
  }, [viewMode, selectedSeat?.id])

  useEffect(() => {
    if (isFlying) return
    const ctrl = controlsRef.current
    if (!ctrl) return
    if (!camera) return

    const isPov = viewMode === 'pov' && selectedSeat != null

    if (isPov) {
      const eyePos = new THREE.Vector3(
        selectedSeat.position[0],
        selectedSeat.position[1] + 1.15,
        selectedSeat.position[2] + 0.12,
      )

      const dir = SCREEN_CENTER.clone().sub(eyePos).normalize()
      const headPivot = eyePos.clone().add(dir.multiplyScalar(0.25))
      povTargetRef.current.copy(headPivot)

      ctrl.target.copy(povTargetRef.current)

      ctrl.enableZoom = false
      ctrl.enablePan = false
      ctrl.minDistance = 0.2
      ctrl.maxDistance = 0.3
      ctrl.minPolarAngle = 0.15
      ctrl.maxPolarAngle = Math.PI - 0.15
      ctrl.minAzimuthAngle = -Infinity
      ctrl.maxAzimuthAngle = Infinity
      ctrl.rotateSpeed = -0.5

      ctrl.update()
    } else {
      ctrl.target.copy(savedOverviewTarget.current)

      ctrl.enableZoom = true
      ctrl.enablePan = true
      ctrl.rotateSpeed = 1.0
      ctrl.minDistance = 5
      ctrl.maxDistance = 38
      ctrl.maxPolarAngle = Math.PI / 2 - 0.05

      ctrl.update()
    }
  }, [isFlying, viewMode, selectedSeat])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (onEscape) onEscape()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onEscape])

  return (
    <>
      {!isFlying && (
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          enableZoom={true}
          enablePan={true}
          minDistance={5}
          maxDistance={38}
          maxPolarAngle={Math.PI / 2 - 0.05}
          target={[0, 2.5, 6]}
          polarAngle={Math.PI / 2 - 0.05}
        />
      )}
    </>
  )
}
