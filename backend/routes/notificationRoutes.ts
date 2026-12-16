import { Router } from 'express';
import {
  deleteNotification,
  getNotifications,
  markAllRead,
  markNotificationRead,
} from '../controllers/notificationController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();

router.use(requireAuth);

router.get('/', getNotifications);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', markNotificationRead);
router.delete('/:id', deleteNotification);

export default router;
