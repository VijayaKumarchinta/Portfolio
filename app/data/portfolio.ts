import type {
  Certification,
  ContactMethod,
  EducationEntry,
  ExperienceEntry,
  FocusArea,
  NavItem,
  Principle,
  Project,
  SkillGroup,
  TerminalEntry,
} from '../types/portfolio'

/**
 * Single source of truth for portfolio content.
 * All facts below come from the resume (Vijayakumar_chinta_Updated.pdf) and the
 * public repositories at github.com/VijayaKumarchinta. Update this file only.
 */

export const site = {
  name: 'Chinta Vijaya Kumar',
  shortName: 'Vijaya Kumar',
  role: 'Backend & Data Engineer',
  focusLine: 'Backend & Data Engineer · IIoT & Data Pipelines · Reliable data systems',
  email: 'vijayakumar.chinta15@gmail.com',
  phone: '+91 81870 23747',
  phoneHref: 'tel:+918187023747',
  github: 'https://github.com/VijayaKumarchinta',
  githubLabel: 'github.com/VijayaKumarchinta',
  linkedin: 'https://www.linkedin.com/in/vijaya-kumar-chinta-4a9551251/',
  resumeFile: 'Vijayakumar_chinta_Updated.pdf',
  siteUrl: 'https://vijayakumarchinta.github.io/Portfolio/',
} as const

export const hero = {
  nameLineOne: 'Chinta',
  nameLineTwo: 'Vijaya Kumar.',
  summary:
    'I build reliable backend systems, data pipelines, real-time monitoring applications, and data-driven solutions using Python, SQL, PostgreSQL, and modern engineering tools.',
  meta: ['Python', 'SQL', 'PostgreSQL', 'Flask', 'Vue.js', 'Data Engineering'],
} as const

export const navItems: NavItem[] = [
  { label: 'About', href: '#about' },
  { label: 'Focus', href: '#focus' },
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Approach', href: '#approach' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
]

export const about = {
  paragraphs: [
    'I am Chinta Vijaya Kumar, a Backend and Data Engineer focused on building reliable data systems. I have worked on high-throughput ingestion pipelines, RESTful APIs, real-time IIoT telemetry, and full-stack delivery using Python, Flask, PostgreSQL, and Vue 3.',
    'My work covers relational schema design, batch processing, data validation and integrity, observability, and shipping systems that hold up under real load. I treat testing, documentation, and deployment workflows as part of the product, not as an afterthought.',
  ],
  codeLabel: 'Sample Flask ingestion API code',
  codeLines: [
    '<span class="tok-key">from</span> <span class="tok-mod">flask</span> <span class="tok-key">import</span> Flask, request',
    '<span class="tok-key">from</span> <span class="tok-mod">hashlib</span> <span class="tok-key">import</span> sha256',
    '',
    '<span class="tok-var">app</span> = <span class="tok-fn">Flask</span>(<span class="tok-str">"sensor-ingest"</span>)',
    '',
    '<span class="tok-comment"># Idempotent import ledger prevents duplicate uploads</span>',
    '',
    '<span class="tok-var">@app.post</span>(<span class="tok-str">"/ingest"</span>)',
    '<span class="tok-key">def</span> <span class="tok-fn">ingest</span>():',
    '    ledger = <span class="tok-var">request</span>.json.get(<span class="tok-str">"ledger"</span>)',
    '    batch = <span class="tok-var">request</span>.json.get(<span class="tok-str">"readings"</span>)',
    '    <span class="tok-key">return</span> {<span class="tok-str">"status"</span>: <span class="tok-str">"accepted"</span>, <span class="tok-str">"count"</span>: <span class="tok-var">len</span>(batch)}',
  ],
  codeFooter: 'Flask · Python · SHA-256 ledger',
} as const

