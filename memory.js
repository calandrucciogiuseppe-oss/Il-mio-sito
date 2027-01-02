const EMOJI_MEM = ['🐶', '🐱', '🦊', '🦁', '🐸', '🐠', '🦋', '🍎', '🚀', '⚽', '🌸', '🍦'];
let mCoppie = 6, mAperte = [], mTrovate = 0, mMosse = 0, mLock = false;
let stelleMem = +(localStorage.getItem('mem_stars') || 0);
document.getElementById('memStars').textContent = '⭐ ' + stelleMem;

function parlaMem(t) {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'it-IT';
        speechSynthesis.speak(u);
    }
}

function avviaMemory(numCoppie) {
    mCoppie = numCoppie;
    mAperte = [];
    mTrovate = 0;
    mMosse = 0;
    mLock = false;
    document.getElementById('memMoves').textContent = 'Mosse: 0';
    document.getElementById('memMsg').textContent = '';

    const scelte = [...EMOJI_MEM].sort(() => 0.5 - Math.random()).slice(0, mCoppie);
    const mazzo = [...scelte, ...scelte].sort(() => 0.5 - Math.random());

    const grid = document.getElementById('memGrid');
    grid.innerHTML = '';

    mazzo.forEach((emo) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.dataset.emo = emo;
        card.textContent = '❓';
        card.style = 'height:72px;font-size:2rem;border-radius:12px;border:2px solid #cbd5e1;background:#e0f2fe;cursor:pointer;transition:transform 0.15s;';
        card.onclick = () => giraCarta(card);
        grid.appendChild(card);
    });
}

function giraCarta(card) {
    if (mLock || card.dataset.done === '1' || mAperte.includes(card)) return;
    card.textContent = card.dataset.emo;
    card.style.background = '#ffffff';
    card.style.borderColor = '#38bdf8';
    mAperte.push(card);

    if (mAperte.length === 2) {
        mMosse++;
        document.getElementById('memMoves').textContent = 'Mosse: ' + mMosse;
        const [c1, c2] = mAperte;

        if (c1.dataset.emo === c2.dataset.emo) {
            c1.dataset.done = '1';
            c2.dataset.done = '1';
            c1.style.background = '#dcfce7';
            c2.style.background = '#dcfce7';
            c1.style.borderColor = '#16a34a';
            c2.style.borderColor = '#16a34a';
            mAperte = [];
            mTrovate++;
            if (mTrovate === mCoppie) {
                stelleMem++;
                localStorage.setItem('mem_stars', stelleMem);
                document.getElementById('memStars').textContent = '⭐ ' + stelleMem;
                document.getElementById('memMsg').innerHTML = '<span style="color:#15803d;">🎉 Vittoria in ' + mMosse + ' mosse!</span>';
                parlaMem('Bravissimo! Hai trovato tutte le coppie!');
            }
        } else {
            mLock = true;
            setTimeout(() => {
                c1.textContent = '❓';
                c2.textContent = '❓';
                c1.style.background = '#e0f2fe';
                c2.style.background = '#e0f2fe';
                c1.style.borderColor = '#cbd5e1';
                c2.style.borderColor = '#cbd5e1';
                mAperte = [];
                mLock = false;
            }, 850);
        }
    }
}

avviaMemory(6);
