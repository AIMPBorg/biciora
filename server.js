import compression from 'compression';
import express from 'express';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const firebaseConfig = JSON.parse(
  readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8'),
);

const adminApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: applicationDefault(),
        projectId: firebaseConfig.projectId,
      });

const adminDb = getAdminFirestore(adminApp, firebaseConfig.firestoreDatabaseId);
const adminAuth = getAdminAuth(adminApp);

const app = express();
app.disable('x-powered-by');
app.use(compression());
app.use(express.json({ limit: '1mb' }));

// Simple in-memory rate limiter for public booking submissions
const bookingRateMap = new Map();
function checkBookingRateLimit(ip) {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxReqs = 10;
  const entries = (bookingRateMap.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (entries.length >= maxReqs) return false;
  entries.push(now);
  bookingRateMap.set(ip, entries);
  return true;
}

const bookingPayloadSchema = z.object({
  workshopSlug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  cyclistName: z.string().trim().min(2).max(120),
  cyclistPhone: z.string().trim().min(5).max(40),
  cyclistEmail: z.string().trim().email().max(160).optional().or(z.literal('')),
  bikeDescription: z.string().trim().min(2).max(200),
  preferredDate: z.string().trim().min(4).max(32),
  notes: z.string().trim().max(1000).optional().default(''),
});

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'biciora', version: '0.1.0' });
});

