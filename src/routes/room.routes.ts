import { Router } from 'express';
import { RoomController } from '../controllers/room.controller';
import { authenticate, authorize } from '../middlewares/auth.middleware';
import {
  validateCreateRoomPayload,
  validateUpdateRoomPayload
} from '../middlewares/validateRoom.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), RoomController.getRooms);
router.post('/', authorize('ADMIN'), validateCreateRoomPayload, RoomController.createRoom);
router.patch('/:id', authorize('ADMIN'), validateUpdateRoomPayload, RoomController.updateRoom);

export default router;