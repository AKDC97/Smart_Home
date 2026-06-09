import express from 'express';
import { getPropertyDashboard } from '../config/controllers/propertyController.js';

const router = express.Router();

router.get('/:id/dashboard', getPropertyDashboard);

export default router;