import express from 'express';
import {
  createOrUpdateUser,
  getUser,
  getAllUsers
} from '../controllers/userController.js';

const router = express.Router();

// GET /api/users - Haal alle gebruikers op (moet VOOR /:username)
router.get('/', getAllUsers);

// POST /api/users - Maak of update gebruiker
router.post('/', createOrUpdateUser);

// GET /api/users/:username - Haal specifieke gebruiker op
router.get('/:username', getUser);

export default router;
