import { Router } from 'express';
import { list, create, get, remove } from '../controllers/project.controller.js';
import auth from '../middleware/auth.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();

router.use(auth);
router.get('/', list);
router.post('/', create);
router.get('/:projectId', validateObjectId('projectId'), get);
router.delete('/:projectId', validateObjectId('projectId'), remove);

export default router;
