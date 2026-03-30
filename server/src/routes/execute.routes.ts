// server/src/routes/execute.routes.ts
import { Router } from 'express';
import { execute, executeLimiter, getRunById, getRunHistory } from '../controllers/execute.controller';
import { authenticate, optionalAuth } from '../middleware/auth';
const router = Router();
router.post('/', executeLimiter, optionalAuth, execute);
router.get('/history', authenticate, getRunHistory);
router.get('/:id', getRunById);
export default router;
