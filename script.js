const cat = document.getElementById('cat');
const counterEl = document.getElementById('counter');
const comboDisplay = document.getElementById('comboDisplay');
const titleDisplay = document.getElementById('titleDisplay');
const catVisual = document.getElementById('catVisual');
const messageEl = document.getElementById('message');
const audioBtn = document.getElementById('audioBtn');
const appBody = document.getElementById('appBody');

// Navigation & Drawers
const openShopBtn = document.getElementById('openShopBtn');
const closeShopBtn = document.getElementById('closeShopBtn');
const shopDrawer = document.getElementById('shopDrawer');
const shopGreeting = document.getElementById('shopGreeting');

const openSettingsBtn = document.getElementById('openSettingsBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const settingsDrawer = document.getElementById('settingsDrawer');
const volumeSlider = document.getElementById('volumeSlider');
const themeButtons = document.querySelectorAll('.theme-btn');

// Shop Buttons (Idle / Per Second)
const buyAutoBtn = document.getElementById('buyAuto');
const buyScrollerBtn = document.getElementById('buyScroller');
const buyLaserBtn = document.getElementById('buyLaser');

const autoCostEl = document.getElementById('autoCost');
const scrollCostEl = document.getElementById('scrollCost');
const laserCostEl = document.getElementById('laserCost');

// Shop Buttons (Base Power)
const buyMultiplierBtn = document.getElementById('buyMultiplier');
const buyYarnBtn = document.getElementById('buyYarn');
const buyFishBtn = document.getElementById('buyFish');

const multCostEl = document.getElementById('multCost');
const yarnCostEl = document.getElementById('yarnCost');
const fishCostEl = document.getElementById('fishCost');

let totalPets = 0;
let basePower = 1;
let clickMultiplier = 1;
let autoPetsPerSec = 0;

let autoCost = 15;
let scrollCost = 150;
let laserCost = 500;

let multCost = 50;
let yarnCost = 300;
let fishCost = 1000;

// Combo tracker
let lastClickTime = 0;
let consecutiveClicks = 0;

// Greetings (including the rare troll greeting)
const shopGreetings = [
    "\"Welcome, traveler! Got fish?\"",
    "\"Shh... the catnip is extra fresh today.\"",
    "\"You pet the cat, I supply the goods. Deal?\"",
    "\"My purr-prices are unbeatable!\"",
    "\"Need more petting power? You've come to the right place.\"",
    "\"This is a Rare Message, and you get nothing for it\""
];

// Drawer Controls (ensure only one is open at a time)
openShopBtn.addEventListener('click', () => {
    initAudio();
    settingsDrawer.classList.add('closed');
    const randomQuote = shopGreetings[Math.floor(Math.random() * shopGreetings.length)];
    shopGreeting.textContent = randomQuote;
    shopDrawer.classList.remove('closed');
    playShopJingle();
});

closeShopBtn.addEventListener('click', () => {
    shopDrawer.classList.add('closed');
});

openSettingsBtn.addEventListener('click', () => {
    initAudio();
    shopDrawer.classList.add('closed');
    settingsDrawer.classList.remove('closed');
});

closeSettingsBtn.addEventListener('click', () => {
    settingsDrawer.classList.add('closed');
});

// Theme switcher
themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-theme');
        appBody.className = `theme-${theme}`;
    });
});

// --- TITLES SYSTEM ---
function updateTitle() {
    let title = "Novice Petters";
    if (totalPets >= 2500) title = "👑 Supreme Cat Deity";
    else if (totalPets >= 1000) title = "🌟 Legendary Cat Whisperer";
    else if (totalPets >= 500) title = "🐾 Professional Feline Stylist";
    else if (totalPets >= 100) title = "💖 Certified Purr Master";
    else if (totalPets >= 30) title = "✨ Cozy Cat Friend";
    
    titleDisplay.textContent = `Title: ${title}`;
}

