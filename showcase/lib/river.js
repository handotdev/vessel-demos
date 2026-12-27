// The hero scene from github.com/handotdev/vessel, examples/docs/lib/river.js
// and vermilion.js at 36e19b1. Copyright (c) 2026 Han Wang, MIT.
// Only the landscape is included. Fit its horizon to the shorter gallery header.
export function river(c, light) {
  const ctx = c.getContext('2d')
  if (!ctx) return
  const { sin, cos, PI } = Math
  const dawn = light ? vermilion() : null
  const width = c.clientWidth,
    height = c.clientHeight
  const d = Math.min(devicePixelRatio, 2)
  c.width = Math.round(width * d)
  c.height = Math.round(height * d)
  const mobile = width <= 700
  const scale = mobile ? Math.max(0.45, width / 920) : Math.min(0.88, Math.max(0.61, width / 1760))
  // (1027, 431) is the vanishing point in the original design.
  const left = width / 2 + (mobile ? 0 : Math.min(308, width * 0.237)) - 1027 * scale
  const top = height * (mobile ? 0.5 : 0.55) - 431 * scale
  const scene = Math.ceil((width - left) / scale)
  const dark = '#0f0c0e'
  ctx.setTransform(c.width / width, 0, 0, c.height / height, 0, 0)
  ctx.translate(left, top)
  ctx.scale(scale, scale)
  // Only the additive night glow needs a separate terrain layer. Draw the
  // fine daylight contours directly so they stay sharp at phone sizes.
  const ground = light ? ctx : document.createElement('canvas').getContext('2d')
  if (!light) {
    ground.canvas.width = Math.ceil(scene * scale * d)
    ground.canvas.height = Math.ceil(900 * scale * d)
    ground.setTransform(ground.canvas.width / scene, 0, 0, ground.canvas.height / 900, 0, 0)
  }
  const clamp = (x) => Math.min(1, Math.max(0, x)),
    mix = (a, b, t) => a + (b - a) * t
  function ease(a, b, x) {
    const t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
  let seed = 61818
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const threads = Array.from({ length: 99 }, (_, i) => ({
    j: (i + r()) / 49.5 - 1,
    w: 0.45 + r() * 0.68,
    ink: ['#ff2249', '#ff5366', '#ff8469', '#ff2948', '#ff3748'][i % 5],
    alpha: 0.24 + r() * 0.45,
    glints: Array.from({ length: 13 }, () => ({
      u: r(),
      v: 0.064 + 0.17 * r(),
      s: 0.32 + r() ** 2 * 1.36,
      l: r() > 0.84 ? r() ** 2 * 32 + 4 : 0,
      a: 0.15 + 0.67 * r(),
      z: (r() - 0.5) * r() ** 3 * 105,
    })),
  }))
  for (const line of threads) {
    const style = dawn?.thread(line.j)
    line.ink = style?.ink ?? line.ink
    line.alpha *= style?.opacity ?? 0.38
  }
  function glow(x, y, w, h, from, to, alpha) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(w, h)
    let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, from)
    g.addColorStop(0.38, to)
    g.addColorStop(1, '#75001b00')
    ctx.globalAlpha = alpha
    ctx.fillStyle = g
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }

  // The terraces and the streams share a depth coordinate, with the origin at the sun.
  const tau = 2 * PI
  function channel(t, phase) {
    const swing = sin(9 * t - phase),
      small = sin(14 * t - 2 * phase + 0.3)
    const width = 148 * t ** 1.63 + 23 * t * cos(11 * t)
    return {
      x:
        1027 +
        211 * t ** 1.63 * sin(6.7 * t + 0.1 + 0.18 * sin(phase)) +
        16 * t * sin(11 * t) +
        t * (9 * swing + 4 * small) +
        17 * sin((PI * t) / 0.47) * Math.exp(-t * 1.35) -
        14 * sin(16 * t) * Math.exp(-t * 2.7),
      y: 431 + 456 * t ** 1.23,
      w: (width + 10 * t) * (1 + 0.123 * cos(9 * t - phase - 0.7)),
    }
  }
  const shelves = Array.from({ length: 54 }, (_, i) => {
    const f = i / 47,
      t = (308 / 456) ** (1 / 1.23) * f ** (1.5 / 1.23)
    const sides = [-1, 1].map((side) =>
      Array.from({ length: 120 }, (_, k) => {
        const distance = 15.16 * k,
          frac = Math.min(distance, 502) / 720,
          xx = 570 + (side * distance) / 1.263
        const waves = sin(xx / 61 + 4 * f) + sin(xx / 121 - 6 * f) + 0.28 * cos(xx / 33 + f * 6)
        const lift =
          side === 1
            ? (168 * ease(95, 465, distance) ** 1.55 - 42 * ease(462, 750, distance)) *
              (1 - 0.78 * f)
            : 0
        const elevation =
          lift +
          0.79 *
            ((340 - 275 * f) * frac ** 1.6 +
              (108 * sin(frac * 4 - 4 * f + 0.1) + waves * 39) * frac ** 0.8)
        return {
          distance,
          elevation,
          atten: Math.exp(-distance / 185),
          delay: distance * 0.009,
          light: r() > 0.87 ? r() : 0,
          size: 2 + r() * 13,
          strut: r() < 0.25,
        }
      }),
    )
    return {
      f,
      t,
      sides,
      ink: 'rgb(' + Math.round(86 - 69 * f) + ',7,' + Math.round(33 - 16 * f) + ')',
    }
  })

  function drawBanks(phase) {
    const g = ground
    sunrise(g, phase)
    const bed = []
    for (const { f, t, sides, ink } of shelves) {
      const ch = channel(t, phase),
        front = 9 * t - phase,
        spread = ch.w + 1 + 6 * t

      bed.push([ch.x - spread, ch.y, ch.x + spread])
      for (let side of [-1, 1]) {
        const pts = sides[side === 1 ? 1 : 0]
        const x0 = ch.x + spread * side
        let x = x0,
          y = ch.y
        g.beginPath()
        g.moveTo(x, y)
        const shift = x0 - 1027
        for (let p of pts) {
          const { distance, atten, delay, elevation } = p
          const sway = sin(front + delay)
          x = 1027 + side * distance + shift * Math.exp(-distance / 365) + 12 * (1 - atten) * sway
          g.lineTo(x, y)
          y =
            ch.y -
            elevation +
            (1 - atten) * (side * 12 * sway + 6 * sin(2 * front + delay * 1.6)) -
            12 * Math.sin(delay) * (0.5 + 0.5 * cos(front + 0.4)) * atten
          g.lineTo(x, y)
          p.x = x
          p.y = y
          if (x > scene + 16 || x < 436) break
        }
        g.globalAlpha = light ? 1 : 0.73
        g.fillStyle = light ? dawn.bank(f, side) : ink
        g.lineTo(x, 790)
        g.lineTo(x0, 790)
        g.fill()
        // Only the top edge of each ledge catches the light.
        g.beginPath()
        g.moveTo(x0, ch.y)
        let prev = ch.y
        for (let p of pts) {
          if (p.x == null) break
          g.lineTo(p.x, prev)
          g.lineTo(p.x, p.y)
          prev = p.y
          if (p.x > scene + 16 || p.x < 436) break
        }
        g.strokeStyle = light ? '#a5182b' : '#ff434d'
        g.lineWidth = light ? (mobile ? 1.14 : 0.84) : 0.72
        g.globalAlpha = light ? 0.35 + 0.28 * f : 0.66 + 0.11 * sin(front * 2)
        g.stroke()
        for (let p of pts) {
          if (p.x == null || p.x > scene + 16 || p.x < 436) break
          if (p.strut) {
            g.fillStyle = light ? '#aa2237' : '#ff2549'
            g.globalAlpha = light ? 0.14 : 0.38
            g.fillRect(p.x, p.y, 0.65, 13)
          }
          if (p.light) {
            const shimmer = 0.5 + 0.5 * cos(2 * front + p.delay + 7 * p.light)
            g.fillStyle = light ? '#c11424' : '#ffc49f'
            g.globalAlpha = light ? 0.075 + 0.48 * shimmer ** 3 : 0.14 + 0.74 * shimmer ** 3
            g.fillRect(p.x, p.y, side * p.size, light ? 0.65 + p.light : 1 + 2 * p.light)
          }
        }
      }
    }
    // The slit between the banks opens with the channel, including on tight turns.
    g.beginPath()
    for (let p of bed) g.lineTo(p[0], p[1])
    for (let i = bed.length - 1; i >= 0; i--) g.lineTo(bed[i][2], bed[i][1])
    g.closePath()
    const water = g.createLinearGradient(0, 431, 0, light ? 715 : 778)
    for (let [a, c] of light
      ? [
          [0, '#f98351'],
          [0.14, '#e62439'],
          [0.42, '#b8002c'],
          [1, '#740127'],
        ]
      : [
          [0, '#ffb576'],
          [0.11, '#eb2740'],
          [0.42, '#9b0827'],
          [0.86, '#480e1c'],
          [1, '#270e14'],
        ])
      water.addColorStop(a, c)
    g.fillStyle = water
    g.globalAlpha = 1
    g.fill()
    g.strokeStyle = light ? '#fff6e7' : '#ff7276'
    g.globalAlpha = light ? 1 : 0.69
    g.lineWidth = light ? 2.6 : 0.8
    g.stroke()
    g.globalAlpha = 1
    if (!light) edges(g)
  }
  const stars = Array.from({ length: light ? 0 : 930 }, () => ({
    x: 520 + 930 * r(),
    y: 443 * r(),
    radius: 0.22 + 0.96 * r() ** 3,
    alpha: r() ** 2 * 0.72,
    offset: tau * r(),
  }))
  function grad(g, x, y, u, v, stops) {
    const ramp = g.createLinearGradient(x, y, u, v)
    for (const [a, col] of stops) ramp.addColorStop(a, col)
    return ramp
  }
  function sunrise(g, phase) {
    g.save()
    if (light) {
      g.fillStyle = dawn.paper
      g.fillRect(0, 0, scene, 900)
      g.translate(1027, 431)
      dawn.sky(g, phase, 49)
      g.restore()
      return
    }
    g.fillStyle = dark
    g.fillRect(0, 0, scene, 900)
    g.translate(1027, 432)
    g.transform(710, -111, 0, 468, 0, 0)
    const sky = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    for (const [a, col] of [
      [0, '#ffe0a2'],
      [0.065, '#ff9770'],
      [0.16, '#fc4947'],
      [0.32, '#d31731'],
      [0.55, '#860523'],
      [0.78, '#360d1c'],
      [1, dark],
    ])
      sky.addColorStop(a, col)
    g.fillStyle = sky
    g.fillRect(-1, -1, 2, 2)
    g.restore()
    g.save()
    g.translate(1450, 50)
    g.scale(640, 365)
    const haze = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    haze.addColorStop(0, '#a21030b5')
    haze.addColorStop(0.54, '#8e061f50')
    haze.addColorStop(1, '#75001b00')
    g.fillStyle = haze
    g.fillRect(-1, -1, 2, 2)
    g.restore()
    g.fillStyle = '#ffbe91'
    for (const star of stars) {
      g.globalAlpha =
        star.alpha *
        (0.21 + 0.79 * ease(50, 150, star.y)) *
        (0.75 + 0.25 * sin(phase + star.offset))
      g.beginPath()
      g.arc(star.x, star.y, star.radius, 0, tau)
      g.fill()
    }
    g.globalAlpha = 1
  }
  function edges(g) {
    g.save()
    const clear = dark + '00'
    g.fillStyle = grad(g, 0, 0, 0, 900, [
      [0, dark + '55'],
      [0.08, dark + '35'],
      [0.2, clear],
      [0.61, clear],
      [0.71, dark + '2b'],
      [0.802, dark + 'aa'],
      [0.855, dark],
      [1, dark],
    ])
    g.fillRect(0, 0, scene, 900)
    g.fillStyle = grad(g, 0, 0, 1440, 0, [
      [0, dark],
      [0.36, dark],
      [0.445, dark + 'f2'],
      [0.49, dark + 'ba'],
      [0.56, dark + '39'],
      [0.628, clear],
    ])
    g.fillRect(0, 0, scene, 900)
    g.restore()
  }
  return (ms) => {
    const s = ms * 0.001,
      phase = ((s - 5.6) * tau) / 6.4
    ctx.save()
    ctx.resetTransform()
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.restore()
    drawBanks(phase)
    if (!light) ctx.drawImage(ground.canvas, 0, 0, scene, 900)

    // Sample the common spine once for every depth, then offset individual filaments.
    const spine = Array.from({ length: 169 }, (_, i) => channel(i / 168, phase))
    const point = (t, j) => {
      const i = Math.min(167, Math.floor(t * 168)),
        f = t * 168 - i,
        a = spine[i],
        z = spine[i + 1],
        w = mix(a.w, z.w, f)
      return [
        mix(a.x, z.x, f) + w * (j + 0.092 * (1 - j * j) * sin(11 * t + 2 * j - phase)),
        mix(a.y, z.y, f),
      ]
    }
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter'
    for (const { j, ink, w, alpha, glints } of threads) {
      ctx.beginPath()
      for (let p = 0; p <= 96; p++) {
        const [x, y] = point(p / 96, j)
        if (!p) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.strokeStyle = ink
      ctx.globalAlpha = alpha
      ctx.lineWidth = w
      ctx.stroke()
      ctx.fillStyle = ctx.strokeStyle = light ? '#fff2d2' : '#ffbd90'
      for (const g of glints) {
        const t = (g.u + 10 + ((s - 2) / 6.4) * (g.v > 0.187 ? 2 : 1)) % 1
        const [x, y] = point(t, j)
        const off = g.z * t ** 0.6
        ctx.globalAlpha = g.a * (0.78 + 0.22 * sin(t * 24 + phase * 2)) * ease(0, 0.085, t)
        ctx.beginPath()
        if (g.l) {
          const [xx, yy] = point(Math.min(t + g.l / 1100, 1), j)
          ctx.moveTo(x, y + off)
          ctx.lineTo(xx, yy + off)
          ctx.lineWidth = light ? g.s * 0.8 + 0.15 : g.s + 0.23
          ctx.stroke()
        } else {
          ctx.arc(x, y + off, g.s, 0, PI * 2)
          ctx.fill()
        }
      }
    }
    if (light) {
      ctx.save()
      ctx.globalAlpha = 1
      ctx.translate(1027, 431)
      dawn.reflection(ctx, phase)
      ctx.restore()
      ctx.fillStyle = dawn.texture
      ctx.globalAlpha = 0.58
      ctx.fillRect(0, 0, scene, 900)
      ctx.globalAlpha = 1
      const paper = dawn.paper
      ctx.fillStyle = grad(ctx, 0, 0, 0, 900, [
        [0.1, paper],
        [0.29, paper + '00'],
        [0.61, paper + '00'],
        [0.73, paper + '46'],
        [0.82, paper + 'ce'],
        [0.875, paper],
      ])
      ctx.fillRect(0, 0, scene, 900)
      ctx.fillStyle = grad(ctx, 0, 0, 1440, 0, [
        [0.453, paper],
        [0.487, paper + 'ed'],
        [0.53, paper + '9d'],
        [0.59, paper + '2b'],
        [0.64, paper + '00'],
      ])
      ctx.fillRect(0, 0, scene, 900)
      return
    }
    glow(1027, 431, 162, 20, '#ff8b38', '#ff4c16', 0.46 + 0.05 * cos(phase))
    glow(1027, 431, 49, 3, '#ffedab', '#ff7234', 0.89)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    edges(ctx)
  }
}

