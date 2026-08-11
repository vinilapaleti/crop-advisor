require('dotenv').config();

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { callVisionAPI } = require('./services/vision');
const { callWeatherAPI } = require('./services/weather');
const { generateAdvisory } = require('./services/advisory');
const { getChatModel } = require('./services/gemini');

const app = express();
const PORT = process.env.PORT || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Please upload a JPEG, PNG, WebP, or GIF image.'));
    }
  },
});

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// ── AI Chat Assistant ────────────────────────────────────────────────────────
app.post('/api/chat', express.json(), async (req, res) => {
  try {
    const { message, history = [], context = {}, lang = 'en' } = req.body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'empty_message', message: 'Message cannot be empty.' });
    }

    const isTelugu = lang === 'te';

    // Build a rich, context-aware system prompt
    const diagnosisContext = context.crop
      ? `
Current Diagnosis Context:
- Plant / Crop: ${context.crop} (Category: ${context.category || 'Crop'})
- Disease / Condition Detected: ${context.disease || 'None'}
- Severity: ${context.severity || 'Unknown'}
- AI Confidence: ${context.confidence || 'N/A'}
- Weather Risk: ${context.weatherRisk || 'Unknown'}
- Weather Advisory: ${context.weatherRiskReason || 'No advisory available'}
- Recommended Action Window: ${context.safeWindow || 'Check local forecast'}
- AI Notes: ${context.notes || 'None'}
`
      : 'No active diagnosis is available yet.';

    const languageInstruction = isTelugu
      ? 'IMPORTANT: The farmer prefers Telugu. Respond ONLY in Telugu script (తెలుగు). Keep answers practical, simple, and in plain Telugu that a farmer can understand.'
      : 'Respond in clear, simple English that a farmer can easily understand.';

    const systemPrompt = `You are AgriSaarthi AI — a knowledgeable, friendly crop advisory assistant helping Indian farmers.

${languageInstruction}

Your role:
- Answer farmers' follow-up questions about their crop diagnosis, treatment, and weather timing.
- Give practical, actionable, concise answers (2–5 sentences max). Do NOT write long essays.
- If the farmer asks about something unrelated to agriculture, politely redirect: "I'm best at helping with crop health and farming questions."
- Always be encouraging and farmer-friendly. Avoid overly technical jargon.
- Reference the diagnosis context below when relevant.

${diagnosisContext}`;

    const model = getChatModel();

    // Build Gemini chat history from conversation turns
    const chatHistory = (history || []).filter(
      (h) => h.role && (h.role === 'user' || h.role === 'model') && h.parts?.[0]?.text
    );

    const chat = model.startChat({
      systemInstruction: { role: 'system', parts: [{ text: systemPrompt }] },
      history: chatHistory,
    });

    const result = await chat.sendMessage(message.trim());
    const reply = result.response.text().trim();

    if (!reply) {
      throw new Error('Empty response from AI model.');
    }

    res.json({ reply });
  } catch (err) {
    console.error('Chat API error:', err);
    res.status(500).json({
      error: 'chat_error',
      message: 'Assistant is temporarily unavailable. Please try again.',
    });
  }
});

