import { Router, Request, Response } from 'express';
import multer from 'multer';
import { toPngBuffer } from '../utils/image';
import { generateLocalizedText, generateBanner } from '../services/gemini';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/generate', upload.single('logo'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Logo file is required' });
      return;
    }

    const { headlines, language } = req.body as { headlines?: string; language?: string };

    if (!headlines?.trim()) {
      res.status(400).json({ error: 'At least one headline is required' });
      return;
    }
    if (!language?.trim()) {
      res.status(400).json({ error: 'Language is required' });
      return;
    }

    const headlineList = headlines
      .split('\n')
      .map((h) => h.trim())
      .filter(Boolean);

    if (headlineList.length === 0) {
      res.status(400).json({ error: 'No valid headlines provided' });
      return;
    }

    const pngBuffer = await toPngBuffer(req.file.buffer, req.file.mimetype);
    const logoPngBase64 = pngBuffer.toString('base64');

    const results = await Promise.all(
      headlineList.map(async (headline) => {
        const localizedText = await generateLocalizedText(headline, language);
        const image = await generateBanner(headline, language, localizedText, logoPngBase64);
        return { headline, localizedText, image };
      })
    );

    res.json({ results });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    console.error('[generate]', message);
    res.status(500).json({ error: message });
  }
});

export default router;
