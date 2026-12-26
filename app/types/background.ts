export type BackgroundDomain = 'iot' | 'backend' | 'ai' | 'data' | 'shared'

export type BackgroundFocus = BackgroundDomain | 'all'

export type BackgroundLayerId = 'base' | 'glow' | 'grid' | 'blueprint' | 'details'

/** Visibility tier for the desktop blueprint: 'all' = tablet and up, 'desktop' = 1024px and up. */
export type VisibilityTier = 'all' | 'desktop'

export type NodeCategory = 'source' | 'process' | 'api' | 'store' | 'ui' | 'model' | 'hub'

export type LabelPlacement = 'top' | 'bottom' | 'left' | 'right'

export interface BackgroundLayer {
  id: BackgroundLayerId
  /** Maximum pointer movement in CSS pixels (upper bound). */
  depth: number
  /** Layers move in opposite directions to create depth. */
  direction: 1 | -1
}

export interface BlueprintNode {
  id: string
  label: string
  sublabel?: string
  x: number
  y: number
  domain: BackgroundDomain
  category: NodeCategory
  tier: VisibilityTier
  labelPlacement?: LabelPlacement
  hub?: boolean
}

export interface BlueprintEdge {
  id: string
  from: string
  to: string
  domain: BackgroundDomain
  tier: VisibilityTier
  /** 'h' = horizontal-first elbow, 'v' = vertical-first elbow, 'c' = smooth curve. */
  route?: 'h' | 'v' | 'c'
  style?: 'solid' | 'dashed'
  pulse?: boolean
  pulseDuration?: number
}

export interface BlueprintCluster {
  id: string
  domain: BackgroundDomain
  title: string
  x: number
  y: number
  anchor: 'start' | 'middle' | 'end'
  tier: VisibilityTier
}

export interface BackgroundSectionVisual {
  focus: BackgroundFocus
  /** 0..1 multiplier for the blueprint opacity in this section. */
  intensity: number
  /** Keep the blueprint dim (education and certifications). */
  minimal?: boolean
}

export interface ProjectTheme {
  projectId: string
  domain: BackgroundDomain
}

export interface CompactDiamondNode {
  domain: BackgroundDomain
  x: number
  y: number
}

export interface CompactBlueprint {
  hub: { x: number; y: number }
  nodes: CompactDiamondNode[]
}
