import { Router } from 'express';
import {
  registerForEvent,
  unregisterFromEvent,
  myRegistrations,
} from '../controllers/registrationController.js';
import auth from '../middlewares/auth.js';

const router = Router();

router.get('/my', auth, myRegistrations);
router.post('/:eventId', auth, registerForEvent);
router.delete('/:eventId', auth, unregisterFromEvent);

export default router;
