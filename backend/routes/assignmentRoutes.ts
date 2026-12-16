import { Router } from 'express';
import {
  createAssignment,
  deleteAssignment,
  getAssignmentById,
  getAssignments,
  updateAssignment,
  updateAssignmentStatus,
} from '../controllers/assignmentController.ts';
import { requireAuth } from '../middleware/auth.ts';

const router = Router();

router.use(requireAuth);

router.post('/', createAssignment);
router.get('/', getAssignments);
router.get('/:id', getAssignmentById);
router.put('/:id', updateAssignment);
router.patch('/:id/status', updateAssignmentStatus);
router.delete('/:id', deleteAssignment);

export default router;
