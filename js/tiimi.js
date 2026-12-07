// Tiimisivu:
// 1) kuvat liukuvat hillitysti vasemmalta oikealle sivua vieritettäessä
// 2) kosketusnäytöllä (ei hoveria) siluetti paljastuu, kun kortti on ruudun keskellä

const MAX_LIUKU = 3; // prosenttia kuvan leveydestä kumpaankin suuntaan

const kuvat = document.querySelectorAll('.kuvakehys img');
const vahennaLiiketta = window.matchMedia('(prefers-reduced-motion: reduce)');
const eiHoveria = window.matchMedia('(hover: none)');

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

// Paljastus kosketusnäytöllä: kortti saa luokan, kun sen kuva osuu ruudun keskikaistaan
if (eiHoveria.matches && 'IntersectionObserver' in window) {
    const tarkkailija = new IntersectionObserver((havainnot) => {
        havainnot.forEach((h) => {
            h.target.closest('.jasen').classList.toggle('paljastettu', h.isIntersecting);
        });
    }, { rootMargin: '-35% 0px -35% 0px' });

    document.querySelectorAll('.kuvakehys').forEach((kehys) => tarkkailija.observe(kehys));
}
