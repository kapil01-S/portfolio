import type { NavLink } from '../types/index.ts'

export const PROFILE = {
  name: 'Kapil Sigdel',
  initials: 'KS',
  role: 'Computer Engineering Student',
  focus: 'Full Stack Development',
  location: 'Pokhara, Nepal',
  currently: '2021 Batch • Building & Learning',
  email: 'kapilsigdel121@gmail.com',
  phone: '+977 9869554527',
  phoneHref: '+9779869554527',
  githubUrl: 'https://github.com/kapil01-S',
  linkedinUrl: 'https://www.linkedin.com/in/kapil-sigdel-4b265b282/',
} as const

export const NAV_LINKS: NavLink[] = [
  { name: 'Home', href: '#home', id: 'home' },
  { name: 'About', href: '#about', id: 'about' },
  { name: 'Skills', href: '#skills', id: 'skills' },
  { name: 'Projects', href: '#projects', id: 'projects' },
  { name: 'Journey', href: '#journey', id: 'journey' },
  { name: 'Contact', href: '#contact', id: 'contact' },
]
