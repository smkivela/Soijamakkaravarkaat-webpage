// Etusivun taustavideo: tauko/toisto-nappi (WCAG 2.2.2) ja vähennetyn liikkeen asetus.
(() => {
    const video = document.querySelector('.tausta video');
    const nappi = document.querySelector('.video-ohjain');
    if (!video || !nappi) return;

    function asetaTila(tauolla) {
        if (tauolla) {
            video.pause();
        } else {
            video.play().catch(() => {});
        }
        nappi.setAttribute('aria-pressed', String(tauolla));
        nappi.textContent = tauolla ? 'Play background video' : 'Pause background video';
    }

    // Jos käyttäjä on pyytänyt vähemmän liikettä, video pysyy pysäytettynä.
    const vahennaLiiketta = window.matchMedia('(prefers-reduced-motion: reduce)');
    asetaTila(vahennaLiiketta.matches);

    nappi.hidden = false;
    nappi.addEventListener('click', () => asetaTila(!video.paused));
})();
