import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { uploadScreenshot } from '../controllers/uploadController.js';

const router = Router();

// protect must run first so req.user exists when multer builds the filename.
router.post('/', protect, (req, res, next) => {
  uploadImage.single('screenshot')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    next();
  });
}, uploadScreenshot);

export default router;
