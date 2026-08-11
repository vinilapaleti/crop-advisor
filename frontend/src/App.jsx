import { useState, useRef, useEffect } from 'react'
import WeatherTimeline from './WeatherTimeline'
import './App.css'

const CROPS = ['Tomato', 'Cotton', 'Paddy', 'Chilli', 'Groundnut']

const LOADING_STEPS = [
  'Photo received',
  'Checking image quality',
  'Fetching weather',
  'Analyzing symptoms',
  'Preparing advisory',
]

function App() {
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState(null)
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [crop, setCrop] = useState('')
  const [locationStatus, setLocationStatus] = useState('idle')
  const [loading, setLoading] = useState(false)
  const [loadingStep, setLoadingStep] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  useEffect(() => {
    if (!loading) return

    setLoadingStep(0)
    const interval = setInterval(() => {
      setLoadingStep((prev) =>
        prev < LOADING_STEPS.length - 1 ? prev + 1 : prev
      )
    }, 1200)

    return () => clearInterval(interval)
  }, [loading])

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [sidebarOpen])

  function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    if (preview) URL.revokeObjectURL(preview)
    setPhoto(file)
    setPreview(URL.createObjectURL(file))
    setError(null)
    setResult(null)
  }

  function handleUseLocation() {
    if (!navigator.geolocation) {
      setLocationStatus('unsupported')
      setError({
        title: 'Location not supported',
        message: 'Your browser does not support geolocation. Enter latitude and longitude manually.',
      })
      return
    }

    setLocationStatus('loading')
    setError(null)

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6))
        setLng(pos.coords.longitude.toFixed(6))
        setLocationStatus('success')
      },
      () => {
        setLocationStatus('denied')
        setError({
          title: 'Location access denied',
          message:
            'We could not access your location. Please enter latitude and longitude manually below.',
        })
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setResult(null)

    if (!photo) {
      setError({
        title: 'Photo required',
        message: 'Please upload a clear photo of the affected crop leaf before submitting.',
      })
      return
    }

    if (!crop) {
      setError({
        title: 'Crop required',
        message: 'Please select the crop type from the dropdown.',
      })
      return
    }

    const latitude = parseFloat(lat)
    const longitude = parseFloat(lng)

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      setError({
        title: 'Location required',
        message:
          'Please use the location button or enter valid latitude and longitude coordinates.',
      })
      return
    }

    const formData = new FormData()
    formData.append('image', photo)
    formData.append('lat', lat)
    formData.append('lng', lng)
    formData.append('crop', crop)

    setLoading(true)

    try {
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        const errorMap = {
          missing_photo: { title: 'Photo required', message: data.message },
          image_quality_low: {
            title: 'Photo Needs Improvement',
            message: data.message || 'The image was blurry, too dark, or did not show a clear leaf. Please retake the photo in good light and try again.',
          },
          blurry_photo: { title: 'Photo too blurry', message: data.message },
          invalid_location: { title: 'Invalid location', message: data.message },
          invalid_crop: { title: 'Invalid crop', message: data.message },
          invalid_file_type: { title: 'Invalid file type', message: data.message },
          vision_api_error: { title: 'Analysis unavailable', message: data.message },
          weather_api_error: { title: 'Weather unavailable', message: data.message },
          advisory_api_error: { title: 'Advisory unavailable', message: data.message },
        }

        setError(
          errorMap[data.error] || {
            title: 'Something went wrong',
            message: data.message || 'Please try again.',
          }
        )
        return
      }

      setResult(data)
    } catch {
      setError({
        title: 'Connection error',
        message:
          'Could not reach the server. Make sure the backend is running on port 3001.',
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
    setCrop('')
    setLocationStatus('idle')
    setResult(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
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

  return (
    <div className="app">
      {/* Sidebar Backdrop */}
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Slide-out Sidebar */}
      <nav
        id="sidebar-navigation"
        className={`sidebar ${sidebarOpen ? 'open' : ''}`}
        aria-label="Main Navigation"
      >
        <div className="sidebar-header">
          <div className="sidebar-brand-wrap">
            <svg className="sidebar-brand-leaf-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22C7.38 17.84 9.17 13.5 17.06 12C17.02 14.88 15.68 18.06 13.9 20.67L15.5 21.8C17.7 18.6 19.1 14.8 19.1 11.2V8H17Z"
                fill="currentColor"
              />
            </svg>
            <span className="sidebar-brand">Crop Advisor</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>
        <ul className="sidebar-nav-list">
          <li>
            <button
              type="button"
              className={`sidebar-link ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('home')
                setSidebarOpen(false)
              }}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span>Home</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={`sidebar-link ${activeTab === 'about' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('about')
                setSidebarOpen(false)
              }}
            >
              <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span>About</span>
            </button>
          </li>
        </ul>
      </nav>

      <header className="header">
        <button
          type="button"
          className={`hamburger-btn ${sidebarOpen ? 'open' : ''}`}
          onClick={() => setSidebarOpen((prev) => !prev)}
          aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={sidebarOpen}
          aria-controls="sidebar-navigation"
        >
          <svg className="hamburger-icon" viewBox="0 0 24 24" fill="none">
            <line x1="4" y1="6" x2="20" y2="6" className="hamburger-line line-1" />
            <line x1="4" y1="12" x2="20" y2="12" className="hamburger-line line-2" />
            <line x1="4" y1="18" x2="20" y2="18" className="hamburger-line line-3" />
          </svg>
        </button>
        <p className="header-kicker">Field journal</p>
        <h1>Crop Advisor</h1>
        <p className="subtitle">
          Photograph a leaf, note your location, and receive a plain-language diagnosis with treatment guidance.
        </p>
      </header>

      <main className="main">
        {activeTab === 'about' ? (
          <div className="journal-card about-card fade-in">
            <section className="about-section">
              <h2>About Crop Advisor</h2>
              <p className="about-lead">
                Crop Advisor is an instant plant pathology assistant built for farmers, agronomists, and crop growers.
              </p>
              <p className="about-body">
                By combining leaf symptom photos with your local field coordinates and a 72-hour weather forecast, the app delivers plain-language disease diagnosis alongside safe, weather-optimized treatment guidance.
              </p>

              <div className="about-steps-wrap">
                <h3 className="section-label">How it works</h3>
                <ol className="about-steps-list">
                  <li>
                    <span className="about-step-num">1</span>
                    <div>
                      <strong>Photograph a Leaf</strong>
                      <p>Upload a clear photo of the affected plant leaf.</p>
                    </div>
                  </li>
                  <li>
                    <span className="about-step-num">2</span>
                    <div>
                      <strong>Pinpoint Location & Weather</strong>
                      <p>Fetch local hourly rain and wind forecasts automatically.</p>
                    </div>
                  </li>
                  <li>
                    <span className="about-step-num">3</span>
                    <div>
                      <strong>AI Diagnosis & Advisory</strong>
                      <p>Get AI analysis, symptom reasoning, risk badges, and safe treatment windows.</p>
                    </div>
                  </li>
                </ol>
              </div>

              <button
                type="button"
                className="btn-primary about-home-btn"
                onClick={() => setActiveTab('home')}
              >
                Back to Advisor
              </button>
            </section>
          </div>
        ) : (
          <>
            <form className="journal-entry" onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label htmlFor="photo">Leaf photograph</label>
                <div className="photo-upload">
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
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Change photo
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="photo-placeholder"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <svg className="photo-upload-icon" viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
                        <circle cx="8.5" cy="10" r="1.5" fill="currentColor" />
                        <path d="M3 16l5-5 4 4 3-3 6 6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>Tap to add a leaf photo</span>
                      <span className="photo-hint">JPEG, PNG, WebP, or GIF</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="field">
                <label>Field location</label>
                <button
                  type="button"
                  className="btn-secondary location-btn"
                  onClick={handleUseLocation}
                  disabled={locationStatus === 'loading'}
                >
                  {locationStatus === 'loading' ? 'Finding your coordinates…' : 'Use my location'}
                </button>
                <div className="coord-row">
                  <div className="coord-field">
                    <label htmlFor="lat">Latitude</label>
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
                    <label htmlFor="lng">Longitude</label>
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

              <div className="field">
                <label htmlFor="crop">Crop</label>
                <select
                  id="crop"
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                >
                  <option value="">Select a crop…</option>
                  {CROPS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Analyzing crop…' : 'Get diagnosis'}
              </button>
            </form>

            {loading && (
              <div className="journal-card loading-card" role="status" aria-live="polite">
                <h2 className="loading-title">Processing field analysis…</h2>
                <ul className="loading-checklist">
                  {LOADING_STEPS.map((stepMessage, i) => {
                    const isDone = i <= loadingStep
                    const isCurrent = i === loadingStep
                    return (
                      <li
                        key={stepMessage}
                        className={`checklist-item ${isDone ? 'done' : 'pending'} ${
                          isCurrent ? 'current' : ''
                        }`}
                      >
                        <span className="checklist-icon" aria-hidden="true">
                          {isDone ? (
                            <svg className="check-svg" viewBox="0 0 20 20" fill="currentColor">
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          ) : (
                            <span className="circle-pending" />
                          )}
                        </span>
                        <span className="checklist-label">{stepMessage}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            {error && !loading && (
              <div className="journal-card error-card" role="alert">
                <svg className="error-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M12 3 2 20h20L12 3zm0 5.5 6.5 11.5H5.5L12 8.5zM11 11h2v5h-2v-5zm0 6.5h2V19h-2v-1.5z"
                  />
                </svg>
                <h2>{error.title}</h2>
                <p>{error.message}</p>
              </div>
            )}

            {result && !loading && (
              <div className="journal-card result-card fade-in">
                <section className="diagnosis-section" aria-labelledby="diagnosis-heading">
                  <div className="diagnosis-header">
                    <h2 id="diagnosis-heading">{result.diagnosis.name}</h2>
                    <div className="confidence-tag-wrap">
                      <span className={`confidence-tag level-${confCategory.level}`}>
                        {confPct}% Confidence ({confCategory.label})
                      </span>
                    </div>
                  </div>

                  {/* Risk Indicators */}
                  <div className="risk-indicators-row">
                    <span className={`risk-badge risk-${cropRiskLevel}`}>
                      <span className="risk-dot" aria-hidden="true" />
                      Crop Risk: {cropRiskLevel.charAt(0).toUpperCase() + cropRiskLevel.slice(1)}
                    </span>
                    <span
                      className={`risk-badge risk-${weatherRiskLevel}`}
                      title={result.risks?.weatherRiskReason || undefined}
                    >
                      <span className="risk-dot" aria-hidden="true" />
                      Weather Risk: {weatherRiskLevel.charAt(0).toUpperCase() + weatherRiskLevel.slice(1)}
                    </span>
                  </div>

                  <p className="result-description">{result.diagnosis.description}</p>

                  {result.diagnosis.reasoning && (
                    <div className="explainable-section">
                      <h3 className="explainable-heading">Why?</h3>
                      <p className="explainable-text">{result.diagnosis.reasoning}</p>
                    </div>
                  )}

                  {confCategory.level === 'low' && (
                    <div className="low-confidence-note">
                      <svg className="note-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                      <span>
                        <strong>Low Confidence Warning:</strong> We suggest retaking a clearer, well-lit photo of the leaf or consulting a local agricultural expert before taking chemical action.
                      </span>
                    </div>
                  )}
                </section>

                <WeatherTimeline
                  forecast={result.weather?.forecast}
                  safeWindow={result.weatherWindow.safeWindow}
                  safetyNote={result.weatherWindow.reasoning}
                />

                <section className="treatment-section" aria-labelledby="treatment-heading">
                  <h3 id="treatment-heading" className="section-label">
                    Treatment steps
                  </h3>
                  <ol className="treatment-list">
                    {result.treatmentSteps.map((step, i) => (
                      <li key={step}>
                        <span className="step-number" aria-hidden="true">{i + 1}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                <button type="button" className="btn-secondary btn-reset" onClick={handleReset}>
                  Analyze another leaf
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <p>Crop Advisor — guidance for the field</p>
      </footer>
    </div>
  )
}

export default App


