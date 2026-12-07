import { Router } from 'express';
import { IncidentController } from '../controllers/incident.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateCreateIncidentPayload,
  validateIncidentSearchQuery,
  validateUpdateIncidentPayload
} from '../middlewares/validateIncident.middleware';

const router = Router();

router.use(authenticate);

router.post('/', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateCreateIncidentPayload, IncidentController.createIncident);
router.get('/', authorize('ADMIN', 'GUARDA'), validateIncidentSearchQuery, IncidentController.getIncidents);
router.patch('/:id', authorize('ADMIN', 'GUARDA'), validateUpdateIncidentPayload, IncidentController.updateIncidentStatus);

export default router;