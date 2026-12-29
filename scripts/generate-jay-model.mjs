/**
 * Generates Jay, the portfolio's original 3D robot guide.
 *
 * Output: app/assets/jay/models/jay.glb
 * The model is authored from scratch for this portfolio (original work, no
 * third-party assets) as a hierarchical mechanical rig with thirteen animation
 * clips: Entrance, Idle, Walk, WalkBackward, TurnLeft, TurnRight, LookAround,
 * LookAtVisitor, Wave, Point, Celebrate, Think and Farewell.
 *
 * Run: npm run generate:jay
 */
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

// GLTFExporter reads its binary blob through FileReader, which Node does not provide.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = buffer
        this.onloadend?.()
      })
    }
  }
}

const OUT_DIR = path.resolve('app/assets/jay/models')
const OUT_FILE = path.join(OUT_DIR, 'jay.glb')

// ---------------------------------------------------------------------------
// Materials
// ---------------------------------------------------------------------------
// Palette: porcelain and mineral school. Warm porcelain shell, mineral-
// joint shading, terracotta and olive accents, and calm ivory eyes. It
// matches the "Porcelain & Mineral" website theme.
const mat = {
  charcoal: new THREE.MeshStandardMaterial({ name: 'JayCharcoal', color: 0x8a7c68, metalness: 0.08, roughness: 0.55 }),
  shell: new THREE.MeshStandardMaterial({ name: 'JayShell', color: 0xe6dcc4, metalness: 0.05, roughness: 0.5 }),
  joint: new THREE.MeshStandardMaterial({ name: 'JayJoint', color: 0x7a6c58, metalness: 0.1, roughness: 0.6 }),
  visor: new THREE.MeshStandardMaterial({
    name: 'JayVisor',
    color: 0x2a2520,
    metalness: 0.35,
    roughness: 0.35,
    emissive: 0x2a2520,
    emissiveIntensity: 0.15,
  }),
  eye: new THREE.MeshStandardMaterial({
    name: 'JayEye',
    color: 0xfff3e2,
    emissive: 0xfff3e2,
    emissiveIntensity: 0.25,
    metalness: 0.05,
    roughness: 0.2,
  }),
  accent: new THREE.MeshStandardMaterial({
    name: 'JayAccent',
    color: 0xa96a3f,
    emissive: 0x6b4226,
    emissiveIntensity: 0.35,
    metalness: 0.12,
    roughness: 0.5,
  }),
  cyan: new THREE.MeshStandardMaterial({
    name: 'JayVerdigris',
    color: 0x6f7d6c,
    emissive: 0x465042,
    emissiveIntensity: 0.3,
    metalness: 0.12,
    roughness: 0.55,
  }),
  amber: new THREE.MeshStandardMaterial({
    name: 'JayAmber',
    color: 0xc28a52,
    emissive: 0x7c5228,
    emissiveIntensity: 0.3,
    metalness: 0.12,
    roughness: 0.55,
  }),
  glove: new THREE.MeshStandardMaterial({ name: 'JayGlove', color: 0xe3dac8, metalness: 0.05, roughness: 0.6 }),
}

function mesh(geometry, material, name, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Mesh(geometry, material)
  m.name = name
  m.position.set(...position)
  m.rotation.set(...rotation)
  m.scale.set(...scale)
  m.castShadow = false
  m.receiveShadow = false
  return m
}

function joint(name, parent, position = [0, 0, 0]) {
  const g = new THREE.Group()
  g.name = name
  g.position.set(...position)
  parent.add(g)
  return g
}

// ---------------------------------------------------------------------------
// Rig and meshes (character faces +Z, up is +Y)
// ---------------------------------------------------------------------------
const root = new THREE.Group()
root.name = 'Jay'

const HIPS_Y = 0.86

const hips = joint('Hips', root, [0, HIPS_Y, 0])

// Pelvis
hips.add(mesh(new THREE.BoxGeometry(0.34, 0.16, 0.24), mat.charcoal, 'Pelvis', [0, 0.0, 0]))
hips.add(mesh(new THREE.BoxGeometry(0.38, 0.05, 0.27), mat.accent, 'Belt', [0, 0.07, 0]))

