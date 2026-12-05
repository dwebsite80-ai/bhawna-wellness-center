import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { INITIAL_SITE_DATA } from './src/data/seedContent';
import type {
  AppointmentRecord,
  AppointmentStatus,
  ContactEnquiry,
  SiteData,
} from './src/types/wellness';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const UPLOADS_DIR = path.resolve(__dirname, 'public', 'uploads');

interface PersistedStore {
  siteData: SiteData;
  appointments: AppointmentRecord[];
  enquiries: ContactEnquiry[];
  adminCredential?: {
    salt: string;
    hash: string;
    createdAt: string;
  };
}

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function loadStore(): PersistedStore {
  ensureDirs();
  if (!fs.existsSync(STORE_PATH)) {
    const initial: PersistedStore = {
      siteData: structuredClone(INITIAL_SITE_DATA),
      appointments: [],
      enquiries: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as PersistedStore;
    if (!parsed.siteData) {
      throw new Error('Invalid store format');
    }
    return parsed;
  } catch {
    const fallback: PersistedStore = {
      siteData: structuredClone(INITIAL_SITE_DATA),
      appointments: [],
      enquiries: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function saveStore(store: PersistedStore) {
  ensureDirs();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

// Runtime session secret (process.env.ADMIN_SESSION_SECRET or ephemeral secure random)
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length >= 16
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

function signAdminToken(ttlSeconds = 60 * 60 * 8): string {
  const payload = {
    role: 'admin',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    if (payload.role !== 'admin' || typeof payload.exp !== 'number') return false;
    return payload.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function hashPasscode(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function safeEqualStrings(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

// Simple in-memory rate limiter for public submissions and login attempts
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'Invalid or expired admin session' });
    return;
  }
  next();
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function validateIndianMobile(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (/^[6-9]\d{9}$/.test(normalized)) {
    return normalized;
  }
  return null;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));

  // Serve uploaded files safely from /uploads
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Public site content endpoint (published items only, zero PII)
  app.get('/api/site-data', (_req, res) => {
    const store = loadStore();
    const { siteData } = store;
    res.json({
      settings: siteData.settings,
      services: siteData.services.filter((s) => s.published),
      programs: siteData.programs.filter((p) => p.published),
      products: siteData.products.filter((p) => p.published),
      media: siteData.media.filter((m) => m.published).sort((a, b) => a.order - b.order),
      reviews: siteData.reviews.filter((r) => r.published),
      transformations: siteData.transformations.filter(
        (t) => t.published && t.permissionConfirmed,
      ),
      blogPosts: siteData.blogPosts.filter((b) => b.published),
      faqs: siteData.faqs.filter((f) => f.published),
      offers: siteData.offers.filter((o) => o.published),
    });
  });

  // Public appointment submission
  app.post('/api/appointments', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`appt:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }

    const fullName = sanitizeText(req.body?.fullName, 100);
    const mobileRaw = sanitizeText(req.body?.mobileNumber, 20);
    const service = sanitizeText(req.body?.service, 120);
    const preferredDate = sanitizeText(req.body?.preferredDate, 20);
    const preferredTime = sanitizeText(req.body?.preferredTime, 60);
    const message = sanitizeText(req.body?.message, 600);
    const consent = req.body?.consent === true;

    if (!fullName || !service || !preferredDate || !preferredTime || !consent) {
      res.status(400).json({ error: 'Please complete all required fields and privacy consent.' });
      return;
    }

    const mobileNumber = validateIndianMobile(mobileRaw);
    if (!mobileNumber) {
      res.status(400).json({ error: 'Please provide a valid 10-digit Indian mobile number.' });
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
      res.status(400).json({ error: 'Please select a valid date.' });
      return;
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    if (preferredDate < todayIso) {
      res.status(400).json({ error: 'Preferred date must be today or in the future.' });
      return;
    }

    const store = loadStore();
    const record: AppointmentRecord = {
      id: `apt-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      fullName,
      mobileNumber,
      service,
      preferredDate,
      preferredTime,
      message,
      consent: true,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    store.appointments.unshift(record);
    saveStore(store);

    res.status(201).json({
      appointment: {
        id: record.id,
        status: record.status,
        preferredDate: record.preferredDate,
        preferredTime: record.preferredTime,
      },
    });
  });

  // Public contact enquiry submission
  app.post('/api/enquiries', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`enq:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }

    const name = sanitizeText(req.body?.name, 100);
    const phoneRaw = sanitizeText(req.body?.phone, 20);
    const subject = sanitizeText(req.body?.subject, 120) || 'General Enquiry';
    const message = sanitizeText(req.body?.message, 800);

    const phone = validateIndianMobile(phoneRaw);
    if (!name || !phone || !message) {
      res.status(400).json({ error: 'Please enter your name, valid mobile number, and message.' });
      return;
    }

    const store = loadStore();
    const enquiry: ContactEnquiry = {
      id: `enq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name,
      phone,
      subject,
      message,
      createdAt: new Date().toISOString(),
      resolved: false,
    };
    store.enquiries.unshift(enquiry);
    saveStore(store);

    res.status(201).json({ id: enquiry.id, received: true });
  });

  // Admin auth status (never reveals secrets)
  app.get('/api/admin/auth-status', (_req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.json({ configured: true, source: 'env' });
      return;
    }
    const store = loadStore();
    if (store.adminCredential?.hash) {
      res.json({ configured: true, source: 'claimed' });
      return;
    }
    res.json({ configured: false, source: 'setup_required' });
  });

  // One-time first-run admin claim when ADMIN_PASSCODE env var is unset
  app.post('/api/admin/setup', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.status(403).json({ error: 'Admin passcode is already managed via server environment.' });
      return;
    }
    const store = loadStore();
    if (store.adminCredential?.hash) {
      res.status(409).json({ error: 'Admin passcode has already been claimed.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 8 || passcode.length > 72) {
      res.status(400).json({ error: 'Passcode must be between 8 and 72 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(passcode, salt);
    store.adminCredential = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = signAdminToken();
    res.status(201).json({ token });
  });

  // Admin login
  app.post('/api/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      if (!safeEqualStrings(passcode, envPasscode)) {
        res.status(401).json({ error: 'Invalid admin passcode.' });
        return;
      }
      res.json({ token: signAdminToken() });
      return;
    }

    const store = loadStore();
    if (!store.adminCredential?.hash || !store.adminCredential?.salt) {
      res.status(400).json({ error: 'Admin setup required before login.' });
      return;
    }

    const computed = hashPasscode(passcode, store.adminCredential.salt);
    const aBuf = Buffer.from(computed, 'hex');
    const bBuf = Buffer.from(store.adminCredential.hash, 'hex');
    if (aBuf.length !== bBuf.length || !crypto.timingSafeEqual(aBuf, bBuf)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }

    res.json({ token: signAdminToken() });
  });

  // Protected admin dashboard data fetch (includes unpublished items, appointments, enquiries)
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const store = loadStore();
    res.json({
      siteData: store.siteData,
      appointments: store.appointments,
      enquiries: store.enquiries,
      storageNote: 'Server file persistence (data/store.json). Firebase/Cloud database is not configured.',
    });
  });

  // Protected admin siteData save
  app.put('/api/admin/site-data', requireAdmin, (req, res) => {
    const incoming = req.body as Partial<SiteData> | undefined;
    if (!incoming || !incoming.settings) {
      res.status(400).json({ error: 'Valid siteData payload is required.' });
      return;
    }
    const store = loadStore();
    store.siteData = {
      settings: incoming.settings,
      services: Array.isArray(incoming.services) ? incoming.services : store.siteData.services,
      programs: Array.isArray(incoming.programs) ? incoming.programs : store.siteData.programs,
      products: Array.isArray(incoming.products) ? incoming.products : store.siteData.products,
      media: Array.isArray(incoming.media) ? incoming.media : store.siteData.media,
      reviews: Array.isArray(incoming.reviews) ? incoming.reviews : store.siteData.reviews,
      transformations: Array.isArray(incoming.transformations)
        ? incoming.transformations
        : store.siteData.transformations,
      blogPosts: Array.isArray(incoming.blogPosts) ? incoming.blogPosts : store.siteData.blogPosts,
      faqs: Array.isArray(incoming.faqs) ? incoming.faqs : store.siteData.faqs,
      offers: Array.isArray(incoming.offers) ? incoming.offers : store.siteData.offers,
    };
    saveStore(store);
    res.json({ ok: true, siteData: store.siteData });
  });

  // Protected appointment status update
  app.patch('/api/admin/appointments/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const validStatuses: AppointmentStatus[] = [
      'Pending',
      'Confirmed',
      'Rescheduled',
      'Completed',
      'Cancelled',
    ];
    const store = loadStore();
    const target = store.appointments.find((a) => a.id === id);
    if (!target) {
      res.status(404).json({ error: 'Appointment not found.' });
      return;
    }
    if (req.body?.status && validStatuses.includes(req.body.status)) {
      target.status = req.body.status;
    }
    if (typeof req.body?.preferredDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.body.preferredDate)) {
      target.preferredDate = req.body.preferredDate;
    }
    if (typeof req.body?.preferredTime === 'string' && req.body.preferredTime.trim()) {
      target.preferredTime = sanitizeText(req.body.preferredTime, 60);
    }
    if (typeof req.body?.notes === 'string') {
      target.notes = sanitizeText(req.body.notes, 400);
    }
    saveStore(store);
    res.json({ appointment: target });
  });

  app.delete('/api/admin/appointments/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    store.appointments = store.appointments.filter((a) => a.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.patch('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const target = store.enquiries.find((e) => e.id === req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    if (typeof req.body?.resolved === 'boolean') {
      target.resolved = req.body.resolved;
    }
    saveStore(store);
    res.json({ enquiry: target });
  });

  // Protected safe image upload (base64 data URL -> public/uploads/)
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, or WebP images are supported.' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be under 4 MB.' });
      return;
    }
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
    const baseName = sanitizeText(req.body?.filename, 40).replace(/[^a-zA-Z0-9_-]/g, '') || 'media';
    const fileName = `${baseName}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${ext}`;
    const resolvedPath = path.resolve(UPLOADS_DIR, fileName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }
    fs.writeFileSync(resolvedPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  // Optional Admin-only AI placement suggestion (uses GEMINI_API_KEY only if configured)
  app.post('/api/admin/suggest-placement', requireAdmin, async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured in Secrets. You can still assign category and placement manually.',
      });
      return;
    }
    const imageUrl = sanitizeText(req.body?.imageUrl, 240);
    const notes = sanitizeText(req.body?.notes, 200);
    try {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `You assist the admin of Bhawna Wellness Center (Saharsa, Bihar). Based on the image filename/notes: "${imageUrl} ${notes}", suggest a JSON object with keys: category (one of Wellness Center, Interior, Healthy Breakfast, American Tea, Nutrition Products, Fitness Activities, Wellness Events, Team, Customer Journeys), placement (short website placement string), captionEn, altText. Return valid JSON only.`,
      });
      const text = response.text?.trim() || '{}';
      const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
      res.json({ suggestion: JSON.parse(cleaned), requiresApproval: true });
    } catch {
      res.status(500).json({ error: 'Could not generate AI suggestion. Please assign placement manually.' });
    }
  });

  // Vite dev middleware or static dist serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bhawna Wellness Center server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