export const focusAreas: FocusArea[] = [
  {
    id: 'backend',
    index: '01',
    tag: 'BACKEND',
    title: 'Backend Engineering',
    description:
      'Python and Flask services that handle validation, transactions, error states, and clean API design backed by PostgreSQL.',
    items: [
      'Python and Flask',
      'REST APIs',
      'PostgreSQL',
      'Authentication and authorization',
      'Data validation and transactions',
    ],
  },
  {
    id: 'data',
    index: '02',
    tag: 'DATA',
    title: 'Data Engineering & Analytics',
    description:
      'Ingestion, cleaning, and transformation of real datasets, with SQL, relational databases, pandas, and analytical dashboards.',
    items: [
      'Data ingestion',
      'Data cleaning and transformation',
      'SQL and relational databases',
      'pandas and Parquet',
      'Analytical dashboards and reporting',
    ],
  },
  {
    id: 'ai',
    index: '03',
    tag: 'AI',
    title: 'AI & RAG Applications',
    description:
      'Document processing, embeddings, vector search, and retrieval-grounded answers built with PostgreSQL, pgvector, and local LLM tooling.',
    items: [
      'Document processing (PDF, Excel, CSV)',
      'Embeddings and vector search',
      'PostgreSQL with pgvector',
      'Local LLM integration (Ollama)',
      'Evidence-grounded answers with citations',
    ],
  },
  {
    id: 'fullstack',
    index: '04',
    tag: 'FULL-STACK',
    title: 'Full-Stack & Cloud',
    description:
      'Vue.js frontends wired to backend APIs, with serverless and cloud deployment where it fits the project.',
    items: [
      'Vue.js and JavaScript',
      'API integration',
      'Cloudflare Workers and D1',
      'Serverless deployment',
      'GitHub Actions workflows',
    ],
  },
]

export const experience: ExperienceEntry[] = [
  {
    id: 'triniti',
    organization: 'Triniti Advanced Software Labs Pvt Ltd',
    monogram: 'TS',
    role: 'Software Engineering Intern — Backend & IIoT',
    type: 'Internship',
    dateLabel: 'Aug 2026 – Present',
    location: 'Hyderabad, India',
    points: [
      'Engineered a Flask and PostgreSQL REST API to ingest 55,918+ sensor readings across 12 industrial machines using batch processing and a SHA-256 import ledger for idempotent ingestion tracking.',
      'Built row-level validation, machine resolution, relational constraints, pagination, statistics endpoints, and streaming CSV exports; hardened reliability with connection pooling, query timeouts, structured logging, and 53 pytest tests.',
      'Co-developed an end-to-end IIoT monitoring platform using MQTT, Python, Flask, PostgreSQL, Vue 3, and WebSockets to stream and visualize live machine telemetry.',
    ],
    stack: ['Python', 'Flask', 'PostgreSQL', 'MQTT', 'Vue 3', 'WebSockets', 'pytest'],
  },
  {
    id: 'beaninfosystems',
    organization: 'BeanInfosystems',
    monogram: 'BI',
    role: 'Software Development Intern — Full-Stack & SQL',
    type: 'Internship',
    dateLabel: 'May 2024 – Jun 2024',
    location: 'Hyderabad, India',
    points: [
      'Developed and debugged full-stack application modules using Java, JavaScript, HTML, and CSS while following team code review, requirements analysis, and testing workflows.',
      'Wrote and optimized SQL queries to retrieve operational datasets, support reporting activities, and resolve data inconsistencies during QA testing.',
    ],
    stack: ['Java', 'JavaScript', 'HTML', 'CSS', 'SQL'],
  },
]