const spine = joint('Spine', hips, [0, 0.1, 0])
const chest = joint('Chest', spine, [0, 0.28, 0])

// Torso
chest.add(
  mesh(new THREE.CapsuleGeometry(0.2, 0.16, 8, 18), mat.charcoal, 'Torso', [0, 0.02, 0], [0, 0, 0], [1.28, 1, 0.86]),
)
chest.add(mesh(new THREE.BoxGeometry(0.3, 0.2, 0.05), mat.shell, 'ChestPlate', [0, 0.05, 0.175]))
chest.add(mesh(new THREE.BoxGeometry(0.11, 0.045, 0.025), mat.accent, 'ChestIndicator', [0, 0.06, 0.205]))
chest.add(mesh(new THREE.BoxGeometry(0.03, 0.03, 0.02), mat.cyan, 'ChestDotL', [-0.075, 0.06, 0.205]))
chest.add(mesh(new THREE.BoxGeometry(0.03, 0.03, 0.02), mat.cyan, 'ChestDotR', [0.075, 0.06, 0.205]))

// Backpack
chest.add(mesh(new THREE.BoxGeometry(0.32, 0.32, 0.16), mat.shell, 'Backpack', [0, 0.02, -0.27]))
chest.add(mesh(new THREE.BoxGeometry(0.22, 0.035, 0.03), mat.accent, 'BackpackStripe', [0, 0.09, -0.355]))
chest.add(mesh(new THREE.BoxGeometry(0.15, 0.11, 0.03), mat.charcoal, 'BackpackPocket', [0, -0.05, -0.355]))
chest.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), mat.cyan, 'BackpackLight', [0.07, -0.02, -0.37]))

// Neck and head (slightly oversized helmet)
chest.add(mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.1, 12), mat.joint, 'Neck', [0, 0.3, 0]))
const head = joint('Head', chest, [0, 0.44, 0])
head.add(mesh(new THREE.SphereGeometry(0.3, 32, 24), mat.shell, 'Helmet', [0, 0.08, 0], [0, 0, 0], [1.06, 0.98, 0.96]))
head.add(mesh(new THREE.SphereGeometry(0.262, 28, 20), mat.visor, 'Visor', [0, 0.09, 0.115], [0, 0, 0], [1.03, 0.62, 0.72]))

// Expressive illuminated eyes
head.add(mesh(new THREE.CapsuleGeometry(0.03, 0.075, 4, 8), mat.eye, 'EyeL', [-0.095, 0.11, 0.292], [0, 0, 0], [1, 1, 0.38]))
head.add(mesh(new THREE.CapsuleGeometry(0.03, 0.075, 4, 8), mat.eye, 'EyeR', [0.095, 0.11, 0.292], [0, 0, 0], [1, 1, 0.38]))

// Side sensor pods
head.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 14), mat.charcoal, 'EarL', [0.3, 0.07, 0], [0, 0, Math.PI / 2]))
head.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 14), mat.charcoal, 'EarR', [-0.3, 0.07, 0], [0, 0, Math.PI / 2]))
head.add(mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.085, 12), mat.cyan, 'EarLightL', [0.31, 0.07, 0], [0, 0, Math.PI / 2]))
head.add(mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.085, 12), mat.cyan, 'EarLightR', [-0.31, 0.07, 0], [0, 0, Math.PI / 2]))

// Antenna with glowing tip (joint so it can wobble slightly)
const antenna = joint('Antenna', head, [0.11, 0.36, -0.02])
antenna.add(mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.16, 8), mat.charcoal, 'AntennaStem', [0, 0.08, 0]))
antenna.add(mesh(new THREE.SphereGeometry(0.036, 16, 12), mat.accent, 'AntennaTip', [0, 0.17, 0]))

