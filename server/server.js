/**
 * ALGÉRIE SENTINEL — Backend Server v3
 * Node.js + Express + WebSocket (ws)
 *
 * Features:
 * - REST API for detections, alerts, stats
 * - WebSocket server for real-time broadcasts
 * - In-memory store (replace with PostgreSQL/MongoDB in production)
 * - JWT authentication middleware
 * - CORS configured for frontend
 *
 * Install: npm install
 * Run:     node server.js
 * Dev:     npm run dev  (uses nodemon)
 */

const express    = require('express');
const http       = require('http');
const WebSocket  = require('ws');
const jwt        = require('jsonwebtoken');
const bcrypt     = require('bcryptjs');
const cors       = require('cors');
const path       = require('path');

const app    = express();
const server = http.createServer(app);
const wss    = new WebSocket.Server({ server, path: '/ws' });

const PORT       = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'sentinel-secret-change-in-production';

// ══════════════════════════════════════════════
// MIDDLEWARE
// ══════════════════════════════════════════════
app.use(cors({ origin: true, credentials: true })); // Allow all origins — restrict to your domain after deployment
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// ══════════════════════════════════════════════
// IN-MEMORY DATABASE (replace with real DB)
// ══════════════════════════════════════════════
const DB = {
  users: [
    { id: 1, username: 'beny-joe',   password: bcrypt.hashSync('sentinel2025', 10), role: 'admin',    name: 'KHEDIM BENYAKHLEF',  rank: 'CMD' },
    { id: 2, username: 'ops-alpha',  password: bcrypt.hashSync('alpha123',     10), role: 'operator', name: 'OPS ALPHA',          rank: 'OP1' },
    { id: 3, username: 'ops-bravo',  password: bcrypt.hashSync('bravo123',     10), role: 'operator', name: 'OPS BRAVO',          rank: 'OP2' },
    { id: 4, username: 'intel-01',   password: bcrypt.hashSync('intel123',     10), role: 'intel',    name: 'OFFICIER INTEL',     rank: 'INT' },
  ],
  detections:  [],
  alerts:      [],
  chatMessages: {},
  sessions:    new Map(),
};

// Pre-populate with sample data
const SAMPLE_TYPES = [
  { ico: '💣', type: 'ACTIVITÉ SUSPECTE',    priority: 1 },
  { ico: '💊', type: 'NARCOTRAFIC DÉTECTÉ',  priority: 2 },
  { ico: '🔫', type: "TRAFIC D'ARMES",       priority: 1 },
  { ico: '👤', type: 'MIGRATION IRRÉGULIÈRE', priority: 3 },
  { ico: '🚢', type: 'EMBARCATION SUSPECTE', priority: 2 },
  { ico: '💻', type: 'CYBERATTAQUE',         priority: 1 },
  { ico: '📦', type: 'CONVOI CLANDESTIN',    priority: 2 },
  { ico: '🔥', type: 'INCENDIE DÉTECTÉ',     priority: 2 },
];
const SOURCES = ['SIGINT', 'HUMINT', 'DRONE', 'RADAR', 'SATELLITE', 'CAPTEUR IR', 'MARITIME'];
const WILAYAS = ['Alger','Oran','Constantine','Tamanrasset','Tindouf','Ouargla','Annaba','Béjaïa','Batna','Sétif'];

function randomDZ() {
  const zones = [
    { lat: [35.5, 37.0], lon: [-2.0, 9.0]  },
    { lat: [30.0, 35.5], lon: [-2.0, 9.5]  },
    { lat: [18.5, 30.0], lon: [-8.5, 12.0] },
  ];
  const z = zones[Math.floor(Math.random() * zones.length)];
  return {
    lat: z.lat[0] + Math.random() * (z.lat[1] - z.lat[0]),
    lon: z.lon[0] + Math.random() * (z.lon[1] - z.lon[0]),
  };
}

// Seed 20 initial detections
for (let i = 0; i < 20; i++) {
  const t   = SAMPLE_TYPES[Math.floor(Math.random() * SAMPLE_TYPES.length)];
  const pos = randomDZ();
  DB.detections.push({
    id:        `DET-${Date.now()}-${i}`,
    ...t,
    lat:       pos.lat,
    lon:       pos.lon,
    source:    SOURCES[Math.floor(Math.random() * SOURCES.length)],
    wilaya:    WILAYAS[Math.floor(Math.random() * WILAYAS.length)],
    confidence: 65 + Math.floor(Math.random() * 30),
    manual:    false,
    timestamp: new Date(Date.now() - (i * 8 * 60 * 1000)).toISOString(),
  });
}

// ══════════════════════════════════════════════
// AUTH MIDDLEWARE
// ══════════════════════════════════════════════
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ error: 'Non autorisé' });
  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token invalide ou expiré' });
  }
}

// ══════════════════════════════════════════════
// AUTH ROUTES
// ══════════════════════════════════════════════
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Identifiants requis' });
  const user = DB.users.find(u => u.username === username.toLowerCase());
  if (!user) return res.status(401).json({ error: 'Identifiants invalides' });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Identifiants invalides' });
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role, name: user.name, rank: user.rank }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, user: { id: user.id, name: user.name, role: user.role, rank: user.rank } });
});

