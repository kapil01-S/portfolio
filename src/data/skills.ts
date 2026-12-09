import type { SkillCategory } from '../types/index.ts'

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend Development',
    description: 'Building interactive and responsive user interfaces.',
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
    title: 'Backend Development',
    description: 'Developing backend logic and RESTful applications.',
    icon: 'server',
    tags: ['Python', 'Django', 'Django REST Framework', 'Node.js', 'REST APIs'],
  },
  {
    id: 'database',
    title: 'Database Management',
    description: 'Working with structured data and database systems.',
    icon: 'database',
    tags: ['SQLite', 'SQL'],
  },
  {
    id: 'tools',
    title: 'Development Tools',
    description: 'Tools and platforms used in my development workflow.',
    icon: 'git',
    tags: ['Git', 'GitHub', 'VS Code', 'npm'],
  },
  {
    id: 'cloud',
    title: 'Cloud & Integration',
    description: 'Working with external services and application integrations.',
    icon: 'cloud',
    tags: ['Cloudinary', 'API Integration', 'Gemini API'],
  },
  {
    id: 'programming',
    title: 'Programming',
    description: 'Developing programming fundamentals and problem-solving skills.',
    icon: 'code',
    tags: ['Python', 'JavaScript', 'TypeScript'],
  },
]
