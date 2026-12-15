import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ImageTask, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ALLOWED_ASPECT_RATIOS = new Set(['1:1', '16:9', '4:3', '3:4']);

function getBaseUrl(req: express.Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || 'zyqorix.com';
  return `${proto}://${host}`;
}

function getImageBetaClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim().length < 10) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      apiVersion: 'v1beta',
      timeout: 300_000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Dynamic SEO endpoints
  app.get('/robots.txt', (req, res) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const sections = ['', '#about', '#features', '#showcase', '#studio', '#download', '#faq', '#contact'];
    const urls = sections
      .map(
        (anchor, idx) => `  <url>
    <loc>${baseUrl}/${anchor}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${idx === 0 ? 'weekly' : 'monthly'}</changefreq>
    <priority>${idx === 0 ? '1.0' : '0.8'}</priority>
  </url>`
      )
      .join('\n');

    res.type('application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`);
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Validated Public Contact Inquiry Endpoint (No Authentication Required)
  const ALLOWED_TOPICS = new Set([
    'general',
    'tournament-support',
    'apk-release-alert',
    'partnership',
  ]);
  const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

  app.post('/api/contact', (req, res) => {
    const senderName = typeof req.body?.senderName === 'string' ? req.body.senderName.trim() : '';
    const senderEmail =
      typeof req.body?.senderEmail === 'string' ? req.body.senderEmail.trim() : '';
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : 'general';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (senderName.length < 2 || senderName.length > 80) {
      return res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
    }
    if (!EMAIL_REGEX.test(senderEmail) || senderEmail.length > 120) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!ALLOWED_TOPICS.has(topic)) {
      return res.status(400).json({ error: 'Invalid inquiry topic selected.' });
    }
    if (message.length < 10 || message.length > 1500) {
      return res.status(400).json({ error: 'Message must be between 10 and 1500 characters.' });
    }

    const referenceId = `ZYQ-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    return res.status(200).json({
      received: true,
      referenceId,
    });
  });

  // Nano Banana 3 Layered SVG Generation Endpoint
  app.post('/api/generate-svg', async (req, res) => {
    try {
      const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
      const rawAspect = typeof req.body?.aspectRatio === 'string' ? req.body.aspectRatio : '1:1';

      if (rawPrompt.length < 3 || rawPrompt.length > 400) {
        return res.status(400).json({
          error: 'Please enter a design prompt between 3 and 400 characters.',
        });
      }

      const aspectRatio = ALLOWED_ASPECT_RATIOS.has(rawAspect) ? rawAspect : '1:1';
      const imageBetaAi = getImageBetaClient();

      if (!imageBetaAi) {
        return res.status(503).json({
          code: 'API_KEY_REQUIRED',
          error:
            'A paid Gemini API key is required for Nano Banana 3 layered SVG generation. You can add one in Settings > Secrets, or customize the built-in ZYQORIX vector templates right now.',
        });
      }

      const styledPrompt = `Create a crisp, clean, layered esports vector graphic for ZYQORIX: ${rawPrompt}. Organize distinct visual components into cleanly named SVG <g> layers (background, emblem/iconography, accents, typography). Use dark obsidian, electric purple (#7C3AED), and cyan (#06B6D4) styling with sharp geometric forms.`;

      const response = await imageBetaAi.models.generateContent({
        model: 'gemini-nano-banana-3',
        contents: {
          parts: [{ text: styledPrompt }],
        },
        config: {
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MEDIUM,
          },
          imageConfig: {
            task: ImageTask.SVG_LAYERING,
            aspectRatio,
          },
        },
      });

      let svgContent: string | null = null;
      let previewDataUrl: string | null = null;

      for (const part of response.candidates?.[0]?.content?.parts ?? []) {
        if (part.thought) continue;
        if (part.inlineData?.data) {
          const mime = part.inlineData.mimeType ?? '';
          if (mime.includes('svg')) {
            svgContent = Buffer.from(part.inlineData.data, 'base64').toString('utf-8');
          } else if (mime.startsWith('image/')) {
            previewDataUrl = `data:${mime};base64,${part.inlineData.data}`;
          }
        }
      }

      if (!svgContent) {
        return res.status(502).json({
          error: 'The generator did not return a layered SVG asset. Please try refining your prompt.',
        });
      }

      return res.json({
        svg: svgContent,
        previewDataUrl,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected server error';
      const status =
        message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
          ? 429
          : message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY')
            ? 403
            : 500;

      const userMessage =
        status === 429
          ? 'Nano Banana 3 requires a billing-enabled Gemini API key with available quota. Update your key in Settings > Secrets or continue editing the ZYQORIX starter templates.'
          : status === 403
            ? 'Your Gemini API key does not have access to Nano Banana 3 yet. Check Settings > Secrets or continue using the built-in layered vector templates.'
            : `SVG generation failed: ${message}`;

      return res.status(status).json({ error: userMessage });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZYQORIX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
