// ==========================================
// --- GLOBAL APPLICATION STATE & ROUTING ---
// ==========================================
let map, layerGroup;
let currentRegRole = 'donor';
let currentLoginRole = 'donor';
let chartsRendered = false; 

function showView(viewId) {
    const allViews = ['viewLanding', 'viewRegister', 'viewLogin', 'viewDashboard'];
    allViews.forEach(id => {
        const el = document.getElementById(id);
        if(el) { el.classList.add('hidden'); el.classList.remove('active'); }
    });
    
    if(viewId !== 'dashboard') { document.getElementById('globalNav').classList.remove('global-nav-hidden'); } 
    else { document.getElementById('globalNav').classList.add('global-nav-hidden'); }

    let targetId = '';
    if (viewId === 'landing') targetId = 'viewLanding';
    else if (viewId === 'register') targetId = 'viewRegister';
    else if (viewId === 'login') targetId = 'viewLogin';
    else if (viewId === 'dashboard') targetId = 'viewDashboard';

    const targetEl = document.getElementById(targetId);
    if(targetEl) { targetEl.classList.remove('hidden'); targetEl.classList.add('active'); }
}

function switchTab(tabId, element = null) {
    const tabs = document.querySelectorAll('.dash-tab');
    tabs.forEach(t => { t.classList.remove('active'); t.classList.add('hidden'); });

    const links = document.querySelectorAll('.sidebar-item');
    links.forEach(l => l.classList.remove('active'));

    const activeTab = document.getElementById(tabId);
    activeTab.classList.remove('hidden'); 
    activeTab.classList.add('active');
    
    if (element) element.classList.add('active');
    else document.querySelector('.sidebar-item').classList.add('active');

    const titles = {
        'dash-overview': 'Dashboard Overview',
        'dash-donations': 'Donations History',
        'dash-request': 'Food Requests',
        'dash-ngo': 'NGO Partner Directory',
        'dash-chat': 'AI Chat Assistant',
        'dash-analytics': 'Platform Analytics',
        'dash-users': 'User Management',
        'dash-notifications': 'System Notifications',
        'dash-settings': 'Account Settings'
    };
    document.getElementById('dashboardTitle').textContent = titles[tabId];

    if (tabId === 'dash-overview') setTimeout(() => { if(map) map.invalidateSize(); }, 200);
    if (tabId === 'dash-analytics' && !chartsRendered) {
        setTimeout(() => { initAnalyticsCharts(); chartsRendered = true; }, 150);
    }
}

function selectRole(role, formType) {
    if (formType === 'reg') {
        currentRegRole = role;
        document.getElementById('regRoleDonor').classList.toggle('active', role === 'donor');
        document.getElementById('regRoleNGO').classList.toggle('active', role === 'ngo');
    } else {
        currentLoginRole = role;
        document.getElementById('loginRoleDonor').classList.toggle('active', role === 'donor');
        document.getElementById('loginRoleNGO').classList.toggle('active', role === 'ngo');
    }
}

function simulateLogin(role) {
    showView('dashboard');
    switchTab('dash-overview'); 
    document.getElementById('sidebarRole').textContent = role === 'donor' ? 'Food Donor' : 'NGO Partner';

    if (role === 'donor') {
        document.getElementById('donorPanel').classList.remove('hidden');
        document.getElementById('ngoPanel').classList.add('hidden');
    } else {
        document.getElementById('donorPanel').classList.add('hidden');
        document.getElementById('ngoPanel').classList.remove('hidden');
    }
}

function logout() {
    showView('landing');
    document.getElementById('chatInput').value = '';
    document.getElementById('donorAlert').classList.add('hidden');
    document.getElementById('chatWidget').classList.add('hidden');
}

// ==========================================
// --- INITIALIZATION & SETTINGS ---
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initTheme(); 
    initMap();
    setupDashboardChatbot();
    syncInitialStats();
    initProfileProgress(); 
});

function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'dark-theme';
    setTheme(savedTheme);
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
        const isDark = document.body.classList.contains('dark-theme');
        setTheme(isDark ? 'light-theme' : 'dark-theme');
    });
}

function setTheme(themeName) {
    document.body.className = themeName;
    localStorage.setItem('theme', themeName);
    document.getElementById('btnThemeLight').classList.toggle('active', themeName === 'light-theme');
    document.getElementById('btnThemeDark').classList.toggle('active', themeName === 'dark-theme');
    document.getElementById('themeToggleBtn').className = themeName === 'dark-theme' ? 'fas fa-sun theme-icon' : 'fas fa-moon theme-icon';
}

