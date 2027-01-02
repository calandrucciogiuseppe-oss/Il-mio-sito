let tabNum = 2, tipoOp = 'mul', ansCor = 0, lockM = false;
let stelleM = +(localStorage.getItem('math_stars') || 0);
document.getElementById('mathStars').textContent = '⭐ ' + stelleM;

function parlaM(t) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'it-IT';
        u.rate = 0.9;
        speechSynthesis.speak(u);
    }
}

const numBox = document.getElementById('numBtns');
for (let i = 1; i <= 10; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = i;
    b.style = 'padding:10px;font-weight:800;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;';
    b.onclick = () => { tabNum = i; renderTabellina(); };
    numBox.appendChild(b);
}

function renderTabellina() {
    const list = document.getElementById('tabList');
    list.innerHTML = '';
    for (let i = 1; i <= 10; i++) {
        const res = tabNum * i;
        const row = document.createElement('button');
        row.type = 'button';
        row.innerHTML = `<span>${tabNum} &times; ${i}</span> <strong>= ${res}</strong>`;
        row.style = 'display:flex;justify-content:space-between;padding:10px 16px;font-size:1.15rem;border-radius:10px;border:1px solid #e2e8f0;background:' + (i % 2 ? '#f8fafc' : '#e0f2fe') + ';cursor:pointer;';
        row.onclick = () => parlaM(`${tabNum} per ${i} fa ${res}`);
        list.appendChild(row);
    }
}

function setModeM(m) {
    document.getElementById('box-tabelline').style.display = m === 'tabelline' ? 'block' : 'none';
    document.getElementById('box-sfida').style.display = m === 'sfida' ? 'block' : 'none';
    if (m === 'sfida') nuovaDomandaM();
}

function setTipoOp(op) {
    tipoOp = op;
    nuovaDomandaM();
}

function nuovaDomandaM() {
    lockM = false;
    document.getElementById('qResM').textContent = '';
    let a, b, testo, voce;

    if (tipoOp === 'mul') {
        a = Math.floor(Math.random() * 10) + 1;
        b = Math.floor(Math.random() * 10) + 1;
        ansCor = a * b;
        testo = `${a} × ${b} = ?`;
        voce = `Quanto fa ${a} per ${b}?`;
    } else if (tipoOp === 'add') {
        a = Math.floor(Math.random() * 30) + 1;
        b = Math.floor(Math.random() * 30) + 1;
        ansCor = a + b;
        testo = `${a} + ${b} = ?`;
        voce = `Quanto fa ${a} più ${b}?`;
    } else {
        a = Math.floor(Math.random() * 35) + 10;
        b = Math.floor(Math.random() * a) + 1;
        ansCor = a - b;
        testo = `${a} − ${b} = ?`;
        voce = `Quanto fa ${a} meno ${b}?`;
    }

    document.getElementById('qCalc').textContent = testo;
    parlaM(voce);

    const opts = new Set([ansCor]);
    while (opts.size < 4) {
        const delta = Math.floor(Math.random() * 9) - 4;
        const cand = ansCor + delta;
        if (cand >= 0 && cand !== ansCor) opts.add(cand);
    }

    const ansBox = document.getElementById('qAns');
    ansBox.innerHTML = '';
    [...opts].sort(() => 0.5 - Math.random()).forEach(val => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = val;
        btn.style = 'padding:16px;font-size:1.6rem;font-weight:800;border-radius:12px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;';
        btn.onclick = () => verificaM(val, btn);
        ansBox.appendChild(btn);
    });
}

function verificaM(val, btn) {
    if (lockM) return;
    if (val === ansCor) {
        lockM = true;
        btn.style.background = '#dcfce7';
        btn.style.borderColor = '#16a34a';
        stelleM++;
        localStorage.setItem('math_stars', stelleM);
        document.getElementById('mathStars').textContent = '⭐ ' + stelleM;
        document.getElementById('qResM').innerHTML = '<span style="color:#15803d;">🎉 Esatto! Fa ' + ansCor + '!</span>';
        parlaM('Bravissimo! Fa ' + ansCor);
        setTimeout(nuovaDomandaM, 1500);
    } else {
        btn.style.background = '#fee2e2';
        btn.style.borderColor = '#dc2626';
        document.getElementById('qResM').innerHTML = '<span style="color:#dc2626;">❌ Riprova!</span>';
        parlaM('Riprova!');
    }
}

renderTabellina();