function vermilion() {
  const { sin, cos, PI } = Math
  const paper = '#fff8f5'
  let seed = 61818
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const flecks = Array.from({ length: 160 }, () => [random(), random(), random(), random()])

  // A fixed tile keeps the paper texture still while the water moves.
  const tile = document.createElement('canvas')
  tile.width = tile.height = 192
  const grain = tile.getContext('2d')
  const image = grain.createImageData(192, 192)
  for (let i = 0; i < image.data.length; i += 4) {
    const a = random()
    image.data[i] = a > 0.5 ? 255 : 86
    image.data[i + 1] = a > 0.5 ? 250 : 27
    image.data[i + 2] = a > 0.5 ? 245 : 41
    image.data[i + 3] = Math.round(Math.abs(a - 0.5) * 19)
  }
  grain.putImageData(image, 0, 0)
  const texture = grain.createPattern(tile, 'repeat')

  function wash(g, w, h, colors) {
    g.save()
    g.scale(w, h)
    const ramp = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color))
    g.fillStyle = ramp
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }

  function sky(g, phase, radius) {
    g.save()
    wash(g, 465, 292, ['#ffcfacde', '#ffdfc8de', '#ffe9dc88', '#fff8f500'])
    wash(g, 415, 83, ['#ffad85ad', '#ffbd981f', '#ffc29800'])
    const y = -radius * 0.57 + 1.4 * cos(phase)
    const sun = g.createLinearGradient(0, y - radius, 0, 0)
    sun.addColorStop(0, '#cb0b32')
    sun.addColorStop(0.41, '#f73736')
    sun.addColorStop(0.79, '#ff7948')
    sun.addColorStop(1, '#ffcf86')
    g.save()
    g.beginPath()
    g.arc(0, y, radius, 0, 2 * PI)
    g.clip()
    g.fillStyle = sun
    g.fillRect(-radius, y - radius, 2 * radius, 2 * radius)
    g.fillStyle = '#ffedd5'
    for (let i = 0; i < 10; i++) {
      g.globalAlpha = 0.18 + 0.045 * i
      g.fillRect(-radius, -31 + 3.5 * i, 2 * radius, 0.38 + i * 0.13)
    }
    g.fillStyle = texture
    g.globalAlpha = 0.8
    g.fillRect(-radius, y - radius, 2 * radius, 2 * radius)
    g.restore()
    for (let i = 0; i < 17; i++) {
      const x = 190 * sin(i * 15.7 + 0.32) + 131 * sin(i * 3.31 + 0.8) + 7 * sin(i + phase)
      g.fillStyle = i % 2 ? '#da4a36' : '#fffbef'
      g.globalAlpha = i % 2 ? 0.13 : 0.77
      g.fillRect(x - 22, -3 - i * 5.3 + sin(i) * 2, 17 + ((i * 71) % 99), 0.65)
    }
    g.fillStyle = '#ad3027'
    for (const [u, v, z, f] of flecks) {
      g.globalAlpha = (1 - v) * z * (0.65 + 0.35 * sin(phase + f * 9)) * 0.46
      g.beginPath()
      const x = (u - 0.5) * 763 + 7 * sin(phase + u * 15)
      const y = 7 - 315 * v * v + 6 * cos(phase + u * 7)
      g.arc(x, y, 0.27 + f * f * 1.05, 0, 2 * PI)
      g.fill()
    }
    g.restore()
  }

  function reflection(g, phase) {
    g.save()
    wash(g, 71, 12, ['#fffce3', '#ffeabb95', '#ffbf7900'])
    wash(g, 39, 1.65, ['#fffff5', '#ffed9900'])
    g.fillStyle = '#fffceb'
    for (let k = 0; k < 6; k++) {
      const len = 6 + (6 - k) * (5 + cos(k * 12.55 + phase) * 1.5)
      g.globalAlpha = 0.7 - 0.085 * k
      g.fillRect(sin(k * 51 + phase) * 3 - len / 2, k * 2.38, len, 0.75)
    }
    g.restore()
  }

  function bank(depth, side) {
    const t = Math.min(1, depth * 0.94)
    const [r, g, b] = side > 0 ? [14, 55, 36] : [5, 37, 27]
    return (
      'rgb(' +
      Math.round(255 - r * t) +
      ',' +
      Math.round(241 - g * t) +
      ',' +
      Math.round(222 - b * t) +
      ')'
    )
  }
  function thread(j) {
    if ((j > -0.59 && j < -0.48) || (j > 0.53 && j < 0.57)) return { ink: '#fff1dd', opacity: 0.94 }
    return { ink: j > 0.34 ? '#720626' : j < -0.31 ? '#ff6748' : '#ea0d36', opacity: 0.61 }
  }
  return { paper, sky, bank, thread, reflection, texture }
}
