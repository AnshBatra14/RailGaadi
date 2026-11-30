import { Router } from 'express';
import { RailRadarProvider } from '../providers/train/railRadarProvider.js';

const router = Router();
const railRadar = new RailRadarProvider();

// GET /api/v1/trains/between?from=Mumbai%20Central&to=New%20Delhi&date=2026-08-13
router.get('/between', async (req, res) => {
  try {
    const { resolveStationCode } = await import('../data/stations.js');
    const rawFrom = (req.query.from as string) || '';
    const rawTo = (req.query.to as string) || '';
    const date = (req.query.date as string) || new Date().toISOString().split('T')[0];

    if (!rawFrom.trim() || !rawTo.trim()) {
      return res.status(400).json({ error: { code: 'INVALID_PARAMS', message: 'Both "from" and "to" station codes or names are required.' } });
    }

    const fromCode = resolveStationCode(rawFrom);
    const toCode = resolveStationCode(rawTo);

    const trains = await railRadar.getTrainsBetween(fromCode, toCode, date);
    return res.json({ data: trains, date, fromCode, toCode, count: trains.length });
  } catch (error) {
    console.error('Error fetching trains between stations:', error);
    return res.status(500).json({ error: { code: 'TRAINS_BETWEEN_ERROR', message: 'Failed to fetch trains between stations.' } });
  }
});
router.get('/search', async (req, res) => {
  try {
    const query = (req.query.q as string) || '';
    if (!query.trim()) {
      return res.json({ data: [] });
    }
    const results = await railRadar.searchTrains(query);
    return res.json({ data: results });
  } catch (error) {
    console.error('Error searching trains:', error);
    return res.status(500).json({ error: { code: 'TRAIN_SEARCH_ERROR', message: 'Failed to search trains.' } });
  }
});

// GET /api/v1/trains/:trainId/status
router.get('/:trainId/status', async (req, res) => {
  try {
    const { trainId } = req.params;
    const date = req.query.date as string | undefined;
    const status = await railRadar.getTrainStatus(trainId, date);
    if (!status) {
      return res.status(404).json({ error: { code: 'TRAIN_NOT_FOUND', message: 'Train status not found.' } });
    }
    return res.json(status);
  } catch (error) {
    console.error('Error getting train status:', error);
    return res.status(500).json({ error: { code: 'TRAIN_STATUS_ERROR', message: 'Failed to fetch train status.' } });
  }
});

// GET /api/v1/trains/:trainId (full details with route)
router.get('/:trainId', async (req, res) => {
  try {
    const { trainId } = req.params;
    const train = await railRadar.getTrainById(trainId);
    if (!train) {
      return res.status(404).json({ error: { code: 'TRAIN_NOT_FOUND', message: 'Train not found.' } });
    }
    return res.json({ data: train });
  } catch (error) {
    console.error('Error getting train:', error);
    return res.status(500).json({ error: { code: 'TRAIN_ERROR', message: 'Failed to fetch train.' } });
  }
});

// GET /api/v1/trains/:trainId/route (GeoJSON coordinates)
router.get('/:trainId/route-geometry', async (req, res) => {
  try {
    const { trainId } = req.params;
    const coords = await railRadar.getRouteGeometry(trainId);
    return res.json({ data: { coordinates: coords } });
  } catch (error) {
    console.error('Error getting route geometry:', error);
    return res.status(500).json({ error: { code: 'ROUTE_ERROR', message: 'Failed to fetch route geometry.' } });
  }
});

export default router;
