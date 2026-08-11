const { getVisionModel, parseJsonResponse } = require('./gemini');

/**
 * Comprehensive single-call vision prompt.
 * Handles: Crop / Vegetable / Flower / non-plant images.
 * Returns structured JSON only — no markdown, no preamble.
 */
const VISION_PROMPT = (growthStage) => `You are an expert AI botanist and agricultural plant pathologist.
Return ONLY valid JSON matching this exact structure. Do not include markdown code fences, backticks, explanations, or any text outside the JSON object.

Follow these steps in order:

STEP 1 — CLASSIFY THE IMAGE:
• Is this a plant? Set "isPlant" to true or false.
• If it is NOT a plant (random object, food, person, landscape, etc.), set isPlant: false and fill only: isPlant, category: "Unknown", plantType: "", isQualitySufficient: false, qualityIssue: "not_a_plant", qualityMessage: "Please upload a clear photo of a plant leaf or flower.", and leave all other fields as empty strings or 0.

STEP 2 — IDENTIFY CATEGORY AND PLANT TYPE (if isPlant is true):
• Determine the category:
  - "Crop": field crops (Tomato, Cotton, Paddy/Rice, Wheat, Maize, Potato, Chilli, Groundnut, Soybean, Sugarcane, Onion, Garlic, etc.)
  - "Vegetable": kitchen/leafy vegetables (Spinach, Cabbage, Brinjal, Beans, Peas, Cucumber, Lettuce, Kale, etc.)
  - "Flower": ornamental/flowering plants (Rose, Marigold, Sunflower, Hibiscus, Jasmine, Lotus, Dahlia, etc.)
• Set "plantType" to the specific plant name (e.g. "Tomato", "Rose", "Spinach").

STEP 3 — ASSESS IMAGE QUALITY:
• "isQualitySufficient": false if the image is blurry, too dark, too far, or shows no visible leaf/flower surface. Otherwise true.
• "qualityIssue": "none" | "blurry" | "too_dark" | "too_far" | "not_a_plant" | "other"
• "qualityMessage": friendly one-sentence advice if quality is insufficient, otherwise empty string "".

STEP 4 — ANALYSIS (based on category):
FOR "Crop" or "Vegetable":
• Run full disease pathology diagnosis.
• "healthStatus": "healthy" | "diseased" | "uncertain"
• "diseaseName": disease common name, or "Healthy" if no disease, or "Uncertain" if unclear.
• "confidencePercent": integer 0–100 reflecting how clearly visual symptoms match the diagnosis.
• "severityLevel": "low" | "medium" | "high" — use "low" for healthy plants.
• "description": 1–2 plain sentences describing the condition.
• "reasoning": 2–3 sentences explaining WHY — cite specific visible leaf traits (lesion shape, color, pattern, venation, etc.) and how you identified the crop type. Factor in the plant's ${growthStage || 'Vegetative'} growth stage.
• "notes": brief optional context or agronomic note.

FOR "Flower":
• Run a general health and pest assessment (look for discoloration, wilting, pest damage, powdery mildew, etc.).
• "healthStatus": "healthy" | "diseased" | "uncertain"
• "diseaseName": observed issue (e.g. "Powdery Mildew", "Aphid Infestation", "Healthy", "Uncertain")
• "confidencePercent": integer 0–100.
• "severityLevel": "low" | "medium" | "high".
• "description": 1–2 sentences.
• "reasoning": 2–3 sentences on visual evidence observed.
• "notes": "Ornamental plant — general health assessment provided. For crop-specific disease advisory, please use a crop leaf image."

Return ONLY this JSON structure with ALL fields present:
{
  "isPlant": boolean,
  "category": "Crop" | "Vegetable" | "Flower" | "Unknown",
  "plantType": "string",
  "isQualitySufficient": boolean,
  "qualityIssue": "none" | "blurry" | "too_dark" | "too_far" | "not_a_plant" | "other",
  "qualityMessage": "string",
  "healthStatus": "healthy" | "diseased" | "uncertain",
  "diseaseName": "string",
  "confidencePercent": number,
  "severityLevel": "low" | "medium" | "high",
  "description": "string",
  "reasoning": "string",
  "notes": "string"
}`;

