// server/src/routes/share.routes.ts
import { Router } from 'express';
import { getSharedSnippet } from '../controllers/snippet.controller';
const router = Router();
router.get('/:slug', getSharedSnippet);
export default router;
