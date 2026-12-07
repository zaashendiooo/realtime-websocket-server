const WebSocket = require('ws');
const express = require('express');
const http = require('http');

const app = express();
const server = http.createServer(app);

// WebSocket Server murni (dual-stack localhost/IPv4/IPv6 pada port 3000)
const wss = new WebSocket.Server({
    server,
    path: '/'
});

// Simpan semua client yang terkoneksi
const clients = new Set();

function getJakartaIsoTimestamp() {
    const now = new Date();
    const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
    const jakarta = new Date(utcMs + (7 * 3600000));
    const pad = (n) => String(n).padStart(2, '0');
    return `${jakarta.getFullYear()}-${pad(jakarta.getMonth() + 1)}-${pad(jakarta.getDate())}`
        + `T${pad(jakarta.getHours())}:${pad(jakarta.getMinutes())}:${pad(jakarta.getSeconds())}+07:00`;
}

wss.on('connection', (ws) => {
    ws.isAlive = true;
    clients.add(ws);
    console.log(`[WS] Client connected. Total: ${clients.size}`);

    ws.on('pong', () => {
        ws.isAlive = true;
    });

    ws.on('close', () => {
        clients.delete(ws);
        console.log(`[WS] Client disconnected. Total: ${clients.size}`);
    });

    ws.on('error', (err) => {
        console.error('[WS] WebSocket error:', err.message || err);
    });
});

// Ping/pong heartbeat 30 detik untuk membersihkan koneksi mati
const heartbeatTimer = setInterval(() => {
    clients.forEach((client) => {
        if (client.isAlive === false) {
            clients.delete(client);
            client.terminate();
            return;
        }
        client.isAlive = false;
        if (client.readyState === WebSocket.OPEN) {
            client.ping();
        }
    });
}, 30000);
if (typeof heartbeatTimer.unref === 'function') {
    heartbeatTimer.unref();
}

app.use(express.json({ limit: '2mb' }));

function buildHealthPayload() {
    return {
        success: true,
        service: 'ComPOS Realtime WebSocket Server',
        wsUrl: 'ws://localhost:3000',
        notifyUrl: 'http://localhost:3000/notify',
        connectedClients: clients.size,
        timestamp: getJakartaIsoTimestamp()
    };
}

app.get('/', (req, res) => {
    res.json(buildHealthPayload());
});

app.get('/health', (req, res) => {
    res.json(buildHealthPayload());
});

// Endpoint untuk PHP Application-Tier mengirim notifikasi broadcast
app.post('/notify', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { event, timestamp, data } = body;

    if (typeof event !== 'string' || event.trim() === '') {
        return res.status(400).json({
            success: false,
            message: 'Field "event" wajib diisi.'
        });
    }

    const payload = {
        event: event.trim(),
        timestamp: (typeof timestamp === 'string' && timestamp.trim() !== '')
            ? timestamp.trim()
            : getJakartaIsoTimestamp(),
        data: data !== undefined ? data : {}
    };
    const message = JSON.stringify(payload);

    let sentCount = 0;
    clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
            sentCount++;
        }
    });

    console.log(`[NOTIFY] Broadcasted "${payload.event}" (${payload.timestamp}) to ${sentCount} client(s)`);
    return res.json({
        success: true,
        event: payload.event,
        timestamp: payload.timestamp,
        sentTo: sentCount
    });
});

const PORT = Number(process.env.PORT) || 3000;
server.listen(PORT, () => {
    console.log(`ComPOS Realtime WebSocket server running on ws://localhost:${PORT}`);
    console.log(`HTTP notify endpoint: http://localhost:${PORT}/notify`);
});
