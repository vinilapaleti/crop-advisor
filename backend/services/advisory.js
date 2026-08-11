const { getModel, parseJsonResponse } = require('./gemini');

const ADVISORY_PROMPT = (diagnosis, weather) => `You are an agricultural advisor helping a farmer treat a crop disease.

Diagnosis:
- Disease: ${diagnosis.diseaseName}
- Confidence: ${diagnosis.confidencePercent}%
- Severity: ${diagnosis.severityLevel}
- Description: ${diagnosis.description}

Weather forecast (next 72 hours, hourly):
${JSON.stringify(weather.forecast.slice(0, 24), null, 2)}

Based on this diagnosis and weather forecast, respond ONLY with valid JSON using this exact schema:
{
  "weatherRisk": "low" | "medium" | "high" — assess if forecast conditions (e.g., rain, high humidity/wind) could aggravate the disease or interfere with treatment,
  "weatherRiskReason": "string — brief sentence explaining the weather risk level",
  "treatmentSteps": ["string — 3 to 5 short plain-language treatment steps"],
  "safeActionWindow": "string — one short sentence naming the best time to spray or act, e.g. \\"Tomorrow 7-10 AM — no rain expected, wind under 15 km/h\\"",
  "safetyNote": "string — brief PPE and precaution reminder for applying treatment"
}

Rules:
- Weather Risk: High if rain + fungal/bacterial disease, or high wind/precipitation when disease is present. Medium if light/intermittent risk. Low if clear weather and low disease impact.
- If disease is "Uncertain", focus on monitoring, retaking photos, and consulting a local agronomist rather than specific chemical treatments.
- Pick a safeActionWindow using low rain probability and moderate wind from the forecast.
- Keep language simple and practical for farmers.`;

/**
 * Generate treatment advisory from diagnosis and weather using Google Gemini.
 * @param {object} diagnosis - Vision API result
 * @param {object} weather - Weather API result
 * @returns {Promise<{ weatherRisk: string, weatherRiskReason: string, treatmentSteps: string[], safeActionWindow: string, safetyNote: string }>}
 */
async function generateAdvisory(diagnosis, weather) {
  try {
    const model = getModel();
    const result = await model.generateContent(ADVISORY_PROMPT(diagnosis, weather));
    const parsed = parseJsonResponse(result.response.text());

    const weatherRisk = ['low', 'medium', 'high'].includes(parsed.weatherRisk)
      ? parsed.weatherRisk
      : 'medium';

    const weatherRiskReason = String(parsed.weatherRiskReason || '').trim();

    const treatmentSteps = Array.isArray(parsed.treatmentSteps)
      ? parsed.treatmentSteps.map(String).filter(Boolean).slice(0, 5)
      : [];

    if (treatmentSteps.length < 3) {
      throw new Error('Advisory did not include enough treatment steps.');
    }

    const safeActionWindow = String(
      parsed.safeActionWindow || 'Check local weather before applying treatment.'
    ).trim();
    const safetyNote = String(
      parsed.safetyNote || 'Wear gloves, long sleeves, and eye protection when handling treatments.'
    ).trim();

    return { weatherRisk, weatherRiskReason, treatmentSteps, safeActionWindow, safetyNote };
  } catch (err) {
    const message = err.message?.includes('GEMINI_API_KEY')
      ? err.message
      : `Advisory generation failed: ${err.message || 'Unknown error'}`;
    throw new Error(message);
  }
}

module.exports = { generateAdvisory };