export const projects: Project[] = [
  {
    id: 'plantview',
    index: '01',
    slug: 'plantview',
    title: 'PlantView — Line 30 Live Dashboard',
    category: 'Industrial IoT / Real-Time Data Engineering',
    summary:
      'A real-time industrial telemetry monitoring system for Line 30. It processes machine data, transports telemetry through MQTT, stores validated readings in PostgreSQL, and presents live operational insights through a Vue 3 dashboard.',
    problem:
      'Line 30 process readings arrive continuously and must be valid, deduplicated, stored, and visible to operators while the line is running.',
    purpose:
      'Keep Line 30 operators aware of live conditions without checking raw spreadsheets.',
    contribution:
      'Co-developed the end-to-end platform: Excel-to-Parquet preprocessing, MQTT replay publishing, a Flask and Socket.IO backend, PostgreSQL persistence with alarm logic, and a Vue 3 dashboard.',
    architecture: [
      'Excel readings cleaned into a Parquet dataset with stable message IDs',
      'Python MQTT publisher and subscriber with replay cycle tracking',
      'Flask REST API and Socket.IO backend for real-time updates',
      'PostgreSQL persistence with alarm logic for moisture operating ranges',
      'Vue 3, Pinia, and ECharts dashboard for KPIs, trends, and event history',
    ],
    decisions: [
      'Stable message IDs let replayed telemetry insert idempotently instead of creating duplicate rows.',
      'Alarm state and events are stored with the readings so operators can trace what happened.',
    ],
    evidence: 'Live KPIs, trend charts, hourly summaries, and event history are served through REST and Socket.IO endpoints.',
    demonstrates: 'Real-time ingestion, messaging, persistence, and an operational dashboard in one system.',
    highlights: [
      'Excel-to-Parquet preprocessing creates a cleaned dataset with stable message IDs for replay.',
      'MQTT telemetry publishing and subscription with replay cycle tracking and idempotent inserts.',
      'Flask backend with REST APIs and Socket.IO real-time updates for live KPIs, trend charts, hourly summaries, and event history.',
      'PostgreSQL persistence with alarm logic for moisture operating ranges and event state tracking.',
    ],
    stack: ['Python', 'pandas', 'MQTT', 'Flask', 'Flask-SocketIO', 'PostgreSQL', 'Vue 3', 'Pinia', 'ECharts', 'Parquet'],
    repoUrl: 'https://github.com/VijayaKumarchinta/Plant_view',
    featured: true,
  },
  {
    id: 'machine-sensor-api',
    index: '02',
    slug: 'machine-sensor-api',
    title: 'Machine Sensor API',
    category: 'Backend & API',
    summary:
      'A layered Flask REST API for industrial machine management and sensor readings, backed by PostgreSQL, with a bulk importer that loads 55,918 readings across 12 machines.',
    problem:
      'Industrial sensor snapshots had to be imported once, safely, and served through clean CRUD, statistics, paginated, and export endpoints.',
    purpose:
      'Import industrial sensor snapshots once, safely, and serve them through clean, documented endpoints.',
    contribution:
      'Built the API in route, service, and database layers with batch inserts, per-row validation, a SHA-256 import ledger, statistics and streaming CSV endpoints, plus a pytest suite of 53 tests.',
    architecture: [
      'Pickle snapshots converted to CSV and loaded with batched PostgreSQL inserts',
      'Route, service, and database layers keep HTTP, business logic, and SQL separate',
      'SHA-256 import ledger records each import to prevent duplicates',
      'CRUD, pagination, statistics, and streaming CSV endpoints',
    ],
    decisions: [
      'A hash-based import ledger makes reruns safe without ad-hoc duplicate queries.',
      'Connection pooling, query timeouts, and structured logging make failure behaviour predictable.',
      'A fake-database seam keeps the 53 pytest tests fast and focused on the service logic.',
    ],
    evidence: '55,918 readings across 12 machines imported; 53 pytest tests cover the API.',
    demonstrates: 'API design, data integrity, and testing discipline on a real industrial dataset.',
    highlights: [
      'Idempotent bulk import: pickle-to-CSV conversion and batched inserts with a hash-based import ledger.',
      'Row-level validation, machine resolution, pagination, min/max/average statistics, and streaming CSV exports.',
      'Connection pooling, query timeouts, structured logging, and 53 pytest tests using a fake-database seam.',
    ],
    stack: ['Python', 'Flask', 'PostgreSQL', 'psycopg2', 'Waitress', 'pytest'],
    repoUrl: 'https://github.com/VijayaKumarchinta/Machine_Sensor_API',
    featured: true,
  },
  {
    id: 'order-sync',
    index: '03',
    slug: 'order-sync',
    title: 'OrderSync — Order & Sales Management',
    category: 'Full-Stack / Auth & Business Rules',
    summary:
      'A full-stack order and sales management application with a Vue 3 frontend and a Flask, SQLAlchemy, and PostgreSQL backend.',
    problem:
      'Customers, products, and orders need one consistent workflow with correct pricing, controlled status changes, and strict data isolation between customers.',
    purpose:
      'Give customers and staff one consistent workflow for customers, products, orders, and sales reports.',
    contribution:
      'Built end-to-end customer, product, and order workflows with JWT authentication, database-enforced roles, a strict order status state machine, duplicate detection, and sales reporting.',
    architecture: [
      'Vue 3, Vite, and Pinia front end',
      'Flask REST API with SQLAlchemy and Flask-JWT-Extended',
      'PostgreSQL schema with roles and per-customer tenancy',
      'Order status state machine, duplicate-order detection, and JSON or CSV reports',
    ],
    decisions: [
      'Pricing runs on the server so totals cannot be changed in the browser.',
      'Cross-tenant reads return 404 so order IDs are not leaked.',
      'Roles live in the database and are reloaded on each request instead of trusting the token alone.',
    ],
    evidence: 'Registration with OTP verification, token-version revocation, and role-checked order and sales reporting.',
    demonstrates: 'Authentication, authorization, business rules, and full-stack delivery.',
    highlights: [
      'Register, OTP verification, login, and password reset with JWT and token-version revocation.',
      'Database-enforced roles and per-customer tenancy; cross-tenant reads return 404 to avoid leaking order IDs.',
      'Server-side pricing, a strict order status state machine, duplicate-order detection, and product/date-wise reports in JSON or CSV.',
    ],
    stack: ['Vue 3', 'Vite', 'Pinia', 'Flask', 'SQLAlchemy', 'Flask-JWT-Extended', 'PostgreSQL', 'pytest'],
    repoUrl: 'https://github.com/VijayaKumarchinta/Order-Sales_Management',
  },
  {
    id: 'doc-rag-bot',
    index: '04',
    slug: 'doc-rag-bot',
    title: 'Document RAG Chatbot',
    category: 'AI / Retrieval-Augmented Generation',
    summary:
      'A multi-format document chatbot: upload PDF, Excel, or CSV files, ask questions, and get answers grounded in the uploaded content with source citations.',
    problem:
      'Teams need answers from their own documents without sending private files to a hosted LLM API, and numerical questions need exact calculations, not guesses.',
    purpose:
      'Let people ask questions of PDF, Excel, and CSV documents without sending private files to a hosted LLM service.',
    contribution:
      'Built document ingestion, source-aware chunking, embeddings in PostgreSQL with pgvector, retrieval through LlamaIndex, and local answer generation with Ollama plus a deterministic pandas path for tabular questions.',
    architecture: [
      'Upload, parse, normalize, and chunk PDF, Excel, and CSV content',
      'Embeddings stored in PostgreSQL with pgvector',
      'Query embedding and vector search through LlamaIndex',
      'Local Ollama answer generation with citations, plus a pandas path for exact numeric questions',
    ],
    decisions: [
      'Local Ollama and Qwen embeddings keep documents on your own machine.',
      'Numeric spreadsheet questions use deterministic pandas calculations instead of generated numbers.',
      'Chunks keep source metadata so the backend can cite where an answer came from.',
    ],
    evidence: 'Two RAG pipelines (ingestion and retrieval) with source citations in answers.',
    demonstrates: 'Retrieval-augmented generation with privacy and accuracy as design constraints.',
    highlights: [
      'Two RAG pipelines: ingestion (parse, normalize, chunk, embed) and retrieval (embed query, vector search, grounded generation).',
      'PostgreSQL with pgvector stores chunks and source metadata; backend generates citations for answers.',
      'Local generation with Ollama (qwen3:1.7b) and Qwen3-Embedding-0.6B embeddings; pandas handles exact numeric questions.',
    ],
    stack: ['Python', 'Flask', 'Vue 3', 'LlamaIndex', 'pgvector', 'PostgreSQL', 'Ollama', 'Qwen3', 'pandas', 'PyMuPDF'],
    repoUrl: 'https://github.com/VijayaKumarchinta/Doc_Rag_Bot',
  },
  {
    id: 'sales-analytics',
    index: '05',
    slug: 'sales-analytics',
    title: 'Sales Analytics Platform',
    category: 'Data Analytics / Serverless',
    summary:
      'A full-stack sales analytics platform with interactive dashboards, real-time KPIs, and reporting, running on Cloudflare Workers and D1.',
    problem:
      'Organizations need one place to analyze sales performance, profitability, customer behavior, product performance, and regional growth.',
    purpose:
      'Bring sales performance, profitability, customer behaviour, product performance, and regional growth into one dashboard.',
    contribution:
      'Migrated the platform from Django to Cloudflare Workers and D1, and built Vue 3 dashboards for sales, profit, customers, products, regions, and reports with JWT role-based access.',
    architecture: [
      'Vue 3, Vite, and Pinia front end',
      'Cloudflare Workers API with a D1 database',
      'JWT authentication with role-based access',
      'ApexCharts pages for sales, profit, customers, products, regions, and reports',
    ],
    decisions: [
      'Migrated from Django to Cloudflare Workers and D1 for a serverless deployment.',
      'Added PDF and CSV exports so reports work offline too.',
    ],
    evidence: 'Live demo on Cloudflare Pages with GitHub Actions CI/CD.',
    demonstrates: 'Serverless architecture and analytics interface design.',
    highlights: [
      'Interactive dashboards with ApexCharts: revenue trends, regional performance, category breakdowns, and KPIs.',
      'Sales, profit, customer, product, and regional analysis pages with date and region filtering.',
      'Cloudflare Workers API, D1 database, JWT authentication, PDF/CSV report export, and GitHub Actions CI/CD.',
    ],
    stack: ['Vue 3', 'Vite', 'Pinia', 'Tailwind CSS', 'ApexCharts', 'Cloudflare Workers', 'D1', 'JWT'],
    repoUrl: 'https://github.com/VijayaKumarchinta/Sales_analytics',
    demoUrl: 'https://vijayakumarchinta-sales-analytics.pages.dev',
  },
  {
    id: 'customer-segmentation',
    index: '06',
    slug: 'customer-segmentation',
    title: 'Customer Segmentation & Reporting',
    category: 'Data Science / Machine Learning',
    summary:
      'An end-to-end customer segmentation dashboard that analyzes 1,067,371 real transactions and segments customers with RFM analysis and K-Means clustering.',
    problem:
      'Transactional data is large and raw. Marketing needs behavioral segments, retention signals, and clear recommendations instead of raw rows.',
    purpose:
      'Turn raw transaction data into behavioural segments, retention signals, and clear recommendations for marketing.',
    contribution:
      'Built the Streamlit dashboard: data cleaning, RFM scoring, rule-based segments, K-Means clustering with elbow and silhouette diagnostics, Plotly visualizations, and CSV/PDF reporting.',
    architecture: [
      'UCI Online Retail II data cleaned with pandas and NumPy',
      'RFM scoring and rule-based segments',
      'K-Means clustering (K 2–8) with elbow and silhouette diagnostics',
      'Streamlit and Plotly views with CSV and PDF reporting',
    ],
    decisions: [
      'Rule-based segments and K-Means sit side by side so the two views can be compared.',
      'Cohort retention, customer lifetime value, and churn-risk views turn segments into actions.',
    ],
    evidence: '1,067,371 transactions processed; cohort retention heatmap and 3D scatter views.',
    demonstrates: 'Applied machine learning and data communication on a large real dataset.',
    highlights: [
      'Processes 1.06M+ transactions from the UCI Online Retail II dataset.',
      'RFM analysis, rule-based segments, K-Means explorer (K 2–8), cohort retention heatmap, and 3D scatter views.',
      'CLV and churn-risk modeling, campaign planner, executive summary, and CSV/PDF reports.',
    ],
    stack: ['Python', 'Streamlit', 'pandas', 'NumPy', 'scikit-learn', 'Plotly'],
    repoUrl: 'https://github.com/VijayaKumarchinta/Customer_seg',
  },
]

