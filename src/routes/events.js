import { Router } from 'express';
import {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  exportRegistrations,
} from '../controllers/eventController.js';
import auth from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import createUpload from '../middlewares/upload.js';
import { createEventSchema, updateEventSchema, eventQuerySchema } from '../validations/event.js';

const router = Router();
const upload = createUpload('events');

router.get('/', validate(eventQuerySchema), getEvents);
router.get('/:id', getEvent);


router.post(
  '/',
  auth,
  upload.single('image'),
  validate(createEventSchema),
  createEvent
);

router.put(
  '/:id',
  auth,
  upload.single('image'),
  validate(updateEventSchema),
  updateEvent
);

router.delete('/:id', auth, deleteEvent);
router.get('/:id/export', auth, exportRegistrations);

export default router;
