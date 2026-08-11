function getWeatherKind(precipitationProbability) {
  const prob = precipitationProbability ?? 0
  if (prob >= 50) return 'rain'
  if (prob >= 20) return 'cloud'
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

export default function WeatherTimeline({ forecast, safeWindow, safetyNote }) {
  if (!forecast?.length) {
    return (
      <section className="weather-centerpiece" aria-labelledby="weather-heading">
        <h3 id="weather-heading" className="section-label">
          Safe to act
        </h3>
        <p className="weather-summary">{safeWindow}</p>
        {safetyNote && <p className="weather-note">{safetyNote}</p>}
      </section>
    )
  }

  const hours = forecast.slice(0, 48)
  const actionWindow = findBestActionWindow(forecast)

  return (
    <section className="weather-centerpiece" aria-labelledby="weather-heading">
      <h3 id="weather-heading" className="section-label">
        Safe to act
      </h3>
      <p className="weather-summary">{safeWindow}</p>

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
        Recommended action window highlighted in green
      </p>

      {safetyNote && <p className="weather-note">{safetyNote}</p>}
    </section>
  )
}
