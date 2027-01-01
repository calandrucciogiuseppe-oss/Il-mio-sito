const DOMO_KEY = 'domotica_casa_real_v1';
const DOMO_CFG_KEY = 'domotica_api_cfg_v1';
const COSTO_KWH = 0.28;

const dispositiviDefault = [
    { id: 'd1', nome: 'Luce Principale', stanza: 'Soggiorno', tipo: 'luce', entityId: 'light.soggiorno_principale', acceso: true, valore: 80, watt: 24 },
    { id: 'd2', nome: 'Climatizzatore', stanza: 'Soggiorno', tipo: 'clima', entityId: 'climate.soggiorno', acceso: false, valore: 21, watt: 950 },
    { id: 'd3', nome: 'Tapparella Salotto', stanza: 'Soggiorno', tipo: 'tapparella', entityId: 'cover.tapparella_salotto', acceso: true, valore: 100, watt: 120 },
    { id: 'd4', nome: 'Faretti Penisola', stanza: 'Cucina', tipo: 'luce', entityId: 'light.cucina_penisola', acceso: true, valore: 100, watt: 18 },
    { id: 'd5', nome: 'Macchina Caffè', stanza: 'Cucina', tipo: 'presa', entityId: 'switch.presa_caffe', acceso: false, valore: 100, watt: 1100 },
    { id: 'd6', nome: 'Abat-jour Letto', stanza: 'Camera', tipo: 'luce', entityId: 'light.camera_abatjour', acceso: false, valore: 45, watt: 10 },
    { id: 'd7', nome: 'Tapparella Camera', stanza: 'Camera', tipo: 'tapparella', entityId: 'cover.tapparella_camera', acceso: true, valore: 75, watt: 120 },
    { id: 'd8', nome: 'Luci Giardino', stanza: 'Esterno', tipo: 'luce', entityId: 'light.giardino_esterno', acceso: false, valore: 100, watt: 36 },
    { id: 'd9', nome: 'Allarme Perimetrale', stanza: 'Esterno', tipo: 'sicurezza', entityId: 'alarm_control_panel.casa', acceso: true, valore: 100, watt: 8 }
];

let dispositivi = JSON.parse(localStorage.getItem(DOMO_KEY)) || dispositiviDefault;
let apiConfig = JSON.parse(localStorage.getItem(DOMO_CFG_KEY)) || { mode: 'simulazione', baseUrl: '', token: '' };
let stanzaCorrente = 'tutte';
let logs = [];

function salvaStato() { localStorage.setItem(DOMO_KEY, JSON.stringify(dispositivi)); }

function salvaConfigAPI() {
    apiConfig = {
        mode: document.getElementById('apiMode').value,
        baseUrl: document.getElementById('apiBaseUrl').value.trim().replace(/\/$/, ''),
        token: document.getElementById('apiToken').value.trim()
    };
    localStorage.setItem(DOMO_CFG_KEY, JSON.stringify(apiConfig));
    aggiornaBannerAPI();
    aggiungiLog(`Configurazione salvata: modalità ${apiConfig.mode.toUpperCase()}`);
    document.getElementById('apiConfigPanel').classList.remove('open');
}
function toggleApiConfig() {
    const p = document.getElementById('apiConfigPanel');
    p.classList.toggle('open');
    if (p.classList.contains('open')) {
        document.getElementById('apiMode').value = apiConfig.mode;
        document.getElementById('apiBaseUrl').value = apiConfig.baseUrl;
        document.getElementById('apiToken').value = apiConfig.token;
        aggiornaHelpAPI();
    }
}

