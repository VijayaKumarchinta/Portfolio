import { ref, computed, watch, type Ref, type ComputedRef } from 'vue'
import type { JayAnimationState } from '~/data/jayStory'
import type { JaySpace, JayDoorway, JayExhibit } from '~/data/jayStory'

/**
 * Character navigation and state controller for the explorable 3D world.
 *
 * This composable owns the decision layer for Jay's movement and reactions in
 * the building: where he is trying to go, what he is looking at, and which
 * state he is in right now.
 *
 * It does not directly move Three.js objects. The scene reads this state and
 * performs the actual movement, rotation, and animation steps. That keeps
 * navigation, animation, camera, and pointer interaction on one controlled
 * shared path instead of letting them compete over Jay's transform.
 *
 * In Phase 2 this is a shell. It is wired so the later door and exhibit
 * interactions can be added without retrofitting the existing scroll-driven
 * journey.
 */

export type JayCharacterState =
  | 'idle'
  | 'observing'
  | 'attention'
  | 'turning'
  | 'walking'
  | 'approaching'
  | 'entering'
  | 'interacting'
  | 'explaining'
  | 'returning'
  | 'paused'

/** Where Jay is trying to go or look at next. */
export interface JayNavigationTarget {
  /** Which space or object is the current target. */
  kind: 'space' | 'doorway' | 'exhibit' | 'world-position'
  /** Stable id of the target, when the target has one. */
  id?: string
  /** Destination position for world-position targets. */
  x?: number
  z?: number
  /** When true, Jay should turn to face the target as part of this move. */
  faceTarget?: boolean
}

/** One interactable object the pointer can hit. */
export interface JayRayTarget {
  id: string
  /** Scene-managed label for the target. */
  label: string
  /** Current hover state, owned by the scene raycaster. */
  hovered: boolean
  /** Current selection state, owned by the scene interaction layer. */
  selected: boolean
}

/** Public navigation status exposed to the scene and UI. */
export interface JayNavigationStatus {
  state: JayCharacterState
  target: JayNavigationTarget
  /** True when navigation has an active move request that is being handled. */
  active: boolean
  /** True when the visitor has clicked a door to move between rooms. */
  doorTransition: boolean
  /** True when the visitor has selected an exhibit. */
  exhibitSelected: boolean
  /** Current interactable targets known to the scene. */
  rayTargets: JayRayTarget[]
  /** Current room the visitor is inside. */
  currentRoomId: string | null
}

/**
 * Shared navigation shell used by the scene and later UI.
 *
 * The first slice starts Jay in the introduction room, with no active target.
 */
function createInitialTarget(): JayNavigationTarget {
  return {
    kind: 'space',
    id: undefined as undefined,
    x: undefined,
    z: undefined,
    faceTarget: false,
  }
}

function createInitialRayTargets(): JayRayTarget[] {
  return []
}

const state = ref<JayCharacterState>('idle')
const target = ref<JayNavigationTarget>(createInitialTarget())
const active = ref(false)
const doorTransition = ref(false)
const exhibitSelected = ref(false)
const rayTargets = ref<JayRayTarget[]>(createInitialRayTargets())
const currentRoomId = ref<string | null>(null)

const status = computed<JayNavigationStatus>(() => ({
  state: state.value,
  target: target.value,
  active: active.value,
  doorTransition: doorTransition.value,
  exhibitSelected: exhibitSelected.value,
  rayTargets: rayTargets.value,
  currentRoomId: currentRoomId.value,
}))

/**
 * Set the current room for the visitor.
 *
 * This is the room-tracking anchor for the explorable world. It is updated by
 * the navigation controller when the visitor moves between connected spaces.
 */
function setCurrentRoom(roomId: string | null) {
  currentRoomId.value = roomId
}

/**
 * Request a new navigation target.
 *
 * If Jay is already moving, this request is treated as a redirect or cancel
 * depending on the new target. Door transitions are not interrupted by casual
 * pointer events.
 */
function setTarget(next: JayNavigationTarget) {
  target.value = next
  active.value = true
}

/**
 * Start a door transition.
 *
 * This is the controlled path for moving between rooms. It sets the target
 * doorway and marks the transition as active so the scene can sequence the
 * approach, door open, crossing, and camera movement.
 */
function startDoorTransition(door: JayDoorway) {
  target.value = {
    kind: 'doorway',
    id: door.id,
    x: door.x,
    z: door.z,
    faceTarget: true,
  }
  active.value = true
  doorTransition.value = true
}

/**
 * Finish the current door transition and move the visitor into the next room.
 */
function finishDoorTransition(roomId: string) {
  doorTransition.value = false
  setCurrentRoom(roomId)
  setTarget(createInitialTarget())
}

/**
 * Select an exhibit.
 *
 * This starts the controlled exhibit interaction: Jay approaches the exhibit,
 * turns toward it, and the Vue panel can open with the exhibit explanation.
 */
function selectExhibit(exhibit: JayExhibit) {
  target.value = {
    kind: 'exhibit',
    id: exhibit.id,
    x: exhibit.x,
    z: exhibit.z,
    faceTarget: true,
  }
  active.value = true
  exhibitSelected.value = true
}

/**
 * Release the current exhibit selection.
 */
function releaseExhibit() {
  exhibitSelected.value = false
  setTarget(createInitialTarget())
  active.value = false
}

/**
 * Update the character state directly.
 *
 * This is used by the scene when it has finished a movement or reaction and
 * the controlled state needs to move to the next valid stage.
 */
function setState(next: JayCharacterState) {
  state.value = next
}

/**
 * Return the current state to idle without starting a new action.
 */
function returnToIdle() {
  state.value = 'idle'
  setTarget(createInitialTarget())
  active.value = false
}

/**
 * Register or update a raycast target in the scene.
 *
 * The scene owns the raycasting and the hover/selected booleans. This helper
 * keeps the navigation shell in sync with the scene-managed target list.
 */
function syncRayTargets(targets: JayRayTarget[]) {
  rayTargets.value = targets
}

/**
 * Find a ray target by id.
 */
function findRayTarget(id: string): JayRayTarget | undefined {
  return rayTargets.value.find((item) => item.id === id)
}

/**
 * Mark a target as hovered.
 */
function setRayTargetHovered(id: string, hovered: boolean) {
  const item = findRayTarget(id)
  if (!item) return
  item.hovered = hovered
}

/**
 * Mark a target as selected.
 */
function setRayTargetSelected(id: string, selected: boolean) {
  const item = findRayTarget(id)
  if (!item) return
  item.selected = selected
}

export function useJayNavigation() {
  return {
    state,
    target,
    active,
    doorTransition,
    exhibitSelected,
    rayTargets,
    currentRoomId,
    status,
    setCurrentRoom,
    setTarget,
    startDoorTransition,
    finishDoorTransition,
    selectExhibit,
    releaseExhibit,
    setState,
    returnToIdle,
    syncRayTargets,
    setRayTargetHovered,
    setRayTargetSelected,
    findRayTarget,
  }
}
