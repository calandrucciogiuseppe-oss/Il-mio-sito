const NOTE_XILO = Array.of(
    { nome: 'DO', freq: 261.63, col: '#ef4444', h: 185 },
    { nome: 'RE', freq: 293.66, col: '#f97316', h: 175 },
    { nome: 'MI', freq: 329.63, col: '#facc15', h: 165 },
    { nome: 'FA', freq: 349.23, col: '#22c55e', h: 155 },
    { nome: 'SOL', freq: 392.00, col: '#38bdf8', h: 145 },
    { nome: 'LA', freq: 440.00, col: '#3b82f6', h: 135 },
    { nome: 'SI', freq: 493.88, col: '#a855f7', h: 125 },
    { nome: 'DO+', freq: 523.25, col: '#ec4899', h: 115 }
);

let audioCtx = null, seqTarget = Array.of(), seqUser = Array.of(), giocoAttivo = false, lockXilo = false;
let stelleXilo = +(localStorage.getItem('xilo_stars') || 0);
document.getElementById('xiloStars').textContent = '⭐ ' + stelleXilo;

function suonaNota(idx) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const nota = NOTE_XILO.at(idx);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(nota.freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.45, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.55);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.56);

    const btn = document.getElementById('xkey-' + idx);
    if (btn) {
        btn.style.transform = 'scale(0.93)';
        btn.style.filter = 'brightness(1.25)';
        setTimeout(() => { btn.style.transform = 'scale(1)'; btn.style.filter = 'none'; }, 180);
    }
}

const keysBox = document.getElementById('xiloKeys');
NOTE_XILO.forEach((n, idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'xkey-' + idx;
    b.textContent = n.nome;
    b.style = `flex:1;height:${n.h}px;background:${n.col};color:#fff;font-weight:800;font-size:0.95rem;border:none;border-radius:10px;cursor:pointer;box-shadow:0 4px 8px rgba(0,0,0,0.15);transition:transform 0.1s;display:flex;align-items:flex-end;justify-content:center;padding-bottom:12px;`;
    b.onclick = () => premiTastoXilo(idx);
    keysBox.appendChild(b);
});

function premiTastoXilo(idx) {
    if (lockXilo) return;
    suonaNota(idx);
    if (!giocoAttivo) return;

    seqUser.push(idx);
    const step = seqUser.length - 1;
    if (seqUser.at(step) !== seqTarget.at(step)) {
        giocoAttivo = false;
        document.getElementById('xiloStatus').innerHTML = '<span style="color:#dc2626;">❌ Nota sbagliata! Premi "Ripeti la Melodia" per riprovare.</span>';
        return;
    }

    if (seqUser.length === seqTarget.length) {
        stelleXilo++;
        localStorage.setItem('xilo_stars', stelleXilo);
        document.getElementById('xiloStars').textContent = '⭐ ' + stelleXilo;
        document.getElementById('xiloStatus').innerHTML = '<span style="color:#15803d;">🎉 Melodia perfetta! Prossimo livello...</span>';
        setTimeout(() => aggiungiNotaSequenza(), 1200);
    }
}

function suonaScala() {
    if (lockXilo) return;
    lockXilo = true;
    NOTE_XILO.forEach((_, i) => {
        setTimeout(() => {
            suonaNota(i);
            if (i === NOTE_XILO.length - 1) lockXilo = false;
        }, i * 320);
    });
}

function avviaMelodia() {
    seqTarget = Array.of();
    giocoAttivo = true;
    aggiungiNotaSequenza();
}

function aggiungiNotaSequenza() {
    seqUser = Array.of();
    seqTarget.push(Math.floor(Math.random() * NOTE_XILO.length));
    lockXilo = true;
    document.getElementById('xiloStatus').textContent = `Ascolta la sequenza (${seqTarget.length} note)...`;

    seqTarget.forEach((notaIdx, pos) => {
        setTimeout(() => {
            suonaNota(notaIdx);
            if (pos === seqTarget.length - 1) {
                setTimeout(() => {
                    lockXilo = false;
                    document.getElementById('xiloStatus').textContent = 'Tocca a te! Ripeti le note.';
                }, 400);
            }
        }, (pos + 1) * 550);
    });
}