function aggiornaHelpAPI() {
    const mode = document.getElementById('apiMode').value;
    const help = document.getElementById('apiHelpBox');
    const hint = document.getElementById('urlHint');
    const tokenWrap = document.getElementById('tokenFieldWrap');

    if (mode === 'homeassistant') {
        hint.textContent = 'Es. http://192.168.1.100:8123 oppure https://duckdns.org';
        tokenWrap.style.display = 'block';
        help.innerHTML = '<strong>Home Assistant:</strong> genera un <em>Long-Lived Access Token</em> dal tuo profilo HA e usa come ID Entità il nome esatto (es. <code>light.soggiorno</code>, <code>switch.presa</code>, <code>cover.tapparella</code>).';
    } else if (mode === 'shelly') {
        hint.textContent = 'Lascia vuoto se usi l\'IP nel campo ID Entità di ogni dispositivo (es. 192.168.1.55)';
        tokenWrap.style.display = 'none';
        help.innerHTML = '<strong>Shelly Locale:</strong> inserisci come ID Entità l\'indirizzo IP locale dello Shelly (es. <code>192.168.1.55</code>). Il pannello invierà comandi HTTP diretti.';
    } else if (mode === 'webhook') {
        hint.textContent = 'Es. https://ifttt.com{evento}/with/key/LA_TUA_CHIAVE';
        tokenWrap.style.display = 'none';
        help.innerHTML = '<strong>Webhook Generico (IFTTT / Make / Node-RED):</strong> usa <code>{evento}</code> nell\'URL per sostituirlo con l\'ID Entità del dispositivo oppure ricevi JSON POST.';
    } else {
        hint.textContent = 'Nessun URL necessario in modalità simulazione.';
        tokenWrap.style.display = 'none';
        help.innerHTML = '<strong>Modalità Simulazione:</strong> tutti i comandi vengono eseguiti nel browser senza inviare richieste esterne.';
    }
}

function aggiornaBannerAPI(statoTest = null) {
    const dot = document.getElementById('apiStatusDot');
    const txt = document.getElementById('apiStatusText');
    dot.className = 'dot-status';

    if (apiConfig.mode === 'simulazione') {
        txt.textContent = 'Modalità: Simulazione Locale (nessun bridge configurato)';
    } else {
        dot.classList.add(statoTest === 'err' ? 'err' : 'live');
        const nomi = { homeassistant: 'Home Assistant REST API', shelly: 'Shelly HTTP Locale', webhook: 'Webhook Esterno' };
        txt.textContent = `Bridge Attivo: ${nomi[apiConfig.mode]} ${apiConfig.baseUrl ? '(' + apiConfig.baseUrl + ')' : ''}`;
    }
}

async function inviaComandoReale(dev) {
    if (apiConfig.mode === 'simulazione') return;
    try {
        if (apiConfig.mode === 'homeassistant') {
            if (!apiConfig.baseUrl || !apiConfig.token) {
                aggiungiLog('⚠️ Errore HA: URL o Token mancanti nella configurazione.');
                return;
            }
            const domain = dev.entityId.includes('.') ? dev.entityId.split('.')[0] : 'switch';
            let service = dev.acceso ? 'turn_on' : 'turn_off';
            let payload = { entity_id: dev.entityId };

            if (domain === 'light' && dev.acceso) payload.brightness_pct = dev.valore;
            else if (domain === 'climate') {
                service = dev.acceso ? 'set_temperature' : 'turn_off';
                if (dev.acceso) payload.temperature = dev.valore;
            } else if (domain === 'cover') {
                service = 'set_cover_position';
                payload.position = dev.acceso ? dev.valore : 0;
            }

            const res = await fetch(`${apiConfig.baseUrl}/api/services/${domain}/${service}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${apiConfig.token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                aggiornaBannerAPI('live');
                aggiungiLog(`✅ HA OK → ${domain}.${service} (${dev.entityId})`);
            } else {
                aggiornaBannerAPI('err');
                aggiungiLog(`❌ HA Errore HTTP ${res.status} su ${dev.entityId}`);
            }
        } else if (apiConfig.mode === 'shelly') {
            const ip = dev.entityId.startsWith('http') ? dev.entityId : `http://${dev.entityId}`;
            let url = '';
            if (dev.tipo === 'tapparella') url = `${ip}/roller/0?go=to_pos&roller_pos=${dev.acceso ? dev.valore : 0}`;
            else if (dev.tipo === 'luce') url = `${ip}/light/0?turn=${dev.acceso ? 'on' : 'off'}&brightness=${dev.valore}`;
            else url = `${ip}/relay/0?turn=${dev.acceso ? 'on' : 'off'}`;
            await fetch(url, { mode: 'no-cors' });
            aggiornaBannerAPI('live');
            aggiungiLog(`✅ Shelly inviato → ${url}`);
        } else if (apiConfig.mode === 'webhook') {
            if (!apiConfig.baseUrl) {
                aggiungiLog('⚠️ Errore Webhook: inserisci l\'URL nella configurazione.');
                return;
            }
            const targetUrl = apiConfig.baseUrl.replace('{evento}', encodeURIComponent(dev.entityId));
            await fetch(targetUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ entity_id: dev.entityId, name: dev.nome, room: dev.stanza, state: dev.acceso ? 'on' : 'off', value: dev.valore })
            });
            aggiornaBannerAPI('live');
            aggiungiLog(`✅ Webhook attivato → ${dev.entityId} (${dev.acceso ? 'ON' : 'OFF'})`);
        }
    } catch (err) {
        aggiornaBannerAPI('err');
        aggiungiLog(`❌ Errore rete verso ${dev.entityId}: ${err.message}`);
    }
}

