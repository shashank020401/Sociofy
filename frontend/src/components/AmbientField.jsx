import { useEffect, useRef } from 'react'
import { Renderer, Program, Mesh, Triangle } from 'ogl'

export default function AmbientField() {
  const host = useRef(null)
  useEffect(() => {
    const el = host.current
    let renderer
    try { renderer = new Renderer({ alpha: true, dpr: 1, antialias: false, webgl: 1 }) }
    catch { return }
    const gl = renderer.gl
    el.appendChild(gl.canvas)
    const geometry = new Triangle(gl)
    const program = new Program(gl, {
      vertex: `attribute vec2 position;
      void main() { gl_Position = vec4(position, 0.0, 1.0); }`,
      fragment: `precision highp float;
      uniform float uTime;
      uniform vec2 uResolution;
      void main() {
        vec2 uv = gl_FragCoord.xy / uResolution;
        float wave = sin(uv.x * 8.0 + uv.y * 5.0 + uTime * 0.18);
        float band = pow(0.5 + 0.5 * wave, 5.0);
        vec3 color = mix(vec3(0.38,0.20,0.85), vec3(0.12,0.82,0.72), uv.x);
        gl_FragColor = vec4(color, band * 0.13);
      }`,
      uniforms: { uTime: { value: 0 }, uResolution: { value: [1, 1] } },
      transparent: true, depthTest: false, depthWrite: false
    })
    const mesh = new Mesh(gl, { geometry, program })
    const resize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight)
      program.uniforms.uResolution.value = [gl.canvas.width, gl.canvas.height]
      renderer.render({ scene: mesh })
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0, last = 0
    const draw = time => {
      frame = 0
      if (document.hidden) return
      if (time - last > 40) {
        program.uniforms.uTime.value = time * 0.001
        renderer.render({ scene: mesh })
        last = time
      }
      if (!motion.matches) frame = requestAnimationFrame(draw)
    }
    const resume = () => { if (!document.hidden && !frame) frame = requestAnimationFrame(draw) }
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', resume)
    resize()
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', resume)
      geometry.remove()
      program.remove()
      gl.canvas.remove()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])
  return <div className="ambient-field" ref={host} aria-hidden="true"/>
}
