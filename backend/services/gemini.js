const { GoogleGenerativeAI } = require('@google/generative-ai');

/** Centralized model configuration from environment variable or default to gemini-3.5-flash */
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';

function getApiKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error('GEMINI_API_KEY is not configured. Add it to your .env file.');
  }
  return key;
}

/** Vision model — used for image+text analysis. Uses text/plain to avoid MIME conflicts with inline image data */
function getVisionModel() {
  const genAI = new GoogleGenerativeAI(getApiKey());
  return genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    generationConfig: {
      responseMimeType: 'text/plain',
    },
  });
}

/** JSON-mode model — used for text-only advisory generation */
function getJsonModel() {
  const genAI = new GoogleGenerativeAI(getApiKey());
  return genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });
}

/** Plain text model — used for conversational chat assistant */
function getChatModel() {
  const genAI = new GoogleGenerativeAI(getApiKey());
  return genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    generationConfig: {
      responseMimeType: 'text/plain',
      maxOutputTokens: 512,
      temperature: 0.7,
    },
  });
}

/**
 * Robust JSON parser with multi-stage sanitization and raw response logging.
 * Strips markdown code fences, leading preambles, trailing commas, comments, and unescaped line breaks.
 */
function parseJsonResponse(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Model returned an empty response.');
  }

  // 1. Log raw text for inspection & debugging
  const preview = text.length > 250 ? text.slice(0, 250) + '...' : text;
  console.log('[Gemini Raw Response]:', preview);

  let cleaned = text.trim();

  // 2. Strip markdown code fences (```json ... ``` or ``` ... ```)
  cleaned = cleaned.replace(/^```(?:json)?\s*/gi, '').replace(/\s*```$/g, '').trim();

  // 3. Extract outermost JSON object structure if extra preamble/epilogue surrounds it
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  // 4. Remove trailing commas before closing braces/brackets (common LLM syntax issue)
  cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');

  // 5. Remove single-line JS comments (//...)
  cleaned = cleaned.replace(/\/\/[^\n]*/g, '');

  try {
    return JSON.parse(cleaned);
  } catch {
    // 6. Fallback attempt: escape unescaped raw control characters / newlines inside string values
    try {
      const sanitized = cleaned.replace(/[\u0000-\u001F\u007F-\u009F]/g, (c) => {
        return c === '\n' ? '\\n' : c === '\r' ? '\\r' : c === '\t' ? '\\t' : '';
      });
      return JSON.parse(sanitized);
    } catch (parseErr) {
      console.error('[Gemini JSON Parse Error]:', parseErr.message, '\nCleaned Text:', cleaned);
      throw new Error(`Model returned a response that could not be parsed as JSON: ${parseErr.message}`);
    }
  }
}

module.exports = { getVisionModel, getJsonModel, getChatModel, parseJsonResponse, GEMINI_MODEL };

