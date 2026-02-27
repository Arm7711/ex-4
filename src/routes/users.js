import { Router } from 'express';
import { updateAvatar, getProfile } from '../controllers/userController.js';
import auth from '../middlewares/auth.js';
import createUpload from '../middlewares/upload.js';

const router = Router();
const upload = createUpload('avatars');


router.get('/profile', auth, getProfile);
router.post('/avatar', auth, upload.single('avatar'), updateAvatar);

export default router;
