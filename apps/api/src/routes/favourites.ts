import { Router } from 'express';

const router = Router();
// In-memory favourites store for MVP
let favouritesList: string[] = ['12951', '12002'];

// GET /api/v1/favourites
router.get('/', (req, res) => {
  return res.json({ data: favouritesList });
});

// POST /api/v1/favourites
router.post('/', (req, res) => {
  const { trainId } = req.body;
  if (trainId && !favouritesList.includes(trainId)) {
    favouritesList.push(trainId);
  }
  return res.json({ data: favouritesList });
});

// DELETE /api/v1/favourites/:trainId
router.delete('/:trainId', (req, res) => {
  const { trainId } = req.params;
  favouritesList = favouritesList.filter(id => id !== trainId);
  return res.json({ data: favouritesList });
});

export default router;