// Arms
function buildArm(side, x) {
  const arm = joint(`Arm${side}`, chest, [x, 0.18, 0])
  arm.add(mesh(new THREE.SphereGeometry(0.095, 16, 12), mat.joint, `Shoulder${side}`))
  arm.add(mesh(new THREE.CapsuleGeometry(0.072, 0.15, 6, 12), mat.charcoal, `UpperArm${side}`, [0, -0.16, 0]))
  arm.add(mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.04, 12), mat.accent, `ArmBand${side}`, [0, -0.23, 0]))
  const fore = joint(`ForeArm${side}`, arm, [0, -0.31, 0])
  fore.add(mesh(new THREE.SphereGeometry(0.07, 14, 10), mat.joint, `Elbow${side}`))
  fore.add(mesh(new THREE.CapsuleGeometry(0.064, 0.13, 6, 12), mat.shell, `LowerArm${side}`, [0, -0.14, 0]))
  fore.add(mesh(new THREE.SphereGeometry(0.086, 16, 12), mat.glove, `Hand${side}`, [0, -0.29, 0]))
  return { arm, fore }
}
const armR = buildArm('R', 0.335)
const armL = buildArm('L', -0.335)

// Legs
function buildLeg(side, x) {
  const leg = joint(`Leg${side}`, hips, [x, -0.04, 0])
  leg.add(mesh(new THREE.SphereGeometry(0.1, 14, 10), mat.joint, `HipJoint${side}`))
  leg.add(mesh(new THREE.CapsuleGeometry(0.09, 0.2, 6, 12), mat.charcoal, `UpperLeg${side}`, [0, -0.2, 0]))
  const shin = joint(`Shin${side}`, leg, [0, -0.39, 0])
  shin.add(mesh(new THREE.SphereGeometry(0.085, 14, 10), mat.joint, `Knee${side}`))
  shin.add(mesh(new THREE.CapsuleGeometry(0.078, 0.17, 6, 12), mat.shell, `LowerLeg${side}`, [0, -0.17, 0]))
  shin.add(mesh(new THREE.BoxGeometry(0.22, 0.1, 0.34), mat.charcoal, `Foot${side}`, [0, -0.4, 0.06]))
  shin.add(mesh(new THREE.BoxGeometry(0.2, 0.025, 0.08), mat.accent, `Sole${side}`, [0, -0.452, 0.17]))
  return { leg, shin }
}
const legR = buildLeg('R', 0.155)
const legL = buildLeg('L', -0.155)

// Ground the feet at y = 0
root.updateMatrixWorld(true)
const bounds = new THREE.Box3().setFromObject(root)
const groundOffset = -bounds.min.y
hips.position.y = HIPS_Y + groundOffset

// ---------------------------------------------------------------------------
// Rig pose helpers
// ---------------------------------------------------------------------------
const JOINTS = ['Hips', 'Spine', 'Chest', 'Head', 'Antenna', 'ArmR', 'ForeArmR', 'ArmL', 'ForeArmL', 'LegR', 'ShinR', 'LegL', 'ShinL']

const REST = {
  Hips: { r: [0, 0, 0], p: [0, HIPS_Y + groundOffset, 0] },
  Spine: { r: [0.03, 0, 0] },
  Chest: { r: [-0.03, 0, 0] },
  Head: { r: [0.02, 0, 0] },
  Antenna: { r: [0, 0, 0] },
  ArmR: { r: [0, 0, 0.16] },
  ForeArmR: { r: [-0.22, 0, 0] },
  ArmL: { r: [0, 0, -0.16] },
  ForeArmL: { r: [-0.22, 0, 0] },
  LegR: { r: [0, 0, 0] },
  ShinR: { r: [0.08, 0, 0] },
  LegL: { r: [0, 0, 0] },
  ShinL: { r: [0.08, 0, 0] },
}

const DEG = Math.PI / 180
const TAU = Math.PI * 2

function mergePose(overrides) {
  const pose = {}
  for (const name of JOINTS) {
    const rest = REST[name]
    const o = overrides[name] ?? {}
    pose[name] = {
      r: o.r ?? [...rest.r],
      ...(rest.p ? { p: o.p ?? [...rest.p] } : {}),
    }
  }
  return pose
}

function addRotation(pose, name, [x = 0, y = 0, z = 0]) {
  const rest = pose[name].r
  pose[name].r = [rest[0] + x, rest[1] + y, rest[2] + z]
}

