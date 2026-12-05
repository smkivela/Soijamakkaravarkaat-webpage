// Tiimisivu: kuvat liukuvat hillitysti vasemmalta oikealle sivua vieritettäessä.

const MAX_LIUKU = 6; // prosenttia kuvan leveydestä kumpaankin suuntaan

const kuvat = document.querySelectorAll('.kuvakehys img');
const vahennaLiiketta = window.matchMedia('(prefers-reduced-motion: reduce)');

let odottaa = false;

function paivita() {
    odottaa = false;
    const korkeus = window.innerHeight;

    kuvat.forEach((kuva) => {
        const laatikko = kuva.parentElement.getBoundingClientRect();
        // 0 = kehys tulee ruudun alareunasta, 1 = kehys poistuu yläreunasta
        let edistys = (korkeus - laatikko.top) / (korkeus + laatikko.height);
        edistys = Math.min(1, Math.max(0, edistys));
        const liuku = (edistys - 0.5) * 2 * MAX_LIUKU;
        kuva.style.setProperty('--liuku', `${liuku.toFixed(2)}%`);
    });
}

function pyydaPaivitys() {
    if (!odottaa && !vahennaLiiketta.matches) {
        odottaa = true;
        requestAnimationFrame(paivita);
    }
}

window.addEventListener('scroll', pyydaPaivitys, { passive: true });
window.addEventListener('resize', pyydaPaivitys);
pyydaPaivitys();
