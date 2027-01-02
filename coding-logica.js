const PESI = Array.of(128, 64, 32, 16, 8, 4, 2, 1);
let bits = Array.of(0, 0, 0, 0, 0, 0, 0, 0);
let modeCod = 'sfida', targetCod = 42, lockCod = false;
let stelleCod = +(localStorage.getItem('cod_stars') || 0);
document.getElementById('codStars').textContent = '⭐ ' + stelleCod;

function renderBits() {
    const row = document.getElementById('bitsRow');
    row.innerHTML = '';
    let totale = 0;

    PESI.forEach((peso, idx) => {
        const attivo = bits.at(idx) === 1;
        if (attivo) totale += peso;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.style = `padding:10px 2px;border-radius:10px;border:2px solid ${attivo ? '#0284c7' : '#cbd5e1'};background:${attivo ? '#0284c7' : '#f8fafc'};color:${attivo ? '#ffffff' : '#0f172a'};cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;`;
        btn.innerHTML = `<strong style="font-size:1.35rem;">${bits.at(idx)}</strong><small style="font-size:0.7rem;opacity:0.85;">${peso}</small>`;
        btn.onclick = () => {
            if (lockCod) return;
            bits.splice(idx, 1, attivo ? 0 : 1);
            renderBits();
        };
        row.appendChild(btn);
    });

    document.getElementById('codDec').textContent = totale;
    document.getElementById('codHex').textContent = '0x' + totale.toString(16).toUpperCase().padStart(2, '0');

    if (modeCod === 'sfida' && totale === targetCod && !lockCod) {
        lockCod = true;
        stelleCod++;
        localStorage.setItem('cod_stars', stelleCod);
        document.getElementById('codStars').textContent = '⭐ ' + stelleCod;
        document.getElementById('codMsg').innerHTML = `<span style="color:#15803d;">🎉 Codice sbloccato! ${targetCod} = ${bits.join('')}</span>`;
        setTimeout(nuovaSfidaCod, 1700);
    }
}

function setModeCod(m) {
    modeCod = m;
    document.getElementById('box-cod-sfida').style.display = m === 'sfida' ? 'block' : 'none';
    document.getElementById('codMsg').textContent = '';
    bits = Array.of(0, 0, 0, 0, 0, 0, 0, 0);
    if (m === 'sfida') nuovaSfidaCod();
    else renderBits();
}

function nuovaSfidaCod() {
    lockCod = false;
    document.getElementById('codMsg').textContent = '';
    bits = Array.of(0, 0, 0, 0, 0, 0, 0, 0);
    targetCod = Math.floor(Math.random() * 250) + 5;
    document.getElementById('codTarget').textContent = targetCod;
    renderBits();
}

nuovaSfidaCod();
