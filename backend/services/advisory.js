const { getJsonModel, parseJsonResponse } = require('./gemini');

const ADVISORY_PROMPT = (diagnosis, weather) => `You are an expert agricultural and horticultural advisor.

Plant & Pathology Information:
- Category: ${diagnosis.category || 'Crop'} (${diagnosis.category === 'Flower' ? 'Ornamental / flowering plant' : diagnosis.category === 'Vegetable' ? 'Kitchen/leafy vegetable' : 'Field crop'})
- Plant / Crop Type: ${diagnosis.crop || diagnosis.detectedCrop || diagnosis.plantType || 'Unknown'}
- Health Status: ${diagnosis.healthStatus || 'uncertain'}
- Diagnosed Condition / Disease: ${diagnosis.diseaseName}
- Confidence: ${diagnosis.confidencePercent}%
- Severity: ${diagnosis.severityLevel}
- Description: ${diagnosis.description}
- Diagnostic Reasoning: ${diagnosis.reasoning}

Weather forecast (next 72 hours, hourly):
${JSON.stringify(weather.forecast.slice(0, 24), null, 2)}

TASK: Write a SPECIFIC, TAILORED treatment advisory for ${diagnosis.crop || 'this plant'} suffering from ${diagnosis.diseaseName}.

Return ONLY a valid JSON object matching this schema (do NOT use generic filler text — provide specific treatment advice for ${diagnosis.diseaseName} on ${diagnosis.crop || 'this crop'}):
{
  "weatherRisk": "low",
  "weatherRiskReason": "Explain how upcoming rain or wind in the 72-hour forecast impacts treating ${diagnosis.diseaseName}.",
  "treatmentStages": {
    "immediateAction": "1-2 short sentences: immediate physical or sanitary action specific to ${diagnosis.diseaseName}.",
    "recommendedTreatment": "1-2 short sentences: main treatment recommendation (name specific fungicides, pesticides, or organic sprays suitable for ${diagnosis.diseaseName}).",
    "monitor": "1-2 short sentences: specific symptoms of ${diagnosis.diseaseName} to inspect over the next 3-5 days.",
    "followUp": "1-2 short sentences: when to re-check the plant or re-apply treatment."
  },
  "safeActionWindow": "1 short sentence naming the best time slot from the weather forecast to spray.",
  "safetyNote": "1 short sentence with PPE and precaution advice."
}

Rules:
- weatherRisk: Must be one of "low", "medium", "high". High if rain/high wind is present.
- Be SPECIFIC to ${diagnosis.diseaseName} on ${diagnosis.crop || 'this crop'}. Name real specific treatments (e.g. Copper Oxychloride, Neem oil, Mancozeb, Sulfur spray, Chlorothalonil, etc.).
- If category is "Flower" (ornamental plant): provide gentle organic horticultural care (neem oil, copper spray). No field crop pesticides.
- If category is "Vegetable": provide vegetable-garden appropriate guidance, note food-safety intervals for harvesting.
- Pick a safeActionWindow from the forecast hours when rain probability is low and wind is moderate.
- Return ONLY valid JSON. Do not include markdown code fences, backticks, comments, or explanations outside JSON.`;

/**
 * Generate treatment advisory from diagnosis and weather using Google Gemini.
 * Includes graceful fallback if AI response parsing encounters edge-case syntax issues.
 * @param {object} diagnosis - Vision API result
 * @param {object} weather - Weather API result
 * @returns {Promise<{ weatherRisk: string, weatherRiskReason: string, treatmentStages: { immediateAction: string, recommendedTreatment: string, monitor: string, followUp: string }, treatmentSteps: string[], safeActionWindow: string, safetyNote: string }>}
 */
async function generateAdvisory(diagnosis, weather) {
  try {
    console.log('[Advisory API Call]: Generating advisory for:', {
      crop: diagnosis.crop || diagnosis.detectedCrop || diagnosis.plantType,
      disease: diagnosis.diseaseName,
      severity: diagnosis.severityLevel,
    });

    const model = getJsonModel();
    const result = await model.generateContent(ADVISORY_PROMPT(diagnosis, weather));

    let parsed;
    try {
      parsed = parseJsonResponse(result.response.text());
    } catch (parseErr) {
      console.warn('[Advisory API] JSON parse fallback activated:', parseErr.message);
      parsed = {};
    }

    console.log('[Advisory API Result]:', {
      weatherRisk: parsed.weatherRisk,
      hasTreatmentStages: !!parsed.treatmentStages,
      recommendedTreatment: parsed.treatmentStages?.recommendedTreatment,
    });

    const weatherRisk = ['low', 'medium', 'high'].includes(parsed.weatherRisk)
      ? parsed.weatherRisk
      : 'medium';

    const weatherRiskReason = String(
      parsed.weatherRiskReason ||
        `Current forecast conditions require timing treatment during dry, low-wind hours to manage ${diagnosis.diseaseName}.`
    ).trim();

    const rawStages = parsed.treatmentStages || {};

    const cropName = diagnosis.crop || diagnosis.detectedCrop || diagnosis.plantType || 'crop';
    const diseaseName = diagnosis.diseaseName || 'condition';

    const treatmentStages = {
      immediateAction: String(
        rawStages.immediateAction ||
          `Isolate infected ${cropName} plants immediately and remove severely damaged leaves to contain ${diseaseName}.`
      ).trim(),
      recommendedTreatment: String(
        rawStages.recommendedTreatment ||
          `Apply recommended protective spray or organic treatment suitable for ${diseaseName} on ${cropName}.`
      ).trim(),
      monitor: String(
        rawStages.monitor ||
          `Inspect foliage daily for new spot formation, yellowing, or spreading symptoms of ${diseaseName}.`
      ).trim(),
      followUp: String(
        rawStages.followUp ||
          `Re-evaluate ${cropName} health in 3-5 days and take another photo to monitor treatment progress.`
      ).trim(),
    };

    const treatmentSteps = [
      `Immediate Action: ${treatmentStages.immediateAction}`,
      `Recommended Treatment: ${treatmentStages.recommendedTreatment}`,
      `Monitor: ${treatmentStages.monitor}`,
      `Follow-up: ${treatmentStages.followUp}`,
    ];

    const safeActionWindow = String(
      parsed.safeActionWindow || 'Tomorrow 7:00–10:00 AM — Check local weather before applying treatment.'
    ).trim();
    const safetyNote = String(
      parsed.safetyNote || 'Wear gloves, long sleeves, and eye protection when handling treatments.'
    ).trim();

    return {
      weatherRisk,
      weatherRiskReason,
      treatmentStages,
      treatmentSteps,
      safeActionWindow,
      safetyNote,
    };
  } catch (err) {
    const message = err.message?.includes('GEMINI_API_KEY')
      ? err.message
      : `Advisory generation failed: ${err.message || 'Unknown error'}`;
    throw new Error(message);
  }
}

module.exports = { generateAdvisory };
