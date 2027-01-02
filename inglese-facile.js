const PAROLE_ENG = Array.of(
    { en: 'DOG', it: 'Cane', e: '🐶' },
    { en: 'CAT', it: 'Gatto', e: '🐱' },
    { en: 'APPLE', it: 'Mela', e: '🍎' },
    { en: 'SUN', it: 'Sole', e: '☀️' },
    { en: 'MOON', it: 'Luna', e: '🌙' },
    { en: 'STAR', it: 'Stella', e: '⭐' },
    { en: 'HOUSE', it: 'Casa', e: '🏠' },
    { en: 'CAR', it: 'Auto', e: '🚗' },
    { en: 'FISH', it: 'Pesce', e: '🐠' },
    { en: 'TREE', it: 'Albero', e: '🌳' },
    { en: 'WATER', it: 'Acqua', e: '💧' },
    { en: 'BOOK', it: 'Libro', e: '📖' }
);

let targetEng = null, lockEng = false;
let stelleEng = +(localStorage.getItem('eng_stars') || 0);
document.getElementById('engStars').textContent = '⭐ ' + stelleEng;

function parlaEng(t) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'en-US';
        u.rate = 0.85;
        speechSynthesis.speak(u);
    }
}

const gridE = document.getElementById('engGrid');
PAROLE_ENG.forEach(w => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style = 'padding:12px 6px;border-radius:12px;border:2px solid #e2e8f0;background:#f8fafc;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;';
    b.innerHTML = `<span style="font-size:2.4rem;">${w.e}</span><strong style="font-size:1rem;color:#0284c7;">${w.en}</strong><small style="color:#64748b;">${w.it}</small>`;
    b.onclick = () => parlaEng(w.en.toLowerCase());
    gridE.appendChild(b);
});

function setModeE(m) {
    document.getElementById('box-eng-esp').style.display = m === 'esplora' ? 'block' : 'none';
    document.getElementById('box-eng-quiz').style.display = m === 'quiz' ? 'block' : 'none';
    if (m === 'quiz') nuovoQuizEng();
}

function nuovoQuizEng() {
    lockEng = false;
    document.getElementById('engMsg').textContent = '';
    const scelte = Array.from(PAROLE_ENG).sort(() => 0.5 - Math.random()).slice(0, 4);
    targetEng = scelte.at(Math.floor(Math.random() * 4));
    ripetiEng();

    const box = document.getElementById('engOpts');
    box.innerHTML = '';
    scelte.forEach(w => {
        const b = document.createElement('button');
        b.type = 'button';
        b.style = 'padding:14px;border-radius:12px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;';
        b.innerHTML = `<span style="font-size:2.8rem;">${w.e}</span><strong style="font-size:0.95rem;color:#475569;">${w.it}</strong>`;
        b.onclick = () => {
            if (lockEng) return;
            if (w.en === targetEng.en) {
                lockEng = true;
                b.style.background = '#dcfce7'; b.style.borderColor = '#16a34a';
                stelleEng++; localStorage.setItem('eng_stars', stelleEng);
                document.getElementById('engStars').textContent = '⭐ ' + stelleEng;
                document.getElementById('engMsg').innerHTML = `<span style="color:#15803d;">🎉 Great! ${w.en} = ${w.it}!</span>`;
                parlaEng('Great job! ' + w.en.toLowerCase());
                setTimeout(nuovoQuizEng, 1600);
            } else {
                b.style.background = '#fee2e2'; b.style.borderColor = '#dc2626';
                document.getElementById('engMsg').innerHTML = `<span style="color:#dc2626;">❌ Try again!</span>`;
                parlaEng('Try again!');
            }
        };
        box.appendChild(b);
    });
}

function ripetiEng() {
    if (targetEng) parlaEng('Find: ' + targetEng.en.toLowerCase());
}