// --- RARITY SYSTEM ---
function getPetRoll() {
    const roll = Math.random() * 100;
    if (roll < 1) {
        return { type: 'spin', points: 30 * basePower * clickMultiplier, text: '🌟 ULTRA RARE SPIN! (+' + (30*basePower*clickMultiplier) + ')', face: '😸💫' };
    } else if (roll < 5) {
        return { type: 'hearts', points: 15 * basePower * clickMultiplier, text: '💖 PURRING HEART EYES! (+' + (15*basePower*clickMultiplier) + ')', face: '😻' };
    } else if (roll < 30) {
        return { type: 'happy', points: 5 * basePower * clickMultiplier, text: '✨ Really Happy! (+' + (5*basePower*clickMultiplier) + ')', face: '😸' };
    } else {
        return { type: 'normal', points: 1 * basePower * clickMultiplier, text: '🐾 Pat! (+' + (1*basePower*clickMultiplier) + ')', face: '😺' };
    }
}

cat.addEventListener('click', (e) => {
    const now = Date.now();
    if (now - lastClickTime < 350) {
        consecutiveClicks++;
        if (consecutiveClicks > 10 && clickMultiplier < 2) clickMultiplier = 2;
        if (consecutiveClicks > 25 && clickMultiplier < 3) clickMultiplier = 3;
        if (consecutiveClicks > 45 && clickMultiplier < 5) clickMultiplier = 5;
    } else {
        consecutiveClicks = 1;
        clickMultiplier = 1;
    }
    lastClickTime = now;
    comboDisplay.textContent = `Combo: x${clickMultiplier}`;

    const result = getPetRoll();
    totalPets += result.points;
    counterEl.textContent = `Total Pets: ${totalPets}`;
    messageEl.textContent = result.text;
    updateTitle();
    checkShopAffordability();

    catVisual.textContent = result.face;

    if (result.type === 'spin') {
        catVisual.classList.add('spinning');
        setTimeout(() => catVisual.classList.remove('spinning'), 500);
    }

    if (result.type === 'normal' || result.type === 'happy') {
        setTimeout(() => { catVisual.textContent = '🐱'; }, 200);
    } else {
        setTimeout(() => { catVisual.textContent = '🐱'; }, 600);
    }

    createPopup(e.clientX, e.clientY, `+${result.points}`, result.type);
    playMeowSound();
});

function createPopup(x, y, text, type) {
    const popup = document.createElement('div');
    popup.classList.add('popup-text');
    popup.textContent = text;
    
    if (type === 'spin') popup.style.color = '#ffd700';
    else if (type === 'hearts') popup.style.color = '#ff69b4';
    else if (type === 'happy') popup.style.color = '#00ffcc';
    else popup.style.color = '#ffffff';

    const offsetX = (Math.random() - 0.5) * 50;
    popup.style.left = `${x + offsetX}px`;
    popup.style.top = `${y - 20}px`;
    
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 800);
}

// --- SHOP LOGIC ---
function checkShopAffordability() {
    buyAutoBtn.disabled = totalPets < autoCost;
    buyScrollerBtn.disabled = totalPets < scrollCost;
    buyLaserBtn.disabled = totalPets < laserCost;

    buyMultiplierBtn.disabled = totalPets < multCost;
    buyYarnBtn.disabled = totalPets < yarnCost;
    buyFishBtn.disabled = totalPets < fishCost;
}

// Per Second Upgrades
buyAutoBtn.addEventListener('click', () => {
    if (totalPets >= autoCost) {
        totalPets -= autoCost;
        autoPetsPerSec += 1;
        autoCost = Math.floor(autoCost * 1.6);
        autoCostEl.textContent = autoCost;
        counterEl.textContent = `Total Pets: ${totalPets}`;
        messageEl.textContent = '🤖 Auto-Patter acquired!';
        updateTitle();
        checkShopAffordability();
    }
});

buyScrollerBtn.addEventListener('click', () => {
    if (totalPets >= scrollCost) {
        totalPets -= scrollCost;
        autoPetsPerSec += 2;
        scrollCost = Math.floor(scrollCost * 2);
        scrollCostEl.textContent = scrollCost;
        counterEl.textContent = `Total Pets: ${totalPets}`;
        messageEl.textContent = '📜 Golden Scroller added (+2/s)!';
        updateTitle();
        checkShopAffordability();
    }
});

