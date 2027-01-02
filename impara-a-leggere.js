const PAROLE_LEGGI = [
    // Livello 2 sillabe
    { sil: ['MA', 'RE'], w: 'MARE', e: '🌊', liv: 2 },
    { sil: ['CA', 'SA'], w: 'CASA', e: '🏠', liv: 2 },
    { sil: ['SO', 'LE'], w: 'SOLE', e: '☀️', liv: 2 },
    { sil: ['LU', 'NA'], w: 'LUNA', e: '🌙', liv: 2 },
    { sil: ['CA', 'NE'], w: 'CANE', e: '🐶', liv: 2 },
    { sil: ['ME', 'LA'], w: 'MELA', e: '🍎', liv: 2 },
    { sil: ['RA', 'NA'], w: 'RANA', e: '🐸', liv: 2 },
    { sil: ['NA', 'VE'], w: 'NAVE', e: '🚢', liv: 2 },

    // Livello 3 sillabe
    { sil: ['FI', 'O', 'RE'], w: 'FIORE', e: '🌸', liv: 3 },
    { sil: ['BA', 'LE', 'NA'], w: 'BALENA', e: '🐋', liv: 3 },
    { sil: ['MA', 'TI', 'TA'], w: 'MATITA', e: '✏️', liv: 3 },
    { sil: ['TA', 'VO', 'LO'], w: 'TAVOLO', e: '🪑', liv: 3 },
    { sil: ['GE', 'LA', 'TO'], w: 'GELATO', e: '🍦', liv: 3 },
    { sil: ['PI', 'RA', 'TA'], w: 'PIRATA', e: '🏴‍☠️', liv: 3 },
    { sil: ['NU', 'VO', 'LA'], w: 'NUVOLA', e: '☁️', liv: 3 },
    { sil: ['CA', 'VAL', 'LO'], w: 'CAVALLO', e: '🐴', liv: 3 },

    // Livello 4 sillabe
    { sil: ['FAR', 'FAL', 'LI', 'NA'], w: 'FARFALLINA', e: '🦋', liv: 4 },
    { sil: ['E', 'LE', 'FAN', 'TE'], w: 'ELEFANTE', e: '🐘', liv: 4 },
    { sil: ['TAR', 'TA', 'RU', 'GA'], w: 'TARTARUGA', e: '🐢', liv: 4 },
    { sil: ['CO', 'CO', 'DRIL', 'LO'], w: 'COCCODRILLO', e: '🐊', liv: 4 },
    { sil: ['DI', 'NO', 'SAU', 'RO'], w: 'DINOSAURO', e: '🦖', liv: 4 },
    { sil: ['CIOC', 'CO', 'LA', 'TO'], w: 'CIOCCOLATO', e: '🍫', liv: 4 },
    { sil: ['AS', 'TRO', 'NAU', 'TA'], w: 'AUSTRONAUTA', e: '👨‍🚀', liv: 4 },
    { sil: ['TE', 'LE', 'FO', 'NO'], w: 'TELEFONO', e: '📱', liv: 4 }
];

let livCor = 2, idxPar = 0, stelleL = +(localStorage.getItem('leggi_stars') || 0);
let targetComp = null, scelteComp = [];
document.getElementById('readStars').textContent = '⭐ ' + stelleL;

function parla(testo, rate = 0.9) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(testo);
        u.lang = 'it-IT';
        u.rate = rate;
        speechSynthesis.speak(u);
    }
}

function getListaLivello() {
    return PAROLE_LEGGI.filter(p => p.liv === livCor);
}

function renderLeggi() {
    const lista = getListaLivello();
    const item = lista[idxPar % lista.length];
    document.getElementById('lEmoji').textContent = item.e;
    document.getElementById('lIntera').textContent = item.w;
    const box = document.getElementById('lSillabe');
    box.innerHTML = '';
    item.sil.forEach((s, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = s;
        btn.style = 'padding:10px 16px;font-size:1.5rem;font-weight:800;border-radius:12px;border:2px solid #38bdf8;background:' + (i % 2 ? '#e0f2fe' : '#fef3c7') + ';color:#0f172a;cursor:pointer;';
        btn.onclick = () => parla(s.toLowerCase(), 0.75);
        box.appendChild(btn);
    });
}

function setLivello(l) {
    livCor = l;
    idxPar = 0;
    renderLeggi();
}

function leggiLento() {
    const item = getListaLivello()[idxPar % getListaLivello().length];
    parla(item.sil.join(' ... ').toLowerCase() + ' ... ' + item.w.toLowerCase(), 0.72);
}

function leggiVeloce() {
    const item = getListaLivello()[idxPar % getListaLivello().length];
    parla(item.w.toLowerCase(), 0.95);
}

function prossimaParola() {
    idxPar++;
    renderLeggi();
    leggiVeloce();
}

function setModeL(m) {
    document.getElementById('box-leggi').style.display = m === 'leggi' ? 'block' : 'none';
    document.getElementById('box-componi').style.display = m === 'componi' ? 'block' : 'none';
    if (m === 'componi') nuovoGiocoComponi();
}

function nuovoGiocoComponi() {
    scelteComp = [];
    document.getElementById('cMsg').textContent = '';
    document.getElementById('cSlots').textContent = '_ _ _';
    targetComp = PAROLE_LEGGI[Math.floor(Math.random() * PAROLE_LEGGI.length)];
    document.getElementById('cEmoji').textContent = targetComp.e;
    parla('Componi la parola: ' + targetComp.w.toLowerCase(), 0.85);

    const pool = document.getElementById('cPool');
    pool.innerHTML = '';
    [...targetComp.sil].sort(() => 0.5 - Math.random()).forEach(s => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = s;
        b.style = 'padding:10px 15px;font-size:1.35rem;font-weight:800;border-radius:10px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;';
        b.onclick = () => {
            b.disabled = true;
            b.style.opacity = '0.4';
            scelteComp.push(s);
            parla(s.toLowerCase(), 0.8);
            document.getElementById('cSlots').textContent = scelteComp.join(' - ');
            if (scelteComp.length === targetComp.sil.length) {
                if (scelteComp.join('') === targetComp.w) {
                    stelleL++;
                    localStorage.setItem('leggi_stars', stelleL);
                    document.getElementById('readStars').textContent = '⭐ ' + stelleL;
                    document.getElementById('cMsg').innerHTML = '<span style="color:#15803d;">🎉 Bravissimo! Hai scritto ' + targetComp.w + '!</span>';
                    parla('Bravissimo! ' + targetComp.w.toLowerCase(), 0.9);
                    setTimeout(nuovoGiocoComponi, 1800);
                } else {
                    document.getElementById('cMsg').innerHTML = '<span style="color:#dc2626;">❌ Riprova!</span>';
                    parla('Ops, riprova!', 0.9);
                    setTimeout(nuovoGiocoComponi, 1300);
                }
            }
        };
        pool.appendChild(b);
    });
}

renderLeggi();
