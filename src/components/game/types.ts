/**
 * Contract shared by the arcade home (desktop "game mode").
 * engine.ts implements Engine, sound.ts implements Sound,
 * arcade.tsx / waves.tsx drive them from React.
 */

export type TargetKind = 'main' | 'next'

/** Gentle floating motion applied by the engine as `el.style.transform`. */
export type Drift = {
  /** Horizontal amplitude in px. */
  ax: number
  /** Vertical amplitude in px. */
  ay: number
  /** Angular speed in rad/s. */
  speed: number
  /** Phase offset in rad. */
  phase: number
}

export type TargetOptions = {
  /** Hits needed to destroy it. */
  hp: number
  /** 'main' targets count toward clearing the wave; 'next' is the "advance" block. */
  kind: TargetKind
  drift?: Drift
  /** Boss: fires bullet spreads at the ship while alive. */
  fires?: boolean
}

export type EnemyWaveConfig = {
  /** Max enemies alive at once. */
  max: number
  /** Seconds between spawns. */
  every: number
  /** 0..1 share of spawns that are shooters (the rest are drones). */
  shooterRatio: number
  /** Whether drones also fire straight down. */
  dronesFire: boolean
}

export type WaveConfig = {
  enemies: EnemyWaveConfig | null
  /** Revealed cards can be opened; enemies keep coming (lighter) after the clear. */
  archive?: boolean
}

export type EngineState = 'title' | 'playing' | 'paused' | 'complete'

export type HudStats = {
  score: number
  /** 0..maxShield */
  shield: number
  maxShield: number
  /** Seconds spent in 'playing'. */
  time: number
  shots: number
  hits: number
  kills: number
  deaths: number
  /** True while the ship is destroyed and respawning. */
  down: boolean
}

export type EngineCallbacks = {
  /** A target reached 0 hp (its element already got `data-dead`). */
  onTargetDestroyed: (id: string) => void
  /** Every 'main' target registered for the wave is dead. */
  onWaveCleared: () => void
  /** The ship docked on a revealed card long enough (or clicked there): its `data-access` value. */
  onAccess: (payload: string) => void
  /** Throttled (~8 Hz) HUD snapshot. */
  onHud: (stats: HudStats) => void
}

export interface Engine {
  /** Starts the rAF loop, listeners and the ResizeObserver. */
  mount(): void
  /** Stops everything and removes listeners. */
  destroy(): void
  setState(state: EngineState): void
  /** Resets score, timer, shield, enemies, bullets, particles. */
  resetRun(): void
  /** Sets enemy spawning for the current wave. */
  setWave(config: WaveConfig): void
  /**
   * Registers a DOM target. Returns the cleanup (unregister).
   * The element must not use CSS transforms itself: the engine owns `style.transform`.
   * Inside it, an element with `data-shell` gets the hit flash and one with `data-hp`
   * gets `style.transform = scaleX(hpLeft / hp)`.
   */
  register(id: string, el: HTMLElement, options: TargetOptions): () => void
  callbacks: EngineCallbacks
}

export interface Sound {
  /** Creates/resumes the AudioContext. Call from a user gesture. */
  init(): void
  /** Closes the AudioContext and stops music. */
  dispose(): void
  muted: boolean
  setMuted(muted: boolean): void
  startMusic(): void
  stopMusic(): void
  shoot(): void
  hit(): void
  explode(big?: boolean): void
  enemyShoot(): void
  hurt(): void
  shipDown(): void
  waveClear(): void
  start(): void
  advance(): void
}
