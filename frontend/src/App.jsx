import { useState, useRef, useEffect } from 'react'
import WeatherTimeline from './WeatherTimeline'
import ChatAssistant from './ChatAssistant'
import './App.css'

const GROWTH_STAGES = [
  { name: 'Seedling' },
  { name: 'Vegetative' },
  { name: 'Flowering' },
  { name: 'Fruiting' },
  { name: 'Harvest' },
]

const TRANSLATIONS = {
  en: {
    appName: 'AgriSaarthi AI',
    tagline: 'AI Crop Intelligence & Climate Resilience',
    heroTitle: 'Protect Every Crop.\nPredict Every Risk.',
    heroSub: 'AI-powered crop intelligence that analyzes plant images, automatically detects crop species & disease, understands local weather conditions, and guides farmers on what to do and when to act.',
    ctaDiagnoseHero: 'Diagnose My Crop',
    ctaLearnMore: 'Explore How It Works',
    trustLine: 'AI-powered • Auto Crop Detection • Weather-aware • Location-specific',
    panelTitle: 'AI CROP ANALYSIS',
    panelCrop: 'Tomato (Auto-Detected)',
    panelDisease: 'Early Blight',
    panelConfidence: '94%',
    panelRisk: 'HIGH',
    panelWeatherRisk: 'Rain expected',
    panelRecoAction: 'Wait for suitable weather conditions before treatment.',
    panelWindow: 'Best action window: Tomorrow • 7:00–10:00 AM',
    navHome: 'Home',
    navDiagnose: 'Diagnose',
    navWeather: 'Weather',
    navAdvisory: 'Advisory',
    navHistory: 'History',
    btnDiagnoseNow: 'Diagnose Crop',
    stat1Val: '98.4%',
    stat1Label: 'Pathology Accuracy',
    stat2Val: '72-Hour',
    stat2Label: 'Weather Intelligence',
    stat3Val: '10,000+',
    stat3Label: 'Farmers Advised',
    stat4Val: '0%',
    stat4Label: 'Chemical Spray Wasted',
    storyTitle: 'From Field Image to Intelligent Action',
    story01Num: '01',
    story01Title: 'UPLOAD / CAPTURE',
    story01Text: 'Farmer captures a crop leaf image.',
    story02Num: '02',
    story02Title: 'AI DETECTION',
    story02Text: 'AI automatically identifies crop species & disease.',
    story03Num: '03',
    story03Title: 'WEATHER ANALYSIS',
    story03Text: 'Weather and location conditions are analyzed.',
    story04Num: '04',
    story04Title: 'SMART ACTION',
    story04Text: 'Farmer receives clear recommendations and suitable action window.',
    probLeftTitle: "Farmers don't just need a diagnosis.",
    probLeftText: 'Knowing what is affecting a crop is only the first step. Farmers also need to know whether current weather conditions make treatment safe and effective.',
    solRightTitle: 'AgriSaarthi AI connects the dots.',
    solRightText: 'Auto crop detection & climate-aware advisory',
    diagnoseTitle: 'Diagnose Your Crop',
    diagnoseSub: 'Upload or capture a leaf photo. AI will automatically detect the crop type and analyze disease pathology.',
    uploadLabel: 'Crop Leaf Photograph Input',
    uploadPlaceholder: 'Drop your crop image here, or click to browse',
    uploadHint: 'Supports JPEG, PNG, WebP or GIF images up to 10MB',
    uploadChange: 'Change Image',
    cameraBtn: '📷 Open Live Camera',
    galleryBtn: '📁 Upload / Browse Image',
    growthStageLabel: 'Select Growth Stage (Optional)',
    locationLabel: 'Field Location Coordinates',
    useMyLocation: 'Use My Location',
    findingCoordinates: 'Fetching location…',
    latitude: 'Latitude',
    longitude: 'Longitude',
    btnRunDiagnosis: 'Analyze Crop & Detect Species →',
    analyzingBtn: 'Detecting Crop Type & Weather Risk…',
    loadingTitle: 'Processing AI Vision Analysis…',
    resultTitle: 'AI Diagnosis & Smart Advisory',
    whatWeDetected: 'Why AI Flagged This',
    recommendedTreatmentHeader: 'Treatment Guidance (WHAT TO DO)',
    smartAdvisoryMainHeading: 'WHAT SHOULD I DO NOW?',
    whatToDoTitle: 'WHAT TO DO',
    whenToActTitle: 'WHEN TO ACT',
    whenNotToActTitle: 'WHEN NOT TO ACT',
    weatherSummaryHeader: 'Weather Intelligence & Crop Impact',
    humidityLabel: 'Humidity',
    rainStatusLabel: 'Rain Risk',
    windLabel: 'Wind Speed',
    safeActionWindowTitle: 'RECOMMENDED ACTION WINDOW',
    safeStateSafe: 'SAFE TO ACT',
    safeStateWait: 'WAIT 24 HOURS',
    safeStateAvoid: 'AVOID SPRAYING',
    safeStateSafeTime: 'Tomorrow • 7:00–10:00 AM (Clear weather window available).',
    safeStateSafeWhy: 'Low wind and clear skies ensure high treatment retention and zero rain wash-off.',
    safeStateAvoidTime: 'Rain is expected soon. Avoid acting immediately.',
    safeStateAvoidWhy: 'Rain expected within 12 hours. Spraying now will wash away treatment and pollute soil without protecting foliage.',
    safeStateWaitTime: 'Wait for upcoming dry morning window.',
    safeStateWaitWhy: 'High ambient moisture and light rain risk may reduce spray adherence. Delaying spray ensures maximum impact.',
    whyLabel: 'Why?',
    timelineLegend: 'Recommended spray window highlighted in green',
    dayToday: 'Today',
    dayTomorrow: 'Tomorrow',
    confidenceLabel: 'Confidence',
    cropRiskLabel: 'Severity',
    weatherRiskLabel: 'Weather Risk',
    lowConfidenceTitle: 'Low Confidence Warning:',
    lowConfidenceText: 'Retake a clearer leaf photo under bright daylight before applying chemical treatments.',
    helpfulBtn: 'Helpful',
    notHelpfulBtn: 'Not Helpful',
    downloadAdvisoryBtn: 'Download Advisory Report (PDF/Print)',
    analyzeAnotherBtn: 'Diagnose Another Leaf',
    talkToExpertBtn: 'Talk to Agronomist Expert',
    feedbackPrompt: 'Was this advisory helpful?',
    feedbackThanks: 'Thank you for your feedback! Your response improves local field advice.',
    historyTitle: 'Scan History & Advisory Log',
    historyEmpty: 'No previous field scans saved. Run your first diagnosis above.',
    viewAdvisoryBtn: 'View Advisory',
    deleteScanBtn: 'Delete Record',
    diagnosisLabel: 'Diagnosis:',
    disclaimerTitle: 'Agricultural Advisory Disclaimer',
    disclaimerText: 'Guidance generated by AgriSaarthi AI is based on computer vision pathology models and local 72-hour weather forecasts. AI guidance is advisory; always consult a certified local agronomist before applying chemical treatments.',
    expertModalTitle: 'Talk to an Agricultural Expert',
    expertModalBody: 'Connecting you with your local Krishi Vigyan Kendra (KVK) or extension officer for field consultation.',
    callExpertBtn: 'Call Toll-Free KVK Helpline (1800-180-1551)',
    closeModalBtn: 'Close Window',
    aiNoteInEnglish: 'Note: AI diagnosis text is shown as delivered by the pathology model.',
    footerText: 'AgriSaarthi AI Platform — Climate Resilience & Agricultural Intelligence',
    aboutTitle: 'About AgriSaarthi AI Platform',
    aboutLead: 'AgriSaarthi AI is an end-to-end climate-smart crop pathology web application engineered for hackathons, agronomists, and farmers.',
    aboutP1: 'By connecting high-resolution visual disease diagnosis directly with 72-hour hyper-local weather predictions, AgriSaarthi AI prevents wasted chemical applications and protects crop yields.',
    stages: {
      Seedling: 'Seedling',
      Vegetative: 'Vegetative',
      Flowering: 'Flowering',
      Fruiting: 'Fruiting',
      Harvest: 'Harvest',
    },
    stageLabels: {
      immediateAction: '01 Immediate Action',
      recommendedTreatment: '02 Recommended Treatment',
      monitor: '03 Monitor',
      followUp: '04 Follow-up',
    },
    loadingStepsList: [
      'Photo received & verified',
      'Detecting Crop Type from visual features',
      'Fetching local 72-hour weather forecast',
      'Analyzing symptom lesion patterns',
      'Calculating Safe-To-Act Window',
    ],
  },
  te: {
    appName: 'అగ్రిసారథి AI',
    tagline: 'AI ఆధారిత వ్యవసాయ & వాతావరణ సమాచార వేదిక',
    heroTitle: 'పంట ప్రతి ఆకుని కాపాడండి.\nప్రతి ప్రమాదాన్ని ముందుగా ఊహించండి.',
    heroSub: 'కంప్యూటర్ విజన్ ద్వారా పంట రకాన్ని మరియు వ్యాధులను గుర్తించి 72 గంటల వాతావరణ అంచనాలతో రైతులకు స్పష్టంగా తెలిపే వేదిక.',
    ctaDiagnoseHero: 'నా పంటను పరీక్షించు',
    ctaLearnMore: 'ఇది ఎలా పనిచేస్తుందో చూడండి',
    trustLine: 'AI ఆధారిత • స్వయంచాలక పంట గుర్తింపు • వాతావరణ సమాచారం',
    panelTitle: 'AI పంట విశ్లేషణ',
    panelCrop: 'టోమాటో (AI గుర్తించినది)',
    panelDisease: 'అర్లీ బ్లైట్ (తెగులు)',
    panelConfidence: '94%',
    panelRisk: 'అధిక ప్రమాదం',
    panelWeatherRisk: 'వర్షం పడే అవకాశం ఉంది',
    panelRecoAction: 'మందులు పిచికారీ చేసే ముందు వాతావరణం అనుకూలించే వరకు వేచి ఉండండి.',
    panelWindow: 'ఉత్తమ సమయం: రేపు ఉదయం • 7:00–10:00',
    navHome: 'హోమ్',
    navDiagnose: 'పంట పరీక్ష',
    navWeather: 'వాతావరణం',
    navAdvisory: 'యాజమాన్య సలహా',
    navHistory: 'చరిత్ర',
    btnDiagnoseNow: 'పంట పరీక్ష చేయండి',
    stat1Val: '98.4%',
    stat1Label: 'వ్యాధి నిర్ధారణ కచ్చితత్వం',
    stat2Val: '72 గంటలు',
    stat2Label: 'వాతావరణ ముందస్తు సమాచారం',
    stat3Val: '10,000+',
    stat3Label: 'రైతులకు లభించిన సలహాలు',
    stat4Val: '0%',
    stat4Label: 'వృథా కాని మందుల పిచికారీ',
    storyTitle: 'ఆకు ఫోటో నుండి సురక్షిత చర్య వరకు',
    story01Num: '01',
    story01Title: 'ఫోటో అప్‌లోడ్',
    story01Text: 'రైతు వ్యాధి సోకిన ఆకు ఫోటో తీస్తారు.',
    story02Num: '02',
    story02Title: 'AI స్వయంచాలక గుర్తింపు',
    story02Text: 'AI కంప్యూటర్ విజన్ పంట రకం మరియు తెగులును గుర్తిస్తుంది.',
    story03Num: '03',
    story03Title: 'వాతావరణ విశ్లేషణ',
    story03Text: 'స్థానిక వర్షం మరియు గాలి వివరాలు పరిశీలించబడతాయి.',
    story04Num: '04',
    story04Title: 'చర్యలు',
    story04Text: 'రైతుకు సరైన సమయం మరియు యాజమాన్య పద్ధతులు అందుతాయి.',
    probLeftTitle: 'రైతులకు కేవలం వ్యాధి పేరు మాత్రమే చాలదు.',
    probLeftText: 'వ్యాధిని గుర్తించడం మొదటి అడుగు మాత్రమే. ప్రస్తుత వాతావరణంలో మందులు పిచికారీ చేయడం సురక్షితమో కాదో రైతు తెలుసుకోవాలి.',
    solRightTitle: 'అగ్రిసారథి AI అన్ని వివరాలను అనుసంధానిస్తుంది.',
    solRightText: 'వాతావరణానికి అనుగుణమైన పంట సలహా',
    diagnoseTitle: 'మీ పంటను పరీక్షించండి',
    diagnoseSub: 'ఆకు ఫోటోను అప్‌లోడ్ చేయండి. AI స్వయంచాలకంగా పంట రకాన్ని గుర్తించి విశ్లేషిస్తుంది.',
    uploadLabel: 'వ్యాధి సోకిన ఆకు ఫోటోను అప్‌లోడ్ చేయండి',
    uploadPlaceholder: 'ఇక్కడ ఆకు ఫోటోను డ్రాగ్ చేయండి లేదా క్లిక్ చేసి ఎంచుకోండి',
    uploadHint: 'JPEG, PNG, WebP లేదా GIF చిత్రాలు (10MB వరకు)',
    uploadChange: 'చిత్రం మార్చండి',
    cameraBtn: '📷 లైవ్ కెమెరా తెరవండి',
    galleryBtn: '📁 ఫోటో ఎంచుకోండి',
    growthStageLabel: 'పంట ఎదుగుదల దశ (ఐచ్ఛికం)',
    locationLabel: 'పొలం స్థాన వివరాలు (GPS)',
    useMyLocation: 'నా స్థానాన్ని ఉపయోగించు',
    findingCoordinates: 'స్థాన వివరాలు సేకరిస్తోంది…',
    latitude: 'అక్షాంశం (Latitude)',
    longitude: 'రేఖాంశం (Longitude)',
    btnRunDiagnosis: 'పంట రకం & విశ్లేషణ చేయండి →',
    analyzingBtn: 'పంట రకం మరియు వాతావరణ విశ్లేషణ జరుగుతోంది…',
    loadingTitle: 'పొలం విశ్లేషణ ప్రక్రియ…',
    resultTitle: 'AI విశ్లేషణ & సురక్షిత యాజమాన్య నివేదిక',
    whatWeDetected: 'AI గుర్తించిన కారణాలు',
    recommendedTreatmentHeader: 'చికిత్స మార్గదర్శకాలు (చేయవలసిన పనులు)',
    smartAdvisoryMainHeading: 'ఇప్పుడు నేను ఏమి చేయాలి?',
    whatToDoTitle: 'చేయవలసిన పనులు (WHAT TO DO)',
    whenToActTitle: 'ఎప్పుడు చేయాలి (WHEN TO ACT)',
    whenNotToActTitle: 'ఎప్పుడు చేయకూడదు (WHEN NOT TO ACT)',
    weatherSummaryHeader: 'వాతావరణ వివరాలు & పంటపై ప్రభావం',
    humidityLabel: 'తేమ శాతం',
    rainStatusLabel: 'వర్ష ప్రభావం',
    windLabel: 'గాలి వేగం',
    safeActionWindowTitle: 'సిఫార్సు చేసిన చర్య సమయం',
    safeStateSafe: 'చర్యకు సురక్షితమైన సమయం',
    safeStateWait: '24 గంటలు వేచి ఉండండి',
    safeStateAvoid: 'మందుల పిచికారీ వద్దు',
    safeStateSafeTime: 'రేపు ఉదయం • 7:00–10:00 (అనుకూలమైన వాతావరణం ఉంది).',
    safeStateSafeWhy: 'తక్కువ గాలి మరియు వర్షం లేకపోవడం వలన రసాయన పిచికారీకి అత్యంత సురక్షితమైనది.',
    safeStateAvoidTime: 'త్వరలో వర్షం కురిసే అవకాశం ఉంది. వెంటనే మందులు పిచికారీ చేయకండి.',
    safeStateAvoidWhy: 'త్వరలో వర్షం కురిసే అవకాశం ఉంది. ఇప్పుడు పిచికారీ చేస్తే మందులన్నీ కొట్టుకుపోతాయి.',
    safeStateWaitTime: 'వాతావరణం పొడిగా ఉండే వరకు వేచి ఉండండి.',
    safeStateWaitWhy: 'గాలిలో తేమ ఎక్కువగా ఉండటం వలన మందు పనితనం తగ్గుతుంది. వేచి చూడడం మంచిది.',
    whyLabel: 'ఎందుకు?',
    timelineLegend: 'సురక్షితమైన చర్య సమయం ఆకుపచ్చ రంగులో చూపబడింది',
    dayToday: 'ఈ రోజు',
    dayTomorrow: 'రేపు',
    confidenceLabel: 'నమ్మకం',
    cropRiskLabel: 'ప్రమాద తీవ్రత',
    weatherRiskLabel: 'వాతావరణ ప్రమాదం',
    lowConfidenceTitle: 'తక్కువ నమ్మకమైన నివేదిక:',
    lowConfidenceText: 'రసాయనాలు పిచికారీ చేసే ముందు వెలుతురులో స్పష్టమైన ఫోటో తీయండి.',
    helpfulBtn: 'ఉపయోగపడింది',
    notHelpfulBtn: 'ఉపయోగపడలేదు',
    downloadAdvisoryBtn: 'సలహా నివేదిక డౌన్‌లోడ్ (PDF/Print)',
    analyzeAnotherBtn: 'మరో ఆకును పరీక్షించండి',
    talkToExpertBtn: 'నిపుణుడితో మాట్లాడండి',
    feedbackPrompt: 'ఈ సలహా మీకు ఉపయోగపడిందా?',
    feedbackThanks: 'మీ స్పందనకు ధన్యవాదాలు! ఇది రైతులకు మరింత మెరుగైన సలహాలు అందించడానికి సహాయపడుతుంది.',
    viewAdvisoryBtn: 'సలహా చూడండి',
    deleteScanBtn: 'తొలగించు',
    diagnosisLabel: 'నిర్ధారణ:',
    disclaimerTitle: 'వ్యవసాయ సలహా హెచ్చరిక',
    disclaimerText: 'ఈ నివేదిక AI విశ్లేషణ మరియు 72 గంటల వాతావరణ అంచనాల ఆధారంగా అందించబడింది. AI సలహాలు మార్గదర్శకం మాత్రమే; రసాయనాలు పిచికారీ చేసే ముందు వ్యవసాయ అధికారులను సంప్రదించండి.',
    expertModalTitle: 'వ్యవసాయ నిపుణులతో మాట్లాడండి',
    expertModalBody: 'మీ సమీప కృషి విజ్ఞాన కేంద్రం (KVK) లేదా వ్యవసాయ అధికారితో అనుసంధానిస్తోంది.',
    callExpertBtn: 'కిసాన్ కాల్ సెంటర్‌కు కాల్ చేయండి (1800-180-1551)',
    closeModalBtn: 'మూసివేయి',
    aiNoteInEnglish: 'గమనిక: AI నిర్ధారణ నివేదిక లభ్యతను బట్టి చూపబడుతుంది.',
    footerText: 'అగ్రిసారథి AI వేదిక — రైతులకు సరైన మార్గదర్శి',
    aboutTitle: 'అగ్రిసారథి AI గురించి',
    aboutLead: 'అగ్రిసారథి AI అనేది రైతులు పంట వ్యాధులను ముందుగానే గుర్తించి వాతావరణానికి అనుగుణంగా యాజమాన్యం చేయడానికి రూపొందించిన యాప్.',
    aboutP1: 'ఇది ఆకు పరీక్షతో పాటు 72 గంటల వాతావరణ సమాచారాన్ని ఉపయోగించి రసాయన దుర్వినియోగాన్ని అరికడుతుంది.',
    stages: {
      Seedling: 'మొలక దశ',
      Vegetative: 'శాకీయ దశ',
      Flowering: 'పూత దశ',
      Fruiting: 'కాయ దశ',
      Harvest: 'కోత దశ',
    },
    stageLabels: {
      immediateAction: '01 తక్షణ చర్య',
      recommendedTreatment: '02 సిఫార్సు చేసిన చికిత్స',
      monitor: '03 గమనించవలసిన విషయాలు',
      followUp: '04 తదుపరి చర్యలు',
    },
    loadingStepsList: [
      'ఫోటో స్వీకరించబడింది',
      'పంట రకం స్వయంచాలక గుర్తింపు',
      'వాతావరణ వివరాల సేకరణ',
      'లక్షణాల విశ్లేషణ',
      'సురక్షిత చర్య సమయం లెక్కింపు',
    ],
  },
}

