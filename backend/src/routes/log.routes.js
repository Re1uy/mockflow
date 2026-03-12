import { Router } from 'express';
import { list } from '../controllers/log.controller.js';
import auth from '../middleware/auth.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();

router.get('/:projectId/logs', auth, validateObjectId('projectId'), list);

export default router;
