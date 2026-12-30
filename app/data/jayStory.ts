import { ARCH_DOORWAYS, ARCH_EXHIBITS, ARCH_ROOMS } from './v10-layout'

export type JayAnimationState =
  | 'entrance'
  | 'idle'
  | 'walk'
  | 'walkBackward'
  | 'turnLeft'
  | 'turnRight'
  | 'lookAround'
  | 'lookAtVisitor'
  | 'wave'
  | 'point'
  | 'celebrate'
  | 'think'
  | 'farewell'

export type JayStationKind =
  | 'beacon'
  | 'studio'
  | 'control'
  | 'workshop'
  | 'lab'
  | 'courtyard'
  | 'stack'
  | 'panels'
  | 'network'
  | 'archive'

export interface JayChapter {
  /** Stable story id, independent of the page section ids. */
  id: string
  /** Two-digit chapter number shown in navigation and narration. */
  number: string
  title: string
  /** System identifier shown in the narration panel, e.g. SYSTEM / PROFILE. */
  identifier: string
  /** Short uppercase label used in the narration panel and station panels. */
  eyebrow: string
  /** Short label used by the header navigation. */
  navLabel: string
  /** Short label for compact views. */
  milestoneLabel: string
  /** Page sections that belong to this chapter, in document order. */
  sectionIds: string[]
  /** First section of the chapter; chapter links scroll here. */
  primarySectionId: string
  /** Short contextual heading shown in the narration panel. */
  heading: string
  /** First-person contextual line Jay says when entering this chapter. */
  dialogue: string
  /** Short non-looping reactions Jay plays when arriving at this station. */
  arrivalStates: JayAnimationState[]
  /** Six-digit hex accent used by the station light and panel texture. */
  accent: string
  /** Environmental landmark built for this chapter's station. */
  stationKind: JayStationKind
  /** Short technical tags drawn on the station's holographic panel. */
  panelTags: string[]
}

export interface JayNarrationEntry {
  /** Short contextual heading shown above the narration text. */
  heading: string
  /** First-person explanation written for the portfolio owner's voice. */
  text: string
}

/**
 * Jay's six-chapter journey. Jay is the visual narrator for Vijayakumar and
 * always speaks in the first person.
 *
 * The page order is Hero, About, Focus, Education, Experience, Projects,
 * Skills, Approach, Certifications, Contact. Every section id is owned by
 * exactly one chapter, so Jay always moves forward or backward with the page:
 *   01 Arrival      (top)
 *   02 Personal    (about, focus, education)
 *   03 Experience  (experience)
 *   04 Projects    (projects)
 *   05 Engineering (skills, approach, certifications)
 *   06 Contact     (contact)
 *
 * Narration is chapter-entry only. Jay says one short line when a chapter
 * becomes active. He does not narrate project hover, project focus, skill
 * hover, skill focus, camera movement, or door transitions.
 */