export const skills: SkillGroup[] = [
  {
    index: '01',
    label: 'LANGUAGES',
    title: 'Python, SQL, JavaScript',
    description: 'Core languages for backend services, data pipelines, and full-stack interfaces.',
    usedIn: 'PlantView preprocessing · Machine Sensor API importer · OrderSync · Vue 3 dashboards',
    items: ['Python', 'SQL', 'JavaScript', 'TypeScript', 'Java', 'HTML5', 'CSS3'],
  },
  {
    index: '02',
    label: 'BACKEND & APIS',
    title: 'Flask, REST APIs, SQLAlchemy',
    description: 'RESTful services, WebSocket streaming, ORM-backed database work, and JWT authentication.',
    usedIn: 'Machine Sensor API (Flask, pytest) · PlantView (Flask-SocketIO) · OrderSync (SQLAlchemy, JWT)',
    items: ['Flask', 'REST APIs', 'Flask-SocketIO', 'SQLAlchemy', 'JWT Authentication', 'pytest'],
  },
  {
    index: '03',
    label: 'DATABASES',
    title: 'PostgreSQL, pgvector, Relational Design',
    description: 'Schema design, joins, aggregations, indexing, query optimization, transactions, and vector search.',
    usedIn: 'Machine Sensor API · PlantView · OrderSync · Doc RAG Bot (pgvector) · Sales Analytics (D1)',
    items: ['PostgreSQL', 'pgvector', 'Relational schema design', 'Indexing', 'Query optimization', 'Transactions', 'D1'],
  },
  {
    index: '04',
    label: 'DATA & MESSAGING',
    title: 'pandas, Parquet, MQTT',
    description: 'Excel and CSV preprocessing, Parquet pipelines, JSON messaging, MQTT telemetry, and data quality checks.',
    usedIn: 'PlantView (Parquet, MQTT, WebSockets) · Machine Sensor API (batch import) · Customer Segmentation (pandas, NumPy)',
    items: ['pandas', 'NumPy', 'Excel', 'CSV', 'JSON', 'Parquet', 'MQTT (Paho, Mosquitto)', 'WebSockets'],
  },
  {
    index: '05',
    label: 'FRONTEND',
    title: 'Vue.js, Pinia, ECharts',
    description: 'Reactive frontends for data visualization and operational dashboards.',
    usedIn: 'PlantView (Vue 3, Pinia, ECharts) · Sales Analytics (Vue 3, ApexCharts) · OrderSync · Doc RAG Bot',
    items: ['Vue.js', 'Pinia', 'Vite', 'ECharts', 'ApexCharts', 'Tailwind CSS', 'React'],
  },
  {
    index: '06',
    label: 'AI & MACHINE LEARNING',
    title: 'RAG, Embeddings, Vector Search',
    description: 'Document processing, embeddings, retrieval, local LLM integration, and clustering analysis.',
    usedIn: 'Doc RAG Bot (RAG, embeddings, pgvector, LlamaIndex, Ollama) · Customer Segmentation (scikit-learn, K-Means)',
    items: ['RAG', 'Embeddings', 'Vector search', 'LlamaIndex', 'Ollama', 'scikit-learn', 'K-Means'],
  },
  {
    index: '07',
    label: 'CLOUD, DEVOPS & TESTING',
    title: 'GitHub Actions, Cloudflare, AWS',
    description: 'Version control, CI workflows, API testing, serverless deployment, and cloud fundamentals.',
    usedIn: 'Machine Sensor API (pytest) · OrderSync (pytest) · Sales Analytics (GitHub Actions, Cloudflare) · AWS Certified Cloud Practitioner',
    items: ['Git', 'GitHub', 'GitHub Actions', 'Postman', 'Cloudflare Workers', 'Cloudflare Pages', 'AWS', 'pytest'],
  },
]

