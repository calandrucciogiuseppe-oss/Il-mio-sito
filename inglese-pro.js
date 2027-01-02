const VERBI = Array.of(
    { b: 'be', p: 'was / were', pp: 'been', it: 'essere', f: Array.of('been', 'was', 'were', 'beed', 'went', 'had') },
    { b: 'go', p: 'went', pp: 'gone', it: 'andare', f: Array.of('went', 'gone', 'goed', 'going', 'came', 'seen') },
    { b: 'see', p: 'saw', pp: 'seen', it: 'vedere', f: Array.of('saw', 'seen', 'seed', 'sawed', 'look', 'took') },
    { b: 'take', p: 'took', pp: 'taken', it: 'prendere', f: Array.of('took', 'taken', 'taked', 'toke', 'gave', 'made') },
    { b: 'write', p: 'wrote', pp: 'written', it: 'scrivere', f: Array.of('wrote', 'written', 'writed', 'rote', 'spoke', 'driven') },
    { b: 'speak', p: 'spoke', pp: 'spoken', it: 'parlare', f: Array.of('spoke', 'spoken', 'speaked', 'spaked', 'told', 'said') },
    { b: 'eat', p: 'ate', pp: 'eaten', it: 'mangiare', f: Array.of('ate', 'eaten', 'eated', 'aten', 'drank', 'bit') },
    { b: 'drink', p: 'drank', pp: 'drunk', it: 'bere', f: Array.of('drank', 'drunk', 'drinked', 'dronk', 'ate', 'swam') },
    { b: 'buy', p: 'bought', pp: 'bought', it: 'comprare', f: Array.of('bought', 'buyed', 'brought', 'thought', 'sold', 'paid') },
    { b: 'think', p: 'thought', pp: 'thought', it: 'pensare', f: Array.of('thought', 'thinked', 'taught', 'bought', 'knew', 'felt') },
    { b: 'know', p: 'knew', pp: 'known', it: 'sapere', f: Array.of('knew', 'known', 'knowed', 'new', 'grew', 'flew') },
    { b: 'give', p: 'gave', pp: 'given', it: 'dare', f: Array.of('gave', 'given', 'gived', 'gaven', 'took', 'sent') },
    { b: 'make', p: 'made', pp: 'made', it: 'fare / creare', f: Array.of('made', 'maked', 'maden', 'did', 'done', 'built') },
    { b: 'find', p: 'found', pp: 'found', it: 'trovare', f: Array.of('found', 'finded', 'founded', 'fined', 'lost', 'kept') },
    { b: 'come', p: 'came', pp: 'come', it: 'venire', f: Array.of('came', 'come', 'comed', 'camen', 'went', 'became') }
);

let ansEP = '', curVerb = null, lockEP = false;
let stelleEP = +(localStorage.getItem('ep_stars') || 0);
document.getElementById('epStars').textContent = '⭐ ' + stelleEP;

function parlaEP(t) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'en-US';
        u.rate = 0.85;
        speechSynthesis.speak(u);
    }
}

document.getElementById('epList').innerHTML = VERBI.map(v =>
    `<button type="button" onclick="parlaEP('${v.b}, ${v.p}, ${v.pp}')" style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;cursor:pointer;text-align:left;">
        <span style="font-family:monospace;font-size:0.98rem;"><strong>${v.b}</strong> &rarr; ${v.p} &rarr; ${v.pp}</span>
        <small style="color:#0284c7;font-weight:700;">🔊 ${v.it}</small>
    </button>`
).join('');

function setModeEP(m) {
    document.getElementById('box-ep-quiz').style.display = m === 'quiz' ? 'block' : 'none';
    document.getElementById('box-ep-tab').style.display = m === 'tabella' ? 'block' : 'none';
}

function nuovoQuizEP() {
    lockEP = false;
    document.getElementById('epMsg').textContent = '';
    curVerb = VERBI.at(Math.floor(Math.random() * VERBI.length));
    const askPast = Math.random() < 0.5;

    document.getElementById('epBase').textContent = `${curVerb.b.toUpperCase()} (${curVerb.it})`;
    if (askPast) {
        ansEP = curVerb.p;
        document.getElementById('epPrompt').innerHTML = `${curVerb.b} &rarr; <span style="color:#dc2626;">???</span> &rarr; ${curVerb.pp}`;
    } else {
        ansEP = curVerb.pp;
        document.getElementById('epPrompt').innerHTML = `${curVerb.b} &rarr; ${curVerb.p} &rarr; <span style="color:#dc2626;">???</span>`;
    }

    const opts = new Set(Array.of(ansEP));
    while (opts.size < 4) {
        opts.add(curVerb.f.at(Math.floor(Math.random() * curVerb.f.length)));
    }

    const box = document.getElementById('epOpts');
    box.innerHTML = '';
    Array.from(opts).sort(() => 0.5 - Math.random()).forEach(val => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = val;
        b.style = 'padding:14px;font-size:1.15rem;font-weight:700;border-radius:10px;border:2px solid #cbd5e1;background:#fff;cursor:pointer;';
        b.onclick = () => {
            if (lockEP) return;
            if (val === ansEP) {
                lockEP = true;
                b.style.background = '#dcfce7'; b.style.borderColor = '#16a34a';
                stelleEP++; localStorage.setItem('ep_stars', stelleEP);
                document.getElementById('epStars').textContent = '⭐ ' + stelleEP;
                document.getElementById('epMsg').innerHTML = `<span style="color:#15803d;">🎉 Correct! ${curVerb.b} - ${curVerb.p} - ${curVerb.pp}</span>`;
                parlaEP(`${curVerb.b}, ${curVerb.p}, ${curVerb.pp}`);
                setTimeout(nuovoQuizEP, 1700);
            } else {
                b.style.background = '#fee2e2'; b.style.borderColor = '#dc2626';
                document.getElementById('epMsg').innerHTML = '<span style="color:#dc2626;">❌ Incorrect, try again!</span>';
                parlaEP('Try again!');
            }
        };
        box.appendChild(b);
    });
}

nuovoQuizEP();