function initProfileProgress() {
    const inputs = document.querySelectorAll('.profile-input');
    const updateProgress = () => {
        let filledCount = 0;
        inputs.forEach(input => { if (input.value.trim() !== '') filledCount++; });
        const percentage = Math.round((filledCount / inputs.length) * 100);
        const bar = document.getElementById('profileProgressBar');
        const text = document.getElementById('profileProgressText');
        bar.style.width = `${percentage}%`;
        text.textContent = `${percentage}%`;
        if (percentage === 100) { bar.style.backgroundColor = '#22c55e'; text.style.color = '#22c55e'; } 
        else if (percentage >= 60) { bar.style.backgroundColor = '#3b82f6'; text.style.color = '#3b82f6'; } 
        else { bar.style.backgroundColor = '#f59e0b'; text.style.color = '#f59e0b'; }
    };
    inputs.forEach(input => { input.addEventListener('input', updateProgress); });
    updateProgress();
}

function saveSettings() {
    const newName = document.getElementById('set-name').value;
    if(newName.trim() !== '') document.getElementById('sidebarProfileName').textContent = newName;
    const alertBox = document.getElementById('settingsAlert');
    alertBox.classList.remove('hidden');
    alertBox.innerHTML = `<strong>Success:</strong> Profile and account settings saved successfully.`;
    setTimeout(() => { alertBox.classList.add('hidden'); }, 3000);
}

// ==========================================
// --- MAP & DASHBOARD INTEGRATION ---
// ==========================================
function initMap() {
    map = L.map('map').setView([19.0760, 72.8777], 13);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { attribution: '&copy; OpenStreetMap' }).addTo(map);
    layerGroup = L.layerGroup().addTo(map);
}

function initAnalyticsCharts() {
    const ctxLine = document.getElementById('lineChart');
    if(ctxLine) {
        new Chart(ctxLine.getContext('2d'), {
            type: 'line',
            data: { labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'], datasets: [{ label: 'Meals Donated', data: [450, 600, 850, 1204], borderColor: '#22c55e', backgroundColor: 'rgba(34, 197, 94, 0.2)', borderWidth: 3, pointBackgroundColor: '#22c55e', pointRadius: 5, tension: 0.4, fill: true }] },
            options: { responsive: true, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } }, y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } } } }
        });
    }
    const ctxPie = document.getElementById('pieChart');
    if(ctxPie) {
        new Chart(ctxPie.getContext('2d'), {
            type: 'doughnut',
            data: { labels: ['Cooked Grains', 'Breads/Roti', 'Fresh Produce', 'Packaged/Other'], datasets: [{ data: [55, 25, 10, 10], backgroundColor: ['#22c55e', '#3b82f6', '#ef4444', '#f59e0b'], borderWidth: 0, hoverOffset: 4 }] },
            options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 20 } } }, cutout: '70%' }
        });
    }
}

