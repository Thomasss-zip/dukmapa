const express = require('express');
const path = require('path');
const app = express();

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Musí se shodovat s API_SECRET ve skriptu TelemetrySender v Robloxu
const API_SECRET = "tajny_klic_pro_overeni_123";

let latestTelemetry = {
    serverTime: "--:--",
    lastUpdate: 0,
    buses: [],
    stops: []
};

// Příjem dat z Robloxu
app.post('/api/telemetry', (req, res) => {
    if (!req.body || req.body.secret !== API_SECRET) {
        return res.status(403).json({ error: 'Neplatný API klíč' });
    }

    latestTelemetry = {
        serverTime: req.body.serverTime || "--:--",
        lastUpdate: Date.now(),
        buses: Array.isArray(req.body.buses) ? req.body.buses : [],
        stops: Array.isArray(req.body.stops) ? req.body.stops : []
    };

    res.json({ status: 'ok' });
});

// Odeslání živých dat do prohlížeče
app.get('/api/live', (req, res) => {
    const isOnline = (Date.now() - latestTelemetry.lastUpdate) < 15000;
    res.json({
        online: isOnline,
        serverTime: latestTelemetry.serverTime,
        buses: latestTelemetry.buses,
        stops: latestTelemetry.stops
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`DÚK Dispečink běží na portu ${PORT}`);
});