app.post('/api/auth/refresh', authMiddleware, (req, res) => {
  const token = jwt.sign({ ...req.user }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token });
});

// ══════════════════════════════════════════════
// DETECTIONS API
// ══════════════════════════════════════════════
app.get('/api/detections', authMiddleware, (req, res) => {
  let result = [...DB.detections];
  const { priority, wilaya, threat, limit = 100 } = req.query;
  if (priority)  result = result.filter(d => d.priority === parseInt(priority));
  if (wilaya)    result = result.filter(d => d.wilaya === wilaya);
  if (threat)    result = result.filter(d => d.ico === threat);
  result.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  res.json({ count: result.length, detections: result.slice(0, parseInt(limit)) });
});

app.post('/api/detections', authMiddleware, (req, res) => {
  const { ico, type, priority, lat, lon, source, note, wilaya } = req.body;
  if (!lat || !lon) return res.status(400).json({ error: 'Coordonnées requises' });
  const detection = {
    id:         `DET-${Date.now()}`,
    ico:        ico || '⚠',
    type:       type || 'SIGNALEMENT MANUEL',
    priority:   priority || 2,
    lat:        parseFloat(lat),
    lon:        parseFloat(lon),
    source:     source || `OPÉRATEUR:${req.user.name}`,
    wilaya:     wilaya || 'INCONNUE',
    confidence: 85,
    manual:     true,
    note:       note || '',
    timestamp:  new Date().toISOString(),
    reportedBy: req.user.id,
  };
  DB.detections.unshift(detection);
  if (DB.detections.length > 500) DB.detections.pop();
  // Broadcast via WebSocket
  broadcast({ type: 'DETECTION', data: detection });
  res.status(201).json(detection);
});

app.get('/api/detections/stats', authMiddleware, (req, res) => {
  const total = DB.detections.length;
  const today = DB.detections.filter(d => new Date(d.timestamp) > new Date(Date.now() - 86400000)).length;
  const byPriority = { p1: 0, p2: 0, p3: 0 };
  const byWilaya   = {};
  const byType     = {};
  DB.detections.forEach(d => {
    if (d.priority === 1) byPriority.p1++;
    else if (d.priority === 2) byPriority.p2++;
    else byPriority.p3++;
    byWilaya[d.wilaya] = (byWilaya[d.wilaya] || 0) + 1;
    byType[d.type]     = (byType[d.type]     || 0) + 1;
  });
  res.json({ total, today, byPriority, byWilaya, byType, assets: 47, wilayas: 58, coverage: 98.7 });
});

// ══════════════════════════════════════════════
// ALERTS API
// ══════════════════════════════════════════════
app.get('/api/alerts', authMiddleware, (req, res) => {
  res.json({ count: DB.alerts.length, alerts: DB.alerts.slice(0, 50) });
});

app.post('/api/alerts', authMiddleware, (req, res) => {
  const alert = { id: `ALT-${Date.now()}`, ...req.body, createdAt: new Date().toISOString(), createdBy: req.user.id };
  DB.alerts.unshift(alert);
  if (DB.alerts.length > 200) DB.alerts.pop();
  broadcast({ type: 'ALERT', data: alert });
  res.status(201).json(alert);
});

// ══════════════════════════════════════════════
// CHAT API
// ══════════════════════════════════════════════
const CHANNELS = ['general', 'alger', 'sahara', 'maritime', 'cyber', 'intel', 'ouest', 'est'];
CHANNELS.forEach(c => { DB.chatMessages[c] = []; });

app.get('/api/chat/:channel', authMiddleware, (req, res) => {
  const { channel } = req.params;
  if (!CHANNELS.includes(channel)) return res.status(404).json({ error: 'Canal inconnu' });
  const limit = parseInt(req.query.limit) || 50;
  res.json({ channel, messages: DB.chatMessages[channel].slice(-limit) });
});

app.post('/api/chat/:channel', authMiddleware, (req, res) => {
  const { channel } = req.params;
  if (!CHANNELS.includes(channel)) return res.status(404).json({ error: 'Canal inconnu' });
  const message = {
    id:        `MSG-${Date.now()}`,
    channel,
    text:      req.body.text,
    userId:    req.user.id,
    userName:  req.user.name,
    userRank:  req.user.rank,
    encrypted: Buffer.from(req.body.text).toString('base64').substring(0, 24) + '...',
    timestamp: new Date().toISOString(),
  };
  DB.chatMessages[channel].push(message);
  if (DB.chatMessages[channel].length > 200) DB.chatMessages[channel].shift();
  broadcast({ type: 'CHAT_MESSAGE', data: message });
  res.status(201).json(message);
});

