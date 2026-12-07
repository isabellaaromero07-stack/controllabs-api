import { Router } from 'express';
import { EquipmentController } from '../controllers/equipment.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateCreateEquipmentPayload,
  validateEquipmentSearchQuery,
  validateUpdateEquipmentPayload
} from '../middlewares/validateEquipment.middleware';

const router = Router();

router.use(authenticate);

router.post('/', authorize('ADMIN'), validateCreateEquipmentPayload, EquipmentController.createEquipment);
router.get('/', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), validateEquipmentSearchQuery, EquipmentController.getEquipment);
router.patch('/:id', authorize('ADMIN', 'GUARDA'), validateUpdateEquipmentPayload, EquipmentController.updateEquipment);

export default router;