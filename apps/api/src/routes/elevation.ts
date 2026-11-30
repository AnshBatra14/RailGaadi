import { Router } from 'express';
import { ElevationProvider } from '../providers/elevation/elevationProvider.js';
import { RailRadarProvider } from '../providers/train/railRadarProvider.js';

const router = Router();
const elevationProvider = new ElevationProvider();
const railRadar = new RailRadarProvider();

// GET /api/v1/routes/:routeId/elevation
router.get('/:routeId/elevation', async (req, res) => {
  try {
    const { routeId } = req.params;
    const train = await railRadar.getTrainById(routeId);
    if (!train) {
      return res.status(404).json({ error: { code: 'TRAIN_NOT_FOUND', message: 'Train route not found for elevation.' } });
    }
    const elevationData = await elevationProvider.getRouteElevation(train.route);
    return res.json({ data: elevationData });
  } catch (error: any) {
    console.error('Error fetching route elevation:', error);
    return res.status(500).json({ error: { code: 'ELEVATION_UNAVAILABLE', message: 'Elevation data unavailable.' } });
  }
});

export default router;
