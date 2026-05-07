// shared.js - yhteisiä apufunktioita
// Käytetään sekä lähetys- että vastaanottosivulla

const RTCConfig = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' }
    ]
};

// Aseta sivun tilanäyttö
function setStatus(text, type = '') {
    const el = document.getElementById('status');
    if (!el) return;
    el.className = 'status ' + type;
    el.innerHTML = `<span class="status-dot"></span><span class="status-text">${text}</span>`;
}

// Toast-ilmoitus
let toastTimer = null;
function showToast(message, type = '') {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    void toast.offsetWidth;
    toast.className = 'toast ' + type + ' show';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.className = 'toast ' + type;
    }, 2500);
}

function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

function formatBitrate(bitsPerSecond) {
    if (bitsPerSecond < 1000) return bitsPerSecond.toFixed(0) + ' bps';
    if (bitsPerSecond < 1000000) return (bitsPerSecond / 1000).toFixed(0) + ' kbps';
    return (bitsPerSecond / 1000000).toFixed(2) + ' Mbps';
}

function formatDuration(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0) {
        return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
}

function updateStat(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}
