function getWeatherKind(precipitationProbability) {
  const prob = precipitationProbability ?? 0
  if (prob >= 40) return 'rain'
  if (prob >= 15) return 'cloud'
  return 'sun'
}

function formatHourLabel(isoTime) {
  const date = new Date(isoTime)
  return date.toLocaleTimeString(undefined, { hour: 'numeric' })
}

function formatDayLabel(isoTime) {
  const date = new Date(isoTime)
  return date.toLocaleDateString(undefined, { weekday: 'short' })
}

function findBestActionWindow(forecast, windowSize = 3) {
  const hours = forecast.slice(0, 48)
  if (hours.length < windowSize) {
    return { start: 0, end: Math.min(windowSize, hours.length) }
  }

  let best = { score: -Infinity, start: 0 }

  for (let i = 0; i <= hours.length - windowSize; i++) {
    const slice = hours.slice(i, i + windowSize)
    const avgRain =
      slice.reduce((sum, h) => sum + (h.precipitationProbability ?? 0), 0) / windowSize
    const maxWind = Math.max(...slice.map((h) => h.windSpeed ?? 0))
    const startHour = new Date(slice[0].time).getHours()
    const isDaytime = startHour >= 6 && startHour <= 16
    const score = (100 - avgRain) - maxWind * 1.5 + (isDaytime ? 25 : 0)

    if (score > best.score) {
      best = { score, start: i }
    }
  }

  return { start: best.start, end: best.start + windowSize }
}

