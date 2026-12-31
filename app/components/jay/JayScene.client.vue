<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch, type WatchStopHandle } from 'vue'
import type * as ThreeNS from 'three'
import modelUrl from '~/assets/jay/models/jay.glb?url'
import { useJayJourney } from '~/composables/useJayJourney'
import { useJayNavigation } from '~/composables/useJayNavigation'
import {
  ARCH_DOORWAYS,
  ARCH_EXHIBITS,
  ARCH_ROOMS,
  getRoomAt,
  getRoomById,
  validateBuildingLayout,
} from '~/data/v10-layout'
import { jayChapters, jaySlice, type JayAnimationState } from '~/data/jayStory'

/**
 * Persistent Three.js canvas for Jay inside the V10 Open-Plan Architectural Building.
 *
 * - Client only: Three.js, GLTFLoader, and the building generator load after mount.
 * - One WebGL renderer, one animation loop, complete disposal on unmount.
 * - Jay physically walks along ARCH_WAYPOINTS through real wall doorway cutouts.
 * - Camera frames Jay AND the room's sightline into the next connected space.
 * - Renders an immediate synchronous first frame so Jay is visible on load.
 */
const canvasRef = ref<HTMLCanvasElement | null>(null)
const journey = useJayJourney()
const navigation = useJayNavigation()

const REQUIRED_STATES: JayAnimationState[] = [
  'entrance',
  'idle',
  'walk',
  'walkBackward',
  'turnLeft',
  'turnRight',
  'lookAround',
  'lookAtVisitor',
  'wave',
  'point',
  'celebrate',
  'think',
  'farewell',
]

const IDLE_VARIANTS: JayAnimationState[] = ['lookAround', 'lookAtVisitor', 'think']

let disposed = false
let teardown: (() => void) | null = null

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function wrapAngle(angle: number): number {
  let value = angle
  while (value > Math.PI) value -= Math.PI * 2
  while (value < -Math.PI) value += Math.PI * 2
  return value
}

onMounted(() => {
  void initScene()
})

onBeforeUnmount(() => {
  disposed = true
  teardown?.()
  teardown = null
})

interface ViewFrame {
  narrow: boolean
  fov: number
  width: number
  height: number
  aspect: number
  offsetX: number
  offsetY: number
  distScale: number
}

