export interface NavLink {
  name: string
  href: string
  id: string
}

export interface SkillCategory {
  id: string
  title: string
  description: string
  icon: 'monitor' | 'server' | 'database' | 'git' | 'cloud' | 'code'
  tags: string[]
}

export interface ProjectCaseStudy {
  objective: string
  ownershipNote: string
  architecture: string[]
  contributions: string[]
  challenges: string[]
  outcomes: string[]
}

export interface ProjectItem {
  id: string
  number: string
  title: string
  subtitle: string
  badge: string
  ownershipType: 'Academic Group Project' | 'Individual Engineering Project'
  ownershipCategory: 'group' | 'individual'
  roleSummary: string
  outcomeSummary: string
  description: string
  caseStudy: ProjectCaseStudy
  tech: string[]
  status: string
  repoUrl: string
  repoLabel: string
  liveUrl?: string
  liveLabel?: string
  addressLabel: string
}

export interface JourneyMilestone {
  number: string
  label: string
  title: string
  organization: string
  description: string
  tag: string
  isCurrent?: boolean
}

export interface AssistantMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  mode?: 'gemini' | 'preview'
}
