const FORME = Array.of(
    { n: 'Cerchio', d: 'È rotondo e senza spigoli', svg: '<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#ef4444"/></svg>' },
    { n: 'Quadrato', d: 'Ha quattro lati uguali', svg: '<svg width="64" height="64" viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="4" fill="#3b82f6"/></svg>' },
    { n: 'Triangolo', d: 'Ha tre lati e tre punte', svg: '<svg width="64" height="64" viewBox="0 0 64 64"><polygon points="32,6 58,56 6,56" fill="#facc15"/></svg>' },
    { n: 'Rettangolo', d: 'Ha due lati lunghi e due corti', svg: '<svg width="64" height="64" viewBox="0 0 64 64"><rect x="4" y="16" width="56" height="32" rx="4" fill="#22c55e"/></svg>' },
    { n: 'Rombo', d: 'Sembra un aquilone', svg: '<svg width="64" height="64" viewBox="0 0 64 64"><polygon points="32,4 56,32 32,60 8,32" fill="#a855f7"/></svg>' },
    { n: 'Stella', d: 'Brilla con cinque punte', svg: '<svg width="64" height="64" viewBox="0 0 64 64"><polygon points="32,4 39,23 59,23 43,36 49,56 32,44 15,56 21,36 5,23 25,23" fill="#f97316"/></svg>' }
);

const SIMBOLI_SEQ = Array.of('🔴', '🔵', '🟡', '🟢', '⭐', '🔶', '💜', '🍎');
let ansSeq = '', lockSeq = false;
let stelleFor = +(localStorage.getItem('for_stars') || 0);
document.getElementById('forStars').textContent = '⭐ ' + stelleFor;

function parlaFor(t) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'it-IT';
        u.rate = 0.9;
        speechSynthesis.speak(u);
    }
}

const gridF = document.getElementById('forGrid');
FORME.forEach(f => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style = 'padding:14px 8px;border-radius:12px;border:2px solid #e2e8f0;background:#f8fafc;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;';
    b.innerHTML = `${f.svg}<strong style="font-size:1rem;color:#0f172a;">${f.n}</strong>`;
    b.onclick = () => parlaFor(`${f.n}. ${f.d}`);
    gridF.appendChild(b);
});

function setModeF(m) {
    document.getElementById('box-for-esp').style.display = m === 'forme' ? 'block' : 'none';
    document.getElementById('box-for-seq').style.display = m === 'sequenza' ? 'block' : 'none';
    if (m === 'sequenza') nuovaSequenza();
}

function nuovaSequenza() {
    lockSeq = false;
    document.getElementById('seqMsg').textContent = '';
    const pool = Array.from(SIMBOLI_SEQ).sort(() => 0.5 - Math.random());
    const a = pool.at(0), b = pool.at(1), c = pool.at(2);
    const tipo = Math.floor(Math.random() * 2);

    let seqText = '';
    if (tipo === 0) {
        seqText = `${a} ${b} ${a} ${b} ❓`;
        ansSeq = a;
    } else {
        seqText = `${a} ${b} ${c} ${a} ${b} ❓`;
        ansSeq = c;
    }

    document.getElementById('seqRow').textContent = seqText;
    parlaFor('Quale elemento completa la sequenza?');

    const opts = new Set(Array.of(ansSeq));
    while (opts.size < 4) {
        opts.add(SIMBOLI_SEQ.at(Math.floor(Math.random() * SIMBOLI_SEQ.length)));
    }

    const box = document.getElementById('seqOpts');
    box.innerHTML = '';
    Array.from(opts).sort(() => 0.5 - Math.random()).forEach(val => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = val;
        btn.style = 'padding:14px;font-size:2.2rem;border-radius:12px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;';
        btn.onclick = () => {
            if (lockSeq) return;
            if (val === ansSeq) {
                lockSeq = true;
                btn.style.background = '#dcfce7'; btn.style.borderColor = '#16a34a';
                stelleFor++; localStorage.setItem('for_stars', stelleFor);
                document.getElementById('forStars').textContent = '⭐ ' + stelleFor;
                document.getElementById('seqMsg').innerHTML = '<span style="color:#15803d;">🎉 Perfetto! Hai completato la logica!</span>';
                parlaFor('Bravissimo!');
                setTimeout(nuovaSequenza, 1600);
            } else {
                btn.style.background = '#fee2e2'; btn.style.borderColor = '#dc2626';
                document.getElementById('seqMsg').innerHTML = '<span style="color:#dc2626;">❌ Osserva bene lo schema e riprova!</span>';
                parlaFor('Riprova!');
            }
        };
        box.appendChild(btn);
    });
}