async function testConnessioneAPI() {
    if (apiConfig.mode === 'simulazione') {
        aggiungiLog('ℹ️ Sei in modalità Simulazione Locale. Configura un bridge per testare la rete.');
        return;
    }
    if (apiConfig.mode === 'homeassistant') {
        try {
            const res = await fetch(`${apiConfig.baseUrl}/api/`, { headers: { 'Authorization': `Bearer ${apiConfig.token}` } });
            if (res.ok) {
                aggiornaBannerAPI('live');
                aggiungiLog('✅ Connessione a Home Assistant verificata con successo!');
            } else {
                aggiornaBannerAPI('err');
                aggiungiLog(`❌ Home Assistant ha risposto con codice ${res.status}.`);
            }
        } catch (e) {
            aggiornaBannerAPI('err');
            aggiungiLog('❌ Impossibile raggiungere Home Assistant (verifica IP, HTTPS o CORS).');
        }
    } else {
        aggiungiLog(`📡 Endpoint configurato: ${apiConfig.baseUrl || 'IP per singolo dispositivo'}`);
    }
}
function iconaPerTipo(tipo) {
    return { luce: '💡', clima: '❄️', tapparella: '🪟', presa: '🔌', sicurezza: '🛡️' }[tipo] || '⚙️';
}

function aggiungiLog(testo) {
    const ora = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    logs.unshift({ ora, testo });
    if (logs.length > 30) logs.pop();
    document.getElementById('logList').innerHTML = logs.map(l => `<li><span>${l.testo}</span><span class="log-time">${l.ora}</span></li>`).join('');
}

function svuotaLog() {
    logs = [];
    document.getElementById('logList').innerHTML = '';
}

function aggiornaRiepilogo() {
    const attivi = dispositivi.filter(d => d.acceso);
    let wattTotali = 0;
    attivi.forEach(d => {
        if (d.tipo === 'luce') wattTotali += Math.round(d.watt * (d.valore / 100));
        else if (d.tipo === 'tapparella') wattTotali += 2;
        else wattTotali += d.watt;
    });
    const costoOra = (wattTotali / 1000) * COSTO_KWH;
    document.getElementById('activeCount').textContent = `${attivi.length} / ${dispositivi.length}`;
    document.getElementById('totalWatts').textContent = `${wattTotali} W`;
    document.getElementById('hourlyCost').textContent = `€ ${costoOra.toFixed(2).replace('.', ',')}/h`;
}

