import express from 'express';
import { ExternalDataService } from '../services/externalDataService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const location = String(req.query.location || 'Delhi');
    const weather = await ExternalDataService.getWeatherData(location);
    res.json(weather);
  } catch (error) {
    console.error('Error loading weather endpoint data:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
