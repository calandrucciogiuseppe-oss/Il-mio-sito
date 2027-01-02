const COLORI = [
    { hex: '#ef4444', nome: 'Rosso' },
    { hex: '#facc15', nome: 'Giallo' },
    { hex: '#3b82f6', nome: 'Blu' },
    { hex: '#22c55e', nome: 'Verde' },
    { hex: '#f97316', nome: 'Arancione' },
    { hex: '#a855f7', nome: 'Viola' },
    { hex: '#ec4899', nome: 'Rosa' },
    { hex: '#38bdf8', nome: 'Azzurro' },
    { hex: '#92400e', nome: 'Marrone' },
    { hex: '#ffffff', nome: 'Gomma Bianca' }
];

const DISEGNI_SVG = [
    `<svg viewBox="0 0 300 240" width="100%" height="240" xmlns="http://w3.org">
      <rect class="zona" x="0" y="0" width="300" height="240" fill="#ffffff"/>
      <circle class="zona" cx="245" cy="45" r="24" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <rect class="zona" x="80" y="110" width="140" height="100" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <polygon class="zona" points="65,110 150,45 235,110" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <rect class="zona" x="135" y="155" width="32" height="55" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <rect class="zona" x="95" y="130" width="26" height="26" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <rect class="zona" x="179" y="130" width="26" height="26" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
    </svg>`,
    `<svg viewBox="0 0 300 240" width="100%" height="240" xmlns="http://w3.org">
      <rect class="zona" x="0" y="0" width="300" height="240" fill="#ffffff"/>
      <ellipse class="zona" cx="105" cy="95" rx="52" ry="42" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <ellipse class="zona" cx="195" cy="95" rx="52" ry="42" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <ellipse class="zona" cx="112" cy="160" rx="42" ry="34" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <ellipse class="zona" cx="188" cy="160" rx="42" ry="34" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <rect class="zona" x="142" y="65" width="16" height="125" rx="8" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
    </svg>`,
    `<svg viewBox="0 0 300 240" width="100%" height="240" xmlns="http://w3.org">
      <rect class="zona" x="0" y="0" width="300" height="240" fill="#ffffff"/>
      <polygon class="zona" points="210,120 265,75 265,165" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <ellipse class="zona" cx="135" cy="120" rx="82" ry="52" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <polygon class="zona" points="120,68 145,35 160,68" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <circle class="zona" cx="85" cy="108" r="10" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
    </svg>`,
    `<svg viewBox="0 0 300 240" width="100%" height="240" xmlns="http://w3.org">
      <rect class="zona" x="0" y="0" width="300" height="240" fill="#ffffff"/>
      <polygon class="zona" points="120,175 150,225 180,175" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <polygon class="zona" points="115,130 80,175 115,175" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <polygon class="zona" points="185,130 220,175 185,175" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <rect class="zona" x="115" y="75" width="70" height="100" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <polygon class="zona" points="115,75 150,25 185,75" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <circle class="zona" cx="150" cy="115" r="18" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
    </svg>`,
    `<svg viewBox="0 0 300 240" width="100%" height="240" xmlns="http://w3.org">
      <rect class="zona" x="0" y="0" width="300" height="240" fill="#ffffff"/>
      <rect class="zona" x="144" y="125" width="12" height="95" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <circle class="zona" cx="150" cy="58" r="24" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <circle class="zona" cx="188" cy="85" r="24" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <circle class="zona" cx="174" cy="128" r="24" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <circle class="zona" cx="126" cy="128" r="24" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <circle class="zona" cx="112" cy="85" r="24" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
      <circle class="zona" cx="150" cy="96" r="22" fill="#ffffff" stroke="#1e293b" stroke-width="3"/>
    </svg>`
];

let colAttivo = '#ef4444', disIdx = 0;

function parlaCol(t) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'it-IT';
        speechSynthesis.speak(u);
    }
}

const palBox = document.getElementById('paletteC');
COLORI.forEach((c, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.title = c.nome;
    b.style = `width:34px;height:34px;border-radius:50%;background:${c.hex};border:3px solid ${idx === 0 ? '#0f172a' : '#cbd5e1'};cursor:pointer;`;
    b.onclick = () => {
        colAttivo = c.hex;
        [...palBox.children].forEach(el => el.style.borderColor = '#cbd5e1');
        b.style.borderColor = '#0f172a';
        parlaCol(c.nome);
    };
    palBox.appendChild(b);
});

function caricaDisegno(i) {
    disIdx = i;
    const area = document.getElementById('svgArea');
    area.innerHTML = DISEGNI_SVG[i];
    area.querySelectorAll('.zona').forEach(z => {
        z.style.cursor = 'pointer';
        z.onclick = () => z.setAttribute('fill', colAttivo);
    });
}

function scaricaSVGColorato() {
    const svgEl = document.getElementById('svgArea').querySelector('svg');
    const data = new XMLSerializer().serializeToString(svgEl);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml' }));
    a.download = 'il-mio-disegno.svg';
    a.click();
}

function setModeC(m) {
    document.getElementById('box-riempi').style.display = m === 'riempi' ? 'block' : 'none';
    document.getElementById('box-libero').style.display = m === 'libero' ? 'block' : 'none';
}

const cvF = document.getElementById('cFree'), ctxF = cvF.getContext('2d');
let drawF = false;
function pulisciFree() { ctxF.fillStyle = '#ffffff'; ctxF.fillRect(0, 0, cvF.width, cvF.height); }
function posF(e) { const r = cvF.getBoundingClientRect(); return { x: (e.clientX - r.left) * (cvF.width / r.width), y: (e.clientY - r.top) * (cvF.height / r.height) }; }
cvF.onpointerdown = e => { drawF = true; const p = posF(e); ctxF.beginPath(); ctxF.moveTo(p.x, p.y); };
cvF.onpointermove = e => { if (!drawF) return; const p = posF(e); ctxF.lineWidth = colAttivo === '#ffffff' ? 22 : 10; ctxF.lineCap = 'round'; ctxF.strokeStyle = colAttivo; ctxF.lineTo(p.x, p.y); ctxF.stroke(); };
cvF.onpointerup = () => drawF = false;
function scaricaFree() { const a = document.createElement('a'); a.href = cvF.toDataURL('image/png'); a.download = 'disegno-libero.png'; a.click(); }

pulisciFree();
caricaDisegno(0);
