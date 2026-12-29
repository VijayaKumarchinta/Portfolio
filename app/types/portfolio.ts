export interface NavItem {
  label: string
  href: string
}

export interface FocusArea {
  id: string
  index: string
  tag: string
  title: string
  description: string
  items: string[]
}

export interface ExperienceEntry {
  id: string
  organization: string
  monogram: string
  role: string
  type: string
  dateLabel: string
  location: string
  points: string[]
  stack: string[]
}

export interface Project {
  id: string
  index: string
  slug: string
  title: string
  category: string
  summary: string
  problem: string
  purpose: string
  contribution: string
  architecture: string[]
  decisions: string[]
  evidence: string
  demonstrates: string
  highlights: string[]
  stack: string[]
  repoUrl: string
  demoUrl?: string
  featured?: boolean
}

export interface SkillGroup {
  index: string
  label: string
  title: string
  description: string
  usedIn: string
  items: string[]
}

export interface Principle {
  index: string
  tag: string
  title: string
  body: string
  seenIn: string
}

export interface EducationEntry {
  degree: string
  institution: string
  dateLabel: string
  location: string
  score: string
}

export interface Certification {
  name: string
  issuer: string
  date: string
  credentialUrl?: string
}

export interface ContactMethod {
  label: string
  value: string
  href: string
  icon: 'mail' | 'github' | 'linkedin' | 'file' | 'phone'
  download?: boolean
  external?: boolean
}

export interface TerminalEntry {
  command: string
  description: string
}
