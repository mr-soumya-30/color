// Design System Base Color Palette Configuration Maps
const tokenMatrix = [
    { name: 'Scarlet Glow', h: 355, s: 85, l: 48, active: true },
    { name: 'Orchid Pink', h: 325, s: 80, l: 52 },
    { name: 'Ultra Violet', h: 275, s: 82, l: 54 },
    { name: 'Classic Indigo', h: 238, s: 82, l: 56 },
    { name: 'Sky Core', h: 202, s: 92, l: 48 },
    { name: 'Forest Teal', h: 172, s: 86, l: 38 },
    { name: 'Neon Emerald', h: 146, s: 72, l: 42 },
    { name: 'Cyber Volt', h: 84, s: 85, l: 46 },
    { name: 'Sunset Amber', h: 38, s: 94, l: 50 },
    { name: 'Hyper Orange', h: 16, s: 95, l: 52 },
    { name: 'Midnight Obsidian', h: 220, s: 14, l: 46 }
];

let selectedColorIdx = tokenMatrix.findIndex(item => item.active);
const sidebarTrack = document.getElementById('sidebarTrack');
const shadesContainer = document.getElementById('shadesContainer');
const tokenTitle = document.getElementById('tokenTitle');
const toast = document.getElementById('toastNotification');
const toastMsg = document.getElementById('toastMessage');

// Color Math Utilities
function hslToHex(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function hexToRgb(hex) {
    let r = 0, g = 0, b = 0;
    if (hex.length == 4) {
        r = parseInt(hex[1] + hex[1], 16);
        g = parseInt(hex[2] + hex[2], 16);
        b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length == 7) {
        r = parseInt(hex.substring(1, 3), 16);
        g = parseInt(hex.substring(3, 5), 16);
        b = parseInt(hex.substring(5, 7), 16);
    }
    return `${r}, ${g}, ${b}`;
}

// Generator Formula for design system tokens (Weights 50 - 900)
function generatePerceptualShades(h, s, targetL) {
    const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
    return steps.map((step, i) => {
        let calculatedL, calculatedS = s;

        if (step === 50) { calculatedL = 96; calculatedS = Math.max(s - 25, 10); }
        else if (step === 100) { calculatedL = 91; calculatedS = Math.max(s - 15, 20); }
        else if (step === 200) { calculatedL = 81; calculatedS = Math.max(s - 5, 35); }
        else {
            const ratio = (i - 3) / 6;
            calculatedL = targetL - (targetL * 0.75 * ratio);
            calculatedS = Math.min(s + (ratio * 10), 98);
        }
        return { weight: step, hex: hslToHex(h, calculatedS, calculatedL) };
    });
}

// DOM Render Operations
function initApp() {
    sidebarTrack.innerHTML = '';
    tokenMatrix.forEach((token, idx) => {
        const button = document.createElement('button');
        button.className = "relative flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-2xl hover:bg-white/5 cursor-pointer group transition-all duration-300";
        
        const isSelected = idx === selectedColorIdx;
        const coreHex = hslToHex(token.h, token.s, token.l);

        button.innerHTML = `
            <div class="hue-dot w-5 h-5 rounded-full group-hover:scale-125 transition-transform duration-300 shadow-md" style="background-color: ${coreHex}; box-shadow: 0 4px 12px ${coreHex}33"></div>
            ${isSelected ? `<div class="absolute inset-0 border-2 border-white/20 rounded-2xl"></div>` : ''}
        `;

        button.onclick = () => {
            selectedColorIdx = idx;
            initApp();
            renderActiveShades(token);
        };
        sidebarTrack.appendChild(button);
    });
}

function renderActiveShades(token) {
    tokenTitle.textContent = token.name;
    shadesContainer.innerHTML = '';
    
    const dynamicScale = generatePerceptualShades(token.h, token.s, token.l);
    const midShadeColor = dynamicScale[5].hex; // 500 Weight (Primary Anchor Color)
    const rgbString = hexToRgb(midShadeColor);

    // Update Dynamic Theme Accents, CSS custom properties & Canvas Parameters
    document.documentElement.style.setProperty('--active-rgb', rgbString);
    window.activeThemeColor = midShadeColor; // Share color context with canvas generator

    dynamicScale.forEach((shade, idx) => {
        const row = document.createElement('div');
        row.className = "shade-row flex items-center justify-between px-5 py-4 rounded-xl cursor-pointer border border-white/5";
        row.style.backgroundColor = shade.hex;
        row.style.animationDelay = `${idx * 0.03}s`;
        
        // Keep proper accessibility text contrast
        const isLightText = shade.weight <= 300;
        row.style.color = isLightText ? '#0a0f1d' : '#ffffff';

        row.innerHTML = `
            <div class="flex items-center space-x-4">
                <span class="text-xs font-black opacity-45 bg-black/5 px-2.5 py-0.5 rounded-md min-w-[36px] text-center">${shade.weight}</span>
                <span class="mono-font font-bold tracking-wider text-xs uppercase">${shade.hex}</span>
            </div>
            <i class="fa-regular fa-clone text-xs opacity-0 hover:opacity-100 transition-opacity"></i>
        `;

        row.onclick = () => triggerClipboardCopy(shade.hex, `Saved design token value to clipboard.`);
        shadesContainer.appendChild(row);
    });
}

// Clipboard Copy & Toast Actions
function triggerClipboardCopy(payload, message) {
    navigator.clipboard.writeText(payload);
    toastMsg.textContent = payload + " — " + message;
    toast.classList.remove('hidden');
    toast.classList.add('flex');
    setTimeout(() => {
        toast.classList.remove('flex');
        toast.classList.add('hidden');
    }, 2200);
}

function copyEntirePalette() {
    const token = tokenMatrix[selectedColorIdx];
    const scale = generatePerceptualShades(token.h, token.s, token.l);
    const copyBlock = scale.map(s => `  --color-${token.name.toLowerCase().replace(/\s+/g, '-')}-${s.weight}: ${s.hex};`).join('\n');
    triggerClipboardCopy(`/* ChromaStudio Pro Theme: ${token.name} */\n:root {\n${copyBlock}\n}`, "CSS Variables block generated!");
}

// ==========================================
// PHYSICS PARTICLE ENGINE CANVAS LOGIC
// ==========================================
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
const maxParticles = 60;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.size = Math.random() * 2 + 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
            this.reset();
        }
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = window.activeThemeColor || '#6366f1';
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < maxParticles; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Render connected mesh web paths
    for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        p1.update();
        p1.draw();

        for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);

            if (dist < 140) {
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                // Make line alpha proportional to distance
                const alpha = (1 - (dist / 140)) * 0.15;
                ctx.strokeStyle = `rgba(var(--active-rgb, 99, 102, 241), ${alpha})`;
                ctx.lineWidth = 0.8;
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animate);
}

// Global Event Hooks & Observers
window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
});

// Initialize Runtime Engine Loops
resizeCanvas();
initParticles();
animate();

initApp();
renderActiveShades(tokenMatrix[selectedColorIdx]);