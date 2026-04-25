const getOpenWeatherBaseUrl = () => process.env.OPENWEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5';
const getOpenWeatherApiKey = () => process.env.OPENWEATHER_API_KEY || '';
const getRequestTimeoutMs = () => Number(process.env.OPENWEATHER_TIMEOUT_MS || 10000);
const getCacheTtlMs = () => Number(process.env.OPENWEATHER_CACHE_TTL_MS || 15 * 60 * 1000);

const weatherCache = new Map();

const buildMockWeather = (location) => ({
  location,
  temperature: 28,
  humidity: 65,
  rainfall: 2.5,
  weather_condition: 'Partly Cloudy',
  date: new Date().toISOString().split('T')[0],
  source: 'fallback'
});

const getCachedValue = (key) => {
  const cached = weatherCache.get(key);
  if (!cached) return null;
  if (Date.now() - cached.timestamp > getCacheTtlMs()) {
    weatherCache.delete(key);
    return null;
  }
  return cached.value;
};

const setCachedValue = (key, value) => {
  weatherCache.set(key, { value, timestamp: Date.now() });
};

export class WeatherApiService {
  static async getWeatherData(location) {
    const cacheKey = String(location || 'default').toLowerCase();
    const cached = getCachedValue(cacheKey);
    const openWeatherApiKey = getOpenWeatherApiKey();

    if (!openWeatherApiKey) {
      console.warn('OpenWeather API key missing, using fallback weather data');
      return cached || buildMockWeather(location);
    }

    const geoMatch = location?.match(/(-?\d+\.?\d*),\s*(-?\d+\.?\d*)/);
    const params = new URLSearchParams({
      units: 'metric',
      appid: openWeatherApiKey
    });

    if (geoMatch) {
      params.set('lat', geoMatch[1]);
      params.set('lon', geoMatch[2]);
    } else {
      params.set('q', location || 'Delhi');
    }

    const url = `${getOpenWeatherBaseUrl()}/weather?${params.toString()}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), getRequestTimeoutMs());

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json'
        }
      });
      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`OpenWeather request failed with status ${response.status}`);
      }

      const payload = await response.json();
      console.log('OpenWeather response keys:', Object.keys(payload || {}));

      const weather = {
        location: payload?.name || location,
        temperature: payload?.main?.temp ?? 28,
        humidity: payload?.main?.humidity ?? 65,
        rainfall: payload?.rain?.['1h'] ?? payload?.rain?.['3h'] ?? 0,
        weather_condition: payload?.weather?.[0]?.main || 'Unknown',
        date: new Date().toISOString().split('T')[0],
        source: 'live'
      };
      setCachedValue(cacheKey, weather);
      return weather;
    } catch (error) {
      clearTimeout(timeout);
      console.warn('OpenWeather request failed, using cached or fallback weather:', error.message);
      return cached || buildMockWeather(location);
    }
  }
}

export default WeatherApiService;
