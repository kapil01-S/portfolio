import { JOURNEY_MILESTONES, PROJECTS } from './projects.ts'
import { SKILL_CATEGORIES } from './skills.ts'
import { PROFILE } from './social.ts'

export const ASSISTANT_STARTER_PROMPTS = [
  "Summarize Kapil's tech stack & strengths",
  'Tell me about the SkillFuel project',
  'Is Kapil a good fit for a React + Django role?',
  'How can I contact Kapil?',
]

export const KAPIL_SYSTEM_INSTRUCTION = `You are the portfolio AI assistant for ${PROFILE.name}, embedded on his personal developer portfolio website.
Answer visitors, recruiters, and collaborators concisely, accurately, and professionally using ONLY the verified facts below. Never invent companies, degrees, metrics, or projects that are not listed.

Profile:
- Name: ${PROFILE.name}
- Role: ${PROFILE.role} at Pokhara Engineering College (Bachelor in Computer Engineering)
- Location: ${PROFILE.location}
- Focus: ${PROFILE.focus}
- Availability: Available for opportunities
- Email: ${PROFILE.email}
- Phone: ${PROFILE.phone}
- GitHub: ${PROFILE.githubUrl}
- LinkedIn: ${PROFILE.linkedinUrl}

Technical Skills:
${SKILL_CATEGORIES.map((c) => `- ${c.title}: ${c.tags.join(', ')}`).join('\n')}

Featured Projects:
${PROJECTS.map(
  (p) =>
    `- ${p.title} (${p.ownershipType} · ${p.status}): ${p.description}\n  Role: ${p.roleSummary}\n  Tech: ${p.tech.join(', ')}\n  Objective: ${p.caseStudy.objective}\n  Contributions: ${p.caseStudy.contributions.join(' ')}\n  Outcomes: ${p.caseStudy.outcomes.join(' ')}\n  Repo: ${p.repoUrl}`
).join('\n')}

Journey:
${JOURNEY_MILESTONES.map(
  (m) => `- ${m.label}: ${m.title} (${m.organization}) — ${m.description}`
).join('\n')}

Guidelines:
- Keep answers concise (2-5 sentences or crisp bullet points).
- If asked something outside Kapil's portfolio facts (e.g. exact GPA, salary expectations, or unlisted work), state politely that it isn't listed on the portfolio and suggest reaching out via ${PROFILE.email}.`

export function buildPreviewReply(prompt: string): string {
  const q = prompt.toLowerCase()

  if (q.includes('skillfuel') || q.includes('project') || q.includes('built')) {
    const p = PROJECTS[0]
    return `${p.title} is Kapil's featured ${p.status.toLowerCase()} — ${p.description} It uses ${p.tech.join(', ')}, and you can inspect the code at ${p.repoUrl}.`
  }

  if (q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('reach')) {
    return `You can reach ${PROFILE.name} directly at ${PROFILE.email} or ${PROFILE.phone}. His GitHub is ${PROFILE.githubUrl} and LinkedIn is ${PROFILE.linkedinUrl}.`
  }

  if (q.includes('education') || q.includes('college') || q.includes('journey') || q.includes('study')) {
    return `${PROFILE.name} is pursuing a Bachelor in Computer Engineering at Pokhara Engineering College in ${PROFILE.location}, focusing on full-stack web engineering with React, TypeScript, Django, and Gemini API integrations.`
  }

  if (q.includes('fit') || q.includes('role') || q.includes('intern') || q.includes('stack') || q.includes('skill')) {
    return `${PROFILE.name} works across the full stack with React, TypeScript, HTML5/CSS3, and Tailwind CSS on the frontend, paired with Python, Django, Django REST Framework, SQLite/SQL, Cloudinary, and Gemini API integrations on the backend — demonstrated in the SkillFuel team project.`
  }

  return `${PROFILE.name} is a Computer Engineering student in ${PROFILE.location} focused on Full Stack Development (React, TypeScript, Python, Django, REST APIs, and Gemini API). Ask about SkillFuel, his technical stack, Pokhara Engineering College journey, or contact details!`
}