export const principles: Principle[] = [
  {
    index: '01',
    tag: 'DATA',
    title: 'Reliable Data Handling',
    body:
      'Validation, duplicate prevention, transactional processing, and consistent storage. I prefer imports that can be rerun safely, and I keep enough metadata to trace a record back to its source.',
    seenIn: 'Machine Sensor API import ledger · PlantView idempotent inserts · OrderSync pricing validation',
  },
  {
    index: '02',
    tag: 'ARCHITECTURE',
    title: 'Maintainable Backend Architecture',
    body:
      'Structured APIs, separation of responsibilities, reusable services, and database integrity. Routes stay thin, business logic stays testable, and secrets stay out of the codebase.',
    seenIn: 'Flask route/service/database layering · SQLAlchemy and parameterized queries · Role checks reloaded from the database per request',
  },
  {
    index: '03',
    tag: 'REAL-TIME',
    title: 'Real-Time Systems',
    body:
      'Event-driven telemetry ingestion, MQTT communication, and WebSocket-based updates where live data actually matters.',
    seenIn: 'PlantView MQTT telemetry · Flask-SocketIO live dashboard updates · Alarm state tracking and event broadcasting',
  },
  {
    index: '04',
    tag: 'AI',
    title: 'Evidence-Based AI',
    body:
      'Retrieval-grounded responses, source citations, and deterministic calculations where accuracy matters more than fluency.',
    seenIn: 'Doc RAG Bot source-aware citations · pgvector retrieval · pandas for exact spreadsheet calculations',
  },
  {
    index: '05',
    tag: 'DELIVERY',
    title: 'Practical Delivery',
    body:
      'Testing, documentation, deployment workflows, and responsive interfaces. I treat setup instructions, error handling, and reporting as part of the product.',
    seenIn: 'pytest suites across projects · README setup and troubleshooting · CSV/PDF reporting · Project dashboards',
  },
  {
    index: '06',
    tag: 'SECURITY',
    title: 'Security-Aware Design',
    body:
      'Identity, authorization, isolation, and safe defaults. A valid token proves identity; the database still decides permissions.',
    seenIn: 'OrderSync JWT + database role checks · Customer-level data isolation · Token-version revocation · Parameterized SQL',
  },
]