const euler = new THREE.Euler()
const quat = new THREE.Quaternion()

function buildClip(name, duration, steps, poseFn) {
  const times = []
  const values = {}
  for (const jointName of JOINTS) {
    values[jointName] = { r: [], p: [] }
  }

  for (let i = 0; i <= steps; i++) {
    const phase = i / steps
    const t = phase * duration
    times.push(t)
    const pose = mergePose(poseFn(phase, t))
    for (const jointName of JOINTS) {
      const entry = pose[jointName]
      euler.set(entry.r[0], entry.r[1], entry.r[2], 'XYZ')
      quat.setFromEuler(euler)
      values[jointName].r.push(quat.x, quat.y, quat.z, quat.w)
      if (entry.p) values[jointName].p.push(...entry.p)
    }
  }

  const tracks = []
  for (const jointName of JOINTS) {
    tracks.push(new THREE.QuaternionKeyframeTrack(`${jointName}.quaternion`, times, values[jointName].r))
    if (values[jointName].p.length) {
      tracks.push(new THREE.VectorKeyframeTrack(`${jointName}.position`, times, values[jointName].p))
    }
  }
  return new THREE.AnimationClip(name, duration, tracks)
}

// ---------------------------------------------------------------------------
// Animation clips
// ---------------------------------------------------------------------------
const sway = (p, phase = 0) => Math.sin(TAU * p + phase)

const clips = []

// Idle — gentle breathing, slow head scan, relaxed arms
clips.push(
  buildClip('Idle', 3.2, 24, (p) => ({
    Hips: { r: [0, 0.035 * sway(p), 0], p: [0, REST.Hips.p[1] + 0.012 * sway(p, Math.PI / 2), 0] },
    Spine: { r: [0.03 + 0.015 * sway(p), 0, 0.015 * sway(p, Math.PI / 2)] },
    Chest: { r: [-0.03 + 0.02 * sway(p), -0.025 * sway(p), 0] },
    Head: { r: [0.02 + 0.03 * sway(p * 2), 0.22 * sway(p), 0.035 * sway(p * 2, Math.PI / 2)] },
    Antenna: { r: [0.05 * sway(p * 2, 0.8), 0, 0.05 * sway(p * 2)] },
    ArmR: { r: [0.05 * sway(p, Math.PI), 0, 0.16 + 0.03 * sway(p)] },
    ForeArmR: { r: [-0.22 - 0.04 * sway(p), 0, 0] },
    ArmL: { r: [0.05 * sway(p), 0, -0.16 - 0.03 * sway(p)] },
    ForeArmL: { r: [-0.22 - 0.04 * sway(p, Math.PI), 0, 0] },
    LegR: { r: [0, 0, 0] },
    LegL: { r: [0, 0, 0] },
  })),
)

// Walk forward — clean two-step cycle
clips.push(
  buildClip('Walk', 0.92, 24, (p) => {
    const s = sway(p)
    const c = Math.cos(TAU * p)
    return {
      Hips: {
        r: [0.04, 0.09 * s, 0.02 * c],
        p: [0, REST.Hips.p[1] + 0.035 * Math.abs(s), 0],
      },
      Spine: { r: [0.05, -0.05 * s, 0] },
      Chest: { r: [0.02, -0.09 * s, 0] },
      Head: { r: [-0.04 + 0.02 * Math.abs(c), 0.07 * s, 0] },
      Antenna: { r: [0.1 * sway(p, Math.PI / 2), 0, 0.07 * s] },
      ArmR: { r: [0.52 * s, 0, 0.16 + 0.04 * Math.abs(s)] },
      ForeArmR: { r: [-0.5 - 0.28 * Math.max(0, s), 0, 0] },
      ArmL: { r: [-0.52 * s, 0, -0.16 - 0.04 * Math.abs(s)] },
      ForeArmL: { r: [-0.5 - 0.28 * Math.max(0, -s), 0, 0] },
      LegR: { r: [-0.62 * s, 0, 0] },
      ShinR: { r: [0.12 + 0.46 * Math.max(0, c), 0, 0] },
      LegL: { r: [0.62 * s, 0, 0] },
      ShinL: { r: [0.12 + 0.46 * Math.max(0, -c), 0, 0] },
    }
  }),
)

