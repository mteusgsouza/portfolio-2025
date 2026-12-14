import type {
  Engine,
  EngineCallbacks,
  EngineState,
  HudStats,
  Sound,
  TargetOptions,
  WaveConfig,
  EnemyWaveConfig,
} from './types'

const ACCENT = '#00ff99'
const ENEMY = '#ff4d6d'
const MAX_SHIELD = 3
const MAX_PARTICLES = 1400
const SHIP_RADIUS = 7
const KEY_SPEED = 520
const FIRE_INTERVAL = 0.085
const BULLET_VY = -1150

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vr: number
  size: number
  life: number
  max: number
  grav: number
  color: string
}

type Ring = {
  x: number
  y: number
  r: number
  maxR: number
  life: number
  max: number
  color: string
}

type PBullet = { x: number; y: number; py: number }
type EBullet = { x: number; y: number; vx: number; vy: number }

type Enemy = {
  shooter: boolean
  x: number
  y: number
  baseX: number
  vy: number
  amp: number
  freq: number
  t: number
  hp: number
  r: number
  fireCd: number
  flash: number
  rot: number
  stopY: number
  dir: number
  age: number
}

type Target = {
  el: HTMLElement
  /** Revealed card that the ship can dock on (archive waves). */
  access: HTMLElement | null
  opts: TargetOptions
  hpLeft: number
  alive: boolean
  t: number
  fireCd: number
  rx: number
  ry: number
  rw: number
  rh: number
}

const rand = (a: number, b: number): number => a + Math.random() * (b - a)
const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v)

