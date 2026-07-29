import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import os from 'os';
import cors from 'cors';
import QRCode from 'qrcode';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3001;

// Directories
const ROOT_DIR = path.resolve(__dirname, '..');
const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'captures.json');

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify([]));

// Helpers for JSON storage
function readCaptures() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading database:', err);
    return [];
  }
}

function writeCaptures(captures) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(captures, null, 2));
  } catch (err) {
    console.error('Error writing database:', err);
  }
}

// Network IP helper
function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// Middleware
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.static(path.join(ROOT_DIR, 'dist')));

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `mac-${uniqueSuffix}${ext}`);
  }
});
const upload = multer({ storage });

// WebSocket connection handling
function broadcast(messageData) {
  const jsonStr = JSON.stringify(messageData);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(jsonStr);
    }
  });
}

wss.on('connection', (ws) => {
  console.log('⚡ Client connected to WebSocket');
  ws.send(JSON.stringify({ type: 'CONNECTED', message: 'Ready' }));
});

// API Routes

// 1. Get network info & QR code for quick smartphone pairing
app.get('/api/network-info', async (req, res) => {
  const localIp = getLocalIpAddress();
  const hostUrl = `http://${localIp}:${PORT}`;
  const mobileUrl = `${hostUrl}?mode=mobile`;
  
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(mobileUrl, {
      margin: 2,
      scale: 6,
      color: {
        dark: '#1e293b',
        light: '#ffffff'
      }
    });
    res.json({
      localIp,
      port: PORT,
      hostUrl,
      mobileUrl,
      qrCodeDataUrl
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// 2. Get list of captures
app.get('/api/captures', (req, res) => {
  const captures = readCaptures();
  res.json(captures);
});

// 3. Upload new Mac capture (photo + serial number)
app.post('/api/captures', upload.single('photo'), (req, res) => {
  const { serialNumber, notes, clientRef, rawOcrText } = req.body;
  const photoFile = req.file;

  if (!photoFile && !req.body.photoBase64) {
    return res.status(400).json({ error: 'Photo is required' });
  }

  let photoUrl = '';
  if (photoFile) {
    photoUrl = `/uploads/${photoFile.filename}`;
  } else if (req.body.photoBase64) {
    // Handle base64 upload if sent directly
    const base64Data = req.body.photoBase64.replace(/^data:image\/\w+;base64,/, '');
    const filename = `mac-${Date.now()}.jpg`;
    const filepath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(filepath, Buffer.from(base64Data, 'base64'));
    photoUrl = `/uploads/${filename}`;
  }

  const cleanSN = (serialNumber || '').trim().toUpperCase();

  const newCapture = {
    id: 'mac_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    serialNumber: cleanSN || 'SN_INCONNU',
    clientRef: (clientRef || '').trim() || '',
    notes: (notes || '').trim() || '',
    photoUrl,
    rawOcrText: rawOcrText || '',
    status: 'pending', // 'pending', 'qualirepar_submitted', 'completed'
    createdAt: new Date().toISOString()
  };

  const captures = readCaptures();
  captures.unshift(newCapture);
  writeCaptures(captures);

  // Broadcast to all active desktop browsers
  broadcast({
    type: 'NEW_CAPTURE',
    capture: newCapture
  });

  console.log(`📸 New Mac capture created: SN=${newCapture.serialNumber}`);
  res.status(201).json(newCapture);
});

// 4. Update capture status or serial number
app.put('/api/captures/:id', (req, res) => {
  const { id } = req.params;
  const { status, serialNumber, clientRef, notes } = req.body;

  const captures = readCaptures();
  const index = captures.findIndex(c => c.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Capture not found' });
  }

  if (status !== undefined) captures[index].status = status;
  if (serialNumber !== undefined) captures[index].serialNumber = serialNumber.trim().toUpperCase();
  if (clientRef !== undefined) captures[index].clientRef = clientRef.trim();
  if (notes !== undefined) captures[index].notes = notes.trim();

  captures[index].updatedAt = new Date().toISOString();

  writeCaptures(captures);

  broadcast({
    type: 'UPDATE_CAPTURE',
    capture: captures[index]
  });

  res.json(captures[index]);
});

// 5. Delete capture
app.delete('/api/captures/:id', (req, res) => {
  const { id } = req.params;
  let captures = readCaptures();
  const target = captures.find(c => c.id === id);

  if (!target) {
    return res.status(404).json({ error: 'Capture not found' });
  }

  // Delete image file if exists
  if (target.photoUrl) {
    const filename = path.basename(target.photoUrl);
    const filepath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(filepath)) {
      try {
        fs.unlinkSync(filepath);
      } catch (e) {
        console.error('Error deleting photo file:', e);
      }
    }
  }

  captures = captures.filter(c => c.id !== id);
  writeCaptures(captures);

  broadcast({
    type: 'DELETE_CAPTURE',
    id
  });

  res.json({ success: true, id });
});

// Catch-all route to serve SPA
app.get('*', (req, res) => {
  const indexPath = path.join(ROOT_DIR, 'dist', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head><title>QualiRépar Express</title></head>
      <body style="font-family: system-ui; padding: 2rem; background: #0f172a; color: #f8fafc;">
        <h2>QualiRépar Express Server Running!</h2>
        <p>Frontend is building. Please refresh once 'npm run build' completes.</p>
        <p>API status: OK | WS status: Active on port ${PORT}</p>
      </body>
      </html>
    `);
  }
});

server.listen(PORT, () => {
  const ip = getLocalIpAddress();
  console.log(`=======================================================`);
  console.log(`🚀 QualiRépar Express Server active on:`);
  console.log(`   - Local PC : http://localhost:${PORT}`);
  console.log(`   - Network   : http://${ip}:${PORT}`);
  console.log(`=======================================================`);
});
