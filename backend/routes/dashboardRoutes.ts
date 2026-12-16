import { Router } from 'express';
import {
  getRecentActivities,
  getStats,
  getUpcomingDeadlines,
} from '../controllers/dashboardController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();

router.use(requireAuth);

router.get('/stats', getStats);
router.get('/recent-activities', getRecentActivities);
router.get('/upcoming-deadlines', getUpcomingDeadlines);

export default router;
