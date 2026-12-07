// Teemanvaihto: "kasari" (oletus, css/style.css) tai "paint" (css/paint.css).
// Ladataan <head>-osassa ilman deferiä, jotta tyyli vaihtuu ennen kuin sivu piirtyy.
// Valinta muistetaan selaimessa; ?teema=paint tai ?teema=kasari osoitteessa asettaa sen suoraan.

(() => {
    const AVAIN = 'teema';
    const linkki = document.getElementById('teema-css');
    if (!linkki) return;

    const parametri = new URLSearchParams(location.search).get('teema');
    let teema = parametri;
    try {
        if (parametri === 'paint' || parametri === 'kasari') localStorage.setItem(AVAIN, parametri);
        teema = localStorage.getItem(AVAIN);
    } catch (e) { /* esim. yksityinen selaustila: käytetään URL-parametria sellaisenaan */ }
    teema = teema === 'paint' ? 'paint' : 'kasari';

    document.documentElement.dataset.teema = teema;
    if (teema === 'paint') {
        linkki.setAttribute('href', linkki.getAttribute('href').replace('style.css', 'paint.css'));
    }

    document.addEventListener('DOMContentLoaded', () => {
        // Piirretyt kuvat (logo ja otsikot) teeman mukaan
        if (teema === 'paint') {
            document.querySelectorAll('img[data-paint-src]').forEach((kuva) => {
                kuva.src = kuva.dataset.paintSrc;
            });
        }

        const nappi = document.querySelector('.teemanvaihto');
        if (!nappi) return;
        nappi.textContent = teema === 'paint' ? 'Switch to 80s mode' : 'Switch to Paint mode';
        nappi.hidden = false;
        nappi.addEventListener('click', () => {
            const uusi = teema === 'paint' ? 'kasari' : 'paint';
            try { localStorage.setItem(AVAIN, uusi); } catch (e) { /* ei muistia */ }
            const osoite = new URL(location.href);
            osoite.searchParams.set('teema', uusi);
            location.replace(osoite);
        });
    });
})();
