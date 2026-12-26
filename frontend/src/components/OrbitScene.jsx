import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function OrbitScene() {
  const host = useRef(null)
  useEffect(() => {
    const el = host.current
    let renderer
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }) }
    catch { return }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50)
    camera.position.z = 5.8
    const group = new THREE.Group()
    scene.add(group)
    const geometry = new THREE.TorusKnotGeometry(0.85, 0.28, 180, 24, 2, 3)
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xa779ff, metalness: 0.48, roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.16
    })
    const knot = new THREE.Mesh(geometry, material)
    group.add(knot)
    const ringGeometry = new THREE.TorusGeometry(1.42, 0.025, 12, 100)
    const ringMaterial = new THREE.MeshStandardMaterial({ color: 0x6df4dc, metalness: 0.5, roughness: 0.2 })
    const ring = new THREE.Mesh(ringGeometry, ringMaterial)
    ring.rotation.set(1.05, 0.25, -0.4)
    group.add(ring)
    scene.add(new THREE.AmbientLight(0xd5baff, 1.8))
    const key = new THREE.DirectionalLight(0xffffff, 3)
    key.position.set(2, 3, 4)
    scene.add(key)
    const rim = new THREE.PointLight(0x44ffe1, 20, 12)
    rim.position.set(-3, 0, 2)
    scene.add(rim)
    const pink = new THREE.PointLight(0xff68b5, 18, 12)
    pink.position.set(2, -2, 1)
    scene.add(pink)
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0, targetX = 0, targetY = 0, visible = true
    const resize = () => {
      const { width, height } = el.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height)
      camera.aspect = width / height
      camera.position.z = 5.8 / Math.min(1, camera.aspect)
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    const pointer = e => {
      const r = el.getBoundingClientRect()
      targetX = (e.clientX - r.left) / r.width - 0.5
      targetY = (e.clientY - r.top) / r.height - 0.5
    }
    const leave = () => { targetX = 0; targetY = 0 }
    const visibility = () => { visible = !document.hidden; if (visible && !frame) animate(0) }
    const animate = time => {
      frame = 0
      if (!visible) return
      group.rotation.y += (targetX * 1.8 - group.rotation.y) * 0.08
      group.rotation.x += (-targetY * 1.4 - group.rotation.x) * 0.08
      knot.rotation.set(0.35, motion.matches ? 0.4 : time * 0.00022, 0.15)
      renderer.render(scene, camera)
      if (!motion.matches) frame = requestAnimationFrame(animate)
    }
    el.addEventListener('pointermove', pointer)
    el.addEventListener('pointerleave', leave)
    document.addEventListener('visibilitychange', visibility)
    resize()
    frame = requestAnimationFrame(animate)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      el.removeEventListener('pointermove', pointer)
      el.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', visibility)
      geometry.dispose()
      material.dispose()
      ringGeometry.dispose()
      ringMaterial.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])
  return <div className="orbit-scene" ref={host} aria-hidden="true"><div className="orbit-fallback"/></div>
}
