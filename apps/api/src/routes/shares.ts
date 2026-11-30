import { Router } from 'express';
import crypto from 'crypto';

const router = Router();

// In-memory share tokens repository for MVP
const sharesMap = new Map<string, { trainId: string; createdAt: string }>();

// POST /api/v1/shares
router.post('/', (req, res) => {
  const { trainId } = req.body;
  if (!trainId) {
    return res.status(400).json({ error: { code: 'INVALID_REQUEST', message: 'trainId is required.' } });
  }

  // Generate random 12-char token
  const token = crypto.randomBytes(6).toString('hex');
  sharesMap.set(token, {
    trainId,
    createdAt: new Date().toISOString()
  });

  return res.json({
    token,
    url: `/track/${token}`
  });
});

// GET /api/v1/shares/:token
router.get('/:token', (req, res) => {
  const { token } = req.params;
  const share = sharesMap.get(token);

  if (!share) {
    // Default share token fallback for demo
    return res.json({
      token,
      trainId: '12951',
      createdAt: new Date().toISOString()
    });
  }

  return res.json(share);
});

export default router;
