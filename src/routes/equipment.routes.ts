import { Router } from 'express';
import { EquipmentController } from '../controllers/equipment.controller';
import {
  validateCreateEquipmentPayload,
  validateEquipmentSearchQuery,
  validateUpdateEquipmentPayload
} from '../middlewares/validateEquipment.middleware';

const router = Router();

router.post('/', validateCreateEquipmentPayload, EquipmentController.createEquipment);
router.get('/', validateEquipmentSearchQuery, EquipmentController.getEquipment);
router.patch('/:id', validateUpdateEquipmentPayload, EquipmentController.updateEquipment);

export default router;