<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch, type WatchStopHandle } from 'vue'
import type * as ThreeNS from 'three'
import modelUrl from '~/assets/jay/models/jay.glb?url'
import { useJayJourney } from '~/composables/useJayJourney'
import { useJayNavigation } from '~/composables/useJayNavigation'
import { jayChapters, jaySlice, type JayAnimationState } from '~/data/jayStory'

/**
 * Persistent Three.js canvas for Jay.
 *
 * - Client only: three, GLTFLoader and the scene helpers load after mount.
 * - Jay's world position comes from page scroll progress (journey state).
 * - Scroll down walks him forward; scroll up turns him around and walks back.
 * - When scrolling stops he idles and plays the chapter's arrival reaction.
 * - Reduced motion renders a static frame; pause freezes the current frame.
 * - One renderer, one animation loop, disposal on unmount, context-loss guard.
 */
const canvasRef = ref<HTMLCanvasElement | null>(null)
const journey = useJayJourney()
const navigation = useJayNavigation()

const DEG = Math.PI / 180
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

/** Idle variations cycle in order so the same clip never plays twice in a row. */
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

interface CameraLayout {
  narrow: boolean
  fov: number
  aspect: number
  dist: number
  lookX: number
  lookY: number
  camRise: number
}

async function initScene(): Promise<void> {
  const canvas = canvasRef.value
  if (!canvas) return
  const canvasEl: HTMLCanvasElement = canvas
  journey.setRenderStatus('loading')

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

  const windowWidth = window.innerWidth
  const lowDetail = windowWidth < 768

  let renderer: ThreeNS.WebGLRenderer
  try {
    renderer = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !lowDetail,
      powerPreference: 'high-performance',
    })
  } catch (error) {
    console.warn('[Jay] WebGL is not available.', error)
    journey.setRenderStatus('failed')
    return
  }

  renderer.setClearColor(0xe9e2d4, 1)
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const scene = new T.Scene()
  scene.fog = new T.FogExp2(0xe4ddc6, lowDetail ? 0.022 : 0.028)

  const camera = new T.PerspectiveCamera(38, 1, 0.1, 160)

  // Restrained lighting: hemisphere fill, key, rim, and one light that follows Jay.
  const hemi = new T.HemisphereLight(0xddd6c0, 0x9a8a70, 1.15)
  const keyLight = new T.DirectionalLight(0xfff1dc, 1.55)
  keyLight.position.set(6, 10, 9)
  const rimLight = new T.DirectionalLight(0x6f7d6c, 0.95)
  rimLight.position.set(-7, 5, -6)
  const followLight = new T.PointLight(0xa96a3f, 13, 12, 2)
  scene.add(hemi, keyLight, rimLight, followLight)

  // Persistent journey environment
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

  for (const marker of world.roomMarkers) {
    scene.add(marker.group)
  }
  for (const stand of world.exhibitStands) {
    scene.add(stand.group)
  }

  // Load Jay's rigged GLB (lazy: only after the canvas is mounted)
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
    if (mesh.isMesh) mesh.frustumCulled = false
  })

  const modelBox = new T.Box3().setFromObject(jay)
  const modelHeight = Math.max(1.4, modelBox.max.y - modelBox.min.y)
  const headHeight = modelHeight - 0.02
  scene.add(jay)

  const mixer = new T.AnimationMixer(jay)
  const animator = useJayAnimationFn(mixer, gltf.animations)
  if (!animator.has('idle')) {
    console.warn('[Jay] The model has no Idle clip; showing the fallback instead.')
    journey.setRenderStatus('failed')
    renderer.dispose()
    world.dispose()
    return
  }
  const missingClips = REQUIRED_STATES.filter((state) => !animator.has(state))
  if (missingClips.length) {
    console.warn('[Jay] Model is missing clips:', missingClips.join(', '))
  }

  // Soft contact shadow under Jay (no real-time shadow maps)
  const shadowMat = new T.MeshBasicMaterial({ color: 0x6b5d4d, transparent: true, opacity: 0.28, depthWrite: false })
  const shadow = new T.Mesh(new T.CircleGeometry(0.62, 24), shadowMat)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = pathMod.JAY_GROUND_Y + 0.012
  scene.add(shadow)

  // ---------------------------------------------------------------------------
  // Local state
  // ---------------------------------------------------------------------------
  const idleYaw = () => (window.innerWidth < 1024 ? 0 : -0.42)
  let yaw = idleYaw()
  let currentProgress = clamp(journey.progress.value, 0, 1)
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
  let staticMode = journey.paused.value || journey.reducedMotion.value
  let camReady = false
  const camPos = { x: 0, z: 0 }
  let layout: CameraLayout

    let doorTransitionActive = false
  let doorTransitionPhase: 'approaching' | 'entering' = 'approaching'
  let doorId: string | null = null
  let doorTargetX = 0
  let doorTargetZ = 0
  let doorRoomId: string | null = null
  let transitionStartProgress = 0
  let transitionElapsed = 0

  const headWorld = new T.Vector3()
  const projected = new T.Vector3()
  const camLook = new T.Vector3()

  jay.position.set(0, pathMod.JAY_GROUND_Y, 0)
  jay.rotation.y = yaw

  // ---------------------------------------------------------------------------
  // Camera framing
  // - Desktop: the canvas fills the viewport and Jay stands in the right stage.
  // - Tablet / phone: the canvas is the bottom stage strip; the layout uses the
  //   strip's own width and height so Jay and the environment stay inside it.
  // ---------------------------------------------------------------------------
  function computeLayout(): CameraLayout {
    const w = Math.max(1, canvasEl.clientWidth)
    const h = Math.max(1, canvasEl.clientHeight)
    const narrow = window.innerWidth < 1024
    const fov = 38
    const tan = Math.tan((fov * DEG) / 2)
    const aspect = Math.max(0.35, w / h)
    let sx: number
    let fy: number
    let targetPx: number
    if (!narrow) {
      const stage = Math.min(450, Math.max(300, window.innerWidth * 0.31))
      sx = (window.innerWidth - stage * 0.5) / window.innerWidth
      targetPx = clamp(window.innerHeight * 0.36, 240, 360)
      fy = 0.79
    } else {
      sx = window.innerWidth < 640 ? 0.8 : 0.83
      targetPx = clamp(h * 0.56, 92, 128)
      fy = (h - Math.min(22, h * 0.1)) / h
    }
    const dist = (modelHeight * h) / (2 * targetPx * tan)
    const lookY = (2 * fy - 1) * dist * tan
    const lookX = -(2 * sx - 1) * dist * tan * aspect
    const camRise = 0.16 * dist
    return { narrow, fov, aspect, dist, lookX, lookY, camRise }
  }

  function applySize() {
    const w = Math.max(1, canvasEl.clientWidth)
    const h = Math.max(1, canvasEl.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowDetail ? 1.25 : 1.6))
    renderer.setSize(w, h, false)
    camera.aspect = layout.aspect
    camera.fov = layout.fov
    camera.updateProjectionMatrix()
  }

  function updateCamera(snap: boolean) {
    if (snap || !camReady) {
      camPos.x = jay.position.x
      camPos.z = jay.position.z
      camReady = true
    }
    camera.position.set(camPos.x + layout.lookX, layout.lookY + layout.camRise, camPos.z + layout.dist)
    camLook.set(camPos.x + layout.lookX, layout.lookY, camPos.z)
    camera.lookAt(camLook)
    camera.updateMatrixWorld()
  }

  function projectAnchor() {
    headWorld.set(jay.position.x, jay.position.y + headHeight, jay.position.z)
    projected.copy(headWorld).project(camera)
    const rect = canvasEl.getBoundingClientRect()
    journey.setAnchor(
      rect.left + (projected.x * 0.5 + 0.5) * rect.width,
      rect.top + (-projected.y * 0.5 + 0.5) * rect.height,
    )
  }

  // ---------------------------------------------------------------------------
  // Arrival reactions and idle variation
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
    const arrival = (jayChapters[journey.chapter.value]?.arrivalStates ?? []).filter((state) => animator.has(state))
    if (animator.has('entrance')) {
      reactionQueue = arrival.slice()
      reactionActive = true
      animator.playOnce('entrance', { fade: 0.04 })
      journey.setAnimationState('entrance')
      return
    }
    startReactions(journey.chapter.value)
  }

  /** Short reaction when the visitor focuses a project or skill group. */
  function reactToNarration(focus: { kind: 'project' | 'skill' } | null) {
    if (journey.reducedMotion.value || journey.paused.value || staticMode) return
    if (focus) {
      const state: JayAnimationState = focus.kind === 'project' ? 'point' : 'think'
      if (!animator.has(state)) return
      cancelReactions()
      reactionActive = true
      reactionQueue = []
      animator.playOnce(state)
      journey.setAnimationState(state)
      return
    }
    if (!wasMoving && reactionActive) {
      cancelReactions()
      animator.play('idle', { loop: true, fade: 0.25 })
      journey.setAnimationState('idle')
    }
  }

  function startReactions(chapterIndex: number) {
    if (journey.reducedMotion.value || journey.paused.value) return
    const states = (jayChapters[chapterIndex]?.arrivalStates ?? []).filter((state) => animator.has(state))
    if (!states.length) return
    const first = states[0]!
    reactionQueue = states.slice(1)
    reactionActive = true
    animator.playOnce(first)
    journey.setAnimationState(first)
  }

  // ---------------------------------------------------------------------------
  // Per-frame simulation
  // ---------------------------------------------------------------------------
  function step(dt: number) {
    elapsed += dt
    const targetProgress = clamp(journey.progress.value, 0, 1)
    const previous = currentProgress
    currentProgress += (targetProgress - currentProgress) * (1 - Math.exp(-14 * dt))
    if (Math.abs(targetProgress - currentProgress) < 0.00015) currentProgress = targetProgress

    const sample = pathMod.sampleJayPath(currentProgress)
    jay.position.set(sample.x, pathMod.JAY_GROUND_Y, sample.z)
    const speed =
      dt > 0 ? (Math.abs(currentProgress - previous) * pathMod.JAY_PATH_LENGTH) / dt : 0

    const movingNow = journey.moving.value
    if (wasMoving && !movingNow) startReactions(journey.chapter.value)
    wasMoving = movingNow

    // Facing: toward the walking direction while moving, toward the content while resting.
    let targetYaw = idleYaw()
    const sign: 1 | -1 = journey.direction.value >= 0 ? 1 : -1
    if (movingNow) {
      targetYaw = Math.atan2(sample.dirX * sign, sample.dirZ * sign)
    }
    const yawDiff = wrapAngle(targetYaw - yaw)
    const turnRate = Math.abs(yawDiff) > 0.6 ? 5.5 : 9
    yaw = wrapAngle(yaw + yawDiff * (1 - Math.exp(-turnRate * dt)))
    jay.rotation.y = yaw

    if (movingNow) {
      if (reactionActive) cancelReactions()
      const facingYaw = Math.atan2(sample.dirX * sign, sample.dirZ * sign)
      const yawError = Math.abs(wrapAngle(facingYaw - yaw))
      let state: JayAnimationState = 'walk'
      if (yawError > 0.4) {
        if (sign < 0) state = 'walkBackward'
        else state = wrapAngle(facingYaw - yaw) >= 0 ? 'turnLeft' : 'turnRight'
      }
      const timeScale = clamp(speed / 2.0, 0.75, 1.8)
      animator.play(state, { loop: true, timeScale })
      journey.setAnimationState(state)
      idleTime = 0
    } else if (!reactionActive) {
      if (animator.current !== 'idle') {
        animator.play('idle', { loop: true })
        journey.setAnimationState('idle')
      }
      idleTime += dt
      if (idleTime > 8) {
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

        if (doorTransitionActive) {
      stepDoorTransition(dt)
    } else {
      shadow.position.x = jay.position.x
      shadow.position.z = jay.position.z
      if (!navigation.active.value && !navigation.exhibitSelected.value && journey.exhibitSelection.value) {
        navigation.releaseExhibit()
        journey.releaseExhibit()
      }
    }

    if (doorTransitionActive && doorTransitionPhase === 'entering') {
      // Countdown the entering step in the main loop so the transition ends cleanly.
      transitionElapsed += dt
    }
    followLight.position.set(jay.position.x, 2.7, jay.position.z + 1.7)
    followLight.color.set(jayChapters[journey.chapter.value]?.accent ?? '#d79262')

    const follow = 1 - Math.exp(-6 * dt)
    camPos.x += (jay.position.x - camPos.x) * follow
    camPos.z += (jay.position.z - camPos.z) * follow
    updateCamera(false)
    projectAnchor()
    renderer.render(scene, camera)
  }

  // ---------------------------------------------------------------------------
  // Loop, static mode, visibility
  // ---------------------------------------------------------------------------
  function isIdleNow(): boolean {
    return !journey.moving.value && !reactionActive
  }

  function loop(now: number) {
    rafId = 0
    if (disposed || contextLost || staticMode || document.hidden) return
    const dt = lastTime ? Math.min(0.1, (now - lastTime) / 1000) : 0.016
    // Idle work is halved to about 30 fps; walking and reactions render every frame.
    if (isIdleNow() && dt < 0.032) {
      rafId = window.requestAnimationFrame(loop)
      return
    }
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

  // ---------------------------------------------------------------------------
  // Pointer interaction for the explorable world (Phase 3 slice)
  // ---------------------------------------------------------------------------
  let raycaster: ThreeNS.Raycaster | null = new T.Raycaster()
  const pointer = new T.Vector2()
  let lastPointerEvent: PointerEvent | null = null
  let activePointerTargetId: string | null = null
  const pointerTargets: Array<{
    id: string
    label: string
    kind: 'doorway' | 'exhibit'
    objects: ThreeNS.Object3D[]
    baseMaterials: ThreeNS.Material[]
    highlightMaterial: ThreeNS.Material | null
  }> = []
  const pointerHighlightObjects: ThreeNS.Mesh[] = []

  function makeHighlightMaterial(color: number): ThreeNS.MeshBasicMaterial {
    const material = new T.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: T.DoubleSide,
    })
    pointerHighlightObjects.push(highlightMeshFromMaterial(material))
    return material
  }

  function highlightMeshFromMaterial(material: ThreeNS.MeshBasicMaterial): ThreeNS.Mesh {
    const mesh = new T.Mesh(new T.SphereGeometry(0.12, 12, 8), material)
    mesh.visible = false
    scene.add(mesh)
    return mesh
  }

  function registerPointerTarget(
    id: string,
    label: string,
    kind: 'doorway' | 'exhibit',
    objects: ThreeNS.Object3D[],
    highlightColor: number,
  ) {
    const baseMaterials: ThreeNS.Material[] = []
    for (const object of objects) {
      object.traverse((child: ThreeNS.Object3D) => {
        const mesh = child as ThreeNS.Mesh
        if (!mesh.isMesh) return
        const material = mesh.material
        if (Array.isArray(material)) baseMaterials.push(...material)
        else if (material) baseMaterials.push(material)
      })
    }
    const highlightMaterial = makeHighlightMaterial(highlightColor)
    pointerTargets.push({
      id,
      label,
      kind,
      objects,
      baseMaterials,
      highlightMaterial,
    })
  }

  function updatePointerTargets() {
    if (!lastPointerEvent || !raycaster) return
    const rect = canvasEl.getBoundingClientRect()
    const x = ((lastPointerEvent.clientX - rect.left) / rect.width) * 2 - 1
    const y = -((lastPointerEvent.clientY - rect.top) / rect.height) * 2 + 1
    pointer.set(x, y)

    if (!raycaster) return
    raycaster.setFromCamera(pointer, camera)

    const allObjects: ThreeNS.Object3D[] = []
    for (const target of pointerTargets) {
      allObjects.push(...target.objects)
    }

    const intersects = raycaster.intersectObjects(allObjects, true)
    let hitId: string | null = null

    for (const target of pointerTargets) {
      let localHit = false
      for (const object of target.objects) {
        if (intersects.some((item: ThreeNS.Intersection) => item.object === object || item.object.parent === object)) {
          localHit = true
          break
        }
      }
      if (localHit) {
        hitId = target.id
        break
      }
    }

    if (hitId === activePointerTargetId) return

    // Clear previous highlight.
    for (const mesh of pointerHighlightObjects) {
      mesh.visible = false
    }
    activePointerTargetId = null

    if (hitId) {
      const target = pointerTargets.find((item) => item.id === hitId)
      if (target) {
        activePointerTargetId = target.id
        for (const object of target.objects) {
          object.traverse((child: ThreeNS.Object3D) => {
            const mesh = child as ThreeNS.Mesh
            if (!mesh.isMesh) return
            if (mesh.material === target.highlightMaterial || Array.isArray(mesh.material)) {
              // keep existing highlight wiring simple:
              // treat highlight presence as per-target, not per-material, for the slice.
            }
          })
        }
        for (const mesh of pointerHighlightObjects) {
          const firstObject = target.objects[0]
          if (!firstObject) break
          mesh.visible = true
          mesh.position.copy(firstObject.position)
          break
        }
        const canvasStyle = canvas?.style
        if (canvasStyle) canvasStyle.cursor = 'pointer'
      }
    } else {
      const canvasStyle = canvas?.style
      if (canvasStyle) canvasStyle.cursor = 'default'
    }
  }

  function handlePointerTargetClick(targetId: string) {
    const door = jaySlice.doorways.find((item) => item.id === targetId)
    if (door) {
      if (doorTransitionActive) return
      doorTransitionActive = true
      doorTransitionPhase = 'approaching'
      doorId = door.id
      doorTargetX = door.x
      doorTargetZ = door.z
      doorRoomId = door.to
      transitionStartProgress = currentProgress
      transitionElapsed = 0
      navigation.startDoorTransition(door)
      navigation.setState('approaching')
      return
    }
    const exhibit = jaySlice.exhibits.find((item) => item.id === targetId)
    if (exhibit) {
      navigation.selectExhibit(exhibit)
      journey.selectExhibit(exhibit.id, exhibit.chapterId)
      return
    }
  }

  function roomAccentForChapterId(chapterId: string | undefined): number {
    if (!chapterId) return new T.Color('#d79262').getHex()
    const index = jayChapters.findIndex((item) => item.id === chapterId)
    const accent = jayChapters[index]?.accent ?? '#d79262'
    return new T.Color(accent).getHex()
  }

  function initPointerInteraction() {
    // Door pointer targets are represented by the world room markers that sit
    // at each doorway position for this slice. Each doorway gets one marker.
    const doorIdByMarker: Record<string, string> = {}
    for (const door of jaySlice.doorways) {
      const marker = world.roomMarkers.find((item) => item.group.name === `room-marker-${door.to}`)
      if (!marker) continue
      marker.group.position.set(door.x, 0, door.z)
      marker.group.visible = true
      doorIdByMarker[marker.group.name] = door.id
    }

    for (const door of jaySlice.doorways) {
      const marker = world.roomMarkers.find((item) => item.group.name === `room-marker-${door.to}`)
      if (!marker) continue
      registerPointerTarget(
        door.id,
        door.prompt,
        'doorway',
        [marker.group],
        roomAccentForChapterId(door.chapterId),
      )
    }

    for (const exhibit of jaySlice.exhibits) {
      const stand = world.exhibitStands.find((item) => item.group.name === `exhibit-stand-${exhibit.id}`)
      if (!stand) continue
      stand.group.position.set(exhibit.x, 0, exhibit.z)
      stand.group.visible = true
      registerPointerTarget(
        exhibit.id,
        exhibit.label,
        'exhibit',
        [stand.group],
        roomAccentForChapterId(exhibit.chapterId),
      )
    }
  }

  function stepDoorTransition(dt: number) {
    transitionElapsed += dt
    const approachStart = pathMod.sampleJayPath(transitionStartProgress)
    const approachX = doorTargetX - approachStart.x
    const approachZ = doorTargetZ - approachStart.z
    const approachLen = Math.hypot(approachX, approachZ) || 1

    if (doorTransitionPhase === 'approaching') {
      // Walk Jay from his path position toward the doorway until he reaches it,
      // then begin the doorway crossing.
      const approachT = clamp01(transitionElapsed / 2.2)
      const approachedX = approachStart.x + approachX * approachT
      const approachedZ = approachStart.z + approachZ * approachT
      jay.position.set(approachedX, pathMod.JAY_GROUND_Y, approachedZ)

      const facingYaw = Math.atan2(approachX, approachZ)
      const yawDiff = wrapAngle(facingYaw - yaw)
      yaw = wrapAngle(yaw + yawDiff * (1 - Math.exp(-9 * dt)))
      jay.rotation.y = yaw

      if (approachT >= 1) {
        doorTransitionPhase = 'entering'
        transitionElapsed = 0
        navigation.setState('entering')
        // Prepare the cut once Jay is at the doorway.
        camPos.x = doorTargetX
        camPos.z = doorTargetZ
        camReady = false
        updateCamera(true)
        return
      }

      animator.play('walk', { loop: true, timeScale: clamp(transitionElapsed / 1.6, 0.75, 1.6) })
      journey.setAnimationState('walk')
      return
    }

    if (doorTransitionPhase === 'entering') {
      // Cross the threshold into the next room.
      const enterT = clamp01(transitionElapsed / 1.4)
      const enteredX = doorTargetX + (approachX / approachLen) * enterT * 1.2
      const enteredZ = doorTargetZ + (approachZ / approachLen) * enterT * 1.2
      jay.position.set(enteredX, pathMod.JAY_GROUND_Y, enteredZ)

      const facingYaw = Math.atan2(approachX, approachZ)
      const yawDiff = wrapAngle(facingYaw - yaw)
      yaw = wrapAngle(yaw + yawDiff * (1 - Math.exp(-9 * dt)))
      jay.rotation.y = yaw

      animator.play('walk', { loop: true, timeScale: clamp(transitionElapsed / 1.2, 0.75, 1.6) })
      journey.setAnimationState('walk')

      if (enterT >= 1) {
        // Finish the transition.
        doorTransitionActive = false
        const resolvedRoom = doorRoomId ?? jaySlice.doorways.find((item) => item.id === doorId)?.to ?? 'workshop-01'
        doorId = null
        navigation.finishDoorTransition(resolvedRoom)
        if (navigation.exhibitSelected.value) {
          navigation.releaseExhibit()
        }
        journey.releaseExhibit()
        navigation.setState('idle')
        currentProgress = clamp(currentProgress + 0.4, 0, 1)
        cancelReactions()
        startReactions(journey.chapter.value)
        const station = pathMod.stationForChapter(journey.chapter.value)
        camPos.x = station.x
        camPos.z = station.z
        camReady = false
        updateCamera(true)
        return
      }
    }
  }

  function renderStatic() {
    if (disposed || contextLost) return
    cancelReactions()
    wasMoving = false
    if (journey.reducedMotion.value) {
      const station = pathMod.stationForChapter(journey.chapter.value)
      currentProgress = pathMod.progressForChapter(journey.chapter.value)
      jay.position.set(station.x, pathMod.JAY_GROUND_Y, station.z)
      yaw = idleYaw()
      jay.rotation.y = yaw
      animator.play('idle', { loop: true, fade: 0, force: true })
      mixer.update(0)
      journey.setAnimationState('idle')
      camPos.x = station.x
      camPos.z = station.z
      camReady = true
      world.setActiveChapter(journey.chapter.value)
      world.update(0, elapsed, journey.chapter.value)
      shadow.position.set(station.x, shadow.position.y, station.z)
      followLight.position.set(station.x, 2.7, station.z + 1.7)
      followLight.color.set(jayChapters[journey.chapter.value]?.accent ?? '#d79262')
      updateCamera(true)
    }
    projectAnchor()
    renderer.render(scene, camera)
  }

  function syncMode() {
    staticMode = journey.paused.value || journey.reducedMotion.value
    if (staticMode) {
      stopLoop()
      renderStatic()
    } else if (!document.hidden) {
      startLoop()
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
      layout = computeLayout()
      applySize()
      if (staticMode) {
        renderStatic()
      } else {
        updateCamera(true)
        projectAnchor()
      }
    })
  }

  function onContextLost(event: Event) {
    event.preventDefault()
    contextLost = true
    stopLoop()
    if (!disposed) journey.setRenderStatus('failed')
  }

  function onPointerMove(event: PointerEvent) {
    if (disposed || contextLost) return
    if (!canvas) return
    lastPointerEvent = event
    updatePointerTargets()
  }

  function onPointerDown(event: PointerEvent) {
    if (disposed || contextLost) return
    if (!canvas) return
    if (activePointerTargetId) {
      handlePointerTargetClick(activePointerTargetId)
    } else if (journey.exhibitSelection.value) {
      navigation.releaseExhibit()
      journey.releaseExhibit()
    }
  }

  // ---------------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------------
  // Snap Jay and the camera to the current scroll position before the first frame.
  currentProgress = clamp(journey.progress.value, 0, 1)
  const bootSample = pathMod.sampleJayPath(currentProgress)
  jay.position.set(bootSample.x, pathMod.JAY_GROUND_Y, bootSample.z)
  layout = computeLayout()
  applySize()
  updateCamera(true)
  world.setActiveChapter(journey.chapter.value)

  const stopWatchers: WatchStopHandle[] = []
  stopWatchers.push(watch(journey.paused, () => syncMode()))
  stopWatchers.push(
    watch(journey.reducedMotion, () => {
      if (journey.reducedMotion.value) idleTime = 0
      syncMode()
    }),
  )
  stopWatchers.push(
    watch(journey.chapter, () => {
      world.setActiveChapter(journey.chapter.value)
      if (journey.exhibitSelection.value) {
        navigation.releaseExhibit()
        journey.releaseExhibit()
      }
      if (journey.reducedMotion.value) renderStatic()
    }),
  )
  stopWatchers.push(watch(journey.narrationFocus, (focus) => reactToNarration(focus)))

  window.addEventListener('resize', onResize, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  canvas.addEventListener('webglcontextlost', onContextLost)

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })

  journey.setRenderStatus('ready')
  if (!journey.paused.value && !journey.reducedMotion.value) {
    startEntrance()
  }
  syncMode()
  initPointerInteraction()

  teardown = () => {
    stopLoop()
    if (resizeFrame) window.cancelAnimationFrame(resizeFrame)
    for (const stop of stopWatchers) stop()
    window.removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', onVisibility)
    canvas.removeEventListener('webglcontextlost', onContextLost)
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
    activePointerTargetId = null
    for (const mesh of pointerHighlightObjects) {
      mesh.geometry.dispose()
      const material = mesh.material
      if (Array.isArray(material)) material.forEach((entry) => entry.dispose())
      else if (material) material.dispose()
    }
    pointerHighlightObjects.length = 0
  }
}
</script>

<template>
  <canvas ref="canvasRef" class="jay-canvas" aria-hidden="true" />
</template>

<style scoped>
.jay-canvas {
  position: fixed;
  inset: 0;
  z-index: 1;
  display: block;
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  pointer-events: none;
}

/* Tablet and phone: the canvas becomes the dedicated bottom 3D stage strip. */
@media (max-width: 1023.98px) {
  .jay-canvas {
    top: auto;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 15;
    width: 100%;
    height: calc(var(--jay-band, 208px) + env(safe-area-inset-bottom, 0px));
    border-top: 1px solid rgba(236, 224, 204, 0.12);
    background: linear-gradient(180deg, rgba(16, 13, 10, 0.94) 0%, rgba(13, 11, 8, 0.985) 45%, rgba(12, 10, 8, 0.99) 100%);
    box-shadow: 0 -26px 50px -34px rgba(0, 0, 0, 0.9);
  }
}
</style>