export function createEngine(opts: {
  field: HTMLElement
  stage: HTMLElement
  canvas: HTMLCanvasElement
  sound: Sound
  reducedMotion: boolean
  callbacks: EngineCallbacks
}): Engine {
  const { field, stage, canvas, sound, reducedMotion } = opts

  let ctx: CanvasRenderingContext2D | null = null
  let raf = 0
  let lastTs = 0
  let mounted = false
  let ro: ResizeObserver | null = null

  let state: EngineState = 'title'
  let dpr = 1
  let fw = 0
  let fh = 0

  // stats
  let score = 0
  let shots = 0
  let hits = 0
  let kills = 0
  let deaths = 0
  let time = 0
  let shield = MAX_SHIELD
  let hudAcc = 0

  // ship
  let sx = 0
  let sy = 0
  let tx = 0
  let ty = 0
  let tilt = 0
  let invuln = 0
  let down = false
  let downT = 0
  let placed = false

  // input
  let ptrFire = false
  let keyFire = false
  /** Revealed card the ship is sitting on; holding still there opens it. */
  let dockId: string | null = null
  let dockT = 0
  /** Card just opened: ignored until the ship leaves it, so closing doesn't reopen it. */
  let dockLatch: string | null = null
  const DOCK_TIME = 0.9
  /** Archive waves keep a lighter enemy stream after the clear. */
  let archive = false
  let fireCd = 0
  const keys = new Set<string>()

  // world
  const particles: Particle[] = []
  const rings: Ring[] = []
  const pBullets: PBullet[] = []
  const eBullets: EBullet[] = []
  const enemies: Enemy[] = []
  const targets = new Map<string, Target>()
  let waveCfg: EnemyWaveConfig | null = null
  let spawnTimer = 1.5

  // shake
  let shakeAmp = 0
  let shakeX = 0
  let shakeY = 0
  let shakeApplied = false

  // sprites
  let shipGlow: CanvasGradient | null = null
  let bulletGlow: CanvasGradient | null = null

  // ---------- helpers ----------
  const shakeBy = (a: number): void => {
    if (reducedMotion) return
    if (a > shakeAmp) shakeAmp = a
  }

  const placeShip = (): void => {
    sx = fw / 2
    sy = fh - 70
    tx = sx
    ty = sy
    tilt = 0
    placed = fw > 0
  }

  const addParticle = (p: Particle): void => {
    particles.push(p)
    if (particles.length > MAX_PARTICLES) particles.splice(0, particles.length - MAX_PARTICLES)
  }

  const sparks = (x: number, y: number, n: number, colors: string[], spd: number, upBias = 0): void => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const v = rand(spd * 0.4, spd)
      addParticle({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - upBias,
        rot: 0,
        vr: 0,
        size: rand(2, 3.5),
        life: rand(0.2, 0.45),
        max: 0.45,
        grav: 0,
        color: colors[(Math.random() * colors.length) | 0],
      })
    }
  }

  const addRing = (x: number, y: number, maxR: number, color: string): void => {
    rings.push({ x, y, r: 4, maxR, life: 0.45, max: 0.45, color })
  }

  const shatter = (x: number, y: number, w: number, h: number, colors: 'target' | 'enemy'): void => {
    const area = w * h
    let cell = Math.max(10, Math.sqrt(area / 70))
    let cols = Math.max(1, Math.ceil(w / cell))
    let rows = Math.max(1, Math.ceil(h / cell))
    while (cols * rows > 90) {
      cell *= 1.15
      cols = Math.max(1, Math.ceil(w / cell))
      rows = Math.max(1, Math.ceil(h / cell))
    }
    const cw = w / cols
    const ch = h / rows
    const cx = x + w / 2
    const cy = y + h / 2
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = x + (c + 0.5) * cw
        const py = y + (r + 0.5) * ch
        let dx = px - cx
        let dy = py - cy
        const len = Math.hypot(dx, dy) || 1
        dx /= len
        dy /= len
        const spd = rand(80, 380)
        const roll = Math.random()
        let color: string
        if (colors === 'target') color = roll < 0.6 ? '#ffffff' : roll < 0.88 ? ACCENT : '#d8fff0'
        else color = roll < 0.5 ? '#ffffff' : ENEMY
        const life = rand(0.6, 1.3)
        addParticle({
          x: px,
          y: py,
          vx: dx * spd + rand(-20, 20),
          vy: dy * spd - 90,
          rot: Math.random() * Math.PI,
          vr: rand(-6, 6),
          size: Math.min(cw, ch) * 0.85,
          life,
          max: life,
          grav: 260,
          color,
        })
      }
    }
  }

  const explodeEnemy = (e: Enemy, withScore: boolean): void => {
    const s = e.r * 1.6
    shatter(e.x - s / 2, e.y - s / 2, s, s, 'enemy')
    sparks(e.x, e.y, 8, [ENEMY, '#ffffff'], 260)
    addRing(e.x, e.y, 38, ENEMY)
    sound.explode(false)
    if (withScore) score += 50
    kills++
  }

  const emitHud = (): void => {
    const stats: HudStats = {
      score,
      shield,
      maxShield: MAX_SHIELD,
      time,
      shots,
      hits,
      kills,
      deaths,
      down,
    }
    engine.callbacks.onHud(stats)
  }

  const measure = (): void => {
    const r = field.getBoundingClientRect()
    fw = r.width
    fh = r.height
    dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1)
    const cw = Math.max(1, Math.round(fw * dpr))
    const ch = Math.max(1, Math.round(fh * dpr))
    if (canvas.width !== cw) canvas.width = cw
    if (canvas.height !== ch) canvas.height = ch
    if (!placed) placeShip()
    else {
      sx = clamp(sx, 16, Math.max(16, fw - 16))
      sy = clamp(sy, 16, Math.max(16, fh - 16))
      tx = clamp(tx, 16, Math.max(16, fw - 16))
      ty = clamp(ty, 16, Math.max(16, fh - 16))
    }
  }

  const hurtShip = (): void => {
    if (invuln > 0 || down) return
    shield--
    shakeBy(7)
    sound.hurt()
    sparks(sx, sy, 12, [ENEMY, '#ffffff'], 300)
    if (shield <= 0) {
      shield = 0
      down = true
      downT = 1.4
      deaths++
      eBullets.length = 0
      shatter(sx - 14, sy - 14, 28, 28, 'target')
      sparks(sx, sy, 24, [ACCENT, '#ffffff'], 420)
      addRing(sx, sy, 90, ACCENT)
      addRing(sx, sy, 50, '#ffffff')
      shakeBy(16)
      sound.shipDown()
    } else {
      invuln = 1.3
    }
  }

  const killTarget = (id: string, t: Target): void => {
    t.alive = false
    t.el.dataset.dead = ''
    const hp = t.opts.hp
    shatter(t.rx, t.ry, t.rw, t.rh, 'target')
    addRing(t.rx + t.rw / 2, t.ry + t.rh / 2, Math.max(t.rw, t.rh) * 0.6 + 30, ACCENT)
    shakeBy(hp >= 60 ? 16 : Math.min(9, 3 + hp * 0.3))
    sound.explode(hp >= 60)
    score += 40 * hp
    engine.callbacks.onTargetDestroyed(id)

    if (t.opts.kind === 'main') {
      let all = true
      for (const o of targets.values()) {
        if (o.opts.kind === 'main' && o.alive) {
          all = false
          break
        }
      }
      if (all) {
        for (let i = 0; i < enemies.length; i++) explodeEnemy(enemies[i], true)
        enemies.length = 0
        eBullets.length = 0
        waveCfg =
          archive && waveCfg
            ? { ...waveCfg, max: Math.max(2, waveCfg.max - 2), every: waveCfg.every * 1.8 }
            : null
        spawnTimer = 2.5
        engine.callbacks.onWaveCleared()
      }
    }
  }

  const hitTarget = (id: string, t: Target, ix: number, iy: number): void => {
    t.hpLeft--
    score += 10
    sound.hit()
    sparks(ix, iy, 4 + ((Math.random() * 3) | 0), ['#ffffff', ACCENT], 220)
    const shell = t.el.querySelector<HTMLElement>('[data-shell]')
    if (shell && typeof shell.animate === 'function') {
      shell.animate(
        [
          { transform: 'translate(3px,-2px) scale(1.03)', filter: 'brightness(1.8)' },
          { transform: 'none', filter: 'none' },
        ],
        { duration: 140 },
      )
    }
    const bar = t.el.querySelector<HTMLElement>('[data-hp]')
    if (bar) bar.style.transform = `scaleX(${Math.max(0, t.hpLeft) / t.opts.hp})`
    if (t.hpLeft <= 0) killTarget(id, t)
  }

  const spawnEnemy = (cfg: EnemyWaveConfig): void => {
    const shooter = Math.random() < cfg.shooterRatio
    const x = rand(40, Math.max(41, fw - 40))
    enemies.push({
      shooter,
      x,
      y: -24,
      baseX: x,
      vy: shooter ? 130 : rand(70, 110),
      amp: rand(40, 120),
      freq: rand(1, 2),
      t: Math.random() * 6,
      hp: shooter ? 4 : 2,
      r: shooter ? 14 : 12,
      fireCd: shooter ? rand(0.8, 1.4) : rand(2.4, 3.6),
      flash: 0,
      rot: Math.random() * 6,
      stopY: fh * rand(0.12, 0.4),
      dir: Math.random() < 0.5 ? -1 : 1,
      age: 0,
    })
  }

  const fireAimed = (x: number, y: number, speed: number, offset: number): void => {
    let a = 0
    if (!down) a = Math.atan2(sx - x, sy - y)
    a += offset
    eBullets.push({ x, y, vx: Math.sin(a) * speed, vy: Math.cos(a) * speed })
  }

  // ---------- update ----------
  const setDock = (id: string | null): void => {
    if (id === dockId) return
    const prev = dockId ? targets.get(dockId)?.access : null
    if (prev) delete prev.dataset.docked
    dockId = id
    dockT = 0
    const next = id ? targets.get(id)?.access : null
    if (next) next.dataset.docked = ''
  }

  const openDock = (): void => {
    if (!dockId) return
    const payload = targets.get(dockId)?.access?.dataset.access
    dockLatch = dockId
    setDock(null)
    ptrFire = false
    if (payload) engine.callbacks.onAccess(payload)
  }

  /** Docking: the ship has to fly onto a revealed card to open it. */
  const updateDock = (dt: number): void => {
    let over: string | null = null
    if (!down) {
      for (const [id, t] of targets) {
        if (t.alive || !t.access) continue
        if (sx >= t.rx && sx <= t.rx + t.rw && sy >= t.ry && sy <= t.ry + t.rh) {
          over = id
          break
        }
      }
    }
    if (dockLatch && over !== dockLatch) dockLatch = null
    setDock(over !== null && over !== dockLatch ? over : null)
    if (!dockId) return
    // Holding fire keeps shooting through the card; resting there opens it.
    if (ptrFire || keyFire) {
      dockT = Math.max(0, dockT - dt * 2)
      return
    }
    dockT += dt
    if (dockT >= DOCK_TIME) openDock()
  }

  const update = (dt: number, fr: DOMRect): void => {
    time += dt

    // keyboard movement
    let kx = 0
    let ky = 0
    if (keys.has('ArrowLeft') || keys.has('KeyA')) kx -= 1
    if (keys.has('ArrowRight') || keys.has('KeyD')) kx += 1
    if (keys.has('ArrowUp') || keys.has('KeyW')) ky -= 1
    if (keys.has('ArrowDown') || keys.has('KeyS')) ky += 1
    if (kx !== 0 || ky !== 0) {
      tx += kx * KEY_SPEED * dt
      ty += ky * KEY_SPEED * dt
    }
    tx = clamp(tx, 16, Math.max(16, fw - 16))
    ty = clamp(ty, 16, Math.max(16, fh - 16))

    // ship
    if (down) {
      downT -= dt
      if (downT <= 0) {
        down = false
        shield = MAX_SHIELD
        invuln = 2
        placeShip()
      }
    } else {
      const k = 1 - Math.exp(-dt * 18)
      const ox = sx
      sx += (tx - sx) * k
      sy += (ty - sy) * k
      const vx = (sx - ox) / dt
      tilt = clamp(vx * 0.0015, -0.35, 0.35)
      if (invuln > 0) invuln -= dt
    }

    updateDock(dt)

    // firing
    if (fireCd > 0) fireCd -= dt
    if ((ptrFire || keyFire) && !down && fireCd <= 0) {
      fireCd = FIRE_INTERVAL
      pBullets.push({ x: sx - 6, y: sy - 14, py: sy - 14 })
      pBullets.push({ x: sx + 6, y: sy - 14, py: sy - 14 })
      shots += 2
      sound.shoot()
    }

    // read target rects (all reads first)
    for (const t of targets.values()) {
      if (!t.alive) continue
      const r = t.el.getBoundingClientRect()
      t.rx = r.left - fr.left - shakeX
      t.ry = r.top - fr.top - shakeY
      t.rw = r.width
      t.rh = r.height
    }

    // player bullets
    for (let i = pBullets.length - 1; i >= 0; i--) {
      const b = pBullets[i]
      if (!b) continue
      b.py = b.y
      b.y += BULLET_VY * dt
      let consumed = false

      for (const [id, t] of targets) {
        if (!t.alive || t.rw <= 0) continue
        if (b.x >= t.rx && b.x <= t.rx + t.rw && b.y <= t.ry + t.rh && b.py >= t.ry) {
          hits++
          hitTarget(id, t, b.x, clamp(b.py, t.ry, t.ry + t.rh))
          consumed = true
          break
        }
      }

      if (!consumed) {
        for (let j = 0; j < enemies.length; j++) {
          const e = enemies[j]
          const reach = e.r + 2
          if (Math.abs(b.x - e.x) < reach && b.y - 6 < e.y + reach && b.py + 6 > e.y - reach) {
            hits++
            e.hp--
            e.flash = 0.08
            sound.hit()
            sparks(b.x, e.y + e.r * 0.5, 3, ['#ffffff', ENEMY], 200)
            if (e.hp <= 0) {
              explodeEnemy(e, true)
              enemies[j] = enemies[enemies.length - 1]
              enemies.pop()
            }
            consumed = true
            break
          }
        }
      }

      if ((consumed || b.y < -20) && i < pBullets.length) {
        pBullets[i] = pBullets[pBullets.length - 1]
        pBullets.pop()
      }
    }

    // drift transforms (writes)
    for (const t of targets.values()) {
      if (!t.alive) continue
      t.t += dt
      const d = t.opts.drift
      if (d) {
        const x = Math.sin(t.t * d.speed + d.phase) * d.ax
        const y = Math.cos(t.t * d.speed * 0.8 + d.phase) * d.ay
        t.el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`
      }
    }

    // boss fire
    for (const t of targets.values()) {
      if (!t.alive || !t.opts.fires) continue
      t.fireCd -= dt
      if (t.fireCd <= 0) {
        t.fireCd = rand(1.3, 1.7)
        const bx = t.rx + t.rw / 2
        const by = t.ry + t.rh
        for (let k = -2; k <= 2; k++) fireAimed(bx, by, 230, k * 0.225)
        sound.enemyShoot()
      }
    }

    // spawning
    if (waveCfg) {
      spawnTimer -= dt
      if (spawnTimer <= 0) {
        if (enemies.length < waveCfg.max) {
          spawnEnemy(waveCfg)
          spawnTimer = waveCfg.every
        } else spawnTimer = 0
      }
    }

    // enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i]
      if (!e) continue
      e.age += dt
      e.t += dt
      e.rot += dt * (e.shooter ? 1.2 : 2.4)
      if (e.flash > 0) e.flash -= dt
      let remove = false

      if (!e.shooter) {
        e.y += e.vy * dt
        const dx = sx - e.baseX
        e.baseX += clamp(dx, -25 * dt, 25 * dt)
        e.x = e.baseX + Math.sin(e.t * e.freq) * e.amp
        if (waveCfg?.dronesFire && e.y > 0) {
          e.fireCd -= dt
          if (e.fireCd <= 0) {
            e.fireCd = rand(2.4, 3.6)
            eBullets.push({ x: e.x, y: e.y + e.r, vx: 0, vy: 220 })
            sound.enemyShoot()
          }
        }
        if (e.y > fh + 30) remove = true
      } else {
        if (e.age > 16) {
          e.y -= 140 * dt
          if (e.y < -40) remove = true
        } else {
          if (e.y < e.stopY) e.y = Math.min(e.stopY, e.y + e.vy * dt)
          else {
            e.x += e.dir * 90 * dt
            if (e.x < 24) {
              e.x = 24
              e.dir = 1
            } else if (e.x > fw - 24) {
              e.x = fw - 24
              e.dir = -1
            }
          }
          if (e.y >= e.stopY - 1) {
            e.fireCd -= dt
            if (e.fireCd <= 0) {
              e.fireCd = rand(1.3, 2.1)
              fireAimed(e.x, e.y + e.r, 240, 0)
              sound.enemyShoot()
            }
          }
        }
      }

      if (!remove && !down) {
        const dx = e.x - sx
        const dy = e.y - sy
        const rr = e.r + SHIP_RADIUS
        if (dx * dx + dy * dy < rr * rr) hurtShip()
      }

      if (remove && i < enemies.length) {
        enemies[i] = enemies[enemies.length - 1]
        enemies.pop()
      }
    }

    // enemy bullets
    for (let i = eBullets.length - 1; i >= 0; i--) {
      const b = eBullets[i]
      if (!b) continue
      b.x += b.vx * dt
      b.y += b.vy * dt
      let remove = b.x < -20 || b.x > fw + 20 || b.y < -20 || b.y > fh + 20
      if (!remove && !down && invuln <= 0) {
        const dx = b.x - sx
        const dy = b.y - sy
        const rr = SHIP_RADIUS + 4
        if (dx * dx + dy * dy < rr * rr) {
          hurtShip()
          remove = true
        }
      }
      if (remove && i < eBullets.length) {
        eBullets[i] = eBullets[eBullets.length - 1]
        eBullets.pop()
      }
    }
  }

  const updateParticles = (dt: number): void => {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.life -= dt
      if (p.life <= 0) {
        particles[i] = particles[particles.length - 1]
        particles.pop()
        continue
      }
      p.vy += p.grav * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.rot += p.vr * dt
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]
      r.life -= dt
      if (r.life <= 0) {
        rings[i] = rings[rings.length - 1]
        rings.pop()
        continue
      }
      const f = 1 - r.life / r.max
      r.r = 4 + (r.maxR - 4) * (1 - (1 - f) * (1 - f))
    }
  }

  // ---------- draw ----------
  const draw = (c: CanvasRenderingContext2D, ts: number): void => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    c.clearRect(0, 0, fw, fh)
    c.globalAlpha = 1
    c.globalCompositeOperation = 'source-over'

    // particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]
      const a = p.life / p.max
      const s = p.size * (0.5 + 0.5 * a)
      c.globalAlpha = a > 0.6 ? 1 : a / 0.6
      c.fillStyle = p.color
      if (p.vr !== 0) {
        const cs = Math.cos(p.rot) * dpr
        const sn = Math.sin(p.rot) * dpr
        c.setTransform(cs, sn, -sn, cs, p.x * dpr, p.y * dpr)
        c.fillRect(-s / 2, -s / 2, s, s)
      } else {
        c.setTransform(dpr, 0, 0, dpr, 0, 0)
        c.fillRect(p.x - s / 2, p.y - s / 2, s, s)
      }
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0)

    // rings
    c.lineWidth = 2
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i]
      c.globalAlpha = Math.max(0, r.life / r.max)
      c.strokeStyle = r.color
      c.beginPath()
      c.arc(r.x, r.y, r.r, 0, Math.PI * 2)
      c.stroke()
    }
    c.globalAlpha = 1

    // enemy bullets
    for (let i = 0; i < eBullets.length; i++) {
      const b = eBullets[i]
      c.setTransform(dpr, 0, 0, dpr, b.x * dpr, b.y * dpr)
      if (bulletGlow) {
        c.globalCompositeOperation = 'lighter'
        c.fillStyle = bulletGlow
        c.fillRect(-10, -10, 20, 20)
        c.globalCompositeOperation = 'source-over'
      }
      c.fillStyle = ENEMY
      c.beginPath()
      c.arc(0, 0, 4, 0, Math.PI * 2)
      c.fill()
      c.fillStyle = '#ffffff'
      c.beginPath()
      c.arc(0, 0, 2, 0, Math.PI * 2)
      c.fill()
    }

    // enemies
    c.lineWidth = 2
    c.lineJoin = 'round'
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i]
      const cs = Math.cos(e.rot) * dpr
      const sn = Math.sin(e.rot) * dpr
      const col = e.flash > 0 ? '#ffffff' : ENEMY
      c.strokeStyle = col
      c.fillStyle = col
      c.setTransform(cs, sn, -sn, cs, e.x * dpr, e.y * dpr)
      c.beginPath()
      if (!e.shooter) {
        c.moveTo(0, -e.r)
        c.lineTo(e.r, 0)
        c.lineTo(0, e.r)
        c.lineTo(-e.r, 0)
        c.closePath()
        c.stroke()
        c.fillRect(-3.5, -3.5, 7, 7)
      } else {
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2
          const px = Math.cos(a) * e.r
          const py = Math.sin(a) * e.r
          if (k === 0) c.moveTo(px, py)
          else c.lineTo(px, py)
        }
        c.closePath()
        c.stroke()
        // eye looks toward the ship
        c.setTransform(dpr, 0, 0, dpr, e.x * dpr, e.y * dpr)
        let ex = sx - e.x
        let ey = sy - e.y
        const len = Math.hypot(ex, ey) || 1
        ex = (ex / len) * e.r * 0.4
        ey = (ey / len) * e.r * 0.4
        c.fillStyle = e.flash > 0 ? '#ffffff' : '#ffd6de'
        c.beginPath()
        c.arc(ex, ey, 3.2, 0, Math.PI * 2)
        c.fill()
      }
    }
    c.setTransform(dpr, 0, 0, dpr, 0, 0)

    // player bullets
    c.globalCompositeOperation = 'lighter'
    for (let i = 0; i < pBullets.length; i++) {
      const b = pBullets[i]
      c.globalAlpha = 0.22
      c.fillStyle = ACCENT
      c.fillRect(b.x - 3.5, b.y - 9, 7, 18)
      c.globalAlpha = 1
      c.fillRect(b.x - 1, b.y - 6, 2, 12)
    }
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 1

    // ship
    if ((state === 'playing' || state === 'paused') && !down) {
      const blink = invuln > 0 && Math.floor(invuln * 14) % 2 === 0
      if (!blink) {
        const cs = Math.cos(tilt) * dpr
        const sn = Math.sin(tilt) * dpr
        c.setTransform(cs, sn, -sn, cs, sx * dpr, sy * dpr)
        if (shipGlow) {
          c.globalCompositeOperation = 'lighter'
          c.fillStyle = shipGlow
          c.fillRect(-26, -26, 52, 52)
          c.globalCompositeOperation = 'source-over'
        }
        // thruster
        const flick = 7 + Math.sin(ts * 0.05) * 2 + Math.random() * 4
        c.fillStyle = '#ffffff'
        c.beginPath()
        c.moveTo(-3, 6)
        c.lineTo(3, 6)
        c.lineTo(0, 6 + flick)
        c.closePath()
        c.globalAlpha = 0.85
        c.fill()
        c.fillStyle = ACCENT
        c.globalAlpha = 0.6
        c.beginPath()
        c.moveTo(-5, 6)
        c.lineTo(5, 6)
        c.lineTo(0, 6 + flick * 1.5)
        c.closePath()
        c.fill()
        c.globalAlpha = 1
        // hull
        c.beginPath()
        c.moveTo(0, -12)
        c.lineTo(9, 10)
        c.lineTo(0, 5)
        c.lineTo(-9, 10)
        c.closePath()
        c.fillStyle = ACCENT
        c.fill()
        c.strokeStyle = '#ffffff'
        c.lineWidth = 1
        c.stroke()
        c.setTransform(dpr, 0, 0, dpr, 0, 0)
        // docking progress ring
        if (dockId) {
          const p = Math.min(1, dockT / DOCK_TIME)
          c.lineWidth = 2
          c.strokeStyle = 'rgba(255,255,255,0.18)'
          c.beginPath()
          c.arc(sx, sy, 22, 0, Math.PI * 2)
          c.stroke()
          c.strokeStyle = ACCENT
          c.beginPath()
          c.arc(sx, sy, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p)
          c.stroke()
        }
      }
    }
  }

  // ---------- loop ----------
  const frame = (ts: number): void => {
    raf = requestAnimationFrame(frame)
    const dt = lastTs ? Math.min(1 / 30, (ts - lastTs) / 1000) : 0
    lastTs = ts
    if (!ctx || dt <= 0) return

    const fr = field.getBoundingClientRect()

    if (state === 'playing') {
      update(dt, fr)
      hudAcc += dt
      if (hudAcc >= 0.125) {
        hudAcc = 0
        emitHud()
      }
    }
    if (state !== 'paused') {
      updateParticles(dt)
      if (shakeAmp > 0) shakeAmp *= Math.exp(-dt * 9)
    }

    // shake
    if (!reducedMotion && shakeAmp > 0.15) {
      shakeX = (Math.random() * 2 - 1) * shakeAmp
      shakeY = (Math.random() * 2 - 1) * shakeAmp
      stage.style.transform = `translate(${shakeX.toFixed(1)}px,${shakeY.toFixed(1)}px)`
      shakeApplied = true
    } else if (shakeApplied) {
      shakeAmp = 0
      shakeX = 0
      shakeY = 0
      stage.style.transform = ''
      shakeApplied = false
    }

    draw(ctx, ts)
  }

  // ---------- input ----------
  const onPointerMove = (ev: PointerEvent): void => {
    const r = field.getBoundingClientRect()
    tx = ev.clientX - r.left
    ty = ev.clientY - r.top
  }
  const onPointerDown = (ev: PointerEvent): void => {
    if (ev.button !== 0) return
    onPointerMove(ev)
    if (state !== 'playing') return
    // A click while docked on a card opens it right away instead of shooting.
    if (dockId) {
      ev.preventDefault()
      openDock()
      return
    }
    // Without this the press starts a text selection or a native drag on the
    // targets' text/images, which fires pointercancel and stops the firing.
    ev.preventDefault()
    try {
      field.setPointerCapture(ev.pointerId)
    } catch {
      // pointer already gone
    }
    ptrFire = true
  }
  const onPointerUp = (): void => {
    ptrFire = false
  }
  const blockWhilePlaying = (ev: Event): void => {
    if (state === 'playing') ev.preventDefault()
  }
  const isGameKey = (code: string): boolean =>
    code === 'Space' ||
    code === 'ArrowLeft' ||
    code === 'ArrowRight' ||
    code === 'ArrowUp' ||
    code === 'ArrowDown'
  const onKeyDown = (ev: KeyboardEvent): void => {
    const code = ev.code
    if (state === 'playing' && isGameKey(code)) ev.preventDefault()
    if (code === 'Space') {
      if (state === 'playing') keyFire = true
    } else if (
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'KeyA' ||
      code === 'KeyD' ||
      code === 'KeyW' ||
      code === 'KeyS'
    ) {
      keys.add(code)
    }
  }
  const onKeyUp = (ev: KeyboardEvent): void => {
    const code = ev.code
    if (state === 'playing' && isGameKey(code)) ev.preventDefault()
    if (code === 'Space') keyFire = false
    else keys.delete(code)
  }

  // ---------- public ----------
  const engine: Engine = {
    callbacks: opts.callbacks,

    mount() {
      if (mounted) return
      ctx = canvas.getContext('2d')
      if (!ctx) return
      mounted = true

      const g1 = ctx.createRadialGradient(0, 0, 0, 0, 0, 26)
      g1.addColorStop(0, 'rgba(0,255,153,0.35)')
      g1.addColorStop(1, 'rgba(0,255,153,0)')
      shipGlow = g1
      const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, 10)
      g2.addColorStop(0, 'rgba(255,77,109,0.7)')
      g2.addColorStop(1, 'rgba(255,77,109,0)')
      bulletGlow = g2

      measure()
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => measure())
        ro.observe(field)
      }
      field.addEventListener('pointermove', onPointerMove)
      field.addEventListener('pointerdown', onPointerDown)
      field.addEventListener('dragstart', blockWhilePlaying)
      field.addEventListener('selectstart', blockWhilePlaying)
      field.addEventListener('contextmenu', blockWhilePlaying)
      window.addEventListener('pointerup', onPointerUp)
      window.addEventListener('pointercancel', onPointerUp)
      window.addEventListener('keydown', onKeyDown)
      window.addEventListener('keyup', onKeyUp)
      lastTs = 0
      raf = requestAnimationFrame(frame)
    },

    destroy() {
      if (!mounted) return
      mounted = false
      cancelAnimationFrame(raf)
      ro?.disconnect()
      ro = null
      field.removeEventListener('pointermove', onPointerMove)
      field.removeEventListener('pointerdown', onPointerDown)
      field.removeEventListener('dragstart', blockWhilePlaying)
      field.removeEventListener('selectstart', blockWhilePlaying)
      field.removeEventListener('contextmenu', blockWhilePlaying)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      stage.style.transform = ''
      shakeApplied = false
      shakeAmp = 0
      ptrFire = false
      keyFire = false
      keys.clear()
      ctx = null
    },

    setState(next) {
      setDock(null)
      state = next
      if (next !== 'playing') {
        ptrFire = false
        keyFire = false
        keys.clear()
      }
      // Leaving the run: nothing in flight should hang over the end/title screens.
      if (next === 'complete' || next === 'title') {
        pBullets.length = 0
        eBullets.length = 0
        enemies.length = 0
        waveCfg = null
      }
      if (next === 'playing') hudAcc = 0
      emitHud()
    },

    resetRun() {
      dockLatch = null
      setDock(null)
      score = 0
      shots = 0
      hits = 0
      kills = 0
      deaths = 0
      time = 0
      shield = MAX_SHIELD
      invuln = 0
      down = false
      downT = 0
      fireCd = 0
      hudAcc = 0
      enemies.length = 0
      pBullets.length = 0
      eBullets.length = 0
      particles.length = 0
      rings.length = 0
      waveCfg = null
      spawnTimer = 1.5
      shakeAmp = 0
      placeShip()
      emitHud()
    },

    setWave(config: WaveConfig) {
      archive = config.archive === true
      dockLatch = null
      setDock(null)
      waveCfg = config.enemies
      spawnTimer = 1.5
    },

    register(id, el, options) {
      const t: Target = {
        el,
        access: el.querySelector<HTMLElement>('[data-access]'),
        opts: options,
        hpLeft: options.hp,
        alive: true,
        t: Math.random() * 10,
        fireCd: rand(1.3, 1.7),
        rx: 0,
        ry: 0,
        rw: 0,
        rh: 0,
      }
      targets.set(id, t)
      return () => {
        if (targets.get(id) === t) targets.delete(id)
      }
    },
  }

  return engine
}
