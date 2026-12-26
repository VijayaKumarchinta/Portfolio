import type {
  BackgroundDomain,
  BackgroundLayer,
  BackgroundSectionVisual,
  BlueprintCluster,
  BlueprintEdge,
  BlueprintNode,
  CompactBlueprint,
  ProjectTheme,
} from '~/types/background'
import { navItems, projects } from './portfolio'

/**
 * Resume-driven background configuration.
 *
 * Every node, connection and label below comes from verified work:
 *  - PlantView (github.com/VijayaKumarchinta/Plant_view): Excel source -> Parquet
 *    preprocess -> MQTT replay publisher -> Flask + Socket.IO -> PostgreSQL -> Vue 3,
 *    with WebSocket updates from Socket.IO.
 *  - Machine Sensor API / OrderSync: Flask REST API -> validation + services ->
 *    PostgreSQL; SHA-256 import ledger; JWT + database role checks.
 *  - Doc RAG Bot: PDF/Excel/CSV -> parse + chunk (LlamaIndex) -> Qwen3 embeddings ->
 *    PostgreSQL + pgvector -> retriever; local generation with Ollama (qwen3:1.7b).
 *  - Customer Segmentation: UCI Online Retail II transactions -> pandas + RFM ->
 *    K-Means segments -> Streamlit dashboard.
 *
 * Coordinates use a 1440 x 900 canvas. The central hub is PostgreSQL, which
 * stores the IIoT, backend and RAG data; pgvector is its vector extension.
 */

export const backgroundLayers: BackgroundLayer[] = [
  { id: 'base', depth: 1.5, direction: 1 },
  { id: 'glow', depth: 4, direction: -1 },
  { id: 'grid', depth: 3, direction: 1 },
  { id: 'blueprint', depth: 6, direction: -1 },
  { id: 'details', depth: 8, direction: 1 },
]

export const blueprintNodes: BlueprintNode[] = [
  // Shared data store
  {
    id: 'hub',
    label: 'PostgreSQL',
    sublabel: 'relational store · pgvector',
    x: 720,
    y: 450,
    domain: 'shared',
    category: 'hub',
    tier: 'all',
    hub: true,
    labelPlacement: 'bottom',
  },

  // Industrial IoT — PlantView (Line 30)
  { id: 'iot-excel', label: 'Excel source', x: 110, y: 118, domain: 'iot', category: 'source', tier: 'all' },
  { id: 'iot-parquet', label: 'Parquet preprocess', x: 285, y: 118, domain: 'iot', category: 'process', tier: 'all' },
  { id: 'iot-mqtt', label: 'MQTT replay', x: 460, y: 118, domain: 'iot', category: 'process', tier: 'all' },
  {
    id: 'iot-services',
    label: 'Flask + Socket.IO',
    x: 635,
    y: 118,
    domain: 'iot',
    category: 'api',
    tier: 'all',
    labelPlacement: 'top',
  },
  {
    id: 'iot-dashboard',
    label: 'Vue 3 dashboard',
    x: 655,
    y: 310,
    domain: 'iot',
    category: 'ui',
    tier: 'desktop',
    labelPlacement: 'right',
  },

  // Backend API — Machine Sensor API / OrderSync
  { id: 'api-client', label: 'Client request', x: 110, y: 712, domain: 'backend', category: 'source', tier: 'all', labelPlacement: 'top' },
  { id: 'api-routes', label: 'Flask REST API', x: 285, y: 712, domain: 'backend', category: 'api', tier: 'all', labelPlacement: 'top' },
  { id: 'api-services', label: 'Validation + services', x: 460, y: 712, domain: 'backend', category: 'process', tier: 'all', labelPlacement: 'top' },
  { id: 'api-auth', label: 'JWT · role checks', x: 285, y: 826, domain: 'backend', category: 'store', tier: 'desktop' },
  { id: 'api-ledger', label: 'SHA-256 import ledger', x: 460, y: 826, domain: 'backend', category: 'store', tier: 'desktop' },

  // RAG — Doc RAG Bot
  { id: 'ai-docs', label: 'PDF · Excel · CSV', x: 1330, y: 118, domain: 'ai', category: 'source', tier: 'desktop' },
  { id: 'ai-parse', label: 'Parse + chunk', x: 1150, y: 118, domain: 'ai', category: 'process', tier: 'all' },
  { id: 'ai-embed', label: 'Qwen3 embeddings', x: 970, y: 118, domain: 'ai', category: 'model', tier: 'all' },
  { id: 'ai-query', label: 'User question', x: 1330, y: 254, domain: 'ai', category: 'source', tier: 'all' },
  { id: 'ai-retriever', label: 'LlamaIndex retriever', x: 1150, y: 254, domain: 'ai', category: 'process', tier: 'all' },
  { id: 'ai-llm', label: 'Ollama qwen3:1.7b', x: 1330, y: 378, domain: 'ai', category: 'model', tier: 'desktop' },

  // Data — Customer Segmentation (UCI Online Retail II)
  { id: 'data-transactions', label: 'UCI transactions', x: 1330, y: 712, domain: 'data', category: 'source', tier: 'all' },
  { id: 'data-rfm', label: 'pandas · RFM', x: 1150, y: 712, domain: 'data', category: 'process', tier: 'all' },
  { id: 'data-kmeans', label: 'K-Means segments', x: 970, y: 712, domain: 'data', category: 'model', tier: 'all' },
  {
    id: 'data-dashboard',
    label: 'Streamlit dashboard',
    x: 1150,
    y: 826,
    domain: 'data',
    category: 'ui',
    tier: 'desktop',
  },
]

