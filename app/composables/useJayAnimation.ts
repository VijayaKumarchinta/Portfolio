import {
  LoopOnce,
  LoopRepeat,
  type AnimationAction,
  type AnimationClip,
  type AnimationMixer,
} from 'three'
import type { JayAnimationState } from '~/data/jayStory'

/** Map journey states to the clip names baked into jay.glb. */
export const JAY_CLIP_BY_STATE: Record<JayAnimationState, string> = {
  entrance: 'Entrance',
  idle: 'Idle',
  walk: 'Walk',
  walkBackward: 'WalkBackward',
  turnLeft: 'TurnLeft',
  turnRight: 'TurnRight',
  lookAround: 'LookAround',
  lookAtVisitor: 'LookAtVisitor',
  wave: 'Wave',
  point: 'Point',
  celebrate: 'Celebrate',
  think: 'Think',
  farewell: 'Farewell',
}

export interface JayPlayOptions {
  loop?: boolean
  fade?: number
  timeScale?: number
  force?: boolean
}

export interface JayAnimator {
  readonly available: JayAnimationState[]
  readonly current: JayAnimationState | null
  has(state: JayAnimationState): boolean
  play(state: JayAnimationState, options?: JayPlayOptions): boolean
  playOnce(state: JayAnimationState, options?: { fade?: number }): number
  update(dt: number): void
  dispose(): void
  onFinished: ((state: JayAnimationState) => void) | null
}

/**
 * Small AnimationMixer controller for Jay.
 *
 * - Only clips that exist in the loaded model are exposed.
 * - Transitions use fadeIn/fadeOut so direction changes never stack actions.
 * - One-shot clips (Entrance, Wave, Point, Celebrate, LookAround, LookAtVisitor,
 *   Think, Farewell) report completion.
 */
export function useJayAnimation(mixer: AnimationMixer, clips: AnimationClip[]): JayAnimator {
  const clipsByName = new Map(clips.map((clip) => [clip.name, clip]))
  const actions = new Map<JayAnimationState, AnimationAction>()

  for (const [state, clipName] of Object.entries(JAY_CLIP_BY_STATE) as Array<[JayAnimationState, string]>) {
    const clip = clipsByName.get(clipName)
    if (!clip) continue
    actions.set(state, mixer.clipAction(clip))
  }

  let current: JayAnimationState | null = null
  let currentAction: AnimationAction | null = null
  let oneShot: JayAnimationState | null = null

  const handleFinished = (event: { action: AnimationAction }) => {
    if (!oneShot || !currentAction || event.action !== currentAction) return
    const finished = oneShot
    oneShot = null
    if (current === finished) current = null
    api.onFinished?.(finished)
  }
  mixer.addEventListener('finished', handleFinished)

  function play(state: JayAnimationState, options: JayPlayOptions = {}): boolean {
    const next = actions.get(state)
    if (!next) return false
    const fade = options.fade ?? 0.22
    const loop = options.loop ?? true
    const timeScale = options.timeScale ?? 1

    if (current === state && !options.force) {
      if (loop) next.setEffectiveTimeScale(timeScale)
      return true
    }

    const prev = currentAction
    if (prev === next) {
      next.reset()
      next.setLoop(loop ? LoopRepeat : LoopOnce, loop ? Infinity : 1)
      next.clampWhenFinished = !loop
      next.setEffectiveTimeScale(timeScale)
      next.setEffectiveWeight(1)
      next.play()
    } else {
      if (prev) {
        if (fade > 0) prev.fadeOut(fade)
        else prev.stop()
      }
      next.reset()
      next.setLoop(loop ? LoopRepeat : LoopOnce, loop ? Infinity : 1)
      next.clampWhenFinished = !loop
      next.setEffectiveTimeScale(timeScale)
      next.setEffectiveWeight(1)
      if (fade > 0) next.fadeIn(fade)
      next.play()
    }

    current = state
    currentAction = next
    oneShot = loop ? null : state
    return true
  }

  function playOnce(state: JayAnimationState, options: { fade?: number } = {}): number {
    const action = actions.get(state)
    if (!action) return 0
    const clip = action.getClip()
    play(state, { loop: false, fade: options.fade ?? 0.18, force: true })
    return clip.duration
  }

  function update(dt: number) {
    mixer.update(dt)
  }

  function dispose() {
    mixer.removeEventListener('finished', handleFinished)
    mixer.stopAllAction()
    for (const action of actions.values()) action.stop()
    actions.clear()
    clipsByName.clear()
    current = null
    currentAction = null
    oneShot = null
  }

  const api: JayAnimator = {
    onFinished: null,
    get available() {
      return [...actions.keys()]
    },
    get current() {
      return current
    },
    has(state) {
      return actions.has(state)
    },
    play,
    playOnce,
    update,
    dispose,
  }

  return api
}
