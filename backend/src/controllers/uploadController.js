import { asyncHandler } from '../utils/asyncHandler.js';

// Returns a URL the frontend can attach to an entry's `screenshots` array.
// The file itself is already on disk by the time this runs (multer wrote it).
export const uploadScreenshot = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file received.' });
  }
  res.status(201).json({
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename
  });
});