function renderDispositivi() {
    const grid = document.getElementById('devicesGrid');
    const filtrati = stanzaCorrente === 'tutte' ? dispositivi : dispositivi.filter(d => d.stanza === stanzaCorrente);

    grid.innerHTML = filtrati.map(d => {
        let controlloExtra = '';
        if (d.tipo === 'luce') {
            controlloExtra = `<div class="range-row"><span>Intensità</span><input type="range" min="10" max="100" value="${d.valore}" onchange="cambiaValore('${d.id}', this.value)"><span>${d.acceso ? d.valore + '%' : 'OFF'}</span></div>`;
        } else if (d.tipo === 'clima') {
            controlloExtra = `<div class="temp-controls"><button type="button" class="temp-btn" onclick="cambiaTemp('${d.id}', -1)">−</button><span style="font-weight:700; font-size:1rem;">${d.valore}°C</span><button type="button" class="temp-btn" onclick="cambiaTemp('${d.id}', 1)">+</button></div>`;
        } else if (d.tipo === 'tapparella') {
            controlloExtra = `<div class="range-row"><span>Apertura</span><input type="range" min="0" max="100" step="5" value="${d.valore}" onchange="cambiaValore('${d.id}', this.value)"><span>${d.valore}%</span></div>`;
        } else if (d.tipo === 'sicurezza') {
            controlloExtra = `<div style="font-size:0.86rem; font-weight:600; color:${d.acceso ? '#4ade80' : '#ef4444'};">${d.acceso ? '🟢 Sistema Inserito e Attivo' : '🔴 Sistema Disinserito'}</div>`;
        } else {
            controlloExtra = `<div style="font-size:0.86rem; font-weight:600;">Stato: ${d.acceso ? 'Alimentazione attiva' : 'In stand-by'}</div>`;
        }

        const wattAttuali = d.acceso ? (d.tipo === 'luce' ? Math.round(d.watt * (d.valore / 100)) : (d.tipo === 'tapparella' ? 2 : d.watt)) : 0;

        return `
            <article class="dev-card ${d.acceso ? 'is-on' : ''}">
                <div>
                    <div class="dev-header">
                        <div class="dev-icon">${iconaPerTipo(d.tipo)}</div>
                        <label class="switch" title="Accendi / Spegni">
                            <input type="checkbox" ${d.acceso ? 'checked' : ''} onchange="toggleDispositivo('${d.id}')">
                            <span class="slider-round"></span>
                        </label>
                    </div>
                    <h3 class="dev-title">${d.nome}</h3>
                    <div class="dev-room">${d.stanza}</div>
                    ${d.entityId}</div>
                </div>
                <div class="dev-control-area">
                    ${controlloExtra}
                    <div class="dev-footer-info">
                        <span>⚡ ${wattAttuali} W</span>
                        <button type="button" class="del-dev" onclick="eliminaDispositivo('${d.id}')">Rimuovi</button>
                    </div>
                </div>
            </article>
        `;
    }).join('');
    aggiornaRiepilogo();
}

function toggleDispositivo(id) {
    const dev = dispositivi.find(d => d.id === id);
    if (!dev) return;
    dev.acceso = !dev.acceso;
    if (dev.tipo === 'tapparella') dev.valore = dev.acceso ? 100 : 0;
    salvaStato();
    renderDispositivi();
    aggiungiLog(`${dev.nome} (${dev.stanza}): ${dev.acceso ? 'ACCESO' : 'SPENTO'}`);
    inviaComandoReale(dev);
}

function cambiaValore(id, val) {
    const dev = dispositivi.find(d => d.id === id);
    if (!dev) return;
    dev.valore = parseInt(val, 10);
    if (dev.tipo === 'tapparella') dev.acceso = dev.valore > 0;
    else if (!dev.acceso && dev.valore > 0) dev.acceso = true;
    salvaStato();
    renderDispositivi();
    aggiungiLog(`${dev.nome}: regolato al ${dev.valore}%`);
    inviaComandoReale(dev);
}

function cambiaTemp(id, delta) {
    const dev = dispositivi.find(d => d.id === id);
    if (!dev) return;
    dev.valore = Math.min(30, Math.max(16, dev.valore + delta));
    dev.acceso = true;
    salvaStato();
    renderDispositivi();
    aggiungiLog(`${dev.nome}: temperatura impostata a ${dev.valore}°C`);
    inviaComandoReale(dev);
}