export const jayChapters: JayChapter[] = [
  {
    id: 'welcome',
    number: '01',
    title: 'Welcome and Introduction',
    identifier: 'SYSTEM / INITIALIZATION',
    eyebrow: 'INITIALIZATION',
    navLabel: 'Welcome',
    milestoneLabel: 'Welcome',
    sectionIds: ['top'],
    primarySectionId: 'top',
    heading: 'Welcome to the studio',
    dialogue: "I'm Jay — scroll through the rooms to explore Vijayakumar's work.",
    arrivalStates: ['wave'],
    accent: '#a96a3f',
    stationKind: 'beacon',
    panelTags: ['Backend & Data Engineer', 'Python · SQL', 'Scroll to walk'],
  },
  {
    id: 'personal',
    number: '02',
    title: 'Personal',
    identifier: 'SYSTEM / PROFILE',
    eyebrow: 'PERSONAL',
    navLabel: 'Personal',
    milestoneLabel: 'Personal',
    sectionIds: ['about', 'focus', 'education'],
    primarySectionId: 'about',
    heading: 'Behind the scenes',
    dialogue: "Data Science graduate focused on reliable backend systems and APIs.",
    arrivalStates: ['lookAtVisitor'],
    accent: '#6f7d6c',
    stationKind: 'studio',
    panelTags: ['About', 'Focus', 'Education'],
  },
  {
    id: 'experience',
    number: '03',
    title: 'Experience',
    identifier: 'SYSTEM / PROFESSIONAL_WORK',
    eyebrow: 'EXPERIENCE',
    navLabel: 'Experience',
    milestoneLabel: 'Experience',
    sectionIds: ['experience'],
    primarySectionId: 'experience',
    heading: 'Production engineering',
    dialogue: "Two internships building Flask APIs, SQL pipelines, and IIoT telemetry.",
    arrivalStates: ['lookAtVisitor'],
    accent: '#b88346',
    stationKind: 'control',
    panelTags: ['Backend', 'IIoT', 'Data pipelines'],
  },
  {
    id: 'projects',
    number: '04',
    title: 'Projects',
    identifier: 'SYSTEM / PROJECT_DIRECTORY',
    eyebrow: 'PROJECTS',
    navLabel: 'Projects',
    milestoneLabel: 'Projects',
    sectionIds: ['projects'],
    primarySectionId: 'projects',
    heading: 'Project Workshop',
    dialogue: 'Six verified projects — click any exhibit pedestal to inspect the architecture.',
    arrivalStates: ['point'],
    accent: '#a96a3f',
    stationKind: 'workshop',
    panelTags: ['PlantView', 'Machine Sensor API', 'Doc RAG'],
  },
  {
    id: 'engineering',
    number: '05',
    title: 'Engineering',
    identifier: 'SYSTEM / ENGINEERING',
    eyebrow: 'ENGINEERING',
    navLabel: 'Engineering',
    milestoneLabel: 'Engineering',
    sectionIds: ['skills', 'approach', 'certifications'],
    primarySectionId: 'skills',
    heading: 'Engineering Lab',
    dialogue: 'Connecting Python, PostgreSQL, MQTT, and Vue with testing discipline.',
    arrivalStates: ['think'],
    accent: '#5e7a72',
    stationKind: 'lab',
    panelTags: ['Python · SQL', 'PostgreSQL', 'Flask · Vue'],
  },
  {
    id: 'contact',
    number: '06',
    title: 'Contact',
    identifier: 'SYSTEM / CONNECTION_ESTABLISHED',
    eyebrow: 'CONTACT',
    navLabel: 'Contact',
    milestoneLabel: 'Contact',
    sectionIds: ['contact'],
    primarySectionId: 'contact',
    heading: "Let's connect",
    dialogue: 'Open to backend, data engineering, and full-stack roles.',
    arrivalStates: ['farewell'],
    accent: '#6f7d6c',
    stationKind: 'courtyard',
    panelTags: ['Email', 'LinkedIn', 'Resume'],
  },
]

/**
 * World layout metadata for the interactive building.
 *
 * This is the shared source for room definitions, doorways, focal exhibits, and
 * Jay's spoken lines in the explorable 3D world. It is intentionally small at
 * first and grows room by room.
 *
 * The first vertical slice uses two connected spaces only:
 *   Room 01 — Introduction Room
 *   Room 02 — First Workshop Staging Space
 *
 * The wording is direct and professional. Jay speaks to one visitor, not to a
 * crowd, and keeps his sentences calm and concise.
 */
export type JaySpaceKind = 'room' | 'doorway' | 'exhibit'

/** Readable location inside the building. */
export interface JaySpace {
  id: string
  kind: JaySpaceKind
  name: string
  /** Chapter that owns this space, when the space belongs to a chapter. */
  chapterId?: string
  /** Short first-person line Jay uses when the visitor enters this space. */
  entryLine?: string
  /** Short prompt shown when the visitor points at this space. */
  prompt?: string
  /** Optional longer explanation used after the visitor selects an exhibit. */
  exhibitLine?: string
}

/** Directional connection between two room spaces. */
export interface JayDoorway {
  id: string
  from: string
  to: string
  /** World-space position of the doorway. Final positions are set in jayWorld.ts. */
  x: number
  z: number
  /** Short prompt shown when the visitor points at the door. */
  prompt: string
  /** First-person line Jay says when the visitor steps through. */
  throughLine: string
  /** Chapter that owns the destination room, when known. */
  chapterId?: string
}

/** A single interactable exhibit inside a room. */
export interface JayExhibit {
  id: string
  roomId: string
  /** World-space position of the exhibit. Final positions are set in jayWorld.ts. */
  x: number
  z: number
  label: string
  /** Short prompt shown when the visitor points at the exhibit. */
  prompt: string
  /** First-person explanation Jay gives when the visitor opens the exhibit. */
  explainLine: string
  /** Which chapter this exhibit should be associated with for navigation. */
  chapterId?: string
}

/**
 * First vertical slice: two connected spaces.
 *
 * Room 01 is the Introduction Room. It is the first place the visitor sees.
 * Room 02 is the first workshop staging space, added as the first connected room.
 *
 * The doorway between them is the first interactive door.
 * The exhibit in Room 02 is the first interactive workstation display.
 */
