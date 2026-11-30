import { Router } from 'express';
import { WeatherProvider } from '../providers/weather/weatherProvider.js';

const router = Router();
const weatherProvider = new WeatherProvider();

// GET /api/v1/weather?lat=26.91&lon=75.78
router.get('/', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat as string) || 28.643;
    const lon = parseFloat(req.query.lon as string) || 77.2194;
    const data = await weatherProvider.getWeather(lat, lon);
    return res.json({ data });
  } catch (error: any) {
    console.error('Error fetching weather:', error);
    return res.status(500).json({ error: { code: 'WEATHER_UNAVAILABLE', message: 'Weather data unavailable.' } });
  }
});

export default router;
