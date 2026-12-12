import type { JourneyMilestone, ProjectItem } from '../types/index.ts'

export const PROJECTS: ProjectItem[] = [
  {
    id: 'skillfuel',
    number: '01',
    title: 'SkillFuel',
    subtitle: 'E-LEARNING PLATFORM',
    badge: 'CASE STUDY',
    ownershipType: 'Academic Group Project',
    ownershipCategory: 'group',
    roleSummary:
      'Team contributor — React + TypeScript frontend views and Django REST API integration.',
    outcomeSummary:
      'Academic team prototype with learner/instructor profiles, video lessons, and Cloudinary media storage.',
    description:
      'Collaborative skill-sharing and e-learning web app built with a student team at Pokhara Engineering College.',
    caseStudy: {
      objective:
        'Build a peer skill-sharing platform supporting learner and instructor profiles, course discovery, video lessons, community discussions, and free or subscription access.',
      ownershipNote:
        'Developed as an academic group project at Pokhara Engineering College with shared repository ownership and feature-branch workflows.',
      architecture: [
        'Decoupled React, TypeScript, and Tailwind CSS frontend connected to a Django REST Framework API.',
        'Cloudinary pipeline for storing and serving course media outside the application server.',
      ],
      contributions: [
        'Implemented frontend views in React and TypeScript alongside Django REST Framework endpoints.',
        'Worked on learner/instructor profiles, course lesson flows, and community features.',
        'Coordinated pull requests and branch merges across the student engineering team.',
      ],
      challenges: [
        'Keeping REST API request and response shapes consistent across frontend and backend teammates.',
        'Organizing course access rules and external media uploads cleanly between Django and Cloudinary.',
      ],
      outcomes: [
        'Delivered a working group prototype covering core course discovery, video lessons, and user profiles.',
        'Gained hands-on experience in team Git workflows and decoupled frontend/backend development.',
      ],
    },
    tech: [
      'React',
      'TypeScript',
      'Django',
      'Django REST Framework',
      'Tailwind CSS',
      'Cloudinary',
    ],
    status: 'Prototype Repository',
    repoUrl: 'https://github.com/kapil01-S/SkillFuel',
    repoLabel: 'GitHub Repository',
    addressLabel: 'github.com/kapil01-S/SkillFuel',
  },
  {
    id: 'kapil-portfolio',
    number: '02',
    title: 'Portfolio & Owner Inbox',
    subtitle: 'FULL-STACK WEB APP',
    badge: 'CASE STUDY',
    ownershipType: 'Individual Engineering Project',
    ownershipCategory: 'individual',
    roleSummary:
      'Solo author — React 19 + TypeScript UI, Node.js HTTP router, PostgreSQL storage, and security layer.',
    outcomeSummary:
      'Live site with passphrase-protected Owner Inbox, PostgreSQL persistence, and server-side AI/email routing.',
    description:
      'Personal portfolio backed by a Node.js API server, Neon PostgreSQL message store, Web3Forms/Resend forwarding, and Gemini Q&A.',
    caseStudy: {
      objective:
        'Build a fast, self-hosted portfolio with direct contact delivery, private message management, and server-side API isolation.',
      ownershipNote:
        'Designed and implemented end-to-end as an individual project.',
      architecture: [
        'Shared Node.js API router running across Vite middleware, standalone Node HTTP server, and serverless handlers.',
        'PostgreSQL message store using parameterized queries with local JSON fallback when no database URL is configured.',
        'Server-side secret isolation for Gemini API, email forwarding, and inbox authentication credentials.',
      ],
      contributions: [
        'Built the responsive React 19 and TypeScript frontend with accessible modals and drawers.',
        'Implemented rate limiting, CORS origin checks, CSP headers, timing-safe passphrase verification, and brute-force lockout.',
        'Connected the Gemini Interactions API with input limits and an offline preview fallback.',
      ],
      challenges: [
        'Keeping visitor messages persistent across ephemeral cloud deployments without exposing database or admin credentials.',
        'Handling CORS cleanly across separate frontend and backend production origins.',
      ],
      outcomes: [
        'Production-ready setup deployed for kapilsigdel.com.np with verified TypeScript, lint, and responsive checks.',
      ],
    },
    tech: ['React 19', 'TypeScript', 'Node.js', 'PostgreSQL', 'Gemini API'],
    status: 'Live at kapilsigdel.com.np',
    repoUrl: 'https://github.com/kapil01-S',
    repoLabel: 'GitHub Profile',
    liveUrl: 'https://kapilsigdel.com.np',
    liveLabel: 'Live Site',
    addressLabel: 'kapilsigdel.com.np',
  },
]

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    number: '01',
    label: '2021 BATCH',
    title: 'B.E. in Computer Engineering',
    organization: 'Pokhara Engineering College — Pokhara, Nepal',
    description:
      'Studying algorithms, databases, operating systems, and software engineering while applying coursework to full-stack web projects.',
    tag: 'Education',
  },
  {
    number: '02',
    label: 'GROUP PROJECT',
    title: 'SkillFuel E-Learning Platform',
    organization: 'React · TypeScript · Django REST Framework',
    description:
      'Collaborated with a student team across frontend views, REST endpoints, and Cloudinary media storage using Git workflows.',
    tag: 'Team Build',
  },
  {
    number: '03',
    label: 'CURRENT',
    title: 'Open to Internships & Junior Roles',
    organization: 'Pokhara, Nepal · Remote & Freelance',
    description:
      'Focused on React, TypeScript, Django REST Framework, Node.js, and PostgreSQL for internships, remote positions, and web projects.',
    tag: 'Available',
    isCurrent: true,
  },
]