export const blueprintEdges: BlueprintEdge[] = [
  // IIoT flow
  { id: 'iot-excel-parquet', from: 'iot-excel', to: 'iot-parquet', domain: 'iot', tier: 'all' },
  { id: 'iot-parquet-mqtt', from: 'iot-parquet', to: 'iot-mqtt', domain: 'iot', tier: 'all' },
  { id: 'iot-mqtt-services', from: 'iot-mqtt', to: 'iot-services', domain: 'iot', tier: 'all' },
  { id: 'iot-services-dashboard', from: 'iot-services', to: 'iot-dashboard', domain: 'iot', tier: 'desktop', route: 'h' },
  {
    id: 'iot-services-hub',
    from: 'iot-services',
    to: 'hub',
    domain: 'iot',
    tier: 'all',
    route: 'c',
    pulse: true,
    pulseDuration: 7,
  },

  // Backend flow
  { id: 'api-client-routes', from: 'api-client', to: 'api-routes', domain: 'backend', tier: 'all' },
  { id: 'api-routes-services', from: 'api-routes', to: 'api-services', domain: 'backend', tier: 'all' },
  { id: 'api-routes-auth', from: 'api-routes', to: 'api-auth', domain: 'backend', tier: 'desktop' },
  { id: 'api-services-ledger', from: 'api-services', to: 'api-ledger', domain: 'backend', tier: 'desktop' },
  {
    id: 'api-services-hub',
    from: 'api-services',
    to: 'hub',
    domain: 'backend',
    tier: 'all',
    route: 'c',
    pulse: true,
    pulseDuration: 9,
  },

  // RAG ingestion flow
  { id: 'ai-docs-parse', from: 'ai-docs', to: 'ai-parse', domain: 'ai', tier: 'desktop' },
  { id: 'ai-parse-embed', from: 'ai-parse', to: 'ai-embed', domain: 'ai', tier: 'all' },
  {
    id: 'ai-embed-hub',
    from: 'ai-embed',
    to: 'hub',
    domain: 'ai',
    tier: 'all',
    route: 'c',
    pulse: true,
    pulseDuration: 8,
  },

  // RAG retrieval flow
  { id: 'ai-query-retriever', from: 'ai-query', to: 'ai-retriever', domain: 'ai', tier: 'all' },
  {
    id: 'ai-retriever-hub',
    from: 'ai-retriever',
    to: 'hub',
    domain: 'ai',
    tier: 'all',
    route: 'c',
    style: 'dashed',
    pulse: true,
    pulseDuration: 10,
  },
  { id: 'ai-retriever-llm', from: 'ai-retriever', to: 'ai-llm', domain: 'ai', tier: 'desktop', route: 'h' },

  // Data analytics flow
  {
    id: 'data-transactions-rfm',
    from: 'data-transactions',
    to: 'data-rfm',
    domain: 'data',
    tier: 'all',
    pulse: true,
    pulseDuration: 9,
  },
  { id: 'data-rfm-kmeans', from: 'data-rfm', to: 'data-kmeans', domain: 'data', tier: 'all' },
  { id: 'data-kmeans-dashboard', from: 'data-kmeans', to: 'data-dashboard', domain: 'data', tier: 'desktop', route: 'h' },
]

