const ANIMALI = Array.of(
    { n: 'Cane', e: '🐶', v: 'Bau bau!' },
    { n: 'Gatto', e: '🐱', v: 'Miao miao!' },
    { n: 'Mucca', e: '🐮', v: 'Muuu!' },
    { n: 'Pecora', e: '🐑', v: 'Beee!' },
    { n: 'Maiale', e: '🐷', v: 'Oink oink!' },
    { n: 'Gallo', e: '🐓', v: 'Chicchirichì!' },
    { n: 'Leone', e: '🦁', v: 'Roaaar!' },
    { n: 'Rana', e: '🐸', v: 'Cra cra!' },
    { n: 'Ape', e: '🐝', v: 'Bzzzz!' },
    { n: 'Cavallo', e: '🐴', v: 'Hihihi!' },
    { n: 'Anatra', e: '🦆', v: 'Qua qua!' },
    { n: 'Lupo', e: '🐺', v: 'Auuuu!' }
);

let targetAni = null, lockAni = false;
let stelleAni = +(localStorage.getItem('ani_stars') || 0);
document.getElementById('aniStars').textContent = '⭐ ' + stelleAni;

function parlaAni(t) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'it-IT';
        u.rate = 0.9;
        speechSynthesis.speak(u);
    }
}

const gridA = document.getElementById('aniGrid');
ANIMALI.forEach(a => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style = 'padding:14px 8px;border-radius:12px;border:2px solid #e2e8f0;background:#f8fafc;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;';
    b.innerHTML = `<span style="font-size:2.6rem;">${a.e}</span><strong style="font-size:0.95rem;color:#0f172a;">${a.n}</strong><small style="color:#0284c7;font-weight:700;">${a.v}</small>`;
    b.onclick = () => parlaAni(`${a.n}! Il ${a.n.toLowerCase()} fa: ${a.v}`);
    gridA.appendChild(b);
});

function setModeA(m) {
    document.getElementById('box-ani-esp').style.display = m === 'esplora' ? 'block' : 'none';
    document.getElementById('box-ani-quiz').style.display = m === 'quiz' ? 'block' : 'none';
    if (m === 'quiz') nuovoQuizAni();
}

function nuovoQuizAni() {
    lockAni = false;
    document.getElementById('aniMsg').textContent = '';
    const scelte = Array.from(ANIMALI).sort(() => 0.5 - Math.random()).slice(0, 4);
    targetAni = scelte.at(Math.floor(Math.random() * 4));
    ripetiVerso();

    const box = document.getElementById('aniOpts');
    box.innerHTML = '';
    scelte.forEach(a => {
        const b = document.createElement('button');
        b.type = 'button';
        b.style = 'padding:14px;border-radius:12px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;';
        b.innerHTML = `<span style="font-size:2.8rem;">${a.e}</span><strong style="font-size:1rem;">${a.n}</strong>`;
        b.onclick = () => {
            if (lockAni) return;
            if (a.n === targetAni.n) {
                lockAni = true;
                b.style.background = '#dcfce7'; b.style.borderColor = '#16a34a';
                stelleAni++; localStorage.setItem('ani_stars', stelleAni);
                document.getElementById('aniStars').textContent = '⭐ ' + stelleAni;
                document.getElementById('aniMsg').innerHTML = `<span style="color:#15803d;">🎉 Esatto! È il ${a.n}!</span>`;
                parlaAni(`Bravissimo! È il ${a.n}!`);
                setTimeout(nuovoQuizAni, 1600);
            } else {
                b.style.background = '#fee2e2'; b.style.borderColor = '#dc2626';
                document.getElementById('aniMsg').innerHTML = `<span style="color:#dc2626;">❌ No, questo è il ${a.n}!</span>`;
                parlaAni(`No, questo è il ${a.n}. Riprova!`);
            }
        };
        box.appendChild(b);
    });
}

function ripetiVerso() {
    if (targetAni) parlaAni(`Chi fa: ${targetAni.v}?`);
}
