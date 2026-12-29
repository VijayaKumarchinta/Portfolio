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

export type JayStationKind = 'beacon' | 'stack' | 'panels' | 'network' | 'archive' | 'portal'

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
  /** First-person contextual line Jay says while this chapter is active. */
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
 * The existing page order is Hero -> About -> Focus -> Experience -> Projects ->
 * Skills -> Approach -> Education -> Contact. Chapters follow that order so Jay
 * always moves forward or backward with the page:
 *   01 Welcome    (Hero)
 *   02 About      (About, Focus, Experience)
 *   03 Projects   (Projects)
 *   04 Skills     (Skills, Approach)
 *   05 Education  (Education)
 *   06 Contact    (Contact)
 * Every section id is owned by exactly one chapter.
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
    heading: "Hi, I'm Vijayakumar.",
    dialogue:
      "Hi, I'm Vijayakumar. I work across backend development, data engineering, and AI-integrated applications. I like turning data and technical ideas into systems people can rely on. Let me show you what I've built.",
    arrivalStates: ['wave'],
    accent: '#d79262',
    stationKind: 'beacon',
    panelTags: ['Backend & Data Engineer', 'Python · SQL', 'Scroll to walk'],
  },
  {
    id: 'about',
    number: '02',
    title: 'About Me',
    identifier: 'SYSTEM / PROFILE',
    eyebrow: 'PROFILE',
    navLabel: 'About',
    milestoneLabel: 'About',
    sectionIds: ['about', 'focus', 'experience'],
    primarySectionId: 'about',
    heading: 'I build what works behind the scenes.',
    dialogue:
      "I enjoy the parts of an application that work behind the scenes: APIs, databases, data processing, and integrations. I also like building interfaces that make that information easier to understand. My degree is in Data Science and Big Data Analytics, and I've worked on backend and IIoT systems in two internships.",
    arrivalStates: ['lookAtVisitor'],
    accent: '#86b0a8',
    stationKind: 'stack',
    panelTags: ['About', 'Technical focus', 'Experience'],
  },
  {
    id: 'projects',
    number: '03',
    title: 'Projects',
    identifier: 'SYSTEM / PROJECT_DIRECTORY',
    eyebrow: 'PROJECT_DIRECTORY',
    navLabel: 'Projects',
    milestoneLabel: 'Projects',
    sectionIds: ['projects'],
    primarySectionId: 'projects',
    heading: 'The work, and how I built it.',
    dialogue:
      "These are the systems I've built. Each one started with a real problem: live factory readings that had to stay reliable, sensor imports that had to be safe to repeat, and documents that needed grounded answers. Hover or focus a project and I'll explain the engineering behind it.",
    arrivalStates: ['point'],
    accent: '#e0b673',
    stationKind: 'panels',
    panelTags: ['PlantView', 'Machine Sensor API', '6 projects'],
  },
  {
    id: 'skills',
    number: '04',
    title: 'Technical Skills',
    identifier: 'SYSTEM / TECHNICAL_CAPABILITIES',
    eyebrow: 'TECHNICAL_CAPABILITIES',
    navLabel: 'Skills',
    milestoneLabel: 'Skills',
    sectionIds: ['skills', 'approach'],
    primarySectionId: 'skills',
    heading: 'The tools, and what I build with them.',
    dialogue:
      "I don't think of skills as a list of logos. Python is where most of my backend and data work happens, PostgreSQL keeps structured data consistent, and Flask is how I expose it. Focus a skill group and I'll tell you where I use it and what I've built with it.",
    arrivalStates: ['think'],
    accent: '#a9b8b4',
    stationKind: 'network',
    panelTags: ['Python · SQL', 'PostgreSQL', 'Flask · Vue'],
  },
  {
    id: 'education',
    number: '05',
    title: 'Education and Certifications',
    identifier: 'SYSTEM / ACADEMIC_RECORDS',
    eyebrow: 'ACADEMIC_RECORDS',
    navLabel: 'Education',
    milestoneLabel: 'Education',
    sectionIds: ['education'],
    primarySectionId: 'education',
    heading: 'Where the fundamentals came from.',
    dialogue:
      "My degree is a B.Tech in Data Science and Big Data Analytics from KL University, completed with a CGPA of 8.8 out of 10. The certifications in cloud, AI, and automation came alongside the projects, and I try to keep learning close to real building work.",
    arrivalStates: ['lookAround', 'lookAtVisitor'],
    accent: '#c9b08a',
    stationKind: 'archive',
    panelTags: ['B.Tech', 'CGPA 8.8', '3 certifications'],
  },
  {
    id: 'contact',
    number: '06',
    title: 'Contact',
    identifier: 'SYSTEM / CONNECTION_ESTABLISHED',
    eyebrow: 'CONNECTION_ESTABLISHED',
    navLabel: 'Contact',
    milestoneLabel: 'Contact',
    sectionIds: ['contact'],
    primarySectionId: 'contact',
    heading: "Let's build something reliable.",
    dialogue:
      "That was a quick look at what I've been building and the technologies I've been exploring. If something here fits a role or a project you have in mind, I'd be happy to connect and talk about it. My email, GitHub, LinkedIn, phone, and resume are all here.",
    arrivalStates: ['farewell'],
    accent: '#d79262',
    stationKind: 'portal',
    panelTags: ['Email', 'LinkedIn', 'Resume'],
  },
]

/**
 * Project-specific narration, keyed by project id.
 * Facts come from the verified content in app/data/portfolio.ts and the
 * public repositories; do not add claims that are not supported there.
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
 * Skill-category narration, keyed by the skill group index in portfolio.ts.
 * Each entry explains what the tools mean in practice and where they appear.
 */
export const skillNarration: Record<string, JayNarrationEntry> = {
  '01': {
    heading: 'Languages — Python, SQL, JavaScript',
    text: 'Python is my main tool for backend and data work: APIs, telemetry ingestion, data processing, and machine learning. I write SQL for querying and shaping relational data, and I use JavaScript and TypeScript for Vue interfaces such as the PlantView dashboard.',
  },
  '02': {
    heading: 'Backend & APIs — Flask in practice',
    text: "Flask is my backend framework of choice. I've used it for REST APIs, Flask-SocketIO for real-time dashboard updates, and SQLAlchemy with parameterized queries for database access. In OrderSync I added JWT authentication and database-enforced roles to keep access rules in one place.",
  },
  '03': {
    heading: 'Databases — PostgreSQL as the source of truth',
    text: "PostgreSQL is my main database. I've worked with relational schema design, indexing, transactions, joins, and aggregations, plus pgvector in the RAG project to store embeddings and search them. On Sales Analytics I used Cloudflare D1 for serverless storage.",
  },
  '04': {
    heading: 'Data & messaging — starting from messy inputs',
    text: "Most of my data work starts with messy inputs. I've used pandas and Parquet for preprocessing, MQTT for industrial telemetry, and WebSockets for live updates. In Machine Sensor API and PlantView, the important part was validating rows and avoiding duplicates.",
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
    text: "I use Git and GitHub for version control and GitHub Actions for CI/CD. I've deployed on Cloudflare Workers and Pages, write pytest suites, and test APIs with Postman. I also hold the AWS Certified Cloud Practitioner certification.",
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