function WeatherIcon({ kind }) {
  if (kind === 'rain') {
    return (
      <svg className="weather-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M7 14a5 5 0 0 1-.9-9.9 4.5 4.5 0 0 1 8.6 1.2A4 4 0 0 1 18 14H7zm2 3.5a1 1 0 0 1 1.8.6l-.6 1.2a1 1 0 1 1-1.8-.6l.6-1.2zm4-1a1 1 0 0 1 1.8.6l-.6 1.2a1 1 0 1 1-1.8-.6l.6-1.2z"
        />
      </svg>
    )
  }

  if (kind === 'cloud') {
    return (
      <svg className="weather-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M7 16a4 4 0 0 1-.2-8 5.5 5.5 0 0 1 10.6 1.3A3.5 3.5 0 0 1 18 16H7z"
        />
      </svg>
    )
  }

  return (
    <svg className="weather-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="5" fill="currentColor" />
      <path
        fill="currentColor"
        d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function WeatherTimeline({
  forecast,
  currentWeather,
  dailySummary,
  safeWindow,
  safetyNote,
  weatherRisk = 'low',
  weatherRiskReason,
  t,
}) {
  const headerText = t?.weatherSummaryHeader || 'Weather Intelligence'
  const humidityText = t?.humidityLabel || 'Humidity'
  const rainStatusText = t?.rainStatusLabel || 'Rain Risk'
  const windText = t?.windLabel || 'Wind Speed'
  const legendText = t?.timelineLegend || 'Recommended action window highlighted in green'

  const current = currentWeather || {
    temperature: forecast?.[0]?.temperature ?? 24,
    humidity: forecast?.[0]?.humidity ?? 65,
    precipitationProbability: forecast?.[0]?.precipitationProbability ?? 0,
    windSpeed: forecast?.[0]?.windSpeed ?? 10,
  }

  const days = dailySummary || [
    { dayName: t?.dayToday || 'Today', maxTemp: Math.round(current.temperature), condition: getWeatherKind(current.precipitationProbability) },
    { dayName: t?.dayTomorrow || 'Tomorrow', maxTemp: Math.round(current.temperature + 1), condition: 'cloud' },
    { dayName: 'Thu', maxTemp: Math.round(current.temperature - 1), condition: 'sun' },
  ]

  let safeState = {
    badgeClass: 'state-safe',
    icon: '🟢',
    statusText: t?.safeStateSafe || 'SAFE TO ACT',
    timeText: safeWindow || t?.safeStateSafeTime || 'Clear weather window available within 24 hours.',
    whyText: weatherRiskReason || t?.safeStateSafeWhy || 'Low wind and clear skies ensure high treatment retention and zero rain wash-off.',
  }

  if (weatherRisk === 'high' || current.precipitationProbability >= 40) {
    safeState = {
      badgeClass: 'state-avoid',
      icon: '🔴',
      statusText: t?.safeStateAvoid || 'AVOID SPRAYING',
      timeText: t?.safeStateAvoidTime || 'Do not spray during high wind or immediate rain forecast.',
      whyText: weatherRiskReason || t?.safeStateAvoidWhy || 'Rain expected soon. Spraying now will wash away treatment and pollute soil without protecting foliage.',
    }
  } else if (weatherRisk === 'medium' || current.precipitationProbability >= 15) {
    safeState = {
      badgeClass: 'state-wait',
      icon: '🟡',
      statusText: t?.safeStateWait || 'WAIT 24 HOURS',
      timeText: safeWindow || t?.safeStateWaitTime || 'Wait for upcoming dry morning window.',
      whyText: weatherRiskReason || t?.safeStateWaitWhy || 'High ambient moisture and light rain risk may reduce spray adherence. Delaying spray ensures maximum impact.',
    }
  }

  const hours = (forecast || []).slice(0, 48)
  const actionWindow = findBestActionWindow(hours.length ? hours : [])

  return (
    <section className="weather-centerpiece" aria-labelledby="weather-heading">
      <h3 id="weather-heading" className="section-label">
        {headerText}
      </h3>

      <div className={`safe-to-act-card ${safeState.badgeClass}`}>
        <div className="safe-to-act-header">
          <span className="safe-state-badge">
            <span className="safe-state-dot">{safeState.icon}</span>
            <span className="safe-state-title">{safeState.statusText}</span>
          </span>
          <span className="safe-action-label">{t?.safeActionWindowTitle || 'SAFE-TO-ACT WINDOW'}</span>
        </div>

        <div className="safe-time-box">
          <span className="time-clock-icon">⏰</span>
          <span className="safe-time-text">{safeState.timeText}</span>
        </div>

        <div className="safe-why-box">
          <strong className="why-label">{t?.whyLabel || 'Why?'}</strong>
          <p className="why-text">{safeState.whyText}</p>
        </div>
      </div>

      <div className="compact-weather-card">
        <div className="weather-current-row">
          <div className="current-temp-block">
            <WeatherIcon kind={getWeatherKind(current.precipitationProbability)} />
            <span className="current-temp-val">{Math.round(current.temperature)}°C</span>
          </div>

          <div className="current-metrics-grid">
            <div className="metric-item">
              <span className="metric-label">{humidityText}</span>
              <span className="metric-val">{current.humidity}%</span>
            </div>
            <div className="metric-item">
              <span className="metric-label">{rainStatusText}</span>
              <span className="metric-val">{current.precipitationProbability}%</span>
            </div>
            <div className="metric-item">
              <span className="metric-label">{windText}</span>
              <span className="metric-val">{current.windSpeed} km/h</span>
            </div>
          </div>
        </div>

        <div className="daily-forecast-strip">
          {days.map((day) => (
            <div key={day.dayName} className="daily-strip-item">
              <span className="daily-day-name">{day.dayName}</span>
              <WeatherIcon kind={day.condition} />
              <span className="daily-temp">{day.maxTemp}°C</span>
            </div>
          ))}
        </div>
      </div>

      {hours.length > 0 && (
        <>
          <div className="timeline-scroll" role="img" aria-label="48-hour weather forecast timeline">
            <div className="timeline-track">
              {hours.map((hour, index) => {
                const kind = getWeatherKind(hour.precipitationProbability)
                const isRecommended =
                  index >= actionWindow.start && index < actionWindow.end
                const showDayLabel =
                  index === 0 ||
                  formatDayLabel(hour.time) !== formatDayLabel(hours[index - 1].time)

                return (
                  <div
                    key={hour.time}
                    className={`timeline-hour ${isRecommended ? 'recommended' : ''}`}
                    title={`${formatDayLabel(hour.time)} ${formatHourLabel(hour.time)} — ${hour.temperature ?? '—'}°C, ${hour.precipitationProbability ?? 0}% rain`}
                  >
                    {showDayLabel && (
                      <span className="timeline-day">{formatDayLabel(hour.time)}</span>
                    )}
                    <WeatherIcon kind={kind} />
                    <span className="timeline-time">{formatHourLabel(hour.time)}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <p className="timeline-legend">
            <span className="legend-swatch recommended" aria-hidden="true" />
            {legendText}
          </p>
        </>
      )}

      {safetyNote && <p className="weather-note">⚠️ {safetyNote}</p>}
    </section>
  )
}