export const jaySlice: {
  rooms: JaySpace[]
  doorways: JayDoorway[]
  exhibits: JayExhibit[]
  startingRoomId: string
} = {
  rooms: ARCH_ROOMS.map((room) => ({
    id: room.id,
    kind: 'room' as const,
    name: room.name,
    // Rooms carry a zero-based chapterIndex; the doorways/exhibits use the
    // same chapters as two-digit ids ('01'..'05'). Pad so ids line up.
    chapterId: String(room.chapterIndex).padStart(2, '0'),

    entryLine: room.entryLine,
    prompt: room.prompt,
  })),
  doorways: ARCH_DOORWAYS.map((door) => ({
    id: door.id,
    from: door.from,
    to: door.to,
    x: door.x,
    z: door.z,
    prompt: door.prompt,
    throughLine: door.throughLine,
    chapterId: door.chapterId,
  })),
  exhibits: ARCH_EXHIBITS.map((exhibit) => ({
    id: exhibit.id,
    roomId: exhibit.roomId,
    x: exhibit.x,
    z: exhibit.z,
    label: exhibit.label,
    prompt: exhibit.prompt,
    explainLine: exhibit.explainLine,
    chapterId: exhibit.chapterId,
  })),
  startingRoomId: ARCH_ROOMS[0]!.id,
}

/**
 * Project-specific narration entries.
 * 
 * Retained as reference content for the project case studies, but the current
 * journey does not narrate project hover or project focus. Narration is chapter-
 * entry only. If project narration support is re-added later, keep it strictly
 * optional and controlled, not automatic.
 */
export const projectNarration: Record<string, JayNarrationEntry> = {
  plantview: {
    heading: 'PlantView — watching Line 30 live',
    text: "I co-developed PlantView to monitor Line 30 while it runs. Excel readings become a clean Parquet dataset with stable message IDs, then an MQTT publisher replays them into a Flask and Socket.IO backend. Validated readings go into PostgreSQL with alarm logic, and a Vue 3 dashboard shows live KPIs, trends, and event history. I cared most about reliable ingestion: idempotent inserts and readings that stay visible while the line is moving.",
  },
  'machine-sensor-api': {
    heading: 'Machine Sensor API — imports that are safe to repeat',
    text: 'I built this API in route, service, and database layers. A bulk importer loads 55,918 readings across 12 machines through batched inserts and a SHA-256 import ledger, so running the same import twice does not create duplicates. It also has per-row validation, pagination, min, max, and average statistics, streaming CSV exports, and 53 pytest tests. The part I am proudest of is the ledger that makes idempotent ingestion simple to reason about.',
  },
  'order-sync': {
    heading: 'OrderSync — orders, roles, and business rules',
    text: 'OrderSync is a full-stack order and sales application with a Vue 3 front end and a Flask, SQLAlchemy, and PostgreSQL backend. I built JWT authentication with OTP verification and token-version revocation, database-enforced roles, and per-customer isolation where cross-tenant reads return 404. Pricing runs on the server, order status follows a strict state machine, and reports export as JSON or CSV.',
  },
  'doc-rag-bot': {
    heading: 'Document RAG Chatbot — answers grounded in your files',
    text: 'This project lets users upload PDF, Excel, or CSV files and ask questions without sending private documents to a hosted LLM API. I built two pipelines: ingestion parses, chunks, and embeds content into PostgreSQL with pgvector; retrieval embeds the question, searches the vectors, and generates an answer through a local Ollama model with source citations. For numeric spreadsheet questions I added a deterministic pandas path so the numbers are exact.',
  },
  'sales-analytics': {
    heading: 'Sales Analytics — serverless dashboards',
    text: 'Sales Analytics Platform is my serverless analytics project. I migrated it from Django to Cloudflare Workers and D1 and built Vue 3 dashboards for sales, profit, customers, products, regions, and reports with JWT role-based access. The dashboards use ApexCharts for revenue trends and KPIs, and the app exports PDF and CSV reports. A live demo is linked on the card.',
  },
  'customer-segmentation': {
    heading: 'Customer Segmentation — from transactions to segments',
    text: 'I built this dashboard on 1.06 million real transactions from the UCI Online Retail II dataset. It runs RFM scoring, rule-based segments, and K-Means clustering with elbow and silhouette diagnostics, then presents cohorts, retention, customer lifetime value, and churn risk in Plotly views. Users can plan campaigns and export CSV or PDF reports.',
  },
}

/**
 * Skill-category narration entries.
 **
 * Retained as reference content for the skills section, but the current journey
 * does not narrate skill hover or skill focus. Narration is chapter-entry only.
 */