function setupDashboardChatbot() {
    const processBtn = document.getElementById('processBtn');
    processBtn.addEventListener('click', async () => {
        const text = document.getElementById('chatInput').value.trim();
        if (!text) return;
        processBtn.textContent = "Processing..."; processBtn.disabled = true;
        try {
            const res = await fetch('/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
            const data = await res.json();
            if (data.success) {
                document.getElementById('donorAlert').classList.remove('hidden');
                document.getElementById('donorAlert').innerHTML = `<strong>Success:</strong> System found a match! Assigned to ${data.donation.matchedNGO.name}.`;
                
                layerGroup.clearLayers();
                const d = data.donation;
                const dLoc = [d.donorLocation.lat, d.donorLocation.lng];
                const nLoc = [d.matchedNGO.lat, d.matchedNGO.lng];
                L.circleMarker(dLoc, { color: '#22c55e', fillOpacity: 0.9, radius: 8 }).addTo(layerGroup);
                L.circleMarker(nLoc, { color: '#3b82f6', fillOpacity: 0.9, radius: 8 }).addTo(layerGroup);
                L.polyline([dLoc, nLoc], { color: '#94a3b8', weight: 3, dashArray: '5, 10' }).addTo(layerGroup);
                map.fitBounds(L.latLngBounds([dLoc, nLoc]), { padding: [40, 40] });
                
                updateStats(data.stats);
                addRecentItemToFeed(d);
            }
        } catch (err) { console.error(err); } 
        finally { processBtn.textContent = "Submit to Network"; processBtn.disabled = false; }
    });
}

function addRecentItemToFeed(donation) {
    const feed = document.getElementById('recentItemsFeed');
    if (feed) {
        const newItem = document.createElement('li');
        newItem.innerHTML = `
            <div class="item-icon bg-green"><i class="fas fa-check"></i></div>
            <div class="item-details"><h4>${donation.quantity} ${donation.unit} of ${donation.food}</h4><p>Just dispatched to ${donation.matchedNGO.name}</p></div>
            <span class="item-time">Just now</span>
        `;
        feed.prepend(newItem);
    }
}

async function syncInitialStats() {
    try { const res = await fetch('/api/sync'); updateStats(await res.json()); } 
    catch(e) { console.log("Stats sync delayed."); }
}

function updateStats(stats) {
    if(!stats) return;
    document.getElementById('statMeals').textContent = stats.mealsSaved || 0;
    document.getElementById('statWeight').textContent = `${stats.foodSavedKg || 0} kg`;
    document.getElementById('statPct').textContent = `${stats.wasteReducedPct || 0}%`;
}


// ==========================================
// --- NEW JS INTENT AGENT CHAT SYSTEM ---
// ==========================================

function toggleWidget() {
    const widget = document.getElementById('chatWidget');
    widget.classList.toggle('hidden');
    if (!widget.classList.contains('hidden')) document.getElementById('widgetChatInput').focus();
}

function sendAgentMessage(text, origin = 'full') {
    // This allows clicking Quick Replies to send messages
    const input = document.getElementById(origin === 'full' ? 'fullChatInput' : 'widgetChatInput');
    input.value = text;
    handleAgentSubmit(origin);
}

function handleAgentSubmit(origin) {
    const inputField = document.getElementById(origin === 'full' ? 'fullChatInput' : 'widgetChatInput');
    const text = inputField.value.trim();
    if (!text) return;
    
    // 1. Post user message
    postChatBubble(text, 'user', origin);
    inputField.value = '';
    
    // 2. Show typing indicator
    const typingId = 'typing-' + Date.now();
    postChatBubble('<div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>', 'bot', origin, typingId);

    // 3. Simple Intent Engine
    const lower = text.toLowerCase();
    setTimeout(async () => {
        removeChatBubble(typingId);
        
        // Intent: Safety
        if (lower.match(/(safe|temperature|spoil|guideline|fridge|hot|cold)/)) {
            postChatBubble("<strong>Food safety is our priority!</strong><br><br>Ensure hot food is kept above 60°C and cold food below 5°C during transport. Avoid packing raw and cooked foods together.", 'bot', origin);
            return;
        }
        
        // Intent: Routing
        if (lower.match(/(route|map|ngo|match|how does it work)/)) {
            postChatBubble("Our algorithm matches your donation with the nearest NGO that has the required capacity. It calculates live traffic routes via Leaflet.js to ensure the fastest delivery before food spoils.", 'bot', origin);
            return;
        }

        // Intent: Greeting
        if (lower.match(/^(hi|hello|hey|help)$/)) {
            postChatBubble("Hello there! You can type a donation request directly here, or ask me questions about food safety and routing.", 'bot', origin);
            return;
        }

        // Intent: Donation Trigger (Fallback)
        if (lower.match(/\d+/) || lower.match(/(donate|have|leftover)/)) {
            postChatBubble('<i class="fas fa-circle-notch fa-spin"></i> Contacting network servers...', 'bot', origin, typingId);
            
            try {
                // TALK TO THE EXPRESS BACKEND!
                const res = await fetch('/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) });
                const data = await res.json();
                
                removeChatBubble(typingId);
                
                if (data.success) {
                    const d = data.donation;
                    postChatBubble(`✅ <strong>Donation Confirmed!</strong><br><br>Logged: ${d.quantity} ${d.unit} of ${d.food}.<br>📍 Assigned to: ${d.matchedNGO.name}.<br>⏱️ Freshness predicted safe for ${d.safeUntil}.`, 'bot', origin);
                    
                    // If on main dashboard, update the UI live
                    updateStats(data.stats);
                    addRecentItemToFeed(d);
                }
            } catch (err) {
                removeChatBubble(typingId);
                postChatBubble('⚠️ Connection error. Make sure your server is running on port 3000.', 'bot', origin);
            }
            return;
        }
        
        // Fallback Intent
        postChatBubble("I'm not quite sure I understand. You can type things like: <br><em>'I want to report 50 plates of biryani'</em> or <em>'What are the safety rules?'</em>", 'bot', origin);
        
    }, 1200); // 1.2 second thought delay
}

function postChatBubble(html, sender, origin, id = null) {
    const containerId = origin === 'full' ? 'fullChatBody' : 'widgetChatBody';
    const body = document.getElementById(containerId);
    
    const div = document.createElement('div');
    div.className = `chat-message ${sender}`;
    if (id) div.id = id;
    
    if (sender === 'user') {
        div.style.flexDirection = 'row-reverse';
        div.innerHTML = `<div class="bubble" style="background: var(--primary-green); color: white;">${html}</div>`;
    } else {
        div.innerHTML = `<div class="avatar"><i class="fas fa-robot"></i></div><div class="bubble" style="background: var(--bg-input);">${html}</div>`;
    }
    
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
}

function removeChatBubble(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}