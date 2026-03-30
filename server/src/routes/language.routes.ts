// server/src/routes/language.routes.ts
import { Router } from 'express';
import { getLanguages, getLanguageTemplate } from '../controllers/language.controller';
const router = Router();
router.get('/', getLanguages);
router.get('/:key/template', getLanguageTemplate);
export default router;
