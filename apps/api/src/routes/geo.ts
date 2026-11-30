import { Router } from 'express';
import { GeoProvider } from '../providers/geo/geoProvider.js';

const router = Router();
const geoProvider = new GeoProvider();

// GET /api/v1/geo/nearby?lat=26.91&lon=75.78&trainId=12951
router.get('/nearby', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat as string) || 26.91;
    const lon = parseFloat(req.query.lon as string) || 75.78;
    const trainId = (req.query.trainId as string) || '12951';

    const pois = await geoProvider.getNearbyPOIs(lat, lon, trainId);
    return res.json({ data: pois });
  } catch (error: any) {
    console.error('Error fetching nearby geo POIs:', error);
    return res.status(500).json({ error: { code: 'GEO_DATA_UNAVAILABLE', message: 'Geographic context data unavailable.' } });
  }
});

// GET /api/v1/geo/stations?q=mumbai
router.get('/stations', async (req, res) => {
  try {
    const { searchStations } = await import('../data/stations.js');
    const query = (req.query.q as string) || '';
    const stations = searchStations(query);
    return res.json({ data: stations });
  } catch (error: any) {
    console.error('Error searching stations:', error);
    return res.status(500).json({ error: { code: 'STATION_SEARCH_ERROR', message: 'Station search failed.' } });
  }
});

export default router;
