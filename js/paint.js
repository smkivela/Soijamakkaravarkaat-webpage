// Paint-teeman työkalulaatikko: navigointi + piirtäminen sivun päälle.
// Piirrokset tallennetaan selaimen localStorageen sivukohtaisesti vektoreina.
// Toimii vain, kun js/teema.js on asettanut Paint-teeman.
(() => {
    if (document.documentElement.dataset.teema !== 'paint') return;

    const juuri = new URL('..', document.currentScript.src); // sivuston juurikansio
    const AVAIN = 'paint-piirros:' + location.pathname;
    const OLETUSTILA = 'For Help, click Help Topics on the Help Menu.';

    // Kuvakkeet ovat kiinteitä, itse kirjoitettuja SVG-merkkijonoja (ei käyttäjän syötettä)
    const svg = (sisus) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${sisus}</svg>`;
    const KUVAKKEET = {
        koti: svg('<path d="M3 12L12 4l9 8" fill="none" stroke="#000" stroke-width="2"/><path d="M6 11h12v9H6z" fill="#ffff00" stroke="#000"/><path d="M10 20v-5h4v5" fill="#ff0000" stroke="#000"/>'),
        elokuvat: svg('<rect x="3" y="5" width="18" height="14" fill="#000"/><g fill="#fff"><rect x="5" y="7" width="2" height="2"/><rect x="5" y="15" width="2" height="2"/><rect x="17" y="7" width="2" height="2"/><rect x="17" y="15" width="2" height="2"/></g><rect x="9" y="8" width="6" height="8" fill="#00ffff"/>'),
        tiimi: svg('<circle cx="8" cy="8" r="3.5" fill="#ff8040" stroke="#000"/><circle cx="16" cy="9" r="3.5" fill="#ffff00" stroke="#000"/><path d="M2 21c0-5 3-8 6-8s6 3 6 8z" fill="#0000ff" stroke="#000"/><path d="M11 21c0-4 2-7 5-7s6 3 6 7z" fill="#ff00ff" stroke="#000"/>'),
        kyna: svg('<path d="M5 19l2-5 9-9 3 3-9 9z" fill="#ffff00" stroke="#000"/><path d="M5 19l2-5 3 3z" fill="#ffe0b0" stroke="#000"/>'),
        sivellin: svg('<path d="M6 20c2-1 3-3 4-5l6-8 2 1-6 9c-1 1-3 2-6 3z" fill="#804000" stroke="#000"/><path d="M15 8l4-5 2 2-5 4z" fill="#c0c0c0" stroke="#000"/>'),
        kumi: svg('<path d="M5 15l8-9 7 6-8 9H8z" fill="#ff80c0" stroke="#000"/><path d="M5 15l3 6" stroke="#000"/>'),
        kumoa: svg('<path d="M8 8H15a5 5 0 0 1 0 10H9" fill="none" stroke="#000" stroke-width="2.2"/><path d="M4 8l5-4v8z" fill="#000"/>'),
        tyhjenna: svg('<path d="M6 3h9l4 4v14H6z" fill="#fff" stroke="#000"/><path d="M9 10l6 7M15 10l-6 7" stroke="#ff0000" stroke-width="2.2"/>')
    };

    const NAVI = [
        { avain: 'koti', nimi: 'Home', polku: 'index.html', tila: 'Home: back to the front page.' },
        { avain: 'elokuvat', nimi: 'Films', polku: 'pages/elokuvat.html', tila: 'Films: watch our short films.' },
        { avain: 'tiimi', nimi: 'Team', polku: 'pages/tiimi.html', tila: 'Team: meet the people behind the films.' }
    ];
    const TYOKALUT = [
        { avain: 'kyna', nimi: 'Pencil', tila: 'Pencil: draws a free-form line. Draw anywhere on the page!' },
        { avain: 'sivellin', nimi: 'Brush', tila: 'Brush: draws a thick free-form line.' },
        { avain: 'kumi', nimi: 'Eraser', tila: 'Eraser: erases your doodles.' }
    ];
    const KOOT = { kyna: 3, sivellin: 8, kumi: 18 };
    const VARIT = [
        ['#000000', 'Black'], ['#ffffff', 'White'], ['#808080', 'Gray'], ['#c0c0c0', 'Silver'],
        ['#800000', 'Maroon'], ['#ff0000', 'Red'], ['#808000', 'Olive'], ['#ffff00', 'Yellow'],
        ['#008000', 'Green'], ['#00ff00', 'Lime'], ['#008080', 'Teal'], ['#00ffff', 'Cyan'],
        ['#000080', 'Navy'], ['#0000ff', 'Blue'], ['#800080', 'Purple'], ['#ff00ff', 'Magenta']
    ];

    let tyokalu = null;      // valittu piirtotyökalu tai null (sivua voi selata normaalisti)
    let vari = '#ff0000';
    let piirrokset = lataa();
    let nykyinen = null;     // piirrettävänä oleva viiva

    // ---------- Tallennus ----------
    function lataa() {
        try {
            const data = JSON.parse(localStorage.getItem(AVAIN) || '[]');
            return Array.isArray(data) ? data : [];
        } catch (e) {
            return [];
        }
    }
    function tallenna() {
        try {
            let json = JSON.stringify(piirrokset);
            // localStoragessa on tilaa noin 5 Mt; vanhimmat viivat pois, jos piirros kasvaa liian isoksi
            while (json.length > 1_000_000 && piirrokset.length > 1) {
                piirrokset.shift();
                json = JSON.stringify(piirrokset);
            }
            localStorage.setItem(AVAIN, json);
        } catch (e) { /* ei tallennusta (esim. yksityinen tila), piirtäminen toimii silti */ }
    }

    // ---------- Tilarivi ----------
    const alatunniste = document.getElementById('alatunniste');
    function tila(teksti) {
        if (alatunniste) alatunniste.dataset.tila = teksti || OLETUSTILA;
    }
    tila();

    // ---------- Työkalulaatikko ----------
    const kehys = document.createElement('div');
    kehys.className = 'paint-tyokalukehys';
    const laatikko = document.createElement('nav');
    laatikko.className = 'paint-tyokalut';
    laatikko.setAttribute('aria-label', 'Paint toolbox');

    function vihje(el, teksti) {
        el.addEventListener('mouseenter', () => tila(teksti));
        el.addEventListener('focus', () => tila(teksti));
        el.addEventListener('mouseleave', () => tila());
        el.addEventListener('blur', () => tila());
    }

    const navi = document.createElement('ul');
    navi.className = 'paint-navi';
    NAVI.forEach((kohde) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        const osoite = new URL(kohde.polku, juuri);
        a.href = osoite.href;
        a.className = 'paint-nappi paint-navinappi';
        a.innerHTML = KUVAKKEET[kohde.avain];
        const teksti = document.createElement('span');
        teksti.textContent = kohde.nimi;
        a.append(teksti);
        const tama = osoite.pathname === location.pathname ||
            (kohde.avain === 'koti' && location.pathname === new URL('./', juuri).pathname);
        if (tama) a.setAttribute('aria-current', 'page');
        vihje(a, kohde.tila);
        li.append(a);
        navi.append(li);
    });

    const ryhma = document.createElement('div');
    ryhma.className = 'paint-ruudukko';
    ryhma.setAttribute('role', 'group');
    ryhma.setAttribute('aria-label', 'Drawing tools');
    const tyokaluNapit = {};

    function nappi(avain, nimi, teksti, toiminto) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'paint-nappi';
        b.innerHTML = KUVAKKEET[avain];
        b.setAttribute('aria-label', nimi);
        b.title = nimi;
        vihje(b, teksti);
        b.addEventListener('click', toiminto);
        return b;
    }

    TYOKALUT.forEach((t) => {
        const b = nappi(t.avain, t.nimi, t.tila, () => valitse(tyokalu === t.avain ? null : t.avain));
        b.setAttribute('aria-pressed', 'false');
        tyokaluNapit[t.avain] = b;
        ryhma.append(b);
    });
    ryhma.append(nappi('kumoa', 'Undo', 'Undo: takes back your last stroke (Ctrl+Z).', kumoa));
    ryhma.append(nappi('tyhjenna', 'Clear image', 'Clear image: removes all your doodles from this page.', () => {
        if (piirrokset.length && confirm('Clear all your doodles from this page?')) {
            piirrokset = [];
            tallenna();
            piirra();
        }
    }));

    // Väripaletti
    const paletti = document.createElement('div');
    paletti.className = 'paint-paletti';
    paletti.setAttribute('role', 'group');
    paletti.setAttribute('aria-label', 'Colors');
    const nykyVari = document.createElement('span');
    nykyVari.className = 'paint-nykyvari';
    nykyVari.setAttribute('aria-hidden', 'true');
    const variNapit = [];
    VARIT.forEach(([koodi, nimi]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'paint-vari';
        b.style.setProperty('--vari', koodi);
        b.setAttribute('aria-label', nimi);
        b.title = nimi;
        b.setAttribute('aria-pressed', String(koodi === vari));
        vihje(b, `Selects ${nimi.toLowerCase()} as the drawing color.`);
        b.addEventListener('click', () => {
            vari = koodi;
            variNapit.forEach((v) => v.setAttribute('aria-pressed', String(v === b)));
            nykyVari.style.setProperty('--vari', vari);
            if (!tyokalu || tyokalu === 'kumi') valitse('kyna');
        });
        variNapit.push(b);
        paletti.append(b);
    });
    nykyVari.style.setProperty('--vari', vari);

    laatikko.append(navi, ryhma, nykyVari, paletti);
    kehys.append(laatikko);
    document.body.prepend(kehys);

    // ---------- Valikkorivi: aukeaa kuten Paintissa, mutta mikään ei johda minnekään ----------
    const VALIKOT = [
        ['File', [['New sausage…', 'Ctrl+N'], ['Open fridge…', 'Ctrl+O'], ['Save', 'Ctrl+S', 'Just kidding. Nothing is ever saved. Except your doodles.'],
                  ['Save as soy…'], '-', ['Print in colour', '', 'Out of cyan. Also out of magenta. Also there is no printer.'], '-', ['Exit', 'Alt+F4', 'There is no escape.']]],
        ['Edit', [['Undo life choices', 'Ctrl+Z', 'Only works for doodles. Use the toolbox.'], ['Repeat sausage', 'F4'], '-',
                  ['Cut the sausage', 'Ctrl+X'], ['Copy homework', 'Ctrl+C'], ['Paste (gluten-free)', 'Ctrl+V'], '-', ['Select all snacks', 'Ctrl+A']]],
        ['View', [['Tool Box', 'Ctrl+T', 'It is right there. On the left. Look.'], ['Color Box', 'Ctrl+L'], ['Status Bar', '', 'Look down. Further. There.'], '-',
                  ['Zoom into the sausage'], ['View in 4K', '', 'This is 1995. You get 640×480 and you like it.']]],
        ['Image', [['Flip/Rotate the team…', 'Ctrl+R'], ['Stretch/Skew the truth…', 'Ctrl+W'], ['Invert colours of your soul', 'Ctrl+I'], '-',
                  ['Attributes…', 'Ctrl+E', 'Width: 1 sausage. Height: 1 sausage. Ingredients: 100% soy.'], ['Clear Image', 'Ctrl+Shft+N', 'Use the toolbox. This button is decorative.']]],
        ['Options', [['Edit Colors…', '', 'You can\'t. The colors are perfect.'], ['Get Colors from sausage…'], ['Save Colors…'], '-', ['Draw Opaque-ish']]],
        ['Help', [['Help Topics', '', 'Good luck.'], '-', ['About Paint', '', 'Soijamakkaravarkaat Paint v0.95b. All rights stolen.']]]
    ];
    const valikkorivi = document.createElement('div');
    valikkorivi.className = 'paint-valikkorivi';
    let auki = null;

    function sulje(palauta) {
        if (!auki) return;
        auki.nappi.setAttribute('aria-expanded', 'false');
        auki.lista.hidden = true;
        if (palauta) auki.nappi.focus();
        auki = null;
        tila();
    }
    function avaa(v) {
        if (auki && auki !== v) sulje(false);
        auki = v;
        v.nappi.setAttribute('aria-expanded', 'true');
        v.lista.hidden = false;
    }

    VALIKOT.forEach(([otsikko, rivit], i) => {
        const kohta = document.createElement('div');
        kohta.className = 'paint-valikko';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'paint-valikkonappi';
        b.setAttribute('aria-expanded', 'false');
        b.setAttribute('aria-controls', 'paint-valikko-' + i);
        const eka = document.createElement('u');
        eka.textContent = otsikko[0];
        b.append(eka, otsikko.slice(1));
        const lista = document.createElement('ul');
        lista.className = 'paint-pudotus';
        lista.id = 'paint-valikko-' + i;
        lista.hidden = true;
        rivit.forEach((r) => {
            const li = document.createElement('li');
            if (r === '-') {
                li.className = 'paint-erotin';
                li.setAttribute('aria-hidden', 'true');
            } else {
                const [teksti, pikanappain = '', vitsi = 'Not available in the shareware version.'] = r;
                const nimi = document.createElement('span');
                nimi.textContent = teksti;
                const pika = document.createElement('span');
                pika.className = 'paint-pika';
                pika.textContent = pikanappain;
                li.append(nimi, pika);
                li.addEventListener('mouseenter', () => tila(vitsi));
                li.addEventListener('click', () => { tila(vitsi); auki.nappi.setAttribute('aria-expanded', 'false'); auki.lista.hidden = true; auki = null; });
            }
            lista.append(li);
        });
        const v = { nappi: b, lista };
        b.addEventListener('click', () => (auki === v ? sulje(false) : avaa(v)));
        // kuten Windowsissa: kun yksi valikko on auki, toinen aukeaa pelkällä hoverilla
        b.addEventListener('mouseenter', () => { if (auki && auki !== v) avaa(v); });
        b.addEventListener('keydown', (e) => {
            const napit = [...valikkorivi.querySelectorAll('.paint-valikkonappi')];
            const n = napit.indexOf(b);
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const seuraava = napit[(n + (e.key === 'ArrowRight' ? 1 : napit.length - 1)) % napit.length];
                seuraava.focus();
                if (auki) seuraava.click();
            }
            if (e.key === 'ArrowDown') { e.preventDefault(); avaa(v); }
        });
        kohta.append(b, lista);
        valikkorivi.append(kohta);
    });
    document.addEventListener('click', (e) => { if (auki && !valikkorivi.contains(e.target)) sulje(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && auki) sulje(true); });
    document.body.prepend(valikkorivi);

    // ---------- Piirtoalue ----------
    const kangas = document.createElement('canvas');
    kangas.className = 'piirtoalue';
    kangas.setAttribute('aria-hidden', 'true');
    document.body.append(kangas);
    const ctx = kangas.getContext('2d');

    function valitse(uusi) {
        tyokalu = uusi;
        Object.entries(tyokaluNapit).forEach(([avain, b]) => b.setAttribute('aria-pressed', String(avain === uusi)));
        document.documentElement.classList.toggle('piirretaan', !!uusi);
        document.documentElement.dataset.tyokalu = uusi || '';
    }

    function leima(x, y, koko) {
        const puoli = Math.floor(koko / 2);
        ctx.fillRect(Math.round(x) - puoli, Math.round(y) - puoli, koko, koko);
    }
    // Rosoinen Paint-viiva: neliöleimoja pikseli kerrallaan, ei pehmennystä
    function viiva(v) {
        const koko = KOOT[v.t] || 3;
        ctx.globalCompositeOperation = v.t === 'kumi' ? 'destination-out' : 'source-over';
        ctx.fillStyle = v.c;
        const p = v.p;
        if (p.length === 2) leima(p[0], p[1], koko);
        for (let i = 2; i < p.length; i += 2) {
            const x0 = p[i - 2], y0 = p[i - 1], x1 = p[i], y1 = p[i + 1];
            const askeleet = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
            for (let s = 0; s <= askeleet; s++) {
                leima(x0 + (x1 - x0) * s / askeleet, y0 + (y1 - y0) * s / askeleet, koko);
            }
        }
        ctx.globalCompositeOperation = 'source-over';
    }
    function piirra() {
        ctx.clearRect(0, 0, kangas.width, kangas.height);
        piirrokset.forEach(viiva);
    }
    function mitoita() {
        const w = document.body.offsetWidth, h = document.body.offsetHeight;
        if (kangas.width !== w || kangas.height !== h) {
            kangas.width = w;
            kangas.height = h;
            piirra();
        }
    }
    new ResizeObserver(mitoita).observe(document.body);
    mitoita();

    function piste(e) {
        const r = kangas.getBoundingClientRect();
        return [Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)];
    }
    kangas.addEventListener('pointerdown', (e) => {
        if (!tyokalu || e.button > 0) return;
        e.preventDefault();
        kangas.setPointerCapture(e.pointerId);
        nykyinen = { t: tyokalu, c: vari, p: piste(e) };
        viiva(nykyinen);
    });
    kangas.addEventListener('pointermove', (e) => {
        if (!nykyinen) return;
        const [x, y] = piste(e);
        const p = nykyinen.p;
        const lx = p[p.length - 2], ly = p[p.length - 1];
        if (Math.abs(x - lx) + Math.abs(y - ly) < 2) return;
        p.push(x, y);
        viiva({ t: nykyinen.t, c: nykyinen.c, p: [lx, ly, x, y] });
    });
    function lopeta() {
        if (!nykyinen) return;
        piirrokset.push(nykyinen);
        nykyinen = null;
        tallenna();
    }
    kangas.addEventListener('pointerup', lopeta);
    kangas.addEventListener('pointercancel', lopeta);

    function kumoa() {
        if (!piirrokset.length) return;
        piirrokset.pop();
        tallenna();
        piirra();
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && tyokalu && !auki) valitse(null);
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.closest('input, textarea')) {
            e.preventDefault();
            kumoa();
        }
    });
})();
