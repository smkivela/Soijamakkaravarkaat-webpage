// Etusivun taustavideo: jos käyttäjä on pyytänyt vähemmän liikettä tai Paint-teema on päällä,
// CSS piilottaa videon.
// Pysäytetään se myös täällä ja tyhjennetään lähde, jottei piilotettua videota ladata turhaan.
(() => {
    const video = document.querySelector('.tausta video');
    const paint = document.documentElement.dataset.teema === 'paint';
    if (!video || !(paint || window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;

    video.pause();
    video.removeAttribute('autoplay');
    video.querySelectorAll('source').forEach((lahde) => lahde.remove());
    video.load();
})();