export const blueprintClusters: BlueprintCluster[] = [
  { id: 'cluster-iot', domain: 'iot', title: 'PLANTVIEW · LINE 30 · IIoT', x: 110, y: 72, anchor: 'start', tier: 'all' },
  { id: 'cluster-backend', domain: 'backend', title: 'BACKEND API · FLASK · POSTGRESQL', x: 110, y: 670, anchor: 'start', tier: 'all' },
  { id: 'cluster-ai', domain: 'ai', title: 'DOC RAG BOT · RETRIEVAL', x: 1330, y: 72, anchor: 'end', tier: 'all' },
  { id: 'cluster-data', domain: 'data', title: 'DATA & ANALYTICS · PANDAS', x: 1330, y: 670, anchor: 'end', tier: 'all' },
]

/** Mobile: a compact, static composition with one marker per domain around the hub. */
export const compactBlueprint: CompactBlueprint = {
  hub: { x: 180, y: 320 },
  nodes: [
    { domain: 'iot', x: 78, y: 162 },
    { domain: 'ai', x: 282, y: 162 },
    { domain: 'backend', x: 78, y: 478 },
    { domain: 'data', x: 282, y: 478 },
  ],
}

export const sectionVisuals: Record<string, BackgroundSectionVisual> = {
  top: { focus: 'all', intensity: 1 },
  about: { focus: 'all', intensity: 0.9 },
  focus: { focus: 'all', intensity: 1 },
  experience: { focus: 'iot', intensity: 1 },
  projects: { focus: 'iot', intensity: 1 },
  skills: { focus: 'all', intensity: 0.95 },
  approach: { focus: 'all', intensity: 0.84 },
  education: { focus: 'all', intensity: 0.55, minimal: true },
  contact: { focus: 'all', intensity: 0.8 },
}

export const fallbackSectionVisual: BackgroundSectionVisual = {
  focus: 'all',
  intensity: 0.85,
}

/** Section order used by the background scroll tracker, derived from the navigation. */
export const sectionOrder: string[] = ['top', ...navItems.map((item) => item.href.replace('#', ''))]

const projectDomainById: Record<string, BackgroundDomain> = {
  plantview: 'iot',
  'machine-sensor-api': 'backend',
  'order-sync': 'backend',
  'doc-rag-bot': 'ai',
  'sales-analytics': 'data',
  'customer-segmentation': 'data',
  'profile-builder': 'ai',
}

/** Project-to-visual relationships, derived from the project list to stay in sync. */
export const projectThemes: ProjectTheme[] = projects.map((project) => ({
  projectId: project.id,
  domain: projectDomainById[project.id] ?? 'shared',
}))

export function projectTheme(projectId: string): BackgroundDomain {
  return projectThemes.find((theme) => theme.projectId === projectId)?.domain ?? 'shared'
}
