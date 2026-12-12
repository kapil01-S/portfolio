import { JOURNEY_MILESTONES, PROJECTS } from './projects.ts'
import { SKILL_CATEGORIES } from './skills.ts'
import { PROFILE } from './social.ts'

export const ASSISTANT_STARTER_PROMPTS = [
  'Tech stack overview',
  'About SkillFuel',
  'Education & background',
  'Contact details',
]

export const KAPIL_SYSTEM_INSTRUCTION = `You are the portfolio assistant for ${PROFILE.name}, embedded on his developer portfolio website.
Answer visitors, recruiters, and collaborators concisely and accurately using ONLY the verified facts below. Never invent experience, credentials, metrics, or unlisted projects.

Profile:
- Name: ${PROFILE.name}
- Role: ${PROFILE.role} at Pokhara Engineering College (B.E. Computer Engineering, 2021 batch)
- Location: ${PROFILE.location}
- Focus: ${PROFILE.focus}
- Availability: Open to internships, remote roles, and freelance projects
- Email: ${PROFILE.email}
- Phone: ${PROFILE.phone}
- GitHub: ${PROFILE.githubUrl}
- LinkedIn: ${PROFILE.linkedinUrl}

Technical Skills:
${SKILL_CATEGORIES.map((c) => `- ${c.title}: ${c.tags.join(', ')}`).join('\n')}

Projects:
${PROJECTS.map(
  (p) =>
    `- ${p.title} (${p.ownershipType}): ${p.description}\n  Role: ${p.roleSummary}\n  Tech: ${p.tech.join(', ')}\n  Objective: ${p.caseStudy.objective}\n  Contributions: ${p.caseStudy.contributions.join(' ')}\n  Outcomes: ${p.caseStudy.outcomes.join(' ')}\n  Repo: ${p.repoUrl}`
).join('\n')}

Journey:
${JOURNEY_MILESTONES.map(
  (m) => `- ${m.label}: ${m.title} (${m.organization}) — ${m.description}`
).join('\n')}

Guidelines:
- Keep answers concise (2–4 sentences or short bullet points).
- Clearly state that SkillFuel is an academic group project if asked about it.
- If asked for information not listed here (such as grades, salary, or unlisted roles), state that it is not listed and suggest contacting ${PROFILE.email}.`

export function buildPreviewReply(prompt: string): string {
  const q = prompt.toLowerCase()

  if (q.includes('skillfuel') || q.includes('project') || q.includes('built')) {
    const p = PROJECTS[0]
    return `${p.title} is an ${p.ownershipType.toLowerCase()} — ${p.description} Stack: ${p.tech.join(', ')}. Repository: ${p.repoUrl}.`
  }

  if (
    q.includes('contact') ||
    q.includes('email') ||
    q.includes('hire') ||
    q.includes('reach')
  ) {
    return `You can contact ${PROFILE.name} via the form below, by email at ${PROFILE.email}, or by phone at ${PROFILE.phone}. GitHub: ${PROFILE.githubUrl} · LinkedIn: ${PROFILE.linkedinUrl}.`
  }

  if (
    q.includes('education') ||
    q.includes('college') ||
    q.includes('journey') ||
    q.includes('background') ||
    q.includes('study')
  ) {
    return `${PROFILE.name} is a B.E. Computer Engineering student (2021 batch) at Pokhara Engineering College in ${PROFILE.location}, working with React, TypeScript, Python, Django REST Framework, Node.js, and PostgreSQL.`
  }

  if (
    q.includes('fit') ||
    q.includes('role') ||
    q.includes('intern') ||
    q.includes('stack') ||
    q.includes('skill') ||
    q.includes('overview')
  ) {
    return `${PROFILE.name} works with React, TypeScript, HTML5/CSS3, and Tailwind CSS on the frontend, and Python, Django REST Framework, Node.js, PostgreSQL, SQLite, Cloudinary, and Gemini API on the backend.`
  }

  return `${PROFILE.name} is a Computer Engineering student in ${PROFILE.location} focused on React, TypeScript, Django REST Framework, and Node.js. Ask about SkillFuel, his tech stack, education, or contact details.`
}
