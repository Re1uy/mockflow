import { Router } from 'express';
import { list, create, update, remove } from '../controllers/endpoint.controller.js';
import auth from '../middleware/auth.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();

router.use(auth);
router.get('/projects/:projectId/endpoints', validateObjectId('projectId'), list);
router.post('/projects/:projectId/endpoints', validateObjectId('projectId'), create);
router.put('/endpoints/:endpointId', validateObjectId('endpointId'), update);
router.delete('/endpoints/:endpointId', validateObjectId('endpointId'), remove);

export default router;