buyLaserBtn.addEventListener('click', () => {
    if (totalPets >= laserCost) {
        totalPets -= laserCost;
        autoPetsPerSec += 5;
        laserCost = Math.floor(laserCost * 2);
        laserCostEl.textContent = laserCost;
        counterEl.textContent = `Total Pets: ${totalPets}`;
        messageEl.textContent = '🔦 Laser Pointer clicking automatically (+5/s)!';
        updateTitle();
        checkShopAffordability();
    }
});

// Base Power Upgrades
buyMultiplierBtn.addEventListener('click', () => {
    if (totalPets >= multCost) {
        totalPets -= multCost;
        basePower += 1;
        multCost = Math.floor(multCost * 2);
        multCostEl.textContent = multCost;
        counterEl.textContent = `Total Pets: ${totalPets}`;
        messageEl.textContent = '🌿 Fresh Catnip! Base power increased.';
        updateTitle();
        checkShopAffordability();
    }
});

buyYarnBtn.addEventListener('click', () => {
    if (totalPets >= yarnCost) {
        totalPets -= yarnCost;
        basePower += 3;
        yarnCost = Math.floor(yarnCost * 2);
        yarnCostEl.textContent = yarnCost;
        counterEl.textContent = `Total Pets: ${totalPets}`;
        messageEl.textContent = '🧶 Super Yarn ball! Massive base power.';
        updateTitle();
        checkShopAffordability();
    }
});

buyFishBtn.addEventListener('click', () => {
    if (totalPets >= fishCost) {
        totalPets -= fishCost;
        basePower += 10;
        fishCost = Math.floor(fishCost * 2);
        fishCostEl.textContent = fishCost;
        counterEl.textContent = `Total Pets: ${totalPets}`;
        messageEl.textContent = '🐟 Golden Fish feast! Huge power boost.';
        updateTitle();
        checkShopAffordability();
    }
});

// Passive Idle Loop
setInterval(() => {
    if (autoPetsPerSec > 0) {
        totalPets += autoPetsPerSec;
        counterEl.textContent = `Total Pets: ${totalPets}`;
        updateTitle();
        checkShopAffordability();
    }
}, 1000);

// --- AUDIO ENGINE ---
let audioCtx = null;
let masterGain = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = parseFloat(volumeSlider.value);
        masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

volumeSlider.addEventListener('input', () => {
    if (masterGain) {
        masterGain.gain.value = parseFloat(volumeSlider.value);
    }
});

function playMeowSound() {
    initAudio();
    const now = audioCtx.currentTime;
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.linearRampToValueAtTime(650, now + 0.15);
    osc.frequency.linearRampToValueAtTime(300, now + 0.35);
    
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    osc.start(now);
    osc.stop(now + 0.38);
}

function playShopJingle() {
    initAudio();
    const now = audioCtx.currentTime;
    const notes = [523.25, 659.25, 783.99]; 
    notes.forEach((freq, index) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.frequency.value = freq;
        osc.type = 'triangle';
        gain.gain.setValueAtTime(0.04, now + (index * 0.08));
        gain.gain.exponentialRampToValueAtTime(0.0001, now + (index * 0.08) + 0.2);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now + (index * 0.08));
        osc.stop(now + (index * 0.08) + 0.2);
    });
}

let isPlaying = false;
let bgmInterval = null;
const cozySong = [
    { freq: 329.63, dur: 0.2 },
    { freq: 392.00, dur: 0.2 },
    { freq: 440.00, dur: 0.4 },
    { freq: 392.00, dur: 0.2 },
    { freq: 523.25, dur: 0.4 },
    { freq: 493.88, dur: 0.4 },
    { freq: 392.00, dur: 0.4 }
];
let songIndex = 0;

function playNote(freq, duration) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.value = freq;
    
    gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

audioBtn.addEventListener('click', () => {
    initAudio();
    isPlaying = !isPlaying;
    if (isPlaying) {
        audioBtn.textContent = '🔊 BGM: ON';
        songIndex = 0;
        bgmInterval = setInterval(() => {
            const note = cozySong[songIndex];
            playNote(note.freq, note.dur);
            songIndex = (songIndex + 1) % cozySong.length;
        }, 450);
    } else {
        audioBtn.textContent = '🎵 Toggle BGM';
        clearInterval(bgmInterval);
    }
});
 
