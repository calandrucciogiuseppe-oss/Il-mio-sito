const PAROLE_SCRIVI = [
    { w: 'APE', e: '🐝' }, { w: 'SOLE', e: '☀️' }, { w: 'MARE', e: '🌊' },
    { w: 'LUNA', e: '🌙' }, { w: 'CASA', e: '🏠' }, { w: 'CANE', e: '🐶' },
    { w: 'GATTO', e: '🐱' }, { w: 'FIORE', e: '🌸' }, { w: 'TRENO', e: '🚂' },
    { w: 'PESCE', e: '🐠' }, { w: 'STELLA', e: '⭐' }, { w: 'GELATO', e: '🍦' }
];

let idxLav = 0, colPennello = '#0284c7', disegnando = false;
let stelleS = +(localStorage.getItem('scrivi_stars') || 0);
let targetDet = null, digitateDet = [];
document.getElementById('writeStars').textContent = '⭐ ' + stelleS;

function parlaS(testo) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(testo);
        u.lang = 'it-IT';
        u.rate = 0.85;
        speechSynthesis.speak(u);
    }
}

const cvS = document.getElementById('cScrivi'), ctxS = cvS.getContext('2d');

function setColS(c) { colPennello = c; }

function pulisciLavagna() {
    const item = PAROLE_SCRIVI[idxLav % PAROLE_SCRIVI.length];
    document.getElementById('lavEmoji').textContent = item.e;
    ctxS.clearRect(0, 0, cvS.width, cvS.height);

    // Righe guida stile quaderno
    ctxS.strokeStyle = '#bae6fd';
    ctxS.lineWidth = 1.5;
    ctxS.beginPath();
    ctxS.moveTo(20, 50); ctxS.lineTo(440, 50);
    ctxS.moveTo(20, 145); ctxS.lineTo(440, 145);
    ctxS.stroke();

    // Testo guida da ricalcare
    ctxS.font = 'bold 84px sans-serif';
    ctxS.fillStyle = '#e2e8f0';
    ctxS.textAlign = 'center';
    ctxS.textBaseline = 'middle';
    ctxS.fillText(item.w, cvS.width / 2, 102);
}

function getPosS(e) {
    const r = cvS.getBoundingClientRect();
    return {
        x: (e.clientX - r.left) * (cvS.width / r.width),
        y: (e.clientY - r.top) * (cvS.height / r.height)
    };
}

cvS.onpointerdown = e => {
    disegnando = true;
    const p = getPosS(e);
    ctxS.beginPath();
    ctxS.moveTo(p.x, p.y);
};
cvS.onpointermove = e => {
    if (!disegnando) return;
    const p = getPosS(e);
    ctxS.lineWidth = 9;
    ctxS.lineCap = 'round';
    ctxS.strokeStyle = colPennello;
    ctxS.lineTo(p.x, p.y);
    ctxS.stroke();
};
cvS.onpointerup = () => disegnando = false;

function ascoltaLavagna() {
    const item = PAROLE_SCRIVI[idxLav % PAROLE_SCRIVI.length];
    parlaS('Scrivi la parola: ' + item.w.toLowerCase());
}

function prossimaLavagna() {
    idxLav++;
    pulisciLavagna();
    ascoltaLavagna();
}

function setModeS(m) {
    document.getElementById('box-lavagna').style.display = m === 'lavagna' ? 'block' : 'none';
    document.getElementById('box-dettato').style.display = m === 'dettato' ? 'block' : 'none';
    if (m === 'dettato') nuovoDettato();
}

function nuovoDettato() {
    digitateDet = [];
    document.getElementById('detMsg').textContent = '';
    targetDet = PAROLE_SCRIVI[Math.floor(Math.random() * PAROLE_SCRIVI.length)];
    document.getElementById('detEmoji').textContent = targetDet.e;
    aggiornaSlotsDet();
    ascoltaDettato();

    const alfabeto = 'ABCDEFGHILMNOPQRSTUVZ'.split('');
    const pool = new Set(targetDet.w.split(''));
    while (pool.size < 10) {
        pool.add(alfabeto[Math.floor(Math.random() * alfabeto.length)]);
    }

    const keysBox = document.getElementById('detKeys');
    keysBox.innerHTML = '';
    [...pool].sort(() => 0.5 - Math.random()).forEach(letChar => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = letChar;
        b.style = 'width:44px;height:44px;font-size:1.3rem;font-weight:800;border-radius:10px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;';
        b.onclick = () => premiLettera(letChar);
        keysBox.appendChild(b);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = '⌫';
    delBtn.style = 'width:52px;height:44px;font-size:1.2rem;font-weight:800;border-radius:10px;border:2px solid #fecaca;background:#fee2e2;color:#dc2626;cursor:pointer;';
    delBtn.onclick = () => { digitateDet.pop(); aggiornaSlotsDet(); };
    keysBox.appendChild(delBtn);
}

function aggiornaSlotsDet() {
    const arr = targetDet.w.split('').map((_, i) => digitateDet[i] || '_');
    document.getElementById('detSlots').textContent = arr.join(' ');
}

function ascoltaDettato() {
    if (targetDet) parlaS('Scrivi: ' + targetDet.w.toLowerCase());
}

function premiLettera(c) {
    if (digitateDet.length >= targetDet.w.length) return;
    digitateDet.push(c);
    parlaS(c.toLowerCase());
    aggiornaSlotsDet();

    if (digitateDet.length === targetDet.w.length) {
        if (digitateDet.join('') === targetDet.w) {
            stelleS++;
            localStorage.setItem('scrivi_stars', stelleS);
            document.getElementById('writeStars').textContent = '⭐ ' + stelleS;
            document.getElementById('detMsg').innerHTML = '<span style="color:#15803d;">🎉 Perfetto! Hai scritto ' + targetDet.w + '!</span>';
            parlaS('Bravissimo! ' + targetDet.w.toLowerCase());
            setTimeout(nuovoDettato, 1800);
        } else {
            document.getElementById('detMsg').innerHTML = '<span style="color:#dc2626;">❌ Controlla le lettere e riprova!</span>';
            parlaS('Controlla bene e riprova!');
            setTimeout(() => { digitateDet = []; aggiornaSlotsDet(); document.getElementById('detMsg').textContent = ''; }, 1200);
        }
    }
}

pulisciLavagna();
