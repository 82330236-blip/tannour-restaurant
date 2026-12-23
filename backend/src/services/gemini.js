import { GoogleGenAI } from '@google/genai'
import { config } from '../config.js'
import { HttpError } from '../utils/httpError.js'

const TIMEOUT_MS = 40_000

// Sends one request to Google Gemini and returns its answer as a JavaScript object.
// `schema` is a JSON Schema: Gemini is told to answer with JSON in exactly that shape.
export async function askGemini({ instructions, input, schema }) {
  if (!config.geminiApiKey) {
    throw new HttpError(503, 'The AI planner is not set up yet. You can still order from the menu.')
  }

  let answer
  try {
    const ai = new GoogleGenAI({ apiKey: config.geminiApiKey })
    answer = await ai.interactions.create(
      {
        model: config.geminiModel,
        system_instruction: instructions,
        input,
        response_format: { type: 'text', mime_type: 'application/json', schema },
        store: false, // no need for Google to keep the conversation for later requests
      },
      { timeout_ms: TIMEOUT_MS, retries: { strategy: 'none' } },
    )
  } catch (err) {
    const status = err.statusCode ?? err.status
    // The details go to the server log only; customers get a plain message.
    console.error('Gemini request failed:', status ?? err.name, err.body ?? err.message)
    if (status === 429) throw new HttpError(503, 'The AI planner is busy. Please try again in a minute.')
    throw new HttpError(502, 'The AI planner could not answer right now. Please try again.')
  }

  try {
    return JSON.parse(answer.output_text)
  } catch {
    console.error('Gemini did not return valid JSON. Status:', answer.status)
    throw new HttpError(502, 'The AI planner gave an unclear answer. Please try again.')
  }
}