async function attivaScenario(nome) {
    const modificati = [];
    if (nome === 'buongiorno') {
        dispositivi.forEach(d => {
            if (d.tipo === 'tapparella') { d.acceso = true; d.valore = 100; modificati.push(d); }
            if (d.tipo === 'sicurezza') { d.acceso = false; modificati.push(d); }
            if (d.id === 'd5') { d.acceso = true; modificati.push(d); }
        });
        aggiungiLog('Scenario attivato: ☀️ Buongiorno');
    } else if (nome === 'sera') {
        dispositivi.forEach(d => {
            if (d.tipo === 'tapparella') { d.acceso = false; d.valore = 0; modificati.push(d); }
            if (d.stanza === 'Soggiorno' && d.tipo === 'luce') { d.acceso = true; d.valore = 50; modificati.push(d); }
            if (d.stanza === 'Esterno' && d.tipo === 'luce') { d.acceso = true; d.valore = 100; modificati.push(d); }
        });
        aggiungiLog('Scenario attivato: 🌙 Modalità Sera');
    } else if (nome === 'cinema') {
        dispositivi.forEach(d => {
            if (d.stanza === 'Soggiorno' && d.tipo === 'luce') { d.acceso = true; d.valore = 20; modificati.push(d); }
            if (d.stanza === 'Soggiorno' && d.tipo === 'tapparella') { d.acceso = false; d.valore = 0; modificati.push(d); }
            if (d.stanza === 'Cucina' && d.tipo === 'luce') { d.acceso = false; modificati.push(d); }
        });
        aggiungiLog('Scenario attivato: 🎬 Relax / Cinema');
    } else if (nome === 'esco') {
        dispositivi.forEach(d => {
            if (d.tipo === 'sicurezza') { d.acceso = true; modificati.push(d); }
            else if (d.tipo === 'tapparella') { d.acceso = false; d.valore = 0; modificati.push(d); }
            else { d.acceso = false; modificati.push(d); }
        });
        aggiungiLog('Scenario attivato: 🔒 Esco di Casa');
    } else if (nome === 'tuttoOff') {
        dispositivi.forEach(d => {
            if (d.tipo !== 'sicurezza') { d.acceso = false; modificati.push(d); }
        });
        aggiungiLog('Scenario attivato: 🔌 Spegni Tutto');
    }
    salvaStato();
    renderDispositivi();
    for (const dev of modificati) await inviaComandoReale(dev);
}

function filtraStanza(stanza, btn) {
    stanzaCorrente = stanza;
    document.querySelectorAll('.room-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    renderDispositivi();
}

function toggleAddPanel() {
    document.getElementById('addPanel').classList.toggle('open');
}

function aggiungiDispositivo(e) {
    e.preventDefault();
    const nome = document.getElementById('newDevName').value.trim();
    const stanza = document.getElementById('newDevRoom').value;
    const tipo = document.getElementById('newDevType').value;
    const entityId = document.getElementById('newDevEntity').value.trim();
    const watt = parseInt(document.getElementById('newDevWatts').value, 10) || 15;

    dispositivi.push({
        id: 'dev-' + Date.now(),
        nome,
        stanza,
        tipo,
        entityId,
        acceso: false,
        valore: tipo === 'clima' ? 21 : 100,
        watt
    });
    salvaStato();
    renderDispositivi();
    aggiungiLog(`Aggiunto nuovo dispositivo: ${nome} [${entityId}]`);
    e.target.reset();
    document.getElementById('addPanel').classList.remove('open');
}

function eliminaDispositivo(id) {
    const dev = dispositivi.find(d => d.id === id);
    if (!dev || !confirm(`Vuoi rimuovere "${dev.nome}" dalla dashboard?`)) return;
    dispositivi = dispositivi.filter(d => d.id !== id);
    salvaStato();
    renderDispositivi();
    aggiungiLog(`Rimosso dispositivo: ${dev.nome}`);
}

aggiornaBannerAPI();
renderDispositivi();
aggiungiLog('Pannello domotico pronto.');