// ══════════════════════════════════════════════
// REPORTS API
// ══════════════════════════════════════════════
app.get('/api/reports/generate', authMiddleware, (req, res) => {
  const { period = 'today', wilaya, threatType } = req.query;
  let detections = [...DB.detections];
  const now = new Date();
  if (period === 'today')  detections = detections.filter(d => new Date(d.timestamp) > new Date(now - 86400000));
  if (period === '7d')     detections = detections.filter(d => new Date(d.timestamp) > new Date(now - 7*86400000));
  if (period === '30d')    detections = detections.filter(d => new Date(d.timestamp) > new Date(now - 30*86400000));
  if (wilaya)              detections = detections.filter(d => d.wilaya === wilaya);
  if (threatType)          detections = detections.filter(d => d.ico === threatType);
  const p1 = detections.filter(d => d.priority === 1).length;
  const p2 = detections.filter(d => d.priority === 2).length;
  const p3 = detections.filter(d => d.priority === 3).length;
  res.json({ period, generatedAt: now.toISOString(), generatedBy: req.user.name, total: detections.length, p1, p2, p3, detections });
});

// ══════════════════════════════════════════════
// WEBSOCKET SERVER
// ══════════════════════════════════════════════
const wsClients = new Set();

wss.on('connection', (ws, req) => {
  console.log(`[WS] Nouvelle connexion depuis ${req.socket.remoteAddress}`);
  wsClients.add(ws);

  // Send initial state
  ws.send(JSON.stringify({
    type: 'INIT',
    data: {
      detections: DB.detections.slice(0, 20),
      alerts:     DB.alerts.slice(0, 10),
      stats:      { total: DB.detections.length, assets: 47, wilayas: 58 },
    }
  }));

  ws.on('message', raw => {
    try {
      const msg = JSON.parse(raw);
      // Auth via WS token
      if (msg.type === 'AUTH') {
        try {
          ws.user = jwt.verify(msg.token, JWT_SECRET);
          ws.send(JSON.stringify({ type: 'AUTH_OK', user: ws.user }));
        } catch {
          ws.send(JSON.stringify({ type: 'AUTH_FAIL' }));
        }
        return;
      }
      // Relay chat typing indicator
      if (msg.type === 'TYPING') {
        broadcast({ type: 'TYPING', data: { channel: msg.channel, user: ws.user?.name || 'INCONNU' } }, ws);
      }
    } catch (e) { /* ignore malformed messages */ }
  });

  ws.on('close', () => {
    wsClients.delete(ws);
    console.log('[WS] Client déconnecté');
  });

  ws.on('error', err => console.error('[WS] Erreur:', err.message));
});

function broadcast(payload, exclude = null) {
  const msg = JSON.stringify(payload);
  wsClients.forEach(client => {
    if (client !== exclude && client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  });
}

// ══════════════════════════════════════════════
// SIMULATE LIVE DETECTIONS (remove in production)
// ══════════════════════════════════════════════
function simulateLiveDetection() {
  const t   = SAMPLE_TYPES[Math.floor(Math.random() * SAMPLE_TYPES.length)];
  const pos = randomDZ();
  const detection = {
    id:         `DET-${Date.now()}`,
    ...t,
    lat:        pos.lat,
    lon:        pos.lon,
    source:     SOURCES[Math.floor(Math.random() * SOURCES.length)],
    wilaya:     WILAYAS[Math.floor(Math.random() * WILAYAS.length)],
    confidence: 65 + Math.floor(Math.random() * 30),
    manual:     false,
    timestamp:  new Date().toISOString(),
  };
  DB.detections.unshift(detection);
  if (DB.detections.length > 500) DB.detections.pop();
  broadcast({ type: 'DETECTION', data: detection });
  if (detection.priority === 1) {
    const alert = {
      id:        `ALT-${Date.now()}`,
      priority:  1,
      message:   `P1 — ${detection.type} | ${detection.source} | ${detection.wilaya}`,
      detection: detection.id,
      createdAt: new Date().toISOString(),
    };
    DB.alerts.unshift(alert);
    broadcast({ type: 'ALERT', data: alert });
  }
  const delay = 8000 + Math.random() * 10000;
  setTimeout(simulateLiveDetection, delay);
}
setTimeout(simulateLiveDetection, 5000);

// ══════════════════════════════════════════════
// HEALTH CHECK
// ══════════════════════════════════════════════
app.get('/api/health', (_, res) => res.json({
  status: 'OPÉRATIONNEL',
  version: '3.0.0',
  uptime: process.uptime(),
  clients: wsClients.size,
  detections: DB.detections.length,
}));

// ══════════════════════════════════════════════
// START
// ══════════════════════════════════════════════
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🛡️  ALGÉRIE SENTINEL BACKEND v4 — RENDER.COM`);
  console.log(`📡  Serveur HTTP:      http://localhost:${PORT}`);
  console.log(`⚡  WebSocket:         ws://localhost:${PORT}/ws`);
  console.log(`🔑  API Auth:          POST /api/auth/login`);
  console.log(`📋  API Détections:    GET  /api/detections`);
  console.log(`💬  API Chat:          GET  /api/chat/:channel`);
  console.log(`📄  API Rapports:      GET  /api/reports/generate`);
  console.log(`💚  Health check:      GET  /api/health\n`);
});

module.exports = { app, server };
