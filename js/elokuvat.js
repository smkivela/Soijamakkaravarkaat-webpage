(() => {
    const ruudukko = document.querySelector('.elokuvat');
    const kortit = ruudukko.querySelectorAll('.elokuva');
    let soitin = null;

    function sulje(palautaFokus) {
        if (!soitin) return;
        const valittu = ruudukko.querySelector('.valittu');
        soitin.remove();
        soitin = null;
        if (valittu) {
            valittu.classList.remove('valittu');
            if (palautaFokus) valittu.querySelector('.juliste').focus();
        }
    }

    function avaa(kortti) {
        sulje(false);

        const id = kortti.dataset.video;
        const nimi = kortti.dataset.title;
        const kuvausElementti = kortti.querySelector('p');

        soitin = document.createElement('div');
        soitin.className = 'soitin';
        soitin.setAttribute('role', 'region');
        soitin.setAttribute('aria-label', nimi + ' video player');

        const kehys = document.createElement('div');
        kehys.className = 'kehys';

        const iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
        iframe.title = nimi + ', short film';
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture; web-share; fullscreen';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.allowFullscreen = true;
        kehys.appendChild(iframe);

        const tiedot = document.createElement('div');
        tiedot.className = 'tiedot';

        const otsikko = document.createElement('h2');
        otsikko.textContent = nimi;

        const kuvaus = document.createElement('p');
        kuvaus.textContent = kuvausElementti ? kuvausElementti.textContent : '';

        const sulkija = document.createElement('button');
        sulkija.type = 'button';
        sulkija.className = 'sulje';
        sulkija.textContent = 'Close video';
        sulkija.addEventListener('click', () => sulje(true));

        // Fokus siirtyy soittimen otsikkoon, jotta ruudunlukija ja näppäimistö pysyvät mukana
        otsikko.tabIndex = -1;

        tiedot.append(otsikko, kuvaus, sulkija);
        soitin.append(kehys, tiedot);
        ruudukko.after(soitin);
        kortti.classList.add('valittu');

        const rauhallinen = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const mobiili = window.matchMedia('(max-width: 700px)').matches;
        soitin.scrollIntoView({
            behavior: rauhallinen ? 'auto' : 'smooth',
            block: mobiili ? 'start' : 'nearest'
        });
        otsikko.focus({ preventScroll: true });
    }

    // Esc sulkee soittimen ja palauttaa fokuksen julisteeseen
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && soitin) sulje(true);
    });

    kortit.forEach(kortti => {
        kortti.querySelector('.juliste').addEventListener('click', e => {
            e.preventDefault();
            avaa(kortti);
        });
    });
})();