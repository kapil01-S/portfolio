import type { SkillCategory } from '../types/index.ts'

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    description: 'Component-driven interfaces and responsive layouts.',
    icon: 'monitor',
    tags: [
      'React',
      'TypeScript',
      'JavaScript',
      'HTML5',
      'CSS3',
      'Tailwind CSS',
      'Vite',
    ],
  },
  {
    id: 'backend',
    title: 'Backend',
    description: 'REST APIs, validation, and server-side workflows.',
    icon: 'server',
    tags: ['Python', 'Django', 'Django REST Framework', 'Node.js', 'REST APIs'],
  },
  {
    id: 'database',
    title: 'Databases',
    description: 'Relational schemas, parameterized SQL, and persistence.',
    icon: 'database',
    tags: ['PostgreSQL', 'SQLite', 'SQL'],
  },
  {
    id: 'tools',
    title: 'Tooling',
    description: 'Version control, local builds, and package workflows.',
    icon: 'git',
    tags: ['Git', 'GitHub', 'VS Code', 'npm'],
  },
  {
    id: 'cloud',
    title: 'Integrations',
    description: 'Media storage and external API integrations.',
    icon: 'cloud',
    tags: ['Cloudinary', 'Gemini API', 'Web3Forms'],
  },
  {
    id: 'programming',
    title: 'Languages',
    description: 'Core languages used across coursework and web builds.',
    icon: 'code',
    tags: ['Python', 'TypeScript', 'JavaScript', 'SQL'],
  },
]
