import { Router } from 'express';
import { register, login, me } from '../controllers/authController.js';
import validate from '../middlewares/validate.js';
import auth from '../middlewares/auth.js';
import { registerSchema, loginSchema } from '../validations/auth.js';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', auth, me);

export default router;