// WalkBackward — cautious backpedal used while Jay turns around
clips.push(
  buildClip('WalkBackward', 0.92, 24, (p) => {
    const s = sway(p)
    return {
      Hips: {
        r: [-0.03, -0.06 * s, 0.025 * sway(p, Math.PI / 2)],
        p: [0, REST.Hips.p[1] + 0.028 * Math.abs(s), 0],
      },
      Spine: { r: [-0.06, 0.03 * s, 0] },
      Chest: { r: [-0.07, 0.06 * s, 0] },
      Head: { r: [0.07, 0.12 * s, 0] },
      Antenna: { r: [-0.08 * sway(p, Math.PI / 2), 0, 0.06 * s] },
      ArmR: { r: [-0.3 * s, 0, 0.42] },
      ForeArmR: { r: [-0.55, 0, 0.12] },
      ArmL: { r: [0.3 * s, 0, -0.42] },
      ForeArmL: { r: [-0.55, 0, -0.12] },
      LegR: { r: [0.4 * s, 0, 0] },
      ShinR: { r: [0.14 + 0.3 * Math.max(0, -s), 0, 0] },
      LegL: { r: [-0.4 * s, 0, 0] },
      ShinL: { r: [0.14 + 0.3 * Math.max(0, s), 0, 0] },
    }
  }),
)

// TurnLeft / TurnRight — in-place shuffle while the root turns
clips.push(
  buildClip('TurnLeft', 0.72, 18, (p) => {
    const s = sway(p)
    return {
      Hips: { r: [0.02, 0.12 * s, 0], p: [0, REST.Hips.p[1] + 0.02 * Math.abs(s), 0] },
      Spine: { r: [0.04, 0.18, 0] },
      Chest: { r: [0.01, 0.24 + 0.05 * s, 0] },
      Head: { r: [0, 0.32 + 0.08 * s, 0] },
      Antenna: { r: [0.08 * s, 0, 0.08 * sway(p, Math.PI / 2)] },
      ArmR: { r: [-0.25 * s, 0, 0.26] },
      ForeArmR: { r: [-0.4, 0, 0] },
      ArmL: { r: [0.25 * s, 0, -0.2] },
      ForeArmL: { r: [-0.4, 0, 0] },
      LegR: { r: [-0.32 * s, 0, 0] },
      ShinR: { r: [0.16 + 0.24 * Math.max(0, s), 0, 0] },
      LegL: { r: [0.32 * s, 0, 0] },
      ShinL: { r: [0.16 + 0.24 * Math.max(0, -s), 0, 0] },
    }
  }),
)
clips.push(
  buildClip('TurnRight', 0.72, 18, (p) => {
    const s = sway(p)
    return {
      Hips: { r: [0.02, -0.12 * s, 0], p: [0, REST.Hips.p[1] + 0.02 * Math.abs(s), 0] },
      Spine: { r: [0.04, -0.18, 0] },
      Chest: { r: [0.01, -0.24 - 0.05 * s, 0] },
      Head: { r: [0, -0.32 - 0.08 * s, 0] },
      Antenna: { r: [-0.08 * s, 0, -0.08 * sway(p, Math.PI / 2)] },
      ArmR: { r: [0.25 * s, 0, 0.2] },
      ForeArmR: { r: [-0.4, 0, 0] },
      ArmL: { r: [-0.25 * s, 0, -0.26] },
      ForeArmL: { r: [-0.4, 0, 0] },
      LegR: { r: [0.32 * s, 0, 0] },
      ShinR: { r: [0.16 + 0.24 * Math.max(0, -s), 0, 0] },
      LegL: { r: [-0.32 * s, 0, 0] },
      ShinL: { r: [0.16 + 0.24 * Math.max(0, s), 0, 0] },
    }
  }),
)