export const education: EducationEntry = {
  degree: 'B.Tech in Data Science and Big Data Analytics',
  institution: 'Koneru Lakshmaiah Education Foundation (KL University)',
  dateLabel: 'Jul 2022 – May 2026',
  location: 'Guntur, Andhra Pradesh, India',
  score: 'CGPA 8.8 / 10.0',
}

export const certifications: Certification[] = [
  {
    name: 'AWS Certified Cloud Practitioner',
    issuer: 'Amazon Web Services',
    date: 'Sep 2024',
    credentialUrl: 'https://drive.google.com/uc?id=1mV3QVv_71NZIGvZ7SUR0DRynOchb_rHu',
  },
  {
    name: 'Salesforce Certified AI Associate',
    issuer: 'Salesforce',
    date: 'Oct 2024',
  },
  {
    name: 'Certified Essentials RPA Professional',
    issuer: 'Automation Anywhere',
    date: '2023',
  },
]

export const contactMethods: ContactMethod[] = [
  {
    label: 'Email',
    value: site.email,
    href: `mailto:${site.email}`,
    icon: 'mail',
  },
  {
    label: 'GitHub',
    value: 'VijayaKumarchinta',
    href: site.github,
    icon: 'github',
    external: true,
  },
  {
    label: 'LinkedIn',
    value: 'Vijaya Kumar Chinta',
    href: site.linkedin,
    icon: 'linkedin',
    external: true,
  },
  {
    label: 'Phone',
    value: site.phone,
    href: site.phoneHref,
    icon: 'phone',
  },
  {
    label: 'Resume',
    value: 'Vijayakumar_chinta_Updated.pdf',
    href: `/${site.resumeFile}`,
    icon: 'file',
    download: true,
  },
]

export const terminalIntro: TerminalEntry[] = [
  { command: 'whoami', description: 'Name, role, and focus areas' },
  { command: 'ls projects/', description: 'List verified project folders' },
  { command: 'cat skills.txt', description: 'Print the skill toolkit' },
  { command: 'contact --info', description: 'Email, GitHub, LinkedIn, resume' },
  { command: 'help', description: 'List available commands' },
]

export const terminalBanner = [
  'Backend & Data Engineer',
  'APIs | DATA PIPELINES | IIoT | ANALYTICS | AI',
  'BUILDING_RELIABLE_DATA_SYSTEMS',
]
