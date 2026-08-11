require('dotenv').config();

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const { callVisionAPI } = require('./services/vision');
const { callWeatherAPI } = require('./services/weather');
const { generateAdvisory } = require('./services/advisory');

const app = express();
const PORT = process.env.PORT || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

const ALLOWED_CROPS = ['Tomato', 'Cotton', 'Paddy', 'Chilli', 'Groundnut'];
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

app.post('/api/diagnose', upload.single('image'), async (req, res) => {
  try {
    const { lat, lng, crop } = req.body;

    if (!req.file) {
      return res.status(400).json({
        error: 'missing_photo',
        message: 'Please upload a photo of the affected crop leaf.',
      });
    }

    if (!crop || !ALLOWED_CROPS.includes(crop)) {
      return res.status(400).json({
        error: 'invalid_crop',
        message: `Crop is required. Choose one of: ${ALLOWED_CROPS.join(', ')}.`,
      });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      return res.status(400).json({
        error: 'invalid_location',
        message: 'Valid latitude and longitude are required.',
      });
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        error: 'invalid_location',
        message: 'Latitude must be between -90 and 90, longitude between -180 and 180.',
      });
    }

    let diagnosis;
    try {
      diagnosis = await callVisionAPI(req.file, crop);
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
        name: diagnosis.diseaseName,
        confidence: diagnosis.confidencePercent / 100,
        confidencePercent: diagnosis.confidencePercent,
        description: diagnosis.description,
        reasoning: diagnosis.reasoning,
        severityLevel: diagnosis.severityLevel,
      },
      risks: {
        cropRisk,
        weatherRisk,
        weatherRiskReason: advisory.weatherRiskReason || '',
      },
      treatmentSteps: advisory.treatmentSteps,
      weatherWindow: {
        safeWindow: advisory.safeActionWindow,
        reasoning: advisory.safetyNote,
      },
      weather: {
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
