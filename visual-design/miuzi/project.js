const film = document.querySelector('#motion video');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const dialog = document.querySelector('dialog');
const zoom = dialog.querySelector('.zoom');
let visible = false;
let paused = false;

function updateFilm() {
  if (!visible || document.hidden || dialog.open || reduced.matches || paused) {
    film.pause();
  } else {
    film.play().catch(() => { /* Native controls remain available. */ });
  }
}
film.addEventListener('pause', () => {
  if (visible && !document.hidden && !dialog.open && !reduced.matches) paused = true;
});
film.addEventListener('play', () => { paused = false; });
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateFilm();
}, {threshold: 0.1}).observe(film);
document.addEventListener('visibilitychange', updateFilm);
reduced.addEventListener('change', updateFilm);

for (const link of document.querySelectorAll('.board')) {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const image = new Image(1600, 1000);
    image.src = link.href;
    image.alt = link.querySelector('img').alt;
    zoom.replaceChildren(image);
    dialog.showModal();
    zoom.scrollTo(0, 0);
    updateFilm();
  });
}
dialog.addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  zoom.replaceChildren();
  updateFilm();
});
