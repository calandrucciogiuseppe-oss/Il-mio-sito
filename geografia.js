const PAESI = Array.of(
    { p: 'Italia', c: 'Roma', cont: 'Europa', f: '🇮🇹' },
    { p: 'Francia', c: 'Parigi', cont: 'Europa', f: '🇫🇷' },
    { p: 'Spagna', c: 'Madrid', cont: 'Europa', f: '🇪🇸' },
    { p: 'Germania', c: 'Berlino', cont: 'Europa', f: '🇩🇪' },
    { p: 'Regno Unito', c: 'Londra', cont: 'Europa', f: '🇬🇧' },
    { p: 'Grecia', c: 'Atene', cont: 'Europa', f: '🇬🇷' },
    { p: 'Portogallo', c: 'Lisbona', cont: 'Europa', f: '🇵🇹' },
    { p: 'Svezia', c: 'Stoccolma', cont: 'Europa', f: '🇸🇪' },
    { p: 'Giappone', c: 'Tokyo', cont: 'Asia', f: '🇯🇵' },
    { p: 'Cina', c: 'Pechino', cont: 'Asia', f: '🇨🇳' },
    { p: 'India', c: 'Nuova Delhi', cont: 'Asia', f: '🇮🇳' },
    { p: 'Stati Uniti', c: 'Washington', cont: 'America', f: '🇺🇸' },
    { p: 'Canada', c: 'Ottawa', cont: 'America', f: '🇨🇦' },
    { p: 'Brasile', c: 'Brasilia', cont: 'America', f: '🇧🇷' },
    { p: 'Argentina', c: 'Buenos Aires', cont: 'America', f: '🇦🇷' },
    { p: 'Egitto', c: 'Il Cairo', cont: 'Africa', f: '🇪🇬' },
    { p: 'Marocco', c: 'Rabat', cont: 'Africa', f: '🇲🇦' },
    { p: 'Australia', c: 'Canberra', cont: 'Oceania', f: '🇦🇺' }
);

let targetGeo = null, lockGeo = false;
let stelleGeo = +(localStorage.getItem('geo_stars') || 0);
document.getElementById('geoStars').textContent = '⭐ ' + stelleGeo;

document.getElementById('geoList').innerHTML = PAESI.map(x =>
    `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border:1px solid #e2e8f0;border-radius:8px;">
        <span>${x.f} <strong>${x.p}</strong> <small style="color:#64748b;">(${x.cont})</small></span>
        <strong style="color:#0284c7;">${x.c}</strong>
    </div>`
).join('');

function setModeG(m) {
    document.getElementById('box-geo-quiz').style.display = m === 'quiz' ? 'block' : 'none';
    document.getElementById('box-geo-atl').style.display = m === 'atlante' ? 'block' : 'none';
}

function nuovoQuizGeo() {
    lockGeo = false;
    document.getElementById('geoMsg').textContent = '';
    const scelte = Array.from(PAESI).sort(() => 0.5 - Math.random()).slice(0, 4);
    targetGeo = scelte.at(Math.floor(Math.random() * 4));
    document.getElementById('geoFlag').textContent = targetGeo.f;
    document.getElementById('geoDomanda').textContent = `Qual è la capitale di: ${targetGeo.p}?`;

    const box = document.getElementById('geoOpts');
    box.innerHTML = '';
    scelte.forEach(item => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = item.c;
        b.style = 'padding:14px;font-size:1.05rem;font-weight:700;border-radius:10px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;';
        b.onclick = () => {
            if (lockGeo) return;
            if (item.c === targetGeo.c) {
                lockGeo = true;
                b.style.background = '#dcfce7'; b.style.borderColor = '#16a34a';
                stelleGeo++; localStorage.setItem('geo_stars', stelleGeo);
                document.getElementById('geoStars').textContent = '⭐ ' + stelleGeo;
                document.getElementById('geoMsg').innerHTML = `<span style="color:#15803d;">🎉 Esatto! ${targetGeo.c} (${targetGeo.cont})</span>`;
                setTimeout(nuovoQuizGeo, 1400);
            } else {
                b.style.background = '#fee2e2'; b.style.borderColor = '#dc2626';
                document.getElementById('geoMsg').innerHTML = `<span style="color:#dc2626;">❌ No, ${item.c} è la capitale di ${item.p}!</span>`;
            }
        };
        box.appendChild(b);
    });
}

nuovoQuizGeo();
