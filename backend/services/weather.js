const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Fetch 72-hour weather forecast from Open-Meteo (no API key required).
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise<{ forecast: Array<{ time: string, temperature: number, humidity: number, precipitationProbability: number, windSpeed: number }>, current: object, dailySummary: Array<{ dayName: string, maxTemp: number, maxRain: number, condition: 'sun' | 'cloud' | 'rain' }> }>}
 */
async function callWeatherAPI(lat, lng) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    hourly: 'temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m',
    forecast_days: '3',
    timezone: 'auto',
  });

  let response;
  try {
    response = await fetch(`${OPEN_METEO_URL}?${params}`);
  } catch (err) {
    throw new Error(`Weather service unreachable: ${err.message || 'Network error'}`);
  }

  if (!response.ok) {
    throw new Error(`Weather service returned status ${response.status}`);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('Weather service returned invalid data.');
  }

  const hourly = data.hourly;
  if (!hourly?.time?.length) {
    throw new Error('Weather forecast data is unavailable for this location.');
  }

  const forecast = hourly.time.slice(0, 72).map((time, i) => ({
    time,
    temperature: hourly.temperature_2m?.[i] ?? null,
    humidity: hourly.relative_humidity_2m?.[i] ?? null,
    precipitationProbability: hourly.precipitation_probability?.[i] ?? null,
    windSpeed: hourly.wind_speed_10m?.[i] ?? null,
  }));

  const current = {
    temperature: forecast[0]?.temperature ?? 25,
    humidity: forecast[0]?.humidity ?? 60,
    precipitationProbability: forecast[0]?.precipitationProbability ?? 0,
    windSpeed: forecast[0]?.windSpeed ?? 10,
  };

  // Group into 3 daily chunks of 24h
  const dailySummary = [];
  for (let d = 0; d < 3; d++) {
    const chunk = forecast.slice(d * 24, (d + 1) * 24);
    if (!chunk.length) break;

    const temps = chunk.map((h) => h.temperature).filter((t) => t !== null);
    const rains = chunk.map((h) => h.precipitationProbability).filter((r) => r !== null);
    const maxTemp = temps.length ? Math.round(Math.max(...temps)) : 25;
    const maxRain = rains.length ? Math.max(...rains) : 0;

    let condition = 'sun';
    if (maxRain >= 40) condition = 'rain';
    else if (maxRain >= 15) condition = 'cloud';

    const date = new Date(chunk[0].time);
    const dayName = d === 0 ? 'Today' : date.toLocaleDateString(undefined, { weekday: 'short' });

    dailySummary.push({
      dayName,
      maxTemp,
      maxRain,
      condition,
    });
  }

  return { forecast, current, dailySummary };
}

module.exports = { callWeatherAPI };