// LookAround — slow head sweep while standing at a chapter station
clips.push(
  buildClip('LookAround', 2.4, 24, (p) => {
    const s = sway(p)
    const slow = sway(p * 2)
    return {
      Hips: { r: [0, 0.1 * s, 0], p: [0, REST.Hips.p[1] + 0.008 * slow, 0] },
      Spine: { r: [0.03, 0.08 * s, 0] },
      Chest: { r: [-0.03 + 0.02 * slow, 0.16 * s, 0] },
      Head: { r: [-0.03 + 0.04 * slow, 0.62 * s, 0.05 * s] },
      Antenna: { r: [0.06 * slow, 0, 0.07 * s] },
      ArmR: { r: [-0.08 + 0.06 * s, 0, 0.18] },
      ForeArmR: { r: [-0.34, 0, 0] },
      ArmL: { r: [-0.08 - 0.06 * s, 0, -0.18] },
      ForeArmL: { r: [-0.34, 0, 0] },
      LegR: { r: [0, 0, 0] },
      ShinR: { r: [0.08, 0, 0] },
      LegL: { r: [0, 0, 0] },
      ShinL: { r: [0.08, 0, 0] },
    }
  }),
)

// Wave — raised right arm and friendly head tilt
clips.push(
  buildClip('Wave', 1.1, 18, (p) => {
    const w = Math.sin(TAU * p * 2)
    const s = sway(p)
    return {
      Hips: { r: [0, 0.04 * s, 0], p: [0, REST.Hips.p[1] + 0.012 * Math.abs(s), 0] },
      Spine: { r: [0.02, 0.02 * s, -0.03] },
      Chest: { r: [-0.03, 0.03 * s, -0.04] },
      Head: { r: [-0.02, 0.1 * sway(p, Math.PI / 2), 0.1 + 0.04 * w] },
      Antenna: { r: [0.05 * s, 0, 0.8 * sway(p * 2, 0.5)] },
      ArmR: { r: [0, 0, 2.3 + 0.08 * w] },
      ForeArmR: { r: [-0.15, 0, 0.32 * w] },
      ArmL: { r: [0.04 * s, 0, -0.2] },
      ForeArmL: { r: [-0.26, 0, 0] },
      LegR: { r: [0, 0, 0] },
      LegL: { r: [0, 0, 0] },
    }
  }),
)

// Point — arm extended forward toward the content
clips.push(
  buildClip('Point', 1.8, 18, (p) => {
    const s = sway(p)
    const n = Math.sin(TAU * p * 2)
    return {
      Hips: { r: [0, -0.04, 0], p: [0, REST.Hips.p[1] + 0.006 * s, 0] },
      Spine: { r: [0.05, 0.06, 0] },
      Chest: { r: [0.02, 0.12 + 0.03 * s, 0] },
      Head: { r: [0.03, 0.3 + 0.05 * s, 0] },
      Antenna: { r: [0.04 * s, 0, 0.05 * n] },
      ArmR: { r: [-1.38 + 0.06 * n, 0.1, 0.24] },
      ForeArmR: { r: [-0.12, 0, 0] },
      ArmL: { r: [0.08, 0, -0.2] },
      ForeArmL: { r: [-0.3, 0, 0] },
      LegR: { r: [0.06, 0, 0] },
      ShinR: { r: [0.06, 0, 0] },
      LegL: { r: [-0.06, 0, 0] },
      ShinL: { r: [0.1, 0, 0] },
    }
  }),
)

// Celebrate — both arms up with a small bounce
clips.push(
  buildClip('Celebrate', 1.2, 20, (p) => {
    const b = Math.abs(sway(p))
    const w = Math.sin(TAU * p * 2)
    return {
      Hips: { r: [0, 0.05 * sway(p), 0], p: [0, REST.Hips.p[1] + 0.09 * b, 0] },
      Spine: { r: [-0.02, 0.03 * sway(p), 0] },
      Chest: { r: [-0.05, 0.05 * sway(p), 0] },
      Head: { r: [-0.1 * b + 0.02, 0.12 * sway(p), 0.05 * w] },
      Antenna: { r: [0.12 * w, 0, 0.12 * sway(p, Math.PI / 2)] },
      ArmR: { r: [-0.05, 0, 2.5 + 0.16 * w] },
      ForeArmR: { r: [-0.1, 0, 0.1 * w] },
      ArmL: { r: [-0.05, 0, -2.5 - 0.16 * w] },
      ForeArmL: { r: [-0.1, 0, -0.1 * w] },
      LegR: { r: [-0.12 * b, 0, 0] },
      ShinR: { r: [0.14 + 0.24 * b, 0, 0] },
      LegL: { r: [-0.12 * b, 0, 0] },
      ShinL: { r: [0.14 + 0.24 * b, 0, 0] },
    }
  }),
)