export const skillNarration: Record<string, JayNarrationEntry> = {
  '01': {
    heading: 'Languages — Python, SQL, JavaScript',
    text: 'Python is my main tool for backend and data work: APIs, telemetry ingestion, data processing, and machine learning. I write SQL for querying and shaping relational data, and I use JavaScript and TypeScript for Vue interfaces such as the PlantView dashboard.',
  },
  '02': {
    heading: 'Backend & APIs — Flask in practice',
    text: 'Flask is my backend framework of choice. I have used it for REST APIs, Flask-SocketIO for real-time dashboard updates, and SQLAlchemy with parameterized queries for database access. In OrderSync I added JWT authentication and database-enforced roles to keep access rules in one place.',
  },
  '03': {
    heading: 'Databases — PostgreSQL as the source of truth',
    text: 'PostgreSQL is my main database. I have worked with relational schema design, indexing, transactions, joins, and aggregations, plus pgvector in the RAG project to store embeddings and search them. On Sales Analytics I used Cloudflare D1 for serverless storage.',
  },
  '04': {
    heading: 'Data & messaging — starting from messy inputs',
    text: 'Most of my data work starts with messy inputs. I have used pandas and Parquet for preprocessing, MQTT for industrial telemetry, and WebSockets for live updates. In Machine Sensor API and PlantView, the important part was validating rows and avoiding duplicates.',
  },
  '05': {
    heading: 'Frontend — dashboards built for data',
    text: 'I build data-focused interfaces with Vue 3, Pinia, and Vite. In PlantView I used ECharts, and in Sales Analytics I used ApexCharts and Tailwind CSS. I also have some React experience from personal and academic work.',
  },
  '06': {
    heading: 'AI & machine learning — retrieval and clustering',
    text: 'In the RAG project I worked with document parsing, chunking, embeddings, vector search, LlamaIndex, and a local Ollama model. In Customer Segmentation I used scikit-learn for K-Means clustering and RFM analysis, and I keep numeric questions on a deterministic pandas path where accuracy matters.',
  },
  '07': {
    heading: 'Cloud, DevOps & testing — shipping carefully',
    text: 'I use Git and GitHub for version control and GitHub Actions for CI/CD. I have deployed on Cloudflare Workers and Pages, write pytest suites, and test APIs with Postman. I also hold the AWS Certified Cloud Practitioner certification.',
  },
}

/**
 * Exhibit explanation content.
 *
 * This is the shared source for exhibit panels. It only ever opens on deliberate
 * exhibit selection. It does not drive automatic project hover or skill hover
 * narration.
 */
export const exhibitContent: Record<string, { heading: string; text: string }> = {
  'exhibit-plantview': {
    heading: 'PlantView — Line 30 Live Dashboard',
    text: 'Co-developed end-to-end IIoT platform monitoring Line 30: Excel readings become a clean Parquet dataset with stable message IDs, replayed through MQTT into a Flask and Socket.IO backend, stored in PostgreSQL with alarm logic, and visualized in Vue 3 + ECharts.',
  },
  'exhibit-machine-sensor-api': {
    heading: 'Machine Sensor API — safe repeated imports',
    text: 'Layered Flask REST API loading 55,918 readings across 12 machines via batched inserts and a SHA-256 import ledger for idempotency. Includes validation, pagination, statistics, streaming CSV exports, and 53 pytest tests.',
  },
  'exhibit-doc-rag-bot': {
    heading: 'Document RAG Chatbot — grounded answers',
    text: 'Two-pipeline local RAG app for PDF, Excel, and CSV documents: ingestion parses, chunks, and embeds into PostgreSQL with pgvector; retrieval searches vectors and answers via local Ollama with citations, while pandas handles exact numeric queries.',
  },
}

/** Accessible character descriptions; one per animation state. */
export const jayStateLabels: Record<JayAnimationState, string> = {
  entrance: 'Vijayakumar entering the engineering workspace',
  idle: 'Vijayakumar standing by in the engineering workspace',
  walk: 'Moving forward to the next chapter',
  walkBackward: 'Stepping back and turning around',
  turnLeft: 'Turning left toward the content',
  turnRight: 'Turning right toward the next marker',
  lookAround: 'Looking around at this chapter',
  lookAtVisitor: 'Turning to look toward the visitor',
  wave: 'Waving hello',
  point: 'Pointing toward the details',
  celebrate: 'Celebrating the end of the journey',
  think: 'Thinking about this part of the work',
  farewell: 'Giving a final farewell wave',
}

/** Find the chapter that owns a page section. */
export function chapterIndexForSection(sectionId: string): number {
  return jayChapters.findIndex((chapter) => chapter.sectionIds.includes(sectionId))
}
