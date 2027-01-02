let hCur = 3, mCur = 0, ansOra = '', lockO = false;
let stelleO = +(localStorage.getItem('ora_stars') || 0);
document.getElementById('oraStars').textContent = '⭐ ' + stelleO;

function parlaO(t) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'it-IT';
        u.rate = 0.88;
        speechSynthesis.speak(u);
    }
}

function disegnaOrologio(h, m) {
    const svg = document.getElementById('clockSvg');
    let out = '<circle cx="120" cy="120" r="110" fill="#ffffff" stroke="#1e293b" stroke-width="5"/>';
    for (let i = 1; i <= 12; i++) {
        const ang = (i * 30 - 90) * Math.PI / 180;
        const x = 120 + 86 * Math.cos(ang), y = 120 + 86 * Math.sin(ang);
        out += `<text x="${x.toFixed(1)}" y="${(y + 6).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="800" fill="#0f172a">${i}</text>`;
    }
    const angM = (m * 6 - 90) * Math.PI / 180;
    const angH = (((h % 12) * 30 + m * 0.5) - 90) * Math.PI / 180;
    out += `<line x1="120" y1="120" x2="${(120 + 55 * Math.cos(angH)).toFixed(1)}" y2="${(120 + 55 * Math.sin(angH)).toFixed(1)}" stroke="#0f172a" stroke-width="7" stroke-linecap="round"/>`;
    out += `<line x1="120" y1="120" x2="${(120 + 80 * Math.cos(angM)).toFixed(1)}" y2="${(120 + 80 * Math.sin(angM)).toFixed(1)}" stroke="#0284c7" stroke-width="4" stroke-linecap="round"/>`;
    out += '<circle cx="120" cy="120" r="7" fill="#ef4444"/>';
    svg.innerHTML = out;
}

function formatOra(h, m) {
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

function cambiaOra(dh, dm) {
    mCur += dm;
    if (mCur >= 60) { mCur -= 60; hCur++; }
    hCur = ((hCur + dh - 1) % 12) + 1;
    document.getElementById('oraDigit').textContent = formatOra(hCur, mCur);
    disegnaOrologio(hCur, mCur);
    leggiOra();
}

function leggiOra() {
    let frase = hCur === 1 ? "È l'una" : `Sono le ${hCur}`;
    if (mCur === 15) frase += ' e un quarto';
    else if (mCur === 30) frase += ' e mezza';
    else if (mCur === 45) frase += ' e quarantacinque';
    else if (mCur > 0) frase += ` e ${mCur}`;
    parlaO(frase);
}

function setModeO(m) {
    document.getElementById('box-ora-esplora').style.display = m === 'esplora' ? 'block' : 'none';
    document.getElementById('box-ora-quiz').style.display = m === 'quiz' ? 'block' : 'none';
    if (m === 'quiz') nuovoQuizOra();
    else { disegnaOrologio(hCur, mCur); }
}

function nuovoQuizOra() {
    lockO = false;
    document.getElementById('oraMsg').textContent = '';
    const mins =;
    const qH = Math.floor(Math.random() * 12) + 1;
    const qM = mins[Math.floor(Math.random() * 4)];
    ansOra = formatOra(qH, qM);
    disegnaOrologio(qH, qM);
    parlaO('Che ore sono?');

    const opts = new Set([ansOra]);
    while (opts.size < 4) {
        const rh = Math.floor(Math.random() * 12) + 1;
        const rm = mins[Math.floor(Math.random() * 4)];
        opts.add(formatOra(rh, rm));
    }

    const box = document.getElementById('oraOpts');
    box.innerHTML = '';
    [...opts].sort(() => 0.5 - Math.random()).forEach(val => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = val;
        b.style = 'padding:14px;font-size:1.5rem;font-weight:800;border-radius:12px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;';
        b.onclick = () => {
            if (lockO) return;
            if (val === ansOra) {
                lockO = true;
                b.style.background = '#dcfce7'; b.style.borderColor = '#16a34a';
                stelleO++; localStorage.setItem('ora_stars', stelleO);
                document.getElementById('oraStars').textContent = '⭐ ' + stelleO;
                document.getElementById('oraMsg').innerHTML = '<span style="color:#15803d;">🎉 Esatto! Sono le ' + ansOra + '!</span>';
                parlaO('Bravissimo!');
                setTimeout(nuovoQuizOra, 1600);
            } else {
                b.style.background = '#fee2e2'; b.style.borderColor = '#dc2626';
                document.getElementById('oraMsg').innerHTML = '<span style="color:#dc2626;">❌ Guarda bene le lancette e riprova!</span>';
                parlaO('Riprova!');
            }
        };
        box.appendChild(b);
    });
}

disegnaOrologio(hCur, mCur);