app.post('/api/diagnose', upload.single('image'), async (req, res) => {
  try {
    const { lat, lng, growthStage } = req.body;
    const stage = growthStage || 'Vegetative';

    if (!req.file) {
      return res.status(400).json({
        error: 'missing_photo',
        message: 'Please upload a photo of the affected crop leaf.',
      });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.status(400).json({
        error: 'invalid_location',
        message: 'Valid latitude and longitude coordinates are required.',
      });
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        error: 'invalid_location',
        message: 'Latitude must be between -90 and 90, longitude between -180 and 180.',
      });
    }

    if (process.env.MOCK_MODE === 'true' || process.env.MOCK_MODE === '1') {
      console.log(`⚡ MOCK_MODE active: Returning sample crop diagnosis & advisory data (${stage})`);

      const mockDiagnoses = {
        Tomato: {
          detectedCrop: 'Tomato',
          diseaseName: 'Early Blight (Alternaria solani)',
          confidencePercent: 88,
          description: 'Target-like brown concentric rings visible on lower leaves, causing leaf yellowing and premature defoliation.',
          reasoning: `Visual inspection reveals dark brown circular spots with distinct concentric ring patterns and yellow halos on leaves, typical of early blight during the ${stage} stage.`,
          severityLevel: 'medium',
        },
      };

      const selectedDiag = mockDiagnoses.Tomato;

      const mockAdvisory = {
        treatmentStages: {
          immediateAction: `Prune and safely destroy heavily infected lower leaves of your Tomato (${stage} stage). Avoid overhead watering to prevent fungal spore splash.`,
          recommendedTreatment: `Apply copper oxychloride (3g/L) or neem oil emulsion (5ml/L) as a protective foliar spray during clear early morning hours.`,
          monitor: `Inspect new foliage every 3 days for expanding leaf spots or yellowing margins, especially after light rain or heavy morning dew.`,
          followUp: `Re-evaluate crop health in 7 days. Re-scan a photo if lesions spread to upper canopy leaves or stems.`,
        },
        treatmentSteps: [
          `Prune and destroy infected lower leaves.`,
          `Apply copper oxychloride (3g/L) or organic neem spray in clear weather.`,
          `Monitor new growth every 3 days for expanding leaf spots.`,
          `Re-check crop health in 7 days and re-scan if symptoms persist.`,
        ],
        weatherRiskReason: 'Current ambient moisture and cloudy forecast increase fungal spore germination risk.',
        safeActionWindow: 'Tomorrow 07:00 AM – 11:00 AM (Low wind <10 km/h, clear dry skies)',
        safetyNote: 'Always wear protective mask and gloves when applying agricultural sprays.',
      };

      const mockWeather = {
        current: {
          temperature: 27,
          humidity: 68,
          precipitationProbability: 10,
          windSpeed: 8,
        },
        dailySummary: [
          { dayName: 'Today', maxTemp: 29, maxRain: 15, condition: 'sun' },
          { dayName: 'Tomorrow', maxTemp: 28, maxRain: 10, condition: 'sun' },
          { dayName: 'Thu', maxTemp: 30, maxRain: 35, condition: 'cloud' },
        ],
        forecast: Array.from({ length: 72 }, (_, i) => ({
          time: new Date(Date.now() + i * 3600000).toISOString(),
          temperature: Math.round(24 + 5 * Math.sin(i / 4)),
          humidity: Math.round(60 + 15 * Math.cos(i / 6)),
          precipitationProbability: i >= 40 && i <= 50 ? 45 : 10,
          windSpeed: Math.round(7 + 3 * Math.sin(i / 3)),
        })),
      };

      return res.json({
        diagnosis: {
          detectedCrop: selectedDiag.detectedCrop,
          plantType: selectedDiag.detectedCrop,
          category: 'Crop',
          name: selectedDiag.diseaseName,
          confidence: selectedDiag.confidencePercent / 100,
          confidencePercent: selectedDiag.confidencePercent,
          description: selectedDiag.description,
          reasoning: selectedDiag.reasoning,
          severityLevel: selectedDiag.severityLevel,
          healthStatus: 'diseased',
          notes: '',
        },
        risks: {
          cropRisk: selectedDiag.severityLevel,
          weatherRisk: 'medium',
          weatherRiskReason: mockAdvisory.weatherRiskReason,
        },
        treatmentStages: mockAdvisory.treatmentStages,
        treatmentSteps: mockAdvisory.treatmentSteps,
        weatherWindow: {
          safeWindow: mockAdvisory.safeActionWindow,
          reasoning: mockAdvisory.safetyNote,
        },
        weather: {
          current: mockWeather.current,
          dailySummary: mockWeather.dailySummary,
          forecast: mockWeather.forecast,
        },
      });
    }

    let diagnosis;
    try {
      diagnosis = await callVisionAPI(req.file, stage);
    } catch (err) {
      console.error('Vision API error:', err);
      return res.status(502).json({
        error: 'vision_api_error',
        message: err.message || 'Failed to analyze the leaf photo. Please try again.',
      });
    }

    if (diagnosis.isQualitySufficient === false) {
      return res.status(400).json({
        error: 'image_quality_low',
        message:
          diagnosis.qualityMessage ||
          'The photo is too blurry, too dark, or does not clearly show a leaf. Please retake the photo and try again.',
      });
    }

    // Not a plant at all
    if (diagnosis.isPlant === false) {
      return res.status(400).json({
        error: 'not_a_plant',
        message:
          'The uploaded image does not appear to contain a plant. Please upload a clear photo of a crop leaf, vegetable, or flower.',
      });
    }

    let weather;
    try {
      weather = await callWeatherAPI(latitude, longitude);
    } catch (err) {
      console.error('Weather API error:', err);
      return res.status(502).json({
        error: 'weather_api_error',
        message: err.message || 'Failed to fetch weather forecast. Please try again.',
      });
    }

    let advisory;
    try {
      // Ensure crop property is populated for advisory generation
      diagnosis.crop = diagnosis.detectedCrop || 'Tomato';
      advisory = await generateAdvisory(diagnosis, weather);
    } catch (err) {
      console.error('Advisory API error:', err);
      return res.status(502).json({
        error: 'advisory_api_error',
        message: err.message || 'Failed to generate treatment advice. Please try again.',
      });
    }

    const cropRisk = ['low', 'medium', 'high'].includes(diagnosis.severityLevel)
      ? diagnosis.severityLevel
      : 'low';

    const weatherRisk = ['low', 'medium', 'high'].includes(advisory.weatherRisk)
      ? advisory.weatherRisk
      : 'medium';

    res.json({
      diagnosis: {
        detectedCrop: diagnosis.detectedCrop || diagnosis.plantType || 'Unknown',
        plantType: diagnosis.plantType || diagnosis.detectedCrop || 'Unknown',
        category: diagnosis.category || 'Crop',
        name: diagnosis.diseaseName,
        confidence: diagnosis.confidencePercent / 100,
        confidencePercent: diagnosis.confidencePercent,
        description: diagnosis.description,
        reasoning: diagnosis.reasoning,
        severityLevel: diagnosis.severityLevel,
        healthStatus: diagnosis.healthStatus || 'uncertain',
        notes: diagnosis.notes || '',
      },
      risks: {
        cropRisk,
        weatherRisk,
        weatherRiskReason: advisory.weatherRiskReason || '',
      },
      treatmentStages: advisory.treatmentStages,
      treatmentSteps: advisory.treatmentSteps,
      weatherWindow: {
        safeWindow: advisory.safeActionWindow,
        reasoning: advisory.safetyNote,
      },
      weather: {
        current: weather.current,
        dailySummary: weather.dailySummary,
        forecast: weather.forecast,
      },
    });
  } catch (err) {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({
        error: 'upload_error',
        message: err.code === 'LIMIT_FILE_SIZE'
          ? 'Image is too large. Maximum size is 10 MB.'
          : err.message,
      });
    }

    if (err.message?.includes('Invalid file type')) {
      return res.status(400).json({
        error: 'invalid_file_type',
        message: err.message,
      });
    }

    console.error('Diagnose error:', err);
    res.status(500).json({
      error: 'server_error',
      message: 'Something went wrong while analyzing your crop. Please try again.',
    });
  }
});

app.listen(PORT, () => {
  console.log(`Crop Advisor API running on http://localhost:${PORT}`);
});
