// server/src/routes/snippet.routes.ts
import { Router } from 'express';
import { createSnippet, getSnippets, getSnippetById, updateSnippet, deleteSnippet, shareSnippet, togglePin } from '../controllers/snippet.controller';
import { authenticate } from '../middleware/auth';
const router = Router();
router.use(authenticate);
router.post('/', createSnippet);
router.get('/', getSnippets);
router.get('/:id', getSnippetById);
router.put('/:id', updateSnippet);
router.delete('/:id', deleteSnippet);
router.post('/:id/share', shareSnippet);
router.post('/:id/pin', togglePin);
export default router;
