// server.js - WebRTC-näytönjaon signalointipalvelin (paranneltu versio)
//
// Tämä palvelin tekee kolme asiaa:
// 1. Tarjoilee staattiset web-tiedostot (HTML/CSS/JS)
// 2. Toimii signalointipalvelimena WebRTC-yhteyden alustukseen
// 3. Hallinnoi huoneita, joihin laitteet liittyvät huonekoodilla

const express = require('express');
const https = require('https');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
app.use(express.static('public'));

const httpsOptions = {
    key: fs.readFileSync('cert/key.pem'),
    cert: fs.readFileSync('cert/cert.pem')
};

const server = https.createServer(httpsOptions, app);
const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
});

// Huonerakenne: huoneId -> { sockets: [socketId], created: timestamp }
const rooms = new Map();

// Generoi 4-numeroinen huonekoodi
function generateRoomCode() {
    let code;
    do {
        code = Math.floor(1000 + Math.random() * 9000).toString();
    } while (rooms.has(code));
    return code;
}

// REST-rajapinta: hae uusi huonekoodi
app.get('/api/new-room', (req, res) => {
    const code = generateRoomCode();
    res.json({ roomCode: code });
});

io.on('connection', (socket) => {
    console.log(`[+] Uusi yhteys: ${socket.id}`);

    socket.on('join-room', (roomId) => {
        socket.join(roomId);

        if (!rooms.has(roomId)) {
            rooms.set(roomId, { sockets: [], created: Date.now() });
        }

        const room = rooms.get(roomId);
        room.sockets.push(socket.id);
        socket.roomId = roomId;

        console.log(`[→] ${socket.id} liittyi huoneeseen ${roomId} (${room.sockets.length} käyttäjää)`);

        socket.to(roomId).emit('user-joined', socket.id);
        socket.emit('room-info', {
            otherUsers: room.sockets.filter(id => id !== socket.id),
            roomId: roomId
        });
    });

    socket.on('offer', (data) => {
        socket.to(data.target).emit('offer', { offer: data.offer, sender: socket.id });
    });

    socket.on('answer', (data) => {
        socket.to(data.target).emit('answer', { answer: data.answer, sender: socket.id });
    });

    socket.on('ice-candidate', (data) => {
        socket.to(data.target).emit('ice-candidate', { candidate: data.candidate, sender: socket.id });
    });

    socket.on('disconnect', () => {
        console.log(`[-] Yhteys katkesi: ${socket.id}`);
        if (socket.roomId && rooms.has(socket.roomId)) {
            const room = rooms.get(socket.roomId);
            room.sockets = room.sockets.filter(id => id !== socket.id);
            if (room.sockets.length === 0) {
                rooms.delete(socket.roomId);
            } else {
                socket.to(socket.roomId).emit('user-left', socket.id);
            }
        }
    });
});

// Apufunktio: hae kaikki paikalliset IP-osoitteet
function getLocalIPs() {
    const interfaces = os.networkInterfaces();
    const ips = [];
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                ips.push({ name, address: iface.address });
            }
        }
    }
    return ips;
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
    const ips = getLocalIPs();

    console.log('');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║          WebRTC-näytönjako käynnistyi                      ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`  Portti: ${PORT}`);
    console.log(`  Sertifikaatti: itse-allekirjoitettu (kehitykseen)`);
    console.log('');
    console.log('  💻 Avaa kannettavalla:');
    console.log(`     https://localhost:${PORT}`);
    console.log('');

    if (ips.length > 0) {
        console.log('  📱 Avaa puhelimella (samassa WiFi:ssä):');
        ips.forEach(({ name, address }) => {
            console.log(`     https://${address}:${PORT}    (${name})`);
        });
    } else {
        console.log('  ⚠️  Ei verkkoyhteyttä havaittu');
    }

    console.log('');
    console.log('  Sammuta: Ctrl + C');
    console.log('');
});