// Entrance — rises from a crouched start and lifts a hand to greet the visitor
clips.push(
  buildClip('Entrance', 1.5, 24, (p) => {
    const e = p * p * (3 - 2 * p)
    const settle = Math.sin(Math.PI * p)
    return {
      Hips: { r: [0.12 * (1 - e), 0, 0], p: [0, REST.Hips.p[1] - 0.2 * (1 - e) + 0.02 * settle, 0] },
      Spine: { r: [0.03 + 0.2 * (1 - e), 0, 0] },
      Chest: { r: [-0.03 + 0.18 * (1 - e), 0, 0] },
      Head: { r: [0.02 + 0.24 * (1 - e) - 0.05 * settle, -0.08 * (1 - e), 0.04 * settle] },
      Antenna: { r: [0.18 * settle, 0, 0.12 * settle] },
      ArmR: { r: [-0.18 * settle, 0, 0.16 + 0.5 * settle + 0.22 * (1 - e)] },
      ForeArmR: { r: [-0.22 - 0.5 * settle, 0, 0] },
      ArmL: { r: [0.1 * (1 - e), 0, -0.16 - 0.22 * (1 - e)] },
      ForeArmL: { r: [-0.22 - 0.2 * (1 - e), 0, 0] },
      LegR: { r: [-0.16 * (1 - e), 0, 0] },
      ShinR: { r: [0.08 + 0.3 * (1 - e), 0, 0] },
      LegL: { r: [-0.16 * (1 - e), 0, 0] },
      ShinL: { r: [0.08 + 0.3 * (1 - e), 0, 0] },
    }
  }),
)

// LookAtVisitor — turns toward the visitor with a small nod and open hand
clips.push(
  buildClip('LookAtVisitor', 1.9, 22, (p) => {
    const env = Math.sin(Math.PI * p)
    const nod = Math.sin(TAU * p * 1.5) * env
    return {
      Hips: { r: [0, -0.06 * env, 0], p: [0, REST.Hips.p[1] + 0.008 * env, 0] },
      Spine: { r: [0.03 + 0.03 * env, -0.06 * env, 0] },
      Chest: { r: [-0.03 + 0.05 * env, -0.12 * env, 0.03 * env] },
      Head: { r: [0.02 - 0.1 * env + 0.05 * nod, -0.3 * env, 0.06 * env] },
      Antenna: { r: [0.08 * nod, 0, 0.05 * env] },
      ArmR: { r: [-0.22 * env, 0, 0.16 + 0.3 * env] },
      ForeArmR: { r: [-0.22 - 0.5 * env, 0, 0.08 * env] },
      ArmL: { r: [0.02 * env, 0, -0.16 - 0.05 * env] },
      ForeArmL: { r: [-0.22 - 0.05 * env, 0, 0] },
      LegR: { r: [0, 0, 0] },
      LegL: { r: [0, 0, 0] },
    }
  }),
)

