const ELEMENTI = Array.of(
    { s: 'H', n: 'Idrogeno', z: 1, c: 'Non metallo' },
    { s: 'He', n: 'Elio', z: 2, c: 'Gas nobile' },
    { s: 'C', n: 'Carbonio', z: 6, c: 'Non metallo' },
    { s: 'N', n: 'Azoto', z: 7, c: 'Non metallo' },
    { s: 'O', n: 'Ossigeno', z: 8, c: 'Non metallo' },
    { s: 'Ne', n: 'Neon', z: 10, c: 'Gas nobile' },
    { s: 'Na', n: 'Sodio', z: 11, c: 'Metallo alcalino' },
    { s: 'Mg', n: 'Magnesio', z: 12, c: 'Alcalino-terroso' },
    { s: 'Al', n: 'Alluminio', z: 13, c: 'Metallo' },
    { s: 'Si', n: 'Silicio', z: 14, c: 'Semimetallo' },
    { s: 'P', n: 'Fosforo', z: 15, c: 'Non metallo' },
    { s: 'S', n: 'Zolfo', z: 16, c: 'Non metallo' },
    { s: 'Cl', n: 'Cloro', z: 17, c: 'Alogeno' },
    { s: 'K', n: 'Potassio', z: 19, c: 'Metallo alcalino' },
    { s: 'Ca', n: 'Calcio', z: 20, c: 'Alcalino-terroso' },
    { s: 'Fe', n: 'Ferro', z: 26, c: 'Metallo transiz.' },
    { s: 'Cu', n: 'Rame', z: 29, c: 'Metallo transiz.' },
    { s: 'Ag', n: 'Argento', z: 47, c: 'Metallo transiz.' },
    { s: 'Au', n: 'Oro', z: 79, c: 'Metallo transiz.' },
    { s: 'Pb', n: 'Piombo', z: 82, c: 'Metallo' }
);

let targetSci = null, lockSci = false;
let stelleSci = +(localStorage.getItem('sci_stars') || 0);
document.getElementById('sciStars').textContent = '⭐ ' + stelleSci;

document.getElementById('sciGrid').innerHTML = ELEMENTI.map(el =>
    `<div style="padding:10px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;">
        <small style="color:#64748b;font-weight:700;">Z=${el.z}</small>
        <div style="font-size:1.6rem;font-weight:800;color:#0284c7;">${el.s}</div>
        <strong style="font-size:0.9rem;">${el.n}</strong>
    </div>`
).join('');

function setModeSci(m) {
    document.getElementById('box-sci-quiz').style.display = m === 'quiz' ? 'block' : 'none';
    document.getElementById('box-sci-tav').style.display = m === 'tavola' ? 'block' : 'none';
}

function nuovoQuizSci() {
    lockSci = false;
    document.getElementById('sciMsg').textContent = '';
    const scelte = Array.from(ELEMENTI).sort(() => 0.5 - Math.random()).slice(0, 4);
    targetSci = scelte.at(Math.floor(Math.random() * 4));
    document.getElementById('sciZ').textContent = 'Z = ' + targetSci.z;
    document.getElementById('sciSym').textContent = targetSci.s;
    document.getElementById('sciCat').textContent = targetSci.c;

    const box = document.getElementById('sciOpts');
    box.innerHTML = '';
    scelte.forEach(item => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = item.n;
        b.style = 'padding:14px;font-size:1.05rem;font-weight:700;border-radius:10px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;';
        b.onclick = () => {
            if (lockSci) return;
            if (item.n === targetSci.n) {
                lockSci = true;
                b.style.background = '#dcfce7'; b.style.borderColor = '#16a34a';
                stelleSci++; localStorage.setItem('sci_stars', stelleSci);
                document.getElementById('sciStars').textContent = '⭐ ' + stelleSci;
                document.getElementById('sciMsg').innerHTML = `<span style="color:#15803d;">🎉 Esatto! ${targetSci.s} = ${targetSci.n}</span>`;
                setTimeout(nuovoQuizSci, 1400);
            } else {
                b.style.background = '#fee2e2'; b.style.borderColor = '#dc2626';
                document.getElementById('sciMsg').innerHTML = `<span style="color:#dc2626;">❌ No, ${item.n} ha simbolo ${item.s}!</span>`;
            }
        };
        box.appendChild(b);
    });
}

nuovoQuizSci();
