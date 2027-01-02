let movimenti = JSON.parse(localStorage.getItem('bilancio_fam_v1') || '[]');
document.getElementById('mData').valueAsDate = new Date();

function salvaBil() {
    localStorage.setItem('bilancio_fam_v1', JSON.stringify(movimenti));
    renderBilancio();
}

function aggiungiMovimento(e) {
    e.preventDefault();
    movimenti.unshift({
        id: Date.now(),
        tipo: document.getElementById('mTipo').value,
        imp: parseFloat(document.getElementById('mImp').value),
        cat: document.getElementById('mCat').value,
        desc: document.getElementById('mDesc').value.trim(),
        data: document.getElementById('mData').value
    });
    e.target.reset();
    document.getElementById('mData').valueAsDate = new Date();
    salvaBil();
}

function delMov(id) {
    if (confirm('Vuoi eliminare questo movimento?')) {
        movimenti = movimenti.filter(x => x.id !== id);
        salvaBil();
    }
}

function exportBilJSON() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(movimenti)], { type: 'application/json' }));
    a.download = 'backup-bilancio-familiare.json';
    a.click();
}

function importBilJSON(e) {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => {
        try {
            movimenti = JSON.parse(ev.target.result);
            salvaBil();
            alert('Bilancio ripristinato con successo!');
        } catch (err) {
            alert('File JSON non valido.');
        }
    };
    r.readAsText(f);
}

function renderBilancio() {
    const meseFlt = document.getElementById('mFiltroMese').value;
    const vis = meseFlt ? movimenti.filter(m => m.data.startsWith(meseFlt)) : movimenti;

    let entrate = 0, uscite = 0, perCat = {};
    vis.forEach(m => {
        if (m.tipo === 'entrata') entrate += m.imp;
        else {
            uscite += m.imp;
            perCat[m.cat] = (perCat[m.cat] || 0) + m.imp;
        }
    });

    const saldo = entrate - uscite;
    const colSaldo = saldo >= 0 ? '#15803d' : '#dc2626';

    document.getElementById('bilKpi').innerHTML = `
        <div class="card"><span>🟢 Entrate</span><h3 style="color:#15803d;">&euro; ${entrate.toFixed(2).replace('.', ',')}</h3></div>
        <div class="card"><span>🔴 Uscite</span><h3 style="color:#dc2626;">&euro; ${uscite.toFixed(2).replace('.', ',')}</h3></div>
        <div class="card"><span>💰 Saldo Netto</span><h3 style="color:${colSaldo};">&euro; ${saldo.toFixed(2).replace('.', ',')}</h3></div>
    `;

    document.getElementById('bilChart').innerHTML = Object.keys(perCat).map(k => {
        const pct = uscite ? Math.round((perCat[k] / uscite) * 100) : 0;
        return `
            <div>
                <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:600;">
                    <span>${k}</span>
                    <span>&euro; ${perCat[k].toFixed(2).replace('.', ',')} (${pct}%)</span>
                </div>
                <div style="height:10px;background:#e2e8f0;border-radius:6px;overflow:hidden;">
                    <div style="width:${pct}%;height:100%;background:#ef4444;"></div>
                </div>
            </div>
        `;
    }).join('') || '<p style="color:#64748b;">Nessuna uscita registrata nel periodo.</p>';

    document.getElementById('bilList').innerHTML = vis.map(m => `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 14px;border:1px solid #e2e8f0;border-radius:10px;border-left:5px solid ${m.tipo === 'entrata' ? '#16a34a' : '#dc2626'};">
            <div>
                <strong>${m.desc}</strong> <small style="color:#64748b;">(${m.cat})</small><br>
                <small style="color:#64748b;">Data: ${m.data}</small>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
                <strong style="color:${m.tipo === 'entrata' ? '#15803d' : '#dc2626'};font-size:1.05rem;">
                    ${m.tipo === 'entrata' ? '+' : '-'} &euro; ${m.imp.toFixed(2).replace('.', ',')}
                </strong>
                <button type="button" onclick="delMov(${m.id})" style="border:1px solid #fecaca;background:#fee2e2;color:#dc2626;padding:4px 8px;border-radius:6px;cursor:pointer;">X</button>
            </div>
        </div>
    `).join('') || '<p style="color:#64748b;">Nessun movimento presente.</p>';
}

renderBilancio();
