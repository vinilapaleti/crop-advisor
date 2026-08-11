const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Fetch 72-hour weather forecast from Open-Meteo (no API key required).
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise<{ forecast: Array<{ time: string, temperature: number, precipitationProbability: number, windSpeed: number }> }>}
 */
async function callWeatherAPI(lat, lng) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    hourly: 'temperature_2m,precipitation_probability,wind_speed_10m',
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
    precipitationProbability: hourly.precipitation_probability?.[i] ?? null,
    windSpeed: hourly.wind_speed_10m?.[i] ?? null,
  }));

  return { forecast };
}

module.exports = { callWeatherAPI };
