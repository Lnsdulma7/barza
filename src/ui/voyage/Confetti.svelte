<script lang="ts">
  // Confettis en canvas (section 7) : une seule salve, rien si l'animation est réduite.
  import { onMount } from 'svelte'
  let canvas: HTMLCanvasElement
  import { confettiStyle } from '../fx/confetti'
  const COLS = ['#ef6a5c', '#e9b872', '#f6eee4', '#8fcbea', '#c4402f']

  onMount(() => {
    const reduce = document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(2, devicePixelRatio || 1)
    const W = canvas.clientWidth, H = canvas.clientHeight
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.scale(dpr, dpr)
    const style = confettiStyle(COLS)
    const parts = Array.from({ length: 90 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * 60, y: H * 0.3,
      vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 9 - 3,
      w: 4 + Math.random() * 5, h: 6 + Math.random() * 6,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
      c: style.colors[Math.floor(Math.random() * style.colors.length)],
    }))
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const age = (t - t0) / 1000
      ctx.clearRect(0, 0, W, H)
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - 2) / 1)
      for (const p of parts) {
        p.vy += 0.25; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c
        if (style.round) { ctx.beginPath(); ctx.arc(0, 0, p.w * 0.55, 0, Math.PI * 2); ctx.fill() } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)) + 1)
        ctx.restore()
      }
      if (age < 3) raf = requestAnimationFrame(step)
      else ctx.clearRect(0, 0, W, H)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  })
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
</style>
