import { Router } from 'express';
import { IncidentController } from '../controllers/incident.controller';
import {
  validateCreateIncidentPayload,
  validateIncidentSearchQuery,
  validateUpdateIncidentPayload
} from '../middlewares/validateIncident.middleware';

const router = Router();

router.post('/', validateCreateIncidentPayload, IncidentController.createIncident);
router.get('/', validateIncidentSearchQuery, IncidentController.getIncidents);
router.patch('/:id', validateUpdateIncidentPayload, IncidentController.updateIncidentStatus);

export default router;