/**
 * Analyze an uploaded image using Google Gemini vision.
 * Single API call — classifies plant type/category AND diagnoses disease/health.
 *
 * @param {Express.Multer.File} image - Uploaded image buffer
 * @param {string} growthStage - Growth stage hint (Seedling, Vegetative, Flowering, etc.)
 * @returns {Promise<VisionResult>}
 */
async function callVisionAPI(image, growthStage) {
  try {
    const base64Data = image.buffer.toString('base64');
    console.log('[Vision API Input]:', {
      filename: image.originalname || 'uploaded_image',
      sizeBytes: image.size || image.buffer.length,
      mimetype: image.mimetype,
      growthStage,
      base64Head: base64Data.slice(0, 30) + '...',
    });

    const model = getVisionModel();
    const result = await model.generateContent([
      { text: VISION_PROMPT(growthStage) },
      {
        inlineData: {
          mimeType: image.mimetype,
          data: base64Data,
        },
      },
    ]);

    // Use centralized robust JSON parser from gemini.js
    const parsed = parseJsonResponse(result.response.text());

    console.log('[Vision API Parsed Result]:', {
      isPlant: parsed.isPlant,
      category: parsed.category,
      plantType: parsed.plantType,
      diseaseName: parsed.diseaseName,
      confidencePercent: parsed.confidencePercent,
    });

    // ── Validate and normalize all fields ─────────────────────────────────────

    const isPlant = parsed.isPlant !== false;

    const VALID_CATEGORIES = ['Crop', 'Vegetable', 'Flower', 'Unknown'];
    const category = VALID_CATEGORIES.includes(parsed.category) ? parsed.category : 'Crop';

    const plantType = String(parsed.plantType || parsed.detectedCrop || 'Unknown Plant').trim();
    const detectedCrop = plantType;

    const isQualitySufficient = parsed.isQualitySufficient !== false;
    const VALID_QUALITY_ISSUES = ['none', 'blurry', 'too_dark', 'too_far', 'not_a_plant', 'other'];
    const qualityIssue = VALID_QUALITY_ISSUES.includes(parsed.qualityIssue)
      ? parsed.qualityIssue
      : 'none';
    const qualityMessage = String(
      parsed.qualityMessage ||
        'The uploaded image is not clear enough. Please retake with good lighting and focus on the leaf or flower.'
    ).trim();

    const VALID_HEALTH = ['healthy', 'diseased', 'uncertain'];
    const healthStatus = VALID_HEALTH.includes(parsed.healthStatus)
      ? parsed.healthStatus
      : 'uncertain';

    const diseaseName = String(parsed.diseaseName || 'Uncertain').trim();

    const confidencePercent = Math.min(
      100,
      Math.max(0, Math.round(Number(parsed.confidencePercent) || 0))
    );

    const description = String(parsed.description || 'Visual analysis completed.').trim();
    const reasoning = String(
      parsed.reasoning || 'Visual features were examined to reach this assessment.'
    ).trim();

    const VALID_SEVERITY = ['low', 'medium', 'high'];
    const severityLevel = VALID_SEVERITY.includes(parsed.severityLevel)
      ? parsed.severityLevel
      : 'low';

    const notes = String(parsed.notes || '').trim();

    return {
      isPlant,
      category,
      plantType,
      detectedCrop,
      isQualitySufficient,
      qualityIssue,
      qualityMessage,
      healthStatus,
      diseaseName,
      confidencePercent,
      description,
      reasoning,
      severityLevel,
      notes,
    };
  } catch (err) {
    const message = err.message?.includes('GEMINI_API_KEY')
      ? err.message
      : `Vision analysis failed: ${err.message || 'Unknown error'}`;
    throw new Error(message);
  }
}

module.exports = { callVisionAPI };