async function initScene(): Promise<void> {
  const canvas = canvasRef.value
  if (!canvas) return
  const canvasEl: HTMLCanvasElement = canvas
  journey.setRenderStatus('loading')

  if (import.meta.dev) {
    const issues = validateBuildingLayout()
    if (issues.length > 0) {
      console.warn('[Jay] Architectural layout validation issues:', issues)
    }
  }

  let T: typeof import('three')
  let GLTFLoaderCtor: typeof import('three/examples/jsm/loaders/GLTFLoader.js').GLTFLoader
  let useJayAnimationFn: typeof import('~/composables/useJayAnimation').useJayAnimation
  let createJayWorldFn: typeof import('~/utils/jayWorld').createJayWorld
  let pathMod: typeof import('~/utils/jayPath')

  try {
    const [threeMod, loaderMod, animationMod, worldMod, pathImport] = await Promise.all([
      import('three'),
      import('three/examples/jsm/loaders/GLTFLoader.js'),
      import('~/composables/useJayAnimation'),
      import('~/utils/jayWorld'),
      import('~/utils/jayPath'),
    ])
    T = threeMod
    GLTFLoaderCtor = loaderMod.GLTFLoader
    useJayAnimationFn = animationMod.useJayAnimation
    createJayWorldFn = worldMod.createJayWorld
    pathMod = pathImport
  } catch (error) {
    console.warn('[Jay] Could not load the 3D runtime.', error)
    if (!disposed) journey.setRenderStatus('failed')
    return
  }
  if (disposed) return

  const lowDetail = window.innerWidth < 768

  let renderer: ThreeNS.WebGLRenderer
  try {
    renderer = new T.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: !lowDetail,
      powerPreference: 'high-performance',
    })
  } catch (error) {
    console.warn('[Jay] WebGL is not available.', error)
    journey.setRenderStatus('failed')
    return
  }

  renderer.setClearColor(0xe6decb, 1)
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.04
  if (!lowDetail) {
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
  }

  const scene = new T.Scene()
  scene.background = new T.Color(0xe6decb)
  scene.fog = new T.FogExp2(0xe2d9c5, lowDetail ? 0.013 : 0.015)

  const camera = new T.PerspectiveCamera(40, 1, 0.1, 140)

  // Warm daylight architectural lighting so Porcelain & Mineral walls and Jay pop clearly.
  const hemi = new T.HemisphereLight(0xfbf6ea, 0xa89880, 1.05)
  const keyLight = new T.DirectionalLight(0xfff1d6, 1.65)
  keyLight.position.set(16, 22, 24)
  if (!lowDetail) {
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(2048, 2048)
    keyLight.shadow.camera.near = 2
    keyLight.shadow.camera.far = 75
    keyLight.shadow.camera.left = -28
    keyLight.shadow.camera.right = 28
    keyLight.shadow.camera.top = 24
    keyLight.shadow.camera.bottom = -24
    keyLight.shadow.bias = -0.0004
    keyLight.shadow.normalBias = 0.03
  }
  const rimLight = new T.DirectionalLight(0xb8c9c2, 0.72)
  rimLight.position.set(-14, 10, -14)
  const followLight = new T.PointLight(0xffebd0, 4.2, 10, 1.6)
  scene.add(hemi, keyLight, keyLight.target, rimLight, followLight)

  // Build the connected open-plan architectural building
  const world = createJayWorldFn({
    stations: pathMod.JAY_STATIONS,
    panels: jayChapters.map((item) => ({
      number: item.number,
      title: item.title,
      tags: item.panelTags,
      accent: item.accent,
      kind: item.stationKind,
    })),
    lowDetail,
    slice: {
      rooms: jaySlice.rooms.map((room) => ({
        id: room.id,
        name: room.name,
        chapterId: room.chapterId,
      })),
      exhibits: jaySlice.exhibits.map((exhibit) => ({
        id: exhibit.id,
        roomId: exhibit.roomId,
        x: exhibit.x,
        z: exhibit.z,
        label: exhibit.label,
        chapterId: exhibit.chapterId,
      })),
    },
  })
  scene.add(world.group)

  // Load Jay's rigged GLB
  let gltf
  try {
    const loader = new GLTFLoaderCtor()
    gltf = await loader.loadAsync(modelUrl)
  } catch (error) {
    console.warn('[Jay] Could not load jay.glb.', error)
    if (!disposed) journey.setRenderStatus('failed')
    renderer.dispose()
    world.dispose()
    return
  }
  if (disposed) {
    renderer.dispose()
    world.dispose()
    return
  }

  const jay = gltf.scene
  jay.traverse((object) => {
    const mesh = object as ThreeNS.Mesh
    if (mesh.isMesh) {
      mesh.frustumCulled = false
      mesh.castShadow = !lowDetail
      mesh.receiveShadow = !lowDetail
    }
  })

  // Measure actual rig bounds and ground feet dead-flush on y = 0
  jay.updateMatrixWorld(true)
  const modelBox = new T.Box3().setFromObject(jay)
  const footOffset = Number.isFinite(modelBox.min.y) ? -modelBox.min.y : 0
  const rawHeight = modelBox.max.y - modelBox.min.y
  const modelHeight = Number.isFinite(rawHeight) && rawHeight > 0.2 ? rawHeight : 1.8
  const headHeight = modelHeight - 0.08
  scene.add(jay)

  const mixer = new T.AnimationMixer(jay)
  const animator = useJayAnimationFn(mixer, gltf.animations)
  if (!animator.has('idle')) {
    console.warn('[Jay] The model has no Idle clip; showing fallback.')
    journey.setRenderStatus('failed')
    renderer.dispose()
    world.dispose()
    return
  }
  const missingClips = REQUIRED_STATES.filter((state) => !animator.has(state))
  if (missingClips.length) {
    console.warn('[Jay] Model is missing clips:', missingClips.join(', '))
  }

  // Soft grounded contact shadow beneath Jay's boots
  const shadowMat = new T.MeshBasicMaterial({
    color: 0x3b3126,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  })
  const shadow = new T.Mesh(new T.CircleGeometry(0.58, 24), shadowMat)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = pathMod.JAY_GROUND_Y + 0.015
  scene.add(shadow)

  // ---------------------------------------------------------------------------
  // Local state
  // ---------------------------------------------------------------------------
  // Sync reduced motion immediately on boot so entrance never fires on a race
  // before useJayScrollSync finishes initializing.
  const reduceMql = window.matchMedia('(prefers-reduced-motion: reduce)')
  journey.setReducedMotion(reduceMql.matches)

  let currentProgress = clamp(journey.progress.value, 0, 1)
  let currentRoom = getRoomAt(
    pathMod.sampleJayPath(currentProgress).x,
    pathMod.sampleJayPath(currentProgress).z,
  )
  navigation.setCurrentRoom(currentRoom.id)

    const getIdleYaw = (room = currentRoom) =>    (window.innerWidth < 1024 ? room.idleYawMobile : room.idleYawDesktop) ?? 0

  let yaw = getIdleYaw()
  let reactionActive = false
  let reactionQueue: JayAnimationState[] = []
  let wasMoving = false
  let idleTime = 0
  let idleVariant = 0
  let elapsed = 0
  let rafId = 0
  let lastTime = 0
  let resizeFrame = 0
  let contextLost = false
  let staticMode = journey.paused.value || reduceMql.matches
  let camReady = false

  // Smooth camera target & offset tracking
  const camPos = new T.Vector3()
  const camLook = new T.Vector3()
  const desiredCamPos = new T.Vector3()
  const desiredCamLook = new T.Vector3()
  const curCamOff = new T.Vector3(
    currentRoom.cameraOffset.x,
    currentRoom.cameraOffset.y,
    currentRoom.cameraOffset.z,
  )
  const curLookOff = new T.Vector3(
    currentRoom.lookOffset.x,
    currentRoom.lookOffset.y,
    currentRoom.lookOffset.z,
  )
  const headWorld = new T.Vector3()
  const projected = new T.Vector3()
  let frameSpec: ViewFrame

  // Smooth scroll-independent look override when inspecting an exhibit
  let exhibitFocusTarget: { x: number; z: number } | null = null

  function computeViewFrame(): ViewFrame {
    const width = Math.max(1, canvasEl.clientWidth)
    const height = Math.max(1, canvasEl.clientHeight)
    const narrow = window.innerWidth < 1024
    const aspect = Math.max(0.35, width / height)
    if (!narrow) {
      // One full-viewport background layer: center the scene behind the content.
      return {
        narrow: false,
        fov: 40,
        width,
        height,
        aspect,
        offsetX: 0,
        offsetY: -height * 0.03,
        distScale: 1.0,
      }
    }
    // Tablet & phone: same full-viewport layer. The camera aim (see updateCamera)
    // places Jay right of center, so no view-plane shift is needed here.
    return {
      narrow: true,
      fov: 42,
      width,
      height,
      aspect,
      offsetX: 0,
      offsetY: -height * 0.04,
      distScale: 1.35,
    }
  }

  function applySize() {
    frameSpec = computeViewFrame()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowDetail ? 1.25 : 1.75))
    renderer.setSize(frameSpec.width, frameSpec.height, false)
    camera.aspect = frameSpec.aspect
    camera.fov = frameSpec.fov
    camera.setViewOffset(
      frameSpec.width,
      frameSpec.height,
      frameSpec.offsetX,
      frameSpec.offsetY,
      frameSpec.width,
      frameSpec.height,
    )
    camera.updateProjectionMatrix()
  }

  function updateCamera(dt: number, snap: boolean) {
    const room = getRoomAt(jay.position.x, jay.position.z)
    const rate = snap ? 1 : 1 - Math.exp(-4.2 * dt)

    const narrow = frameSpec.narrow
    const targetOffX = room.cameraOffset.x * (narrow ? 0.62 : 1)
    const targetOffY = room.cameraOffset.y * (narrow ? 0.78 : 1)
    const targetOffZ = room.cameraOffset.z * (narrow ? 0.72 : 1)

    curCamOff.x += (targetOffX * frameSpec.distScale - curCamOff.x) * rate
    curCamOff.y += (targetOffY * frameSpec.distScale - curCamOff.y) * rate
    curCamOff.z += (targetOffZ * frameSpec.distScale - curCamOff.z) * rate

    if (narrow) {
      // Small screens: aim a little left of Jay so he shows right of the text.
      const horiz = Math.hypot(curCamOff.x, curCamOff.z) || 1
      const ax = -curCamOff.x / horiz
      const az = -curCamOff.z / horiz
      const beta = 0.05
      const cosB = Math.cos(beta)
      const sinB = Math.sin(beta)
      // Aim at a point one look-distance from the camera (not from Jay), so the
      // ray passes torso height at Jay and the full body fits the screen.
      const rx = ax * cosB + az * sinB
      const rz = -ax * sinB + az * cosB
      curLookOff.x += (curCamOff.x + rx * horiz - curLookOff.x) * rate
      curLookOff.y += (1.1 - curLookOff.y) * rate
      curLookOff.z += (curCamOff.z + rz * horiz - curLookOff.z) * rate
    } else {
      curLookOff.x += (room.lookOffset.x - curLookOff.x) * rate
      curLookOff.y += (room.lookOffset.y - curLookOff.y) * rate
      curLookOff.z += (room.lookOffset.z - curLookOff.z) * rate
    }

    desiredCamPos.set(jay.position.x + curCamOff.x, curCamOff.y, jay.position.z + curCamOff.z)
    desiredCamLook.set(jay.position.x + curLookOff.x, curLookOff.y, jay.position.z + curLookOff.z)

    if (snap || !camReady) {
      camPos.copy(desiredCamPos)
      camLook.copy(desiredCamLook)
      camReady = true
    } else {
      const follow = 1 - Math.exp(-6.0 * dt)
      camPos.lerp(desiredCamPos, follow)
      camLook.lerp(desiredCamLook, follow)
    }

    camera.position.copy(camPos)
    camera.lookAt(camLook)
    camera.updateMatrixWorld()

    // Keep shadow frustum centered near the active room
    if (!lowDetail) {
      keyLight.position.set(jay.position.x + 12, 20, jay.position.z + 16)
      keyLight.target.position.set(jay.position.x, 0, jay.position.z)
      keyLight.target.updateMatrixWorld()
    }
  }

  function projectAnchor() {
    if (!camReady || !Number.isFinite(camPos.x) || !Number.isFinite(camLook.x)) return
    headWorld.set(jay.position.x, jay.position.y + headHeight, jay.position.z)
    projected.copy(headWorld).project(camera)
    const rect = canvasEl.getBoundingClientRect()
    const x = rect.left + (projected.x * 0.5 + 0.5) * rect.width
    const y = rect.top + (-projected.y * 0.5 + 0.5) * rect.height
    // Skip bad projection frames so the narration panel never jumps to 0,0.
    if (!Number.isFinite(x) || !Number.isFinite(y)) return
    journey.setAnchor(x, y)
  }

  // ---------------------------------------------------------------------------
  // Reactions & animation state
  // ---------------------------------------------------------------------------
  function cancelReactions() {
    reactionActive = false
    reactionQueue = []
  }

  animator.onFinished = () => {
    if (!reactionActive) return
    const next = reactionQueue.shift()
    if (next && animator.has(next)) {
      animator.playOnce(next)
      journey.setAnimationState(next)
      return
    }
    reactionActive = false
    animator.play('idle', { loop: true, fade: 0.25 })
    journey.setAnimationState('idle')
  }

  function startEntrance() {
    if (journey.reducedMotion.value || journey.paused.value) return
    const arrival = (jayChapters[journey.chapter.value]?.arrivalStates ?? []).filter((state) =>
      animator.has(state),
    )
    if (animator.has('entrance')) {
      reactionQueue = arrival.slice()
      reactionActive = true
      animator.playOnce('entrance', { fade: 0.05 })
      journey.setAnimationState('entrance')
      return
    }
    startReactions(journey.chapter.value)
  }

  function startReactions(chapterIndex: number) {
    if (journey.reducedMotion.value || journey.paused.value) return
    const states = (jayChapters[chapterIndex]?.arrivalStates ?? []).filter((state) =>
      animator.has(state),
    )
    if (!states.length) return
    const first = states[0]!
    reactionQueue = states.slice(1)
    reactionActive = true
    animator.playOnce(first)
    journey.setAnimationState(first)
  }

  function scrollToProgress(targetProgress: number) {
    const doc = document.documentElement
    const max = Math.max(1, doc.scrollHeight - window.innerHeight)
    const y = Math.round(pathMod.clamp01(targetProgress) * max)
    window.scrollTo({ top: y, behavior: journey.reducedMotion.value ? 'auto' : 'smooth' })
  }

  // ---------------------------------------------------------------------------
  // Per-frame simulation
  // ---------------------------------------------------------------------------
  function step(dt: number) {
    elapsed += dt
    const targetProgress = clamp(journey.progress.value, 0, 1)
    const previous = currentProgress
    const gap = Math.abs(targetProgress - currentProgress)
    // Gentle smooth walk on normal scrolling; brisker catch-up on large chapter jumps.
    const followRate = gap > 0.18 ? 20 : 12
    currentProgress += (targetProgress - currentProgress) * (1 - Math.exp(-followRate * dt))
    if (gap < 0.00025) currentProgress = targetProgress

    const sample = pathMod.sampleJayPath(currentProgress)
    jay.position.set(sample.x, pathMod.JAY_GROUND_Y + footOffset, sample.z)

    const roomNow = getRoomAt(sample.x, sample.z)
    if (roomNow.id !== currentRoom.id) {
      currentRoom = roomNow
      navigation.setCurrentRoom(roomNow.id)
    }

    const speed =
      dt > 0 ? (Math.abs(currentProgress - previous) * pathMod.JAY_PATH_LENGTH) / dt : 0

    const movingNow = journey.moving.value || Math.abs(targetProgress - currentProgress) > 0.003
    if (wasMoving && !movingNow) startReactions(journey.chapter.value)
    wasMoving = movingNow

    // Natural facing: walk direction when traveling, exhibit when selected, visitor/room when resting
    let targetYaw = getIdleYaw(roomNow)
    const sign: 1 | -1 = journey.direction.value >= 0 ? 1 : -1
    if (movingNow) {
      targetYaw = Math.atan2(sample.dirX * sign, sample.dirZ * sign)
    } else if (exhibitFocusTarget) {
      targetYaw = Math.atan2(
        exhibitFocusTarget.x - jay.position.x,
        exhibitFocusTarget.z - jay.position.z,
      )
    }

    const yawDiff = wrapAngle(targetYaw - yaw)
    const turnRate = Math.abs(yawDiff) > 0.6 ? 5.8 : 9.0
    yaw = wrapAngle(yaw + yawDiff * (1 - Math.exp(-turnRate * dt)))
    jay.rotation.y = yaw

    if (movingNow) {
      if (reactionActive) cancelReactions()
      const facingYaw = Math.atan2(sample.dirX * sign, sample.dirZ * sign)
      const signedTurn = wrapAngle(facingYaw - yaw)
      let state: JayAnimationState = 'walk'
      if (Math.abs(signedTurn) > 0.55) {
        state = sign < 0 ? 'walkBackward' : signedTurn >= 0 ? 'turnLeft' : 'turnRight'
      }
      const timeScale = clamp(speed / 2.2, 0.8, 1.85)
      animator.play(state, { loop: true, timeScale })
      journey.setAnimationState(state)
      idleTime = 0
    } else if (!reactionActive) {
      if (animator.current !== 'idle') {
        animator.play('idle', { loop: true })
        journey.setAnimationState('idle')
      }
      idleTime += dt
      if (idleTime > 8.5) {
        idleTime = 0
        let next = IDLE_VARIANTS[idleVariant % IDLE_VARIANTS.length] ?? 'lookAround'
        idleVariant += 1
        if (!animator.has(next)) next = 'lookAround'
        if (animator.has(next)) {
          reactionActive = true
          reactionQueue = []
          animator.playOnce(next)
          journey.setAnimationState(next)
        }
      }
    }

    animator.update(dt)
    world.update(dt, elapsed, journey.chapter.value)

    shadow.position.set(jay.position.x, pathMod.JAY_GROUND_Y + 0.015, jay.position.z)
    followLight.position.set(jay.position.x + 0.8, 2.75, jay.position.z + 1.8)
    followLight.color.set(currentRoom.lightColor)

    updateCamera(dt, false)
    projectAnchor()
    renderer.render(scene, camera)
  }

  // ---------------------------------------------------------------------------
  // Loop & static rendering
  // ---------------------------------------------------------------------------
  function loop(now: number) {
    rafId = 0
    if (disposed || contextLost || staticMode || document.hidden) return
    const dt = lastTime ? Math.min(0.08, (now - lastTime) / 1000) : 0.016
    lastTime = now
    step(dt)
    if (!disposed && !contextLost) rafId = window.requestAnimationFrame(loop)
  }

  function startLoop() {
    if (rafId || disposed || contextLost) return
    lastTime = 0
    rafId = window.requestAnimationFrame(loop)
  }

  function stopLoop() {
    if (rafId) window.cancelAnimationFrame(rafId)
    rafId = 0
  }

  function renderStatic(preserveProgress = true) {
    if (disposed || contextLost) return
    cancelReactions()
    wasMoving = false
    journey.setMoving(false)
    idleTime = 0
    const chapterIndex = journey.chapter.value
    if (preserveProgress) {
      currentProgress = clamp(journey.progress.value, 0, 1)
    } else {
      currentProgress = pathMod.progressForChapter(chapterIndex)
    }
    const sample = pathMod.sampleJayPath(currentProgress)
    currentRoom = getRoomAt(sample.x, sample.z)
    navigation.setCurrentRoom(currentRoom.id)
    jay.position.set(sample.x, pathMod.JAY_GROUND_Y + footOffset, sample.z)
    yaw = getIdleYaw(currentRoom)
    jay.rotation.y = yaw
    animator.play('idle', { loop: true, fade: 0, force: true })
    mixer.update(0)
    journey.setAnimationState('idle')
    world.setActiveChapter(chapterIndex)
    world.update(0, elapsed, chapterIndex)
    shadow.position.set(sample.x, pathMod.JAY_GROUND_Y + 0.015, sample.z)
    followLight.position.set(sample.x + 0.8, 2.75, sample.z + 1.8)
    followLight.color.set(currentRoom.lightColor)
    updateCamera(0.016, true)
    projectAnchor()
    renderer.render(scene, camera)
  }

  function syncMode() {
    const nextStatic = journey.paused.value || journey.reducedMotion.value
    staticMode = nextStatic
    if (staticMode) {
      stopLoop()
      renderStatic(true)
    } else if (!document.hidden) {
      // Ensure we transition cleanly out of idle without replaying entrance or jumping.
      lastTime = 0
      startLoop()
    }
  }

  function onReduceMotionChange(event: MediaQueryListEvent) {
    journey.setReducedMotion(event.matches)
    if (event.matches) {
      cancelReactions()
      journey.setMoving(false)
    }
    syncMode()
  }

  // ---------------------------------------------------------------------------
  // Pointer raycasting for doorways & exhibit pedestals
  // ---------------------------------------------------------------------------
  let raycaster: ThreeNS.Raycaster | null = new T.Raycaster()
  const pointer = new T.Vector2()
  let activePointerTargetId: string | null = null

  const pointerTargets: Array<{
    id: string
    kind: 'doorway' | 'exhibit'
    objects: ThreeNS.Object3D[]
  }> = []

  for (const door of ARCH_DOORWAYS) {
    const marker = world.roomMarkers.find((item) => item.doorId === door.id)
    if (marker) {
      pointerTargets.push({ id: door.id, kind: 'doorway', objects: [marker.group] })
    }
  }
  for (const exhibit of ARCH_EXHIBITS) {
    const stand = world.exhibitStands.find((item) => item.exhibitId === exhibit.id)
    if (stand) {
      pointerTargets.push({ id: exhibit.id, kind: 'exhibit', objects: [stand.group] })
    }
  }

  function hitTestPointer(clientX: number, clientY: number): string | null {
    if (!raycaster) return null
    const rect = canvasEl.getBoundingClientRect()
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null
    }
    pointer.set(
      ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1,
    )
    raycaster.setFromCamera(pointer, camera)

    for (const target of pointerTargets) {
      const hits = raycaster.intersectObjects(target.objects, true)
      if (hits.length > 0) return target.id
    }
    return null
  }

  function onPointerMove(event: PointerEvent) {
    if (disposed || contextLost) return
    const targetEl = event.target as HTMLElement | null
    if (targetEl && targetEl.closest('a, button, input, textarea, [role="dialog"], .jay-dialogue, .jay-hud')) {
      activePointerTargetId = null
      canvasEl.style.cursor = 'default'
      return
    }
    activePointerTargetId = hitTestPointer(event.clientX, event.clientY)
    canvasEl.style.cursor = activePointerTargetId ? 'pointer' : 'default'
  }

  function onPointerDown(event: PointerEvent) {
    if (disposed || contextLost) return
    const targetEl = event.target as HTMLElement | null
    if (targetEl && targetEl.closest('a, button, input, textarea, [role="dialog"], .jay-dialogue, .jay-hud')) {
      return
    }
    const hitId = hitTestPointer(event.clientX, event.clientY)
    if (!hitId) return

    const door = ARCH_DOORWAYS.find((item) => item.id === hitId)
    if (door) {
      const destRoom = getRoomById(door.to)
      if (destRoom) {
        exhibitFocusTarget = null
        navigation.releaseExhibit()
        journey.releaseExhibit()
        scrollToProgress(pathMod.progressForChapter(destRoom.chapterIndex))
      }
      return
    }

    const exhibit = ARCH_EXHIBITS.find((item) => item.id === hitId)
    if (exhibit) {
      exhibitFocusTarget = { x: exhibit.x, z: exhibit.z }
      navigation.selectExhibit({
        id: exhibit.id,
        roomId: exhibit.roomId,
        x: exhibit.x,
        z: exhibit.z,
        label: exhibit.label,
        prompt: exhibit.prompt,
        explainLine: exhibit.explainLine,
        chapterId: exhibit.chapterId,
      })
      journey.selectExhibit(exhibit.id, exhibit.chapterId)
      if (animator.has('point') && !journey.reducedMotion.value && !journey.paused.value) {
        cancelReactions()
        reactionActive = true
        animator.playOnce('point')
        journey.setAnimationState('point')
      }
    }
  }

  function onVisibility() {
    if (document.hidden) stopLoop()
    else if (staticMode) renderStatic()
    else startLoop()
  }

  function onResize() {
    if (resizeFrame) return
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0
      if (disposed || contextLost) return
      applySize()
      if (staticMode) {
        renderStatic()
      } else {
        updateCamera(0.016, true)
        projectAnchor()
        renderer.render(scene, camera)
      }
    })
  }

  function onContextLost(event: Event) {
    event.preventDefault()
    contextLost = true
    stopLoop()
    if (!disposed) journey.setRenderStatus('failed')
  }

  function onContextRestored() {
    if (disposed) return
    contextLost = false
    journey.setRenderStatus('ready')
    applySize()
    if (staticMode) renderStatic(true)
    else startLoop()
  }

  // ---------------------------------------------------------------------------
  // Boot — guarantee Jay is visibly rendered on the very first frame!
  // ---------------------------------------------------------------------------
  const bootSample = pathMod.sampleJayPath(currentProgress)
  jay.position.set(bootSample.x, pathMod.JAY_GROUND_Y + footOffset, bootSample.z)
  jay.rotation.y = yaw
  applySize()
  world.setActiveChapter(journey.chapter.value)
  animator.play('idle', { loop: true, fade: 0, force: true })
  mixer.update(0)
  shadow.position.set(jay.position.x, pathMod.JAY_GROUND_Y + 0.015, jay.position.z)
  followLight.position.set(jay.position.x + 0.8, 2.75, jay.position.z + 1.8)
  updateCamera(0.016, true)
  projectAnchor()
  renderer.render(scene, camera)

  const stopWatchers: WatchStopHandle[] = []
  stopWatchers.push(watch(journey.paused, () => syncMode()))
  stopWatchers.push(
    watch(journey.reducedMotion, () => {
      if (journey.reducedMotion.value) idleTime = 0
      syncMode()
    }),
  )
  stopWatchers.push(
    watch(journey.progress, () => {
      if (journey.reducedMotion.value && !journey.paused.value && !disposed && !contextLost) {
        renderStatic(true)
      }
    }),
  )
  stopWatchers.push(
    watch(journey.chapter, () => {
      world.setActiveChapter(journey.chapter.value)
      if (journey.exhibitSelection.value) {
        exhibitFocusTarget = null
        navigation.releaseExhibit()
        journey.releaseExhibit()
      }
      if (journey.reducedMotion.value) renderStatic(true)
    }),
  )
  stopWatchers.push(
    watch(journey.exhibitSelection, (sel) => {
      if (!sel) {
        exhibitFocusTarget = null
        return
      }
      const ex = ARCH_EXHIBITS.find((e) => e.id === sel.id)
      if (ex) exhibitFocusTarget = { x: ex.x, z: ex.z }
    }),
  )

  reduceMql.addEventListener('change', onReduceMotionChange)
  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })

  journey.setRenderStatus('ready')
  if (!journey.paused.value && !reduceMql.matches) {
    startEntrance()
  }
  syncMode()

  teardown = () => {
    stopLoop()
    if (resizeFrame) window.cancelAnimationFrame(resizeFrame)
    for (const stop of stopWatchers) stop()
    reduceMql.removeEventListener('change', onReduceMotionChange)
    window.removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', onVisibility)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    canvas.removeEventListener('webglcontextrestored', onContextRestored)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerdown', onPointerDown)
    animator.onFinished = null
    animator.dispose()
    mixer.stopAllAction()
    mixer.uncacheRoot(jay)

    const geometries = new Set<ThreeNS.BufferGeometry>()
    const materials = new Set<ThreeNS.Material>()
    jay.traverse((object) => {
      const mesh = object as ThreeNS.Mesh
      if (!mesh.isMesh) return
      if (mesh.geometry) geometries.add(mesh.geometry)
      const material = mesh.material
      if (Array.isArray(material)) material.forEach((entry) => materials.add(entry))
      else if (material) materials.add(material)
    })
    geometries.forEach((geometry) => geometry.dispose())
    materials.forEach((material) => material.dispose())

    shadow.geometry.dispose()
    shadowMat.dispose()
    world.dispose()
    scene.clear()
    renderer.dispose()
    journey.clearAnchor()
    journey.setAnimationState('idle')
    raycaster = null
    pointerTargets.length = 0
  }
}
</script>

<template>
  <canvas ref="canvasRef" class="jay-canvas" aria-hidden="true" />
</template>

<style scoped>
/* One full-screen layer behind the content on every screen size. */
.jay-canvas {
  position: fixed;
  inset: 0;
  z-index: 1;
  display: block;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  pointer-events: none;
  /* Keep the 3D scene light and soft so dark text stays readable. */
  filter: brightness(1.12) saturate(0.85) contrast(0.96);
}

/* Phones and tablets: text spans the full width, so let the room sit softer. */
@media (max-width: 1023px) {
  .jay-canvas {
    opacity: 0.6;
  }
}

@media (max-width: 767px) {
  .jay-canvas {
    opacity: 0.5;
  }
}
</style>
