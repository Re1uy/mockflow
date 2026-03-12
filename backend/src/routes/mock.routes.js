import { Router } from 'express';
import { handle } from '../controllers/mock.controller.js';

const router = Router();

router.all('/:projectId/*', handle);

export default router;
