import type { JourneyMilestone, ProjectItem } from '../types/index.ts'

export const PROJECTS: ProjectItem[] = [
  {
    id: 'skillfuel',
    number: '01',
    title: 'SkillFuel',
    subtitle: 'E-LEARNING & SKILL SHARING',
    badge: 'FEATURED CASE STUDY',
    ownershipType: 'Academic Group Project',
    ownershipCategory: 'group',
    roleSummary:
      'Team Contributor — React + TypeScript frontend views & Django REST Framework backend integration.',
    outcomeSummary:
      'Delivered a working academic group prototype with course discovery, video lesson flows, learner/teacher profiles, and Cloudinary media storage.',
    description:
      'A collaborative e-learning and skill-sharing platform designed to help learners discover courses, follow video lessons, and connect through shared skills and interests.',
    caseStudy: {
      objective:
        'Design and build a collaborative peer skill-sharing web application featuring learner and teacher profiles, course and video lesson experiences, community features, and free or subscription-based access.',
      ownershipNote:
        'Built as an academic group project at Pokhara Engineering College with shared repository ownership and collaborative Git/GitHub feature branches.',
      architecture: [
        'Decoupled React + TypeScript + Tailwind CSS frontend communicating with a Django REST Framework API.',
        'Cloudinary media pipeline for storing and delivering course visuals and learning assets outside the application server.',
      ],
      contributions: [
        'Worked across both the React + TypeScript frontend and the Django REST Framework backend.',
        'Contributed to learner/teacher profile workflows, course and lesson experiences, community features, and access models.',
        'Collaborated across an academic engineering team using Git & GitHub branch workflows.',
      ],
      challenges: [
        'Coordinating REST API payload contracts across frontend and backend team members.',
        'Structuring course/lesson access flows and media handling cleanly with Django REST Framework and Cloudinary.',
      ],
      outcomes: [
        'Completed as a collaborative academic team build covering core learner/teacher profiles, course lessons, and community scope.',
        'Strengthened practical skills in full-stack API integration, team Git workflows, and separating media storage via Cloudinary.',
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
    status: 'Academic Group Project · Prototype Repository',
    teamLabel: 'GROUP CONTRIBUTION',
    repoUrl: 'https://github.com/sadin07/SkillFuel',
    repoLabel: 'GitHub Repository',
    addressLabel: 'github.com/sadin07/SkillFuel',
    previewEyebrow: 'MODULE ARCHITECTURE',
    previewHeadline: 'Peer learning, structured for learners and instructors.',
    previewModules: [
      'Learner & Teacher Profiles',
      'Course & Video Lessons',
      'Community Discussions',
      'Free & Subscription Access',
    ],
    featured: true,
  },
  {
    id: 'kapil-portfolio',
    number: '02',
    title: 'Portfolio & Owner Inbox',
    subtitle: 'PERSONAL ENGINEERING PLATFORM',
    badge: 'SYSTEM ARCHITECTURE',
    ownershipType: 'Individual Engineering Project',
    ownershipCategory: 'individual',
    roleSummary:
      'Solo Author — Designed and built the React 19 + TypeScript frontend, Node.js API router, security layer, and CV pipeline.',
    outcomeSummary:
      'Live at kapilsigdel.com.np with server-side secret isolation, a passphrase-protected Owner Inbox, and 0 lint/type errors.',
    description:
      'A custom React 19 + TypeScript portfolio paired with a Node.js API layer featuring a passphrase-protected Owner Inbox, email forwarding, and Gemini-powered Q&A.',
    caseStudy: {
      objective:
        'Create a fast, transparent engineering portfolio for international freelance clients and engineering teams with direct message delivery and zero third-party widget bloat.',
      ownershipNote:
        'Designed, architected, and implemented end-to-end as an individual project.',
      architecture: [
        'Shared Node.js API router supporting Vite dev/preview middleware, standalone Node server, and serverless handlers.',
        'Server-side secret isolation for GEMINI_API_KEY, ADMIN_SECRET, and Resend/Web3Forms credentials.',
        'Passphrase-protected Owner Inbox using timing-safe comparison, per-IP rate limiting, brute-force lockout, and queued JSON persistence.',
      ],
      contributions: [
        'Built the responsive React 19 + TypeScript UI and accessible modal/drawer workflows.',
        'Engineered HTTP security controls: 32 KB payload limits, CORS allowlists, CSP headers, and honeypot validation.',
        'Integrated Gemini 4 Hydrogen stateful Interactions API with prompt bounds and offline preview fallback.',
      ],
      challenges: [
        'Securing private visitor inquiries and AI credentials strictly on the server while keeping deployment flexible.',
        'Eliminating over 4.5 MB of oversized static assets and heavy particle scripts for fast initial load.',
      ],
      outcomes: [
        'Deployed architecture ready for kapilsigdel.com.np with verified lint (0 warnings), strict TypeScript checks across frontend and server, and CSP/rate-limit protections.',
        'Cut initial image payloads by over 95% and consolidated JS output into a single gzipped bundle under 85 KB.',
      ],
    },
    tech: ['React 19', 'TypeScript', 'Node.js', 'Vite', 'Gemini API'],
    status: 'Individual Project · Live Architecture',
    teamLabel: 'INDIVIDUAL WORK',
    repoUrl: 'https://github.com/kapil01-S',
    repoLabel: 'GitHub Profile',
    liveUrl: 'https://kapilsigdel.com.np',
    liveLabel: 'Live Domain',
    addressLabel: 'kapilsigdel.com.np',
    previewEyebrow: 'SYSTEM ENDPOINTS',
    previewHeadline: 'Direct contact pipeline with server-side protection.',
    previewModules: [
      'POST /api/contact + Honeypot',
      'GET /api/messages (Passphrase)',
      'POST /api/assistant (Gemini)',
      'Rate Limits & Security Headers',
    ],
  },
]

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    number: '01',
    label: 'EDUCATION · 2021 BATCH',
    title: 'Bachelor of Engineering in Computer Engineering',
    organization: 'Pokhara Engineering College — Pokhara, Nepal',
    description:
      'Building core foundations in algorithms, software engineering, databases, and computer systems while applying theory to full-stack web development.',
    tag: 'B.E. Computer Engineering',
  },
  {
    number: '02',
    label: 'ACADEMIC GROUP PROJECT',
    title: 'SkillFuel E-Learning Platform',
    organization: 'React · TypeScript · Django REST Framework',
    description:
      'Collaborated across frontend and backend in a student engineering team to build course discovery, video lesson flows, learner/teacher profiles, and Cloudinary media support.',
    tag: 'Team Engineering',
  },
  {
    number: '03',
    label: 'CURRENT FOCUS',
    title: 'Full-Stack Web Engineering & Availability',
    organization: 'kapilsigdel.com.np — Open to Opportunities',
    description:
      'Refining React, TypeScript, and Django engineering practices, building secure backend integrations, and seeking internships, remote roles, and freelance projects.',
    tag: 'Open to Collaborate',
    isCurrent: true,
  },
]
