import { Router } from 'express';
import { list, create, update, remove } from '../controllers/endpoint.controller.js';
import auth from '../middleware/auth.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();

router.use(auth);
router.get('/:projectId/endpoints', validateObjectId('projectId'), list);
router.post('/:projectId/endpoints', validateObjectId('projectId'), create);
router.put('/:endpointId', validateObjectId('endpointId'), update);
router.delete('/:endpointId', validateObjectId('endpointId'), remove);

export default router;