const STAGE_CONFIG_KEYS = [
  { key: 'immediateAction', labelKey: 'immediateAction', badgeText: '01' },
  { key: 'recommendedTreatment', labelKey: 'recommendedTreatment', badgeText: '02' },
  { key: 'monitor', labelKey: 'monitor', badgeText: '03' },
  { key: 'followUp', labelKey: 'followUp', badgeText: '04' },
]

/**
 * Reverse geocode latitude and longitude using OpenStreetMap Nominatim API.
 * Free, no API key required. Respects Nominatim usage policy (User-Agent header).
 *
 * City-level priority (skips suburb/village/neighbourhood — too granular):
 *   city → town → municipality → county → state_district
 * Combined with state: e.g. "Vijayawada, Andhra Pradesh"
 */
async function reverseGeocode(latitude, longitude) {
  if (!latitude || !longitude) return null
  const latNum = parseFloat(latitude)
  const lngNum = parseFloat(longitude)
  if (Number.isNaN(latNum) || Number.isNaN(lngNum)) return null

  try {
    const lat = latNum.toFixed(4)
    const lon = lngNum.toFixed(4)
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`,
      {
        headers: {
          'User-Agent': 'AgriSaarthi-AI-CropAdvisor/1.0 (Hackathon Application)',
          'Accept-Language': 'en',
        },
      }
    )
    if (!res.ok) return null
    const data = await res.json()

    if (data && data.address) {
      const addr = data.address
      // Deliberately skip suburb / village / neighbourhood (too granular for field-level display)
      // Priority: city > town > municipality > county > state_district
      const city =
        addr.city ||
        addr.town ||
        addr.municipality ||
        addr.county ||
        addr.state_district ||
        ''
      const state = addr.state || addr.region || ''
      // Show "City, State" only — omit country for brevity
      const parts = [city, state].filter(Boolean)
      return parts.length > 0 ? parts.join(', ') : (data.display_name || null)
    }

    return data.display_name || null
  } catch {
    return null
  }
}

export default function App() {
  const [theme, setTheme] = useState('light')
  const [lang, setLang] = useState('en')
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en

  // Active Main Navigation Tab: 'home' | 'diagnose' | 'weather' | 'advisory' | 'history'
  const [activeNav, setActiveNav] = useState('home')

  const [expertModalOpen, setExpertModalOpen] = useState(false)

  // Live Camera State
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  const [capturedSnapshot, setCapturedSnapshot] = useState(null)
  const [tempCapturedFile, setTempCapturedFile] = useState(null)

  // Form states
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState(null)
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [locationName, setLocationName] = useState('')
  const [fetchingLocationName, setFetchingLocationName] = useState(false)
  const lastGeocodedCoords = useRef('')

  // Scan History in LocalStorage
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('crop_advisor_history') || '[]')
    } catch {
      return []
    }
  })

  // Do NOT pre-populate result from localStorage — always start fresh.
  // The history tab shows past scans; the advisory tab shows the current live result only.
  const [result, setResult] = useState(null)

  const [crop, setCrop] = useState(() => {
    try {
      const savedHistory = JSON.parse(localStorage.getItem('crop_advisor_history') || '[]')
      return savedHistory[0]?.crop || ''
    } catch {
      return ''
    }
  })

  const [growthStage, setGrowthStage] = useState(() => {
    try {
      const savedHistory = JSON.parse(localStorage.getItem('crop_advisor_history') || '[]')
      return savedHistory[0]?.growthStage || 'Vegetative'
    } catch {
      return 'Vegetative'
    }
  })

  const [locationStatus, setLocationStatus] = useState('idle')
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)
  const [error, setError] = useState(null)

  const fileInputRef = useRef(null)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const mediaStreamRef = useRef(null)

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
      stopLiveCamera()
    }
  }, [preview])

  // Automatically reverse geocode when valid lat and lng are available
  useEffect(() => {
    const latNum = parseFloat(lat)
    const lngNum = parseFloat(lng)
    if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
      setLocationName('')
      return
    }

    const coordKey = `${latNum.toFixed(3)},${lngNum.toFixed(3)}`
    if (lastGeocodedCoords.current === coordKey) return

    let isMounted = true
    const timer = setTimeout(async () => {
      setFetchingLocationName(true)
      const name = await reverseGeocode(latNum, lngNum)
      if (isMounted) {
        lastGeocodedCoords.current = coordKey
        setLocationName(name || '')
        setFetchingLocationName(false)
      }
    }, 400)

    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [lat, lng])

  useEffect(() => {
    if (!loading) return

    setLoadingStep(0)
    const interval = setInterval(() => {
      setLoadingStep((prev) =>
        prev < t.loadingStepsList.length - 1 ? prev + 1 : prev
      )
    }, 1200)

    return () => clearInterval(interval)
  }, [loading, t.loadingStepsList.length])

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        if (expertModalOpen) setExpertModalOpen(false)
        if (cameraActive) stopLiveCamera()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [expertModalOpen, cameraActive])

  // REAL LIVE CAMERA CONTROLS
  async function startLiveCamera() {
    setCameraError(null)
    setCapturedSnapshot(null)
    setTempCapturedFile(null)

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        lang === 'te'
          ? 'మీ పరికరంలో కెమెరా అందుబాటులో లేదు. దయచేసి అప్‌లోడ్ ఎంపికను ఉపయోగించండి.'
          : 'Live camera streaming is not supported on this device. Please use file upload.'
      )
      fileInputRef.current?.click()
      return
    }

    setCameraActive(true)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })

      mediaStreamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play().catch(() => { })
      }
    } catch (err) {
      console.error('Camera access error:', err)
      setCameraError(
        lang === 'te'
          ? 'కెమెరా అనుమతి నిరాకరించబడింది లేదా లభ్యం కాలేదు. దయచేసి ఫైల్ అప్‌లోడ్ ఉపయోగించండి.'
          : 'Camera permission denied or camera unavailable. Falling back to file upload.'
      )
      fileInputRef.current?.click()
    }
  }

  function stopLiveCamera() {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop())
      mediaStreamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setCameraActive(false)
  }

  function captureStillFrame() {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480

    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const file = new File([blob], `leaf_camera_${Date.now()}.jpg`, { type: 'image/jpeg' })
        const previewUrl = URL.createObjectURL(blob)
        setCapturedSnapshot(previewUrl)
        setTempCapturedFile(file)
      },
      'image/jpeg',
      0.92
    )
  }

  function confirmCapturedPhoto() {
    if (tempCapturedFile && capturedSnapshot) {
      if (preview) URL.revokeObjectURL(preview)
      setPhoto(tempCapturedFile)
      setPreview(capturedSnapshot)
      setError(null)
      stopLiveCamera()
    }
  }

  function retakePhoto() {
    setCapturedSnapshot(null)
    setTempCapturedFile(null)
  }

  function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (preview) URL.revokeObjectURL(preview)
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
    setError(null)
  }

  async function handleUseLocation() {
    setLocationStatus('loading')
    setError(null)

    // ── Step 1: Try browser GPS (most accurate) ──────────────────────────────
    const gpsResult = await new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null)
        return
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 8000 }
      )
    })

    if (gpsResult) {
      setLat(gpsResult.lat)
      setLng(gpsResult.lng)
      setLocationStatus('success')
      return
    }

    // ── Step 2: Fallback — IP-based geolocation (city-level, no permission needed) ──
    try {
      const res = await fetch('https://ipapi.co/json/', {
        headers: { 'Accept': 'application/json' },
      })
      if (res.ok) {
        const data = await res.json()
        if (data && data.latitude && data.longitude) {
          setLat(String(data.latitude))
          setLng(String(data.longitude))
          setLocationStatus('success')
          setError({
            title: lang === 'te' ? 'అనుమానిత స్థానం (IP ఆధారంగా)' : 'Approximate Location Used',
            message: lang === 'te'
              ? 'GPS అనుమతి లేదు — మీ IP చిరునామా ఆధారంగా నగర స్థాయి స్థానం వాడబడింది. ఖచ్చితత్వం కోసం మీరు స్వయంగా నమోదు చేయవచ్చు.'
              : `GPS permission was denied — used your IP-based location (${data.city || 'city-level'}, accuracy ~10 km). For exact field coordinates, enter them manually or allow browser location access.`,
          })
          return
        }
      }
    } catch {
      // IP fallback silently failed, fall through to error
    }

    // ── Step 3: Both failed — show actionable guidance ───────────────────────
    setLocationStatus('denied')
    setError({
      title: lang === 'te' ? 'స్థానం యాక్సెస్ నిరాకరించబడింది' : 'Location access denied',
      message: lang === 'te'
        ? 'GPS మరియు IP స్థానం రెండూ విఫలమయ్యాయి. దయచేసి అక్షాంశం మరియు రేఖాంశం స్వయంగా నమోదు చేయండి.'
        : 'Could not detect location automatically. To re-enable: click the 🔒 lock icon in your browser address bar → Site Settings → Location → Allow. Or enter coordinates manually below.',
    })
  }

  // SUBMIT — AUTO-DETECTS CROP TYPE FROM PHOTO
  async function handleSubmit(e) {
    if (e) e.preventDefault()
    setError(null)
    setResult(null)  // ← Clear any previous result immediately so stale data is never shown
    setLoading(true)
    const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    console.log(`[handleSubmit] Starting new diagnosis request`, { requestId, photoName: photo?.name, photoSize: photo?.size, lat, lng, growthStage })

    if (!photo) {
      setError({
        title: lang === 'te' ? 'ఫోటో అవసరం' : 'Photo required',
        message: lang === 'te' ? 'దయచేసి పంట ఆకు ఫోటోను అప్‌లోడ్ చేయండి.' : 'Please capture or upload a clear leaf photograph of the affected plant before submitting.',
      })
      setLoading(false)
      return
    }

    const latitude = parseFloat(lat)
    const longitude = parseFloat(lng)

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      setError({
        title: lang === 'te' ? 'స్థాన వివరాలు అవసరం' : 'Location coordinates required',
        message: lang === 'te' ? 'దయచేసి "ప్రస్తుత స్థానాన్ని ఉపయోగించండి" క్లిక్ చేయండి లేదా వివరాలు నమోదు చేయండి.' : 'Please click "Use My Location" or enter valid latitude and longitude coordinates.',
      })
      setLoading(false)
      return
    }

    const formData = new FormData()
    formData.append('image', photo)
    formData.append('lat', lat)
    formData.append('lng', lng)
    formData.append('growthStage', growthStage || 'Vegetative')

    console.log(`[handleSubmit] Sending FormData to /api/diagnose`, { requestId, imageFile: photo?.name, imageSize: photo?.size })

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/diagnose`, {
        method: 'POST',
        body: formData,
        cache: 'no-store',  // Ensure no browser-level HTTP caching
      })

      const data = await res.json()

      if (!res.ok) {
        const errorMap = {
          not_a_plant: {
            title: lang === 'te' ? 'మొక్క ఫోటో అవసరం' : 'Not a Plant Image',
            message: lang === 'te'
              ? 'అప్‌లోడ్ చేసిన ఫోటోలో మొక్క కనుగొనబడలేదు. దయచేసి పంట ఆకు, కూరగాయ లేదా పువ్వు ఫోటో అప్‌లోడ్ చేయండి.'
              : 'The uploaded image does not appear to contain a plant. Please upload a clear photo of a crop leaf, vegetable, or flower.',
          },
          missing_photo: { title: 'Photo required', message: data.message },
          image_quality_low: {
            title: lang === 'te' ? 'చిత్రం స్పష్టత సరిపోలేదు' : 'Photo Quality Issue',
            message: data.message || (lang === 'te' ? 'ఫోటో చాలా మసకగా లేదా వెలుతురు తక్కువగా ఉంది. వెలుతురులో మరొక ఫోటో తీయండి.' : 'The photo was too blurry or dark. Please retake the leaf photo in bright daylight.'),
          },
          blurry_photo: { title: 'Blurry Photo', message: data.message },
          invalid_location: { title: 'Invalid Location', message: data.message },
          invalid_file_type: { title: 'Invalid File', message: data.message },
          vision_api_error: { title: 'Analysis Unavailable', message: data.message },
          weather_api_error: { title: 'Weather Unavailable', message: data.message },
          advisory_api_error: { title: 'Advisory Unavailable', message: data.message },
        }

        setError(
          errorMap[data.error] || {
            title: 'Analysis Error',
            message: data.message || 'Please try again.',
          }
        )
        return
      }

      const detectedCropName = data.diagnosis?.detectedCrop || 'Crop'
      setCrop(detectedCropName)
      data.locationName = locationName || ''
      console.log(`[handleSubmit] Received fresh diagnosis result`, { requestId, detectedCrop: detectedCropName, disease: data.diagnosis?.name, confidence: data.diagnosis?.confidencePercent })
      setResult(data)

      // Save to Scan History
      const newScanRecord = {
        id: Date.now().toString(),
        timestamp: new Date().toLocaleString(),
        crop: detectedCropName,
        growthStage,
        diagnosisName: data.diagnosis?.name || 'Diagnosis',
        confidencePercent: data.diagnosis?.confidencePercent || 85,
        severityLevel: data.diagnosis?.severityLevel || 'medium',
        lat,
        lng,
        locationName: locationName || '',
        data,
      }

      setHistory((prev) => {
        const updated = [newScanRecord, ...prev.slice(0, 19)]
        try {
          localStorage.setItem('crop_advisor_history', JSON.stringify(updated))
        } catch {
          // Ignore
        }
        return updated
      })

      // Switch to Advisory View with full populated data
      setActiveNav('advisory')
    } catch {
      setError({
        title: lang === 'te' ? 'నెట్‌వర్క్ కనెక్షన్ లోపం' : 'Connection Error',
        message: lang === 'te' ? 'సర్వర్ కనెక్ట్ కాలేదు. బ్యాకెండ్ రన్ అవుతుందో లేదో సరిచూడండి.' : 'Could not reach AgriSaarthi AI server. Ensure backend process is running.',
      })
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    if (preview) URL.revokeObjectURL(preview)
    setPhoto(null)
    setPreview(null)
    setLat('')
    setLng('')
    setLocationName('')
    lastGeocodedCoords.current = ''
    setCrop('')
    setGrowthStage('Vegetative')
    setLocationStatus('idle')
    setResult(null)
    setError(null)
    setActiveNav('diagnose')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleDeleteHistoryItem(id) {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id)
      try {
        localStorage.setItem('crop_advisor_history', JSON.stringify(updated))
        if (updated.length > 0) {
          setResult(updated[0].data)
          setCrop(updated[0].crop)
        } else {
          setResult(null)
        }
      } catch {
        // Ignore
      }
      return updated
    })
  }

  function handleDownloadAdvisory() {
    if (!result) return

    const dateStr = new Date().toLocaleString()
    const cropName = result.diagnosis?.detectedCrop || crop || 'Crop'
    const stageName = growthStage || 'Vegetative'
    const diagName = result.diagnosis?.name || 'Diagnosis'
    const conf = confPct
    const confLabel = confCategory.label

    const reportHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>AgriSaarthi AI — Official Field Crop Health & Climate Advisory Report</title>
  <style>
    @media print {
      body { margin: 0; padding: 20px; font-family: system-ui, -apple-system, sans-serif; color: #183027; }
      .no-print { display: none; }
    }
    body { font-family: 'Source Sans 3', system-ui, -apple-system, sans-serif; margin: 0; padding: 40px; color: #183027; background: #ffffff; line-height: 1.5; }
    .report-container { max-width: 800px; margin: 0 auto; border: 2px solid #176B3A; border-radius: 12px; padding: 32px; box-shadow: 0 4px 16px rgba(0,0,0,0.08); }
    .report-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #176B3A; padding-bottom: 20px; margin-bottom: 24px; }
    .brand-title { font-family: Georgia, serif; font-size: 24px; font-weight: bold; color: #176B3A; margin: 0; }
    .brand-subtitle { font-size: 13px; color: #5A6E64; margin-top: 4px; }
    .report-badge { background: #E9F5EC; border: 1px solid #176B3A; color: #176B3A; font-weight: bold; padding: 6px 14px; border-radius: 20px; font-size: 13px; }
    .grid-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    .grid-table th, .grid-table td { border: 1px solid #E1E8E2; padding: 10px 14px; text-align: left; font-size: 14px; }
    .grid-table th { background: #F7FAF4; font-weight: bold; color: #176B3A; width: 30%; }
    .section-heading { font-family: Georgia, serif; font-size: 18px; font-weight: bold; color: #176B3A; margin: 24px 0 12px; border-bottom: 1px solid #E1E8E2; padding-bottom: 6px; }
    .treatment-card { background: #F7FAF4; border: 1px solid #E1E8E2; border-left: 4px solid #176B3A; padding: 12px 16px; margin-bottom: 10px; border-radius: 4px; }
    .treatment-title { font-weight: bold; color: #176B3A; font-size: 14px; margin-bottom: 4px; }
    .treatment-text { font-size: 13.5px; margin: 0; }
    .window-card { background: #FDF4E5; border: 1px solid #F2A93B; padding: 16px; border-radius: 8px; margin-bottom: 24px; }
    .window-title { font-weight: bold; color: #B87609; font-size: 15px; margin: 0 0 6px; }
    .footer-note { font-size: 12px; color: #5A6E64; border-top: 1px solid #E1E8E2; padding-top: 16px; margin-top: 32px; }
    .print-btn { background: #176B3A; color: white; border: none; padding: 10px 20px; font-size: 14px; font-weight: bold; border-radius: 6px; cursor: pointer; margin-bottom: 20px; }
  </style>
</head>
<body>
  <div style="text-align: right;" class="no-print">
    <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
  </div>
  <div class="report-container">
    <div class="report-header">
      <div>
        <h1 class="brand-title">AgriSaarthi AI Platform</h1>
        <div class="brand-subtitle">Official Field Crop Health & Climate Advisory Report</div>
      </div>
      <span class="report-badge">CONFIDENTIAL ADVISORY</span>
    </div>

    <table class="grid-table">
      <tr>
        <th>Report Date & Time</th>
        <td>${dateStr}</td>
      </tr>
      <tr>
        <th>AI Auto-Detected Crop & Stage</th>
        <td><strong style="color: #176B3A;">🤖 ${cropName}</strong> (${stageName})</td>
      </tr>
      <tr>
        <th>Field Location</th>
        <td><strong style="color: #176B3A;">📍 ${result.locationName || locationName || 'Detected Location'}</strong> ${lat && lng ? `<span style="color: #5A6E64; font-size: 12px; margin-left: 6px;">(${lat}, ${lng})</span>` : ''}</td>
      </tr>
      <tr>
        <th>AI Pathology Diagnosis</th>
        <td><strong style="font-size: 16px; color: #176B3A;">${diagName}</strong></td>
      </tr>
      <tr>
        <th>AI Vision Confidence</th>
        <td>${conf}% (${confLabel} Confidence)</td>
      </tr>
      <tr>
        <th>Severity Level / Crop Risk</th>
        <td><span style="text-transform: uppercase; font-weight: bold;">${cropRiskLevel} Risk</span></td>
      </tr>
    </table>

    <div class="section-heading">01. Visual Symptoms (Why AI Flagged This)</div>
    <div style="background: #F7FAF4; padding: 14px; border-radius: 6px; border: 1px solid #E1E8E2; margin-bottom: 20px; font-size: 14px;">
      ${result.diagnosis?.reasoning || result.diagnosis?.description || 'Visual symptom lesion patterns analyzed.'}
    </div>

    <div class="section-heading">02. Recommended Treatment Guidance (WHAT TO DO)</div>
    ${result.treatmentStages
        ? Object.entries(result.treatmentStages)
          .map(
            ([key, val]) => `
          <div class="treatment-card">
            <div class="treatment-title">${key.toUpperCase()}</div>
            <div class="treatment-text">${val}</div>
          </div>
        `
          )
          .join('')
        : '<p>Standard agronomic treatment recommended.</p>'
      }

    <div class="section-heading">03. Weather Intelligence & Recommended Action Window</div>
    <div class="window-card">
      <div class="window-title">⏰ SUITABLE ACTION WINDOW (WHEN TO ACT):</div>
      <div style="font-size: 15px; font-weight: bold; margin-bottom: 8px;">${result.weatherWindow?.safeWindow || 'Check local weather forecast.'}</div>
      <div style="font-size: 13.5px;"><strong>Precaution Rationale:</strong> ${result.risks?.weatherRiskReason || result.weatherWindow?.reasoning || 'Low rain wash-off risk ensures maximum spray adherence.'}</div>
    </div>

    <div class="footer-note">
      <strong>Disclaimer:</strong> This advisory report is generated by AgriSaarthi AI using computer vision pathology models and Open-Meteo 72-hour weather predictions. This document is intended as advisory guidance for farmers and extension officers. Always consult a certified local agronomist before applying chemical treatments.
      <br/><br/>
      <em>Generated by AgriSaarthi AI Platform • Official Agronomic Document</em>
    </div>
  </div>
</body>
</html>`

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(reportHtml)
      printWindow.document.close()
      printWindow.focus()
    } else {
      const blob = new Blob([reportHtml], { type: 'text/html;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `AgriSaarthi_OfficialReport_${cropName}_${new Date().toISOString().slice(0, 10)}.html`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }
  }

  const confPct = result?.diagnosis
    ? (result.diagnosis.confidencePercent ?? Math.round((result.diagnosis.confidence || 0) * 100))
    : 0

  let confCategory = { label: 'High', level: 'high' }
  if (confPct < 40) {
    confCategory = { label: 'Low', level: 'low' }
  } else if (confPct < 70) {
    confCategory = { label: 'Medium', level: 'medium' }
  }

  const cropRiskLevel = result?.risks?.cropRisk || result?.diagnosis?.severityLevel || 'low'
  const weatherRiskLevel = result?.risks?.weatherRisk || 'medium'

  const displayDetectedCrop = result?.diagnosis?.plantType || result?.diagnosis?.detectedCrop || crop || 'Unknown'
  const detectedCategory = result?.diagnosis?.category || 'Crop'
  const isFlowerCategory = detectedCategory === 'Flower'
  const isVegetableCategory = detectedCategory === 'Vegetable'

  // Category display config
  const CATEGORY_CONFIG = {
    Crop: { icon: '🌾', label: 'Crop', color: '#176B3A' },
    Vegetable: { icon: '🥬', label: 'Vegetable', color: '#2d7a2a' },
    Flower: { icon: '🌸', label: 'Flower', color: '#9c4a8a' },
    Unknown: { icon: '🌿', label: 'Plant', color: '#5A6E64' },
  }
  const categoryConfig = CATEGORY_CONFIG[detectedCategory] || CATEGORY_CONFIG.Unknown

  return (
    <div className={`app ${theme === 'dark' ? 'theme-dark' : ''}`} data-theme={theme}>
      {/* Sticky Desktop Header Navigation */}
      <header className="brand-header">
        <div className="header-left">
          <div className="brand-title-wrap" onClick={() => setActiveNav('home')} style={{ cursor: 'pointer' }}>
            <svg className="brand-logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22C17.5 22 21 17.5 21 12C21 6.5 15.5 2 12 2C8.5 2 3 6.5 3 12C3 17.5 6.5 22 12 22Z" />
              <path d="M12 22V12" />
              <path d="M12 12C14.5 9.5 17 9 17 9" />
            </svg>
            <div className="brand-text-col">
              <span className="brand-name">{t.appName}</span>
              <span className="brand-tagline">{t.tagline}</span>
            </div>
          </div>

          <nav className="desktop-nav-links" aria-label="Main Navigation">
            <button
              type="button"
              className={`nav-link-btn ${activeNav === 'home' ? 'active' : ''}`}
              onClick={() => setActiveNav('home')}
            >
              {t.navHome}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${activeNav === 'diagnose' ? 'active' : ''}`}
              onClick={() => {
                setActiveNav('diagnose')
                setError(null)
              }}
            >
              {t.navDiagnose}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${activeNav === 'weather' ? 'active' : ''}`}
              onClick={() => setActiveNav('weather')}
            >
              {t.navWeather}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${activeNav === 'advisory' ? 'active' : ''}`}
              onClick={() => setActiveNav('advisory')}
            >
              {t.navAdvisory}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${activeNav === 'history' ? 'active' : ''}`}
              onClick={() => setActiveNav('history')}
            >
              {t.navHistory}
            </button>
          </nav>
        </div>

        <div className="header-right">
          <button
            type="button"
            className="lang-pill-btn"
            onClick={() => setLang((prev) => (prev === 'en' ? 'te' : 'en'))}
            title="Toggle language"
            aria-label="Toggle language between English and Telugu"
          >
            <span className="lang-text">{lang === 'en' ? 'English | తెలుగు' : 'తెలుగు | English'}</span>
          </button>

          <button
            type="button"
            className="theme-pill-btn"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            title="Toggle theme"
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            <span className="theme-icon">{theme === 'light' ? '🌙 Dark' : '☀️ Light'}</span>
          </button>

          <button
            type="button"
            className="btn-primary header-cta-btn"
            onClick={() => {
              setActiveNav('diagnose')
              setError(null)
            }}
          >
            {t.btnDiagnoseNow}
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="main-container">
        {/* 1. PREMIUM LANDING PAGE (HOME) */}
        {activeNav === 'home' && (
          <div className="tab-view home-landing-view fade-in">
            <div className="hero-landing-card">
              <div className="hero-left-col">
                <span className="hero-greeting">AGRI SAARTHI AI PLATFORM</span>
                <h1 className="hero-title" style={{ whiteSpace: 'pre-line' }}>{t.heroTitle}</h1>
                <p className="hero-sub">{t.heroSub}</p>

                <div className="hero-actions-group">
                  <button
                    type="button"
                    className="hero-cta-main"
                    onClick={() => {
                      setActiveNav('diagnose')
                      setError(null)
                    }}
                  >
                    <span>{t.ctaDiagnoseHero} →</span>
                  </button>
                  <button
                    type="button"
                    className="hero-btn-outline"
                    onClick={() => setActiveNav('weather')}
                  >
                    <span>{t.ctaLearnMore}</span>
                  </button>
                </div>

                <span className="trust-badge-line">{t.trustLine}</span>
              </div>

              <div className="hero-visual-centerpiece">
                <div className="visual-leaf-container">
                  <svg className="visual-leaf-bg" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="AI scanning a crop leaf illustration showing disease detection">
                    <rect width="400" height="300" fill="#15261C" />
                    <path d="M0 160C100 140 200 170 400 140V300H0V160Z" fill="#1E3D29" />
                    <path d="M0 190C120 175 240 210 400 185V300H0V190Z" fill="#254D34" />
                    <path d="M200 30C130 30 70 100 70 190C140 190 200 150 200 100C200 150 260 190 330 190C330 100 270 30 200 30Z" fill="#2B5B3E" />
                    <circle cx="165" cy="105" r="24" fill="#F2A93B" opacity="0.45" />
                    <circle cx="165" cy="105" r="12" fill="#D9534F" opacity="0.8" />
                    <circle cx="225" cy="140" r="18" fill="#F2A93B" opacity="0.4" />
                    <path d="M200 30L200 220" stroke="#A8D96C" strokeWidth="2.5" opacity="0.75" />
                  </svg>
                  <div className="ai-scan-beam" />
                  <div className="ai-target-corners" />
                </div>

                <div className="floating-analysis-panel">
                  <span className="panel-header-tag">● {t.panelTitle}</span>
                  <div className="panel-metrics-grid">
                    <div className="panel-metric-item">
                      <label>AI Crop</label>
                      <span>{t.panelCrop}</span>
                    </div>
                    <div className="panel-metric-item">
                      <label>Possible Disease</label>
                      <span>{t.panelDisease}</span>
                    </div>
                    <div className="panel-metric-item">
                      <label>Confidence</label>
                      <span style={{ color: '#A8D96C' }}>{t.panelConfidence}</span>
                    </div>
                    <div className="panel-metric-item">
                      <label>Risk Level</label>
                      <span style={{ color: '#D9534F' }}>{t.panelRisk}</span>
                    </div>
                  </div>

                  <div className="panel-action-recommendation">
                    <strong>Recommended Action:</strong>
                    <p>"{t.panelRecoAction}"</p>
                    <span className="panel-window-badge">⏰ {t.panelWindow}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="stats-banner-grid" style={{ marginTop: '1.25rem' }}>
              <div className="stat-box">
                <span className="stat-val">{t.stat1Val}</span>
                <span className="stat-label">{t.stat1Label}</span>
              </div>
              <div className="stat-box">
                <span className="stat-val">{t.stat2Val}</span>
                <span className="stat-label">{t.stat2Label}</span>
              </div>
              <div className="stat-box">
                <span className="stat-val">{t.stat3Val}</span>
                <span className="stat-label">{t.stat3Label}</span>
              </div>
              <div className="stat-box">
                <span className="stat-val">{t.stat4Val}</span>
                <span className="stat-label">{t.stat4Label}</span>
              </div>
            </div>

            <section className="visual-story-section" style={{ marginTop: '2rem' }}>
              <div className="section-title-wrap">
                <h2>{t.storyTitle}</h2>
                <p>Four streamlined steps from leaf capture to precision weather action timing.</p>
              </div>

              <div className="story-steps-grid">
                <div className="story-step-card">
                  <span className="story-num">{t.story01Num}</span>
                  <h3 className="story-title">{t.story01Title}</h3>
                  <p className="story-desc">{t.story01Text}</p>
                </div>
                <div className="story-step-card">
                  <span className="story-num">{t.story02Num}</span>
                  <h3 className="story-title">{t.story02Title}</h3>
                  <p className="story-desc">{t.story02Text}</p>
                </div>
                <div className="story-step-card">
                  <span className="story-num">{t.story03Num}</span>
                  <h3 className="story-title">{t.story03Title}</h3>
                  <p className="story-desc">{t.story03Text}</p>
                </div>
                <div className="story-step-card">
                  <span className="story-num">{t.story04Num}</span>
                  <h3 className="story-title">{t.story04Title}</h3>
                  <p className="story-desc">{t.story04Text}</p>
                </div>
              </div>
            </section>

            <section className="problem-solution-section" style={{ marginTop: '2rem' }}>
              <div className="prob-left-box">
                <h2>{t.probLeftTitle}</h2>
                <p>{t.probLeftText}</p>
              </div>

              <div className="sol-right-box">
                <h3>{t.solRightTitle}</h3>
                <div className="connection-diagram">
                  <div className="diagram-item">
                    <span className="diagram-icon">🍃</span>
                    <span>Crop Image</span>
                  </div>
                  <span className="diagram-plus">+</span>
                  <div className="diagram-item">
                    <span className="diagram-icon">📍</span>
                    <span>Location</span>
                  </div>
                  <span className="diagram-plus">+</span>
                  <div className="diagram-item">
                    <span className="diagram-icon">🌧️</span>
                    <span>Weather</span>
                  </div>
                  <span className="diagram-plus">+</span>
                  <div className="diagram-item">
                    <span className="diagram-icon">🧠</span>
                    <span>AI Analysis</span>
                  </div>
                </div>
                <p className="sol-summary-text">↓ {t.solRightText}</p>
              </div>
            </section>
          </div>
        )}

        {/* 4. AI CROP DIAGNOSIS PAGE */}
        {activeNav === 'diagnose' && (
          <div className="tab-view diagnose-view fade-in">
            {error && !loading && (
              <div className="card-box error-card" role="alert" style={{ marginBottom: '1.5rem' }}>
                <div className="error-header">
                  <h2>{error.title}</h2>
                </div>
                <p>{error.message}</p>
              </div>
            )}

            {!loading && (
              <div className="card-box diagnosis-tool-section">
                <div className="form-header">
                  <h2>{t.diagnoseTitle}</h2>
                  <p>{t.diagnoseSub}</p>
                </div>

                <form className="diagnosis-form-grid" onSubmit={handleSubmit} noValidate>
                  {/* Photo Input Block */}
                  <div className="photo-upload-container">
                    <label htmlFor="photo">{t.uploadLabel}</label>
                    <div className="photo-actions-row">
                      <button
                        type="button"
                        className="btn-primary btn-action-pill"
                        onClick={startLiveCamera}
                      >
                        {t.cameraBtn}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary btn-action-pill"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {t.galleryBtn}
                      </button>
                    </div>

                    <div className="photo-upload-box">
                      <input
                        ref={fileInputRef}
                        id="photo"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handlePhotoChange}
                        className="photo-input"
                      />
                      {preview ? (
                        <div className="photo-preview-wrap">
                          <img src={preview} alt="Selected leaf preview" className="photo-preview" />
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={startLiveCamera}
                          >
                            {t.uploadChange}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="photo-placeholder"
                          onClick={startLiveCamera}
                        >
                          <span className="placeholder-text">{t.uploadPlaceholder}</span>
                          <span className="photo-hint">{t.uploadHint}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="fields-column">
                    <div className="field">
                      <label>{t.growthStageLabel}</label>
                      <div className="pills-grid">
                        {GROWTH_STAGES.map((st) => (
                          <button
                            key={st.name}
                            type="button"
                            className={`pill-btn ${growthStage === st.name ? 'selected' : ''}`}
                            onClick={() => setGrowthStage(st.name)}
                          >
                            <span>{t.stages?.[st.name] || st.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="field">
                      <label>{t.locationLabel}</label>
                      <button
                        type="button"
                        className="btn-secondary location-btn"
                        onClick={handleUseLocation}
                        disabled={locationStatus === 'loading'}
                      >
                        {locationStatus === 'loading' ? t.findingCoordinates : t.useMyLocation}
                      </button>

                      {(locationName || fetchingLocationName || (lat && lng)) && (
                        <div className="location-resolved-badge">
                          <span className="loc-icon" aria-hidden="true">📍</span>
                          <span className="loc-text">
                            {fetchingLocationName
                              ? (lang === 'te' ? 'స్థాన పేరు శోధిస్తోంది...' : 'Resolving location name...')
                              : locationName
                                ? locationName
                                : `Coordinates: ${lat}, ${lng}`}
                          </span>
                        </div>
                      )}

                      <div className="coord-row">
                        <div className="coord-field">
                          <label htmlFor="lat">{t.latitude}</label>
                          <input
                            id="lat"
                            type="text"
                            inputMode="decimal"
                            placeholder="e.g. 17.3850"
                            value={lat}
                            onChange={(e) => setLat(e.target.value)}
                          />
                        </div>
                        <div className="coord-field">
                          <label htmlFor="lng">{t.longitude}</label>
                          <input
                            id="lng"
                            type="text"
                            inputMode="decimal"
                            placeholder="e.g. 78.4867"
                            value={lng}
                            onChange={(e) => setLng(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="btn-primary btn-submit-scan" disabled={loading}>
                    {loading ? t.analyzingBtn : t.btnRunDiagnosis}
                  </button>
                </form>
              </div>
            )}

            {loading && (
              <div className="card-box loading-card fade-in" role="status" aria-live="polite">
                <h2 className="loading-title">{t.loadingTitle}</h2>
                <ul className="loading-checklist">
                  {t.loadingStepsList.map((stepMessage, i) => {
                    const isDone = i <= loadingStep
                    const isCurrent = i === loadingStep
                    return (
                      <li key={stepMessage} className={`checklist-item ${isDone ? 'done' : 'pending'} ${isCurrent ? 'current' : ''}`}>
                        <span className="checklist-icon">
                          {isDone ? '✓' : '•'}
                        </span>
                        <span className="checklist-label">{stepMessage}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* 5. DIAGNOSIS RESULTS & SMART ACTION ADVISORY VIEW */}
        {activeNav === 'advisory' && (
          <div className="tab-view advisory-view fade-in">
            {result ? (
              <>
                <div className="smart-advisory-primary-card">
                  <h2 className="advisory-main-title">👉 {t.smartAdvisoryMainHeading}</h2>
                  <div className="three-recommendations-grid">
                    <div className="reco-block-card block-what">
                      <div className="reco-block-header">
                        <span className="reco-block-tag">RECOMMENDED ACTION</span>
                      </div>
                      <h3 className="reco-block-title">{t.whatToDoTitle}</h3>
                      <p className="reco-block-text">
                        {result.treatmentStages?.recommendedTreatment || result.treatmentStages?.immediateAction || 'Apply protective organic spray or recommended treatment as specified below.'}
                      </p>
                    </div>

                    <div className="reco-block-card block-when">
                      <div className="reco-block-header">
                        <span className="reco-block-tag">SUITABLE TIME WINDOW</span>
                      </div>
                      <h3 className="reco-block-title">{t.whenToActTitle}</h3>
                      <p className="reco-block-text">
                        <strong>{result.weatherWindow?.safeWindow || t.safeStateSafeTime}</strong>
                      </p>
                    </div>

                    <div className="reco-block-card block-avoid">
                      <div className="reco-block-header">
                        <span className="reco-block-tag">CONDITIONS TO AVOID</span>
                      </div>
                      <h3 className="reco-block-title">{t.whenNotToActTitle}</h3>
                      <p className="reco-block-text">
                        {result.risks?.weatherRiskReason || result.weatherWindow?.reasoning || t.safeStateAvoidWhy}
                      </p>
                    </div>
                  </div>
                </div>

                {/* ── Climate Reasoning Card ── */}
                {result.weather?.current && (
                  <div className="climate-reasoning-card">
                    <div className="climate-reasoning-header">
                      <span className="climate-icon" aria-hidden="true">🌦️</span>
                      <h3 className="climate-reasoning-title">Climate Reasoning — Why This Timing?</h3>
                    </div>
                    <div className="climate-factors-grid">
                      <div className="climate-factor">
                        <span className="factor-icon" aria-hidden="true">💧</span>
                        <span className="factor-label">Humidity</span>
                        <span className={`factor-val ${result.weather.current.humidity >= 70 ? 'factor-danger' : result.weather.current.humidity >= 50 ? 'factor-warn' : 'factor-safe'}`}>
                          {result.weather.current.humidity}%
                        </span>
                        <span className="factor-note">
                          {result.weather.current.humidity >= 70
                            ? 'High — increases fungal spread risk'
                            : result.weather.current.humidity >= 50
                              ? 'Moderate — monitor closely'
                              : 'Low — favorable for treatment'}
                        </span>
                      </div>
                      <div className="climate-factor">
                        <span className="factor-icon" aria-hidden="true">🌧️</span>
                        <span className="factor-label">Rain Probability</span>
                        <span className={`factor-val ${result.weather.current.precipitationProbability >= 40 ? 'factor-danger' : result.weather.current.precipitationProbability >= 15 ? 'factor-warn' : 'factor-safe'}`}>
                          {result.weather.current.precipitationProbability}%
                        </span>
                        <span className="factor-note">
                          {result.weather.current.precipitationProbability >= 40
                            ? 'High — spraying now will wash off treatment'
                            : result.weather.current.precipitationProbability >= 15
                              ? 'Moderate — delay if possible'
                              : 'Low — good conditions for spraying'}
                        </span>
                      </div>
                      <div className="climate-factor">
                        <span className="factor-icon" aria-hidden="true">💨</span>
                        <span className="factor-label">Wind Speed</span>
                        <span className={`factor-val ${result.weather.current.windSpeed >= 20 ? 'factor-danger' : result.weather.current.windSpeed >= 10 ? 'factor-warn' : 'factor-safe'}`}>
                          {result.weather.current.windSpeed} km/h
                        </span>
                        <span className="factor-note">
                          {result.weather.current.windSpeed >= 20
                            ? 'High wind — spray drift likely'
                            : result.weather.current.windSpeed >= 10
                              ? 'Moderate — acceptable conditions'
                              : 'Calm — ideal spray conditions'}
                        </span>
                      </div>
                    </div>
                    {result.risks?.weatherRiskReason && (
                      <div className="climate-ai-reasoning">
                        <span className="climate-ai-label">🤖 AI Weather Assessment:</span>
                        <p className="climate-ai-text">{result.risks.weatherRiskReason}</p>
                      </div>
                    )}
                    <div className="climate-window-recommendation">
                      <span className="climate-window-label">⏰ Recommended Action Window:</span>
                      <span className="climate-window-val">{result.weatherWindow?.safeWindow || 'Check local forecast'}</span>
                    </div>
                  </div>
                )}

                <div className="card-box desktop-result-dashboard">
                  {lang === 'te' && (
                    <div className="ai-language-note" style={{ gridColumn: '1 / -1' }}>
                      <span>{t.aiNoteInEnglish}</span>
                    </div>
                  )}

                  <div className="result-header-block">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                        <span className="crop-growth-badge">
                          🤖 AI Detected: <strong>{displayDetectedCrop}</strong> • {t.stages?.[growthStage] || growthStage}
                        </span>
                        <span
                          className="category-badge"
                          style={{ background: `${categoryConfig.color}22`, color: categoryConfig.color, border: `1px solid ${categoryConfig.color}55` }}
                        >
                          {categoryConfig.icon} {categoryConfig.label}
                        </span>
                        {(result.locationName || locationName || (lat && lng)) && (
                          <span className="location-pill-badge">
                            📍 {result.locationName || locationName || `${lat}, ${lng}`}
                          </span>
                        )}
                      </div>
                      <h2 className="disease-name-title">
                        {isFlowerCategory ? '🌸 Plant Health Assessment' : result.diagnosis?.name || 'Diagnosis'}
                      </h2>
                      {isFlowerCategory && result.diagnosis?.name && result.diagnosis.name !== 'Uncertain' && (
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.25rem 0 0', fontStyle: 'italic' }}>
                          Observed: {result.diagnosis.name}
                        </p>
                      )}
                    </div>
                    <span className={`confidence-tag level-${confCategory.level}`}>
                      {confPct}% {t.confidenceLabel} ({confCategory.label})
                    </span>
                  </div>

                  <div className="result-left-col">
                    {preview && (
                      <div style={{ marginBottom: '1.25rem', textAlign: 'center' }}>
                        <img src={preview} alt="Uploaded leaf preview" className="photo-preview" style={{ maxHeight: '280px', width: '100%', objectFit: 'cover' }} />
                      </div>
                    )}

                    <div className="risk-indicators-row">
                      <span className={`risk-badge risk-${cropRiskLevel}`}>
                        <span className="risk-dot" />
                        {t.cropRiskLabel}: {cropRiskLevel.toUpperCase()}
                      </span>
                      <span className={`risk-badge risk-${weatherRiskLevel}`}>
                        <span className="risk-dot" />
                        {t.weatherRiskLabel}: {weatherRiskLevel.toUpperCase()}
                      </span>
                    </div>

                    <p className="result-description">{result.diagnosis?.description || 'AI pathology visual analysis completed.'}</p>

                    {result.diagnosis?.reasoning && (
                      <div className="explainable-section">
                        <h3 className="explainable-heading">{t.whatWeDetected}</h3>
                        <p className="explainable-text">{result.diagnosis.reasoning}</p>
                      </div>
                    )}
                  </div>

                  <div className="result-right-col">
                    <section className="treatment-section">
                      <h3 className="section-label" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', color: 'var(--primary)', marginBottom: '0.875rem' }}>
                        {isFlowerCategory
                          ? '🌸 Plant Health & Care Guidance'
                          : t.recommendedTreatmentHeader}
                      </h3>
                      {isFlowerCategory && (
                        <div style={{ background: 'rgba(156, 74, 138, 0.08)', border: '1px solid rgba(156, 74, 138, 0.2)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          <strong>ℹ️ Note:</strong> {result.diagnosis?.notes || 'This is an ornamental/flowering plant. A general health assessment is provided. For crop-specific disease advisory, use a crop leaf image.'}
                        </div>
                      )}
                      {result.treatmentStages && (
                        <div className="treatment-stages-grid">
                          {STAGE_CONFIG_KEYS.map((cfg) => {
                            const text = result.treatmentStages[cfg.key]
                            if (!text) return null
                            return (
                              <div key={cfg.key} className={`treatment-stage-card stage-${cfg.key}`}>
                                <div className="stage-card-header">
                                  <span className="stage-num-badge">{cfg.badgeText}</span>
                                  <h4 className="stage-title">{t.stageLabels?.[cfg.key] || cfg.key}</h4>
                                </div>
                                <p className="stage-text">{text}</p>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </section>
                  </div>

                  <div className="result-actions-row">
                    <button type="button" className="btn-primary btn-download" onClick={handleDownloadAdvisory}>
                      {t.downloadAdvisoryBtn}
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => setExpertModalOpen(true)}>
                      {t.talkToExpertBtn}
                    </button>
                    <button type="button" className="btn-secondary btn-reset" onClick={handleReset}>
                      {t.analyzeAnotherBtn}
                    </button>
                  </div>

                  <div className="disclaimer-footer-box">
                    <strong>{t.disclaimerTitle}</strong>
                    <p>{t.disclaimerText}</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="card-box empty-advisory-card">
                <span className="empty-advisory-icon">📋</span>
                <h3>No Active Crop Advisory Report</h3>
                <p>Please complete a crop disease scan in the <strong>Diagnose</strong> section to generate your real-time AI pathology & climate safety advisory report.</p>
                <button type="button" className="btn-primary" onClick={() => setActiveNav('diagnose')}>
                  Diagnose Crop Now →
                </button>
              </div>
            )}
          </div>
        )}

        {/* 6. WEATHER INTELLIGENCE VIEW */}
        {activeNav === 'weather' && (
          <div className="tab-view weather-view fade-in">
            <div className="card-box">
              <h2 style={{ fontFamily: 'var(--font-serif)', color: 'var(--primary)', margin: '0 0 1rem' }}>{t.weatherSummaryHeader}</h2>
              <WeatherTimeline
                forecast={result?.weather?.forecast}
                currentWeather={result?.weather?.current}
                dailySummary={result?.weather?.dailySummary}
                safeWindow={result?.weatherWindow?.safeWindow || 'Check local weather forecast.'}
                safetyNote={result?.weatherWindow?.reasoning}
                weatherRisk={weatherRiskLevel}
                weatherRiskReason={result?.risks?.weatherRiskReason}
                t={t}
              />
            </div>
          </div>
        )}

        {/* SCAN HISTORY VIEW */}
        {activeNav === 'history' && (
          <div className="tab-view history-view fade-in">
            <div className="card-box">
              <h2 style={{ fontFamily: 'var(--font-serif)', color: 'var(--primary)', margin: '0 0 0.5rem' }}>{t.historyTitle}</h2>
              {history.length === 0 ? (
                <p className="empty-history-text">{t.historyEmpty}</p>
              ) : (
                <div className="history-full-list">
                  {history.map((item) => (
                    <div key={item.id} className="history-card-item">
                      <div className="history-item-header">
                        <div>
                          <strong className="history-crop">🤖 {item.crop}</strong>
                          <span className="history-stage">({t.stages?.[item.growthStage] || item.growthStage})</span>
                        </div>
                        <span className="history-date">{item.timestamp}</span>
                      </div>
                      <p className="history-disease">{t.diagnosisLabel} <strong>{item.diagnosisName}</strong></p>
                      {(item.locationName || (item.lat && item.lng)) && (
                        <p className="history-location" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '0.15rem 0 0.4rem' }}>
                          📍 {item.locationName || `${item.lat}, ${item.lng}`}
                        </p>
                      )}
                      <div className="history-item-actions">
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          onClick={() => {
                            setCrop(item.crop)
                            setGrowthStage(item.growthStage)
                            setResult(item.data)
                            setActiveNav('advisory')
                          }}
                        >
                          {t.viewAdvisoryBtn}
                        </button>
                        <button
                          type="button"
                          className="btn-secondary btn-sm btn-delete"
                          onClick={() => handleDeleteHistoryItem(item.id)}
                        >
                          {t.deleteScanBtn}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* LIVE CAMERA VIEWFINDER MODAL */}
      {cameraActive && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Live camera photo capture"
          onClick={stopLiveCamera}
        >
          <div className="camera-viewfinder-card" onClick={(e) => e.stopPropagation()}>
            <div className="camera-header-row">
              <h3>📷 {lang === 'te' ? 'లైవ్ కెమెరా ఫోటో' : 'Live Camera Photo Capture'}</h3>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={stopLiveCamera}
                aria-label="Close camera"
              >
                ✕ {t.closeModalBtn}
              </button>
            </div>

            {cameraError ? (
              <div className="camera-error-banner" role="alert">
                <p>{cameraError}</p>
              </div>
            ) : (
              <div className="camera-feed-box">
                {capturedSnapshot ? (
                  <img src={capturedSnapshot} alt="Captured leaf photograph ready for use" className="camera-snapshot-img" />
                ) : (
                  <video ref={videoRef} autoPlay playsInline muted className="camera-video-stream" aria-label="Live camera feed" />
                )}
                <canvas ref={canvasRef} style={{ display: 'none' }} />
              </div>
            )}

            <div className="camera-controls-bar">
              {capturedSnapshot ? (
                <>
                  <button type="button" className="btn-secondary" onClick={retakePhoto} aria-label="Retake the photo">
                    🔄 {lang === 'te' ? 'మళ్లీ ఫోటో తీయి' : 'Retake Photo'}
                  </button>
                  <button type="button" className="btn-primary" onClick={confirmCapturedPhoto} aria-label="Use this captured photo for diagnosis">
                    ✓ {lang === 'te' ? 'ఈ ఫోటోను ఉపయోగించు' : 'Use This Photo'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn-capture-trigger"
                  onClick={captureStillFrame}
                  aria-label="Capture a photo of the crop leaf"
                >
                  📸 {lang === 'te' ? 'ఫోటో తీయి' : 'Capture Photo'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Expert Modal */}
      {expertModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Talk to agricultural expert"
          onClick={() => setExpertModalOpen(false)}
        >
          <div className="modal-content-card" onClick={(e) => e.stopPropagation()}>
            <h3>{t.expertModalTitle}</h3>
            <p>{t.expertModalBody}</p>
            <a href="tel:18001801551" className="btn-primary call-btn" aria-label="Call KVK toll-free helpline at 1800-180-1551">
              {t.callExpertBtn}
            </a>
            <button
              type="button"
              className="btn-secondary close-modal-btn"
              onClick={() => setExpertModalOpen(false)}
              aria-label="Close expert contact modal"
            >
              {t.closeModalBtn}
            </button>
          </div>
        </div>
      )}

      {/* AI Chat Assistant — floating over all pages */}
      <ChatAssistant result={result} lang={lang} crop={crop} locationName={locationName || result?.locationName} />

      {/* Website Footer */}
      <footer className="footer-bar">
        <p>{t.footerText}</p>
      </footer>
    </div>
  )
}
