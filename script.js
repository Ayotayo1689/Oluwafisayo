const splashPhotos = ['assets/DSC_0530-2.JPG.jpeg', 'assets/DSC_0513.JPG.jpeg', 'assets/DSC_0529.JPG.jpeg'];
document.querySelectorAll('.splash-slide').forEach((slide, index) => { slide.style.backgroundImage = `url("${splashPhotos[index]}")`; });
document.querySelectorAll('[data-photo]').forEach(el => el.style.backgroundImage = `url("${photos[Number(el.dataset.photo)]}")`);
document.querySelector('.hero-photo').style.backgroundImage = 'url("assets/DSC_0513-2.JPG.jpeg")';
document.querySelector('.intro-image').style.backgroundImage = 'url("assets/DSC_0530.JPG.jpeg")';
const grid = document.getElementById('photo-grid');
photos.forEach((src, index) => { const item = document.createElement('div'); item.className = 'gallery-item reveal'; const img = document.createElement('img'); img.src = src; img.alt = `A favorite photo of you ${index + 1}`; img.loading = 'lazy'; item.appendChild(img); grid.appendChild(item); });
const strip = document.getElementById('film-strip');
const dots = document.getElementById('film-dots');
films.forEach((src, index) => {
  const card = document.createElement('div'); card.className = 'film-card';
  const video = document.createElement('video'); video.src = src; video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true; video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.preload = 'metadata'; video.setAttribute('aria-label', `Birthday video ${index + 1}`);
  const label = document.createElement('p'); label.textContent = `A LITTLE MOMENT / ${String(index + 1).padStart(2, '0')}`;
  video.addEventListener('play', () => strip.querySelectorAll('video').forEach(other => { if (other !== video) other.pause(); }));
  card.append(video, label); strip.appendChild(card);
});
const cards = [...strip.querySelectorAll('.film-card')];
const groupStarts = [0, Math.ceil(cards.length / 3), Math.ceil(cards.length * 2 / 3)];
let activeIndex = 0;
let carouselVisible = false;
function playActiveVideo() {
  const active = cards[activeIndex].querySelector('video');
  cards.forEach(card => { const video = card.querySelector('video'); if (video !== active) video.pause(); });
  if (carouselVisible && !document.hidden && !document.body.classList.contains('locked')) {
    active.play().then(() => { if (cards[activeIndex].querySelector('video') !== active || !carouselVisible || document.hidden) active.pause(); }).catch(() => {});
  } else active.pause();
}
const videoObserver = new IntersectionObserver(entries => { carouselVisible = entries[0].isIntersecting; playActiveVideo(); }, { threshold: 0.3 });
videoObserver.observe(strip);
document.addEventListener('visibilitychange', playActiveVideo);
function updateDots() {
  const group = groupStarts.reduce((current, start, index) => activeIndex >= start ? index : current, 0);
  [...dots.children].forEach((dot, index) => { dot.classList.toggle('active', index === group); dot.setAttribute('aria-current', index === group ? 'true' : 'false'); });
}
function goToVideo(index) {
  activeIndex = (index + cards.length) % cards.length;
  strip.querySelectorAll('video').forEach(video => video.pause());
  strip.scrollTo({left: strip.scrollLeft + cards[activeIndex].getBoundingClientRect().left - strip.getBoundingClientRect().left, behavior: 'smooth'});
  updateDots();
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(playActiveVideo, 650);
}
groupStarts.forEach((start, index) => { const dot = document.createElement('button'); dot.type = 'button'; dot.className = 'carousel-dot'; dot.setAttribute('aria-label', `Go to video group ${index + 1}`); dot.addEventListener('click', () => goToVideo(start)); dots.appendChild(dot); });
document.getElementById('film-prev').addEventListener('click', () => goToVideo(activeIndex - 1));
document.getElementById('film-next').addEventListener('click', () => goToVideo(activeIndex + 1));
let scrollTimer;
strip.addEventListener('scroll', () => { clearTimeout(scrollTimer); scrollTimer = setTimeout(() => { const left = strip.getBoundingClientRect().left; let nearest = 0, distance = Infinity; cards.forEach((card, index) => { const d = Math.abs(card.getBoundingClientRect().left - left); if (d < distance) { nearest = index; distance = d; } }); if (activeIndex !== nearest) { activeIndex = nearest; strip.querySelectorAll('video').forEach(video => video.pause()); updateDots(); } playActiveVideo(); }, 200); }, {passive:true});
updateDots();
const soundToggle = document.getElementById('sound-toggle');
const birthdayMusic = new Audio('assets/happy-birthday-xylophone.wav');
birthdayMusic.loop = true;
birthdayMusic.volume = 0.5;
let musicEnabled = false;
function setMusic(enabled) {
  musicEnabled = enabled;
  soundToggle.textContent = enabled ? 'MUSIC ON' : 'MUSIC OFF';
  soundToggle.setAttribute('aria-pressed', String(enabled));
  soundToggle.setAttribute('aria-label', enabled ? 'Turn birthday music off' : 'Turn birthday music on');
  if (enabled) birthdayMusic.play().catch(() => { musicEnabled = false; soundToggle.textContent = 'MUSIC OFF'; soundToggle.setAttribute('aria-pressed', 'false'); soundToggle.setAttribute('aria-label', 'Turn birthday music on'); });
  else birthdayMusic.pause();
}
soundToggle.addEventListener('click', () => setMusic(!musicEnabled));
document.getElementById('open').addEventListener('click', () => { document.getElementById('splash').classList.add('is-open'); document.body.classList.remove('locked'); document.querySelector('.brand').focus(); playActiveVideo(); });
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
