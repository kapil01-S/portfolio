import { GoogleGenAI } from '@google/genai'
import {
  buildPreviewReply,
  KAPIL_SYSTEM_INSTRUCTION,
} from '../src/data/assistantContext.ts'

export interface AssistantRequest {
  message?: string
  previousInteractionId?: string
}

export interface AssistantResponse {
  status: number
  body: {
    reply?: string
    interactionId?: string
    mode?: 'gemini' | 'preview'
    error?: string
  }
}

const MAX_ASSISTANT_INPUT_CHARS = 1000
const INTERACTION_ID_REGEX = /^[a-zA-Z0-9_-]{4,128}$/

export async function handleAssistantRequest(
  payload: AssistantRequest,
  apiKey: string
): Promise<AssistantResponse> {
  const message = String(payload.message ?? '').trim()
  if (!message) {
    return {
      status: 400,
      body: { error: 'Message is required.' },
    }
  }

  if (message.length > MAX_ASSISTANT_INPUT_CHARS) {
    return {
      status: 400,
      body: {
        error: `Question must be ${MAX_ASSISTANT_INPUT_CHARS} characters or fewer.`,
      },
    }
  }

  let previousInteractionId: string | undefined
  if (payload.previousInteractionId !== undefined) {
    const candidate = String(payload.previousInteractionId).trim()
    if (candidate && !INTERACTION_ID_REGEX.test(candidate)) {
      return {
        status: 400,
        body: { error: 'Invalid conversation reference.' },
      }
    }
    previousInteractionId = candidate || undefined
  }

  const cleanKey = apiKey.trim()
  if (!cleanKey || cleanKey === 'your_gemini_api_key_here') {
    return {
      status: 200,
      body: {
        reply: buildPreviewReply(message),
        mode: 'preview',
      },
    }
  }

  try {
    const ai = new GoogleGenAI({ apiKey: cleanKey })
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: message,
      system_instruction: KAPIL_SYSTEM_INSTRUCTION,
      ...(previousInteractionId
        ? { previous_interaction_id: previousInteractionId }
        : {}),
    })

    return {
      status: 200,
      body: {
        reply: interaction.output_text ?? buildPreviewReply(message),
        interactionId: interaction.id,
        mode: 'gemini',
      },
    }
  } catch (error) {
    console.error('Gemini assistant error:', error)
    return {
      status: 200,
      body: {
        reply:
          'I could not reach the Gemini API right now. You can still reach Kapil at kapilsigdel121@gmail.com.',
        mode: 'preview',
      },
    }
  }
}
