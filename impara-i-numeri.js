const NOMI_NUMERI = [
    '', 'UNO', 'DUE', 'TRE', 'QUATTRO', 'CINQUE',
    'SEI', 'SETTE', 'OTTO', 'NOVE', 'DIECI',
    'UNDICI', 'DODICI', 'TREDICI', 'QUATTORDICI', 'QUINDICI',
    'SEDICI', 'DICIASSETTE', 'DICIOTTO', 'DICIANNOVE', 'VENTI'
];

const EMOJI_OGGETTI = ['🍎', '⭐', '⚽', '🍓', '🚗', '🐠', '🎈', '🍪', '🦋', '🌸'];

let numCur = 1, targetConta = 1, lockConta = false;
let stelleN = +(localStorage.getItem('numeri_stars') || 0);
document.getElementById('numStars').textContent = '⭐ ' + stelleN;

function parlaN(testo) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(testo));
        u.lang = 'it-IT';
        u.rate = 0.88;
        speechSynthesis.speak(u);
    }
}

const nGrid = document.getElementById('nGrid');
for (let i = 1; i <= 20; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = i;
    b.style = 'padding:10px 0;font-size:1.15rem;font-weight:800;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;';
    b.onclick = () => selezionaNumero(i);
    nGrid.appendChild(b);
}

function selezionaNumero(n) {
    numCur = n;
    const emoji = EMOJI_OGGETTI[(n - 1) % EMOJI_OGGETTI.length];
    document.getElementById('nBig').textContent = n;
    document.getElementById('nWord').textContent = NOMI_NUMERI[n];
    document.getElementById('nItems').textContent = emoji.repeat(n);
    parlaN(NOMI_NUMERI[n].toLowerCase());
}

function setModeN(m) {
    document.getElementById('box-esplora').style.display = m === 'esplora' ? 'block' : 'none';
    document.getElementById('box-conta').style.display = m === 'conta' ? 'block' : 'none';
    if (m === 'conta') nuovoGiocoConta();
}

function nuovoGiocoConta() {
    lockConta = false;
    document.getElementById('cMsgN').textContent = '';
    targetConta = Math.floor(Math.random() * 12) + 1;
    const emoji = EMOJI_OGGETTI[Math.floor(Math.random() * EMOJI_OGGETTI.length)];
    document.getElementById('cBoard').textContent = emoji.repeat(targetConta);
    parlaN('Quanti oggetti vedi?');

    const opts = new Set([targetConta]);
    while (opts.size < 4) {
        const cand = Math.floor(Math.random() * 14) + 1;
        if (cand !== targetConta) opts.add(cand);
    }

    const box = document.getElementById('cOptsN');
    box.innerHTML = '';
    [...opts].sort(() => 0.5 - Math.random()).forEach(val => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = val;
        b.style = 'padding:16px;font-size:1.7rem;font-weight:800;border-radius:12px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;';
        b.onclick = () => verificaConta(val, b);
        box.appendChild(b);
    });
}

function verificaConta(val, btn) {
    if (lockConta) return;
    if (val === targetConta) {
        lockConta = true;
        btn.style.background = '#dcfce7';
        btn.style.borderColor = '#16a34a';
        stelleN++;
        localStorage.setItem('numeri_stars', stelleN);
        document.getElementById('numStars').textContent = '⭐ ' + stelleN;
        document.getElementById('cMsgN').innerHTML = '<span style="color:#15803d;">🎉 Bravissimo! Sono ' + targetConta + '!</span>';
        parlaN('Bravissimo! Sono ' + NOMI_NUMERI[targetConta].toLowerCase());
        setTimeout(nuovoGiocoConta, 1600);
    } else {
        btn.style.background = '#fee2e2';
        btn.style.borderColor = '#dc2626';
        document.getElementById('cMsgN').innerHTML = '<span style="color:#dc2626;">❌ Conta di nuovo e riprova!</span>';
        parlaN('Riprova!');
    }
}

selezionaNumero(1);
