let listaSpesa = JSON.parse(localStorage.getItem('lista_spesa_v1') || '[]');

function salvaSpesa() {
    localStorage.setItem('lista_spesa_v1', JSON.stringify(listaSpesa));
    renderSpesa();
}

function aggiungiArticolo(e) {
    e.preventDefault();
    const nome = document.getElementById('sNome').value.trim();
    if (!nome) return;
    const qta = document.getElementById('sQta').value.trim() || '1 pz';
    const rep = document.getElementById('sRep').value;
    const prezzo = parseFloat(document.getElementById('sPrezzo').value) || 0;

    listaSpesa.unshift({
        id: Date.now(),
        nome,
        qta,
        rep,
        prezzo,
        preso: false
    });
    e.target.reset();
    salvaSpesa();
}

function togglePreso(id) {
    const item = listaSpesa.find(x => x.id === id);
    if (item) {
        item.preso = !item.preso;
        salvaSpesa();
    }
}

function eliminaArticolo(id) {
    listaSpesa = listaSpesa.filter(x => x.id !== id);
    salvaSpesa();
}

function pulisciPresi() {
    if (!listaSpesa.some(x => x.preso)) return;
    if (confirm('Vuoi rimuovere dalla lista tutti gli articoli già messi nel carrello?')) {
        listaSpesa = listaSpesa.filter(x => !x.preso);
        salvaSpesa();
    }
}

function copiaLista() {
    const daPrendere = listaSpesa.filter(x => !x.preso);
    if (!daPrendere.length) {
        alert('Non ci sono articoli da comprare nella lista!');
        return;
    }
    const testo = '🛒 Lista della Spesa:\n' + daPrendere.map(x => `- ${x.nome} (${x.qta}) [${x.rep}]`).join('\n');
    navigator.clipboard.writeText(testo).then(() => {
        alert('Lista copiata negli appunti! Ora puoi incollarla su WhatsApp o dove preferisci.');
    });
}

function renderSpesa() {
    const flt = document.getElementById('sFlt').value;
    const daPrendere = listaSpesa.filter(x => !x.preso);
    const totStimato = listaSpesa.reduce((acc, x) => acc + (x.prezzo || 0), 0);

    document.getElementById('sStats').innerHTML = `Da prendere: <strong>${daPrendere.length}</strong> / ${listaSpesa.length} | Totale stimato: <strong>&euro; ${totStimato.toFixed(2).replace('.', ',')}</strong>`;

    let vis = listaSpesa;
    if (flt === 'da_prendere') vis = daPrendere;
    else if (flt === 'presi') vis = listaSpesa.filter(x => x.preso);

    const box = document.getElementById('sList');
    if (!vis.length) {
        box.innerHTML = '<div class="card" style="text-align:center;color:#64748b;">Nessun articolo in questa vista.</div>';
        return;
    }

    box.innerHTML = vis.map(x => `
        <div class="card" style="padding:12px 16px;flex-direction:row;align-items:center;justify-content:space-between;gap:10px;opacity:${x.preso ? '0.6' : '1'};background:${x.preso ? '#f1f5f9' : '#ffffff'};">
            <div onclick="togglePreso(${x.id})" style="display:flex;align-items:center;gap:12px;cursor:pointer;flex:1;">
                <input type="checkbox" ${x.preso ? 'checked' : ''} style="width:20px;height:20px;cursor:pointer;">
                <div>
                    <strong style="text-decoration:${x.preso ? 'line-through' : 'none'};color:#0f172a;font-size:1.02rem;">${x.nome}</strong>
                    <div style="font-size:0.82rem;color:#64748b;">${x.rep} &bull; ${x.qta}${x.prezzo > 0 ? ' &bull; &euro; ' + x.prezzo.toFixed(2).replace('.', ',') : ''}</div>
                </div>
            </div>
            <button type="button" onclick="eliminaArticolo(${x.id})" style="border:1px solid #fecaca;background:#fee2e2;color:#dc2626;padding:5px 9px;border-radius:6px;cursor:pointer;font-weight:700;">X</button>
        </div>
    `).join('');
}

renderSpesa();
