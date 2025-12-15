import express from 'express';
import {
  saveWoningData,
  getWoningData,
  getAllWoningData
} from '../controllers/dataController.js';

const router = express.Router();

// POST /api/data - Sla woninggegevens op
router.post('/', saveWoningData);

// GET /api/data/:username - Haal woninggegevens voor specifieke gebruiker op
router.get('/:username', getWoningData);

// GET /api/data - Haal alle woningdata op (voor DataTable)
router.get('/', getAllWoningData);

export default router;