// Public Workshop Directory (sanitized public fields only — never leaks ownerId)
app.get('/api/public/workshops', async (req, res) => {
  try {
    const country = typeof req.query.country === 'string' ? req.query.country.trim().toLowerCase() : '';
    const certifiedOnly = req.query.certified === 'true';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    const snap = await adminDb
      .collection('workshops')
      .where('isPublic', '==', true)
      .limit(100)
      .get();

    const workshops = [];
    for (const doc of snap.docs) {
      const d = doc.data();
      const item = {
        id: doc.id,
        name: d.name || '',
        slug: d.slug || '',
        country: d.country || '',
        city: d.city || '',
        address: d.address || '',
        phone: d.phone || '',
        whatsapp: d.whatsapp || '',
        currency: d.currency || 'USD',
        aimpbCertified: Boolean(d.aimpbCertified),
        aimpbCertCode: d.aimpbCertified ? d.aimpbCertCode || '' : '',
      };

      if (certifiedOnly && !item.aimpbCertified) continue;
      if (country && item.country.toLowerCase() !== country) continue;
      if (q) {
        const hay = `${item.name} ${item.city} ${item.country} ${item.address}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      workshops.push(item);
    }

    // Sort AIMPB-certified workshops first, then alphabetically
    workshops.sort((a, b) => {
      if (a.aimpbCertified !== b.aimpbCertified) return a.aimpbCertified ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    res.json({ workshops });
  } catch (err) {
    console.error('Error fetching public workshops:', err);
    res.status(500).json({ error: 'Unable to load public workshops directory.' });
  }
});

// Public Workshop Lookup by Slug (for online booking page)
app.get('/api/public/workshops/:slug', async (req, res) => {
  try {
    const slug = String(req.params.slug || '').trim().toLowerCase();
    if (!/^[a-z0-9-]{2,80}$/.test(slug)) {
      return res.status(400).json({ error: 'Invalid workshop slug.' });
    }
    const snap = await adminDb
      .collection('workshops')
      .where('slug', '==', slug)
      .where('isPublic', '==', true)
      .limit(1)
      .get();

    if (snap.empty) {
      return res.status(404).json({ error: 'Workshop not found.' });
    }
    const doc = snap.docs[0];
    const d = doc.data();
    res.json({
      workshop: {
        id: doc.id,
        name: d.name || '',
        slug: d.slug || '',
        country: d.country || '',
        city: d.city || '',
        address: d.address || '',
        phone: d.phone || '',
        whatsapp: d.whatsapp || '',
        currency: d.currency || 'USD',
        aimpbCertified: Boolean(d.aimpbCertified),
        aimpbCertCode: d.aimpbCertified ? d.aimpbCertCode || '' : '',
      },
    });
  } catch (err) {
    console.error('Error fetching workshop by slug:', err);
    res.status(500).json({ error: 'Unable to load workshop.' });
  }
});

// Public Order Tracking by Tracking Code (returns strictly sanitized customer-facing view)
app.get('/api/public/track/:code', async (req, res) => {
  try {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,32}$/.test(code)) {
      return res.status(400).json({ error: 'Invalid tracking code format.' });
    }

    const snap = await adminDb
      .collection('workOrders')
      .where('trackingCode', '==', code)
      .limit(1)
      .get();

    if (snap.empty) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const order = snap.docs[0].data();
    let workshopInfo = {
      name: order.workshopName || '',
      whatsapp: '',
      phone: '',
      currency: 'USD',
      aimpbCertified: false,
      aimpbCertCode: '',
      city: '',
      country: '',
    };

    if (order.workshopId) {
      const wsSnap = await adminDb.collection('workshops').doc(order.workshopId).get();
      if (wsSnap.exists) {
        const w = wsSnap.data();
        workshopInfo = {
          name: w.name || workshopInfo.name,
          whatsapp: w.whatsapp || '',
          phone: w.phone || '',
          currency: w.currency || 'USD',
          aimpbCertified: Boolean(w.aimpbCertified),
          aimpbCertCode: w.aimpbCertified ? w.aimpbCertCode || '' : '',
          city: w.city || '',
          country: w.country || '',
        };
      }
    }

    const checklistArr = Array.isArray(order.checklist) ? order.checklist : [];
    const tasksArr = Array.isArray(order.tasks) ? order.tasks : [];
    const partsArr = Array.isArray(order.parts) ? order.parts : [];

    res.json({
      tracking: {
        trackingCode: order.trackingCode,
        orderNumber: order.orderNumber,
        isQuote: Boolean(order.isQuote),
        jobType: order.jobType || 'bicycle',
        status: order.status || 'created',
        customerFirstName: String(order.customerName || '').split(' ')[0] || '',
        bikeBrand: order.bikeBrand || '',
        bikeModel: order.bikeModel || '',
        bikeSerial: order.bikeSerial || '',
        bikeYear: order.bikeYear || '',
        assignedMechanic: order.assignedMechanic || '',
        suggestedDeliveryDate: order.suggestedDeliveryDate || '',
        tasks: tasksArr.map((t) => ({
          name: t.name || '',
          category: t.category || '',
          completed: Boolean(t.completed),
          price: Number(t.price || 0),
        })),
        parts: partsArr.map((p) => ({
          name: p.name || '',
          qty: Number(p.qty || 1),
          unitPrice: Number(p.unitPrice || 0),
        })),
        checklistDone: checklistArr.filter((c) => Boolean(c.checked)).length,
        checklistTotal: checklistArr.length,
        forkSetup: order.forkSetup || null,
        shockSetup: order.shockSetup || null,
        motorSetup: order.motorSetup || null,
        mechanicNotes: order.mechanicNotes || '',
        proposedMaintenance: order.proposedMaintenance || '',
        photos: Array.isArray(order.photos) ? order.photos.slice(0, 6) : [],
        totalAmount: Number(order.totalAmount || 0),
        depositAmount: Number(order.depositAmount || 0),
        finalBalance: Number(order.finalBalance || 0),
        createdAt: order.createdAt || '',
        updatedAt: order.updatedAt || '',
        workshop: workshopInfo,
      },
    });
  } catch (err) {
    console.error('Error tracking order:', err);
    res.status(500).json({ error: 'Unable to track order.' });
  }
});

// Public Online Booking Submission (server-validated & stored in bookingRequests)
app.post('/api/public/bookings', async (req, res) => {
  try {
    const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.ip || 'unknown';
    if (!checkBookingRateLimit(ip)) {
      return res.status(429).json({ error: 'Too many requests. Please try again in a minute.' });
    }

    const parsed = bookingPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid booking data.', details: parsed.error.flatten() });
    }

    const data = parsed.data;
    const wsSnap = await adminDb
      .collection('workshops')
      .where('slug', '==', data.workshopSlug)
      .where('isPublic', '==', true)
      .limit(1)
      .get();

    if (wsSnap.empty) {
      return res.status(404).json({ error: 'Workshop not found.' });
    }

    const wsDoc = wsSnap.docs[0];
    const ws = wsDoc.data();
    const nowIso = new Date().toISOString();

    const docRef = await adminDb.collection('bookingRequests').add({
      ownerId: ws.ownerId,
      workshopId: wsDoc.id,
      workshopName: ws.name || '',
      cyclistName: data.cyclistName,
      cyclistPhone: data.cyclistPhone,
      cyclistEmail: data.cyclistEmail || '',
      bikeDescription: data.bikeDescription,
      preferredDate: data.preferredDate,
      notes: data.notes || '',
      status: 'pending',
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    res.status(201).json({ id: docRef.id, status: 'pending' });
  } catch (err) {
    console.error('Error creating booking request:', err);
    res.status(500).json({ error: 'Unable to submit booking request.' });
  }
});

// Verified endpoint to confirm caller session (for diagnostics/admin extensibility)
app.get('/api/auth/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing bearer token.' });
    }
    const idToken = authHeader.slice(7).trim();
    const decoded = await adminAuth.verifyIdToken(idToken);
    res.json({ uid: decoded.uid, email: decoded.email || null, name: decoded.name || null });
  } catch {
    res.status(401).json({ error: 'Invalid or expired token.' });
  }
});

// Static SPA serving
const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir, { maxAge: '1h', index: false }));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const port = Number(process.env.PORT || 8080);
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`Biciora running at http://localhost:${port}`);
});
