import { Router, Request, Response } from 'express';
import { uploadImage } from '../services/uploadService';

const router = Router();

router.post('/evidence', async (req: Request, res: Response) => {
  try {
    const { image } = req.body;
    if (!image) return res.status(400).json({ error: 'No image provided' });
    const url = await uploadImage(image, 'pingsafe/evidence');
    res.json({ url });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

export default router;
