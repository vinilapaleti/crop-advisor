const { getModel, parseJsonResponse } = require('./gemini');

const VISION_PROMPT = (crop) => `You are an agricultural plant pathology assistant. Analyze this image for a ${crop} crop.

FIRST, assess the image quality. Determine if the photo is clear enough for a reliable plant disease diagnosis.
Image quality is INSUFFICIENT if:
- The image is too blurry or out of focus.
- The image is too dark or poorly lit.
- The image does not clearly show a leaf or affected crop plant.

Respond ONLY with valid JSON using this exact schema:
{
  "isQualitySufficient": boolean — true if clear leaf image, false if blurry, dark, or not a leaf photo,
  "qualityIssue": "none" | "blurry" | "too_dark" | "not_a_leaf" | "other",
  "qualityMessage": "string — friendly advice asking the farmer to retake the photo with tips if quality is insufficient, otherwise empty string",
  "diseaseName": "string — common disease name, or \\"Uncertain\\" if symptoms are ambiguous",
  "confidencePercent": number — integer 0-100 estimating how clearly symptoms match the diagnosis,
  "description": "string — 1-2 plain sentences describing the disease or why diagnosis is uncertain",
  "reasoning": "string — 2-3 short plain sentences explaining WHY this diagnosis was reached, describing specific visual symptoms observed (e.g. spot color, shape, yellow halos, leaf margin wilting, or affected area) in farmer-friendly language",
  "severityLevel": "low" | "medium" | "high" — use "low" when uncertain
}

Rules:
- If isQualitySufficient is false, keep diseaseName as "Uncertain", confidencePercent below 40, and write a helpful qualityMessage (e.g. "The photo is too blurry to identify leaf symptoms clearly. Please hold the camera steady in good light and take another picture of the affected leaf.").
- reasoning must explain the specific visible clues on the leaf (e.g. "Dark brown spots with yellow borders visible on the upper leaves indicate early blight."). Keep language plain and non-technical for farmers.
- confidencePercent must reflect image clarity and symptom match.
- severityLevel must be one of: low, medium, high.`;

/**
 * Analyze a crop leaf photo for disease using Google Gemini.
 * @param {Express.Multer.File} image - Uploaded image file
 * @param {string} crop - Crop type (Tomato, Cotton, etc.)
 * @returns {Promise<{ isQualitySufficient: boolean, qualityIssue: string, qualityMessage: string, diseaseName: string, confidencePercent: number, description: string, reasoning: string, severityLevel: string }>}
 */
async function callVisionAPI(image, crop) {
  try {
    const model = getModel();
    const result = await model.generateContent([
      { text: VISION_PROMPT(crop) },
      {
        inlineData: {
          mimeType: image.mimetype,
          data: image.buffer.toString('base64'),
        },
      },
    ]);

    const parsed = parseJsonResponse(result.response.text());

    const isQualitySufficient = parsed.isQualitySufficient !== false;
    const qualityIssue = String(parsed.qualityIssue || 'none').trim();
    const qualityMessage = String(
      parsed.qualityMessage || 'The uploaded image is not clear enough. Please retake the photo with good lighting and focus on the affected leaf.'
    ).trim();

    const diseaseName = String(parsed.diseaseName || 'Uncertain').trim();
    const confidencePercent = Math.min(
      100,
      Math.max(0, Math.round(Number(parsed.confidencePercent) || 0))
    );
    const description = String(parsed.description || 'Unable to generate a description.').trim();
    const reasoning = String(
      parsed.reasoning || 'Visual symptoms on the leaf match patterns associated with this condition.'
    ).trim();
    const severityLevel = ['low', 'medium', 'high'].includes(parsed.severityLevel)
      ? parsed.severityLevel
      : 'low';

    return {
      isQualitySufficient,
      qualityIssue,
      qualityMessage,
      diseaseName,
      confidencePercent,
      description,
      reasoning,
      severityLevel,
    };
  } catch (err) {
    const message = err.message?.includes('GEMINI_API_KEY')
      ? err.message
      : `Vision analysis failed: ${err.message || 'Unknown error'}`;
    throw new Error(message);
  }
}

module.exports = { callVisionAPI };