// Think — hand to chin, head tilt, and a slow considering sway
clips.push(
  buildClip('Think', 2.3, 24, (p) => {
    const env = Math.sin(Math.PI * p) ** 0.7
    const tilt = Math.sin(TAU * p) * env
    return {
      Hips: { r: [0, 0.05 * tilt, 0.02 * env], p: [0, REST.Hips.p[1], 0] },
      Spine: { r: [0.03 + 0.03 * env, 0.04 * env, 0.02 * env] },
      Chest: { r: [-0.03 + 0.04 * env, 0.06 * env, 0.03 * env] },
      Head: { r: [0.1 * env + 0.03 * tilt, 0.22 * env, 0.16 * env + 0.03 * tilt] },
      Antenna: { r: [0.08 * tilt, 0, 0.1 * env] },
      ArmR: { r: [-0.7 * env, 0, 0.16 - 0.34 * env] },
      ForeArmR: { r: [-0.22 - 1.45 * env, 0, -0.2 * env] },
      ArmL: { r: [-0.15 * env, 0, -0.16 + 0.1 * env] },
      ForeArmL: { r: [-0.22 - 0.55 * env, 0, 0.45 * env] },
      LegR: { r: [0, 0, 0] },
      ShinR: { r: [0.08, 0, 0] },
      LegL: { r: [0, 0, 0] },
      ShinL: { r: [0.08, 0, 0] },
    }
  }),
)

// Farewell — two waves, a small bow, and a hand to the chest
clips.push(
  buildClip('Farewell', 2.4, 26, (p) => {
    const env = Math.sin(Math.PI * p) ** 0.6
    const w = Math.sin(TAU * p * 2)
    const bow = Math.sin(Math.PI * Math.min(1, p * 1.4)) ** 2
    return {
      Hips: { r: [0.02, 0.04 * w * env, 0], p: [0, REST.Hips.p[1] - 0.02 * env, 0] },
      Spine: { r: [0.03 + 0.14 * bow, 0, 0] },
      Chest: { r: [-0.03 + 0.1 * bow, 0.02 * env, 0] },
      Head: { r: [0.02 + 0.12 * bow - 0.05 * env, 0.06 * w * env, 0.08 * w * env] },
      Antenna: { r: [0.06 * w, 0, 0.9 * w * env] },
      ArmR: { r: [0, 0, 0.16 + 2.0 * env + 0.06 * w * env] },
      ForeArmR: { r: [-0.22 - 0.05 * env, 0, 0.3 * w * env] },
      ArmL: { r: [-0.35 * env, 0, -0.16 + 0.12 * env] },
      ForeArmL: { r: [-0.22 - 0.9 * env, 0, 0.55 * env] },
      LegR: { r: [0, 0, 0] },
      LegL: { r: [0, 0, 0] },
    }
  }),
)

// ---------------------------------------------------------------------------
// Export GLB
// ---------------------------------------------------------------------------
fs.mkdirSync(OUT_DIR, { recursive: true })
root.updateMatrixWorld(true)

const exporter = new GLTFExporter()
const glb = await new Promise((resolve, reject) => {
  exporter.parse(
    root,
    (result) => resolve(result),
    (error) => reject(error),
    { binary: true, animations: clips, onlyVisible: false },
  )
})

if (!(glb instanceof ArrayBuffer)) {
  throw new Error('GLTFExporter did not return a binary ArrayBuffer')
}
fs.writeFileSync(OUT_FILE, Buffer.from(glb))

// Validate the exported GLB (JSON chunk)
const buffer = fs.readFileSync(OUT_FILE)
const jsonLength = buffer.readUInt32LE(12)
const json = JSON.parse(buffer.subarray(20, 20 + jsonLength).toString('utf8'))
const clipNames = (json.animations ?? []).map((a) => a.name)
const required = ['Entrance', 'Idle', 'Walk', 'WalkBackward', 'TurnLeft', 'TurnRight', 'LookAround', 'LookAtVisitor', 'Wave', 'Point', 'Celebrate', 'Think', 'Farewell']

console.log(`Wrote ${path.relative(process.cwd(), OUT_FILE)} (${(buffer.length / 1024).toFixed(1)} KB)`)
console.log(`Nodes: ${json.nodes?.length ?? 0}, meshes: ${json.meshes?.length ?? 0}, materials: ${json.materials?.length ?? 0}`)
console.log(`Animations: ${clipNames.join(', ')}`)

const missing = required.filter((name) => !clipNames.includes(name))
if (missing.length) {
  throw new Error(`Missing animation clips: ${missing.join(', ')}`)
}
console.log('All required clips verified.')
