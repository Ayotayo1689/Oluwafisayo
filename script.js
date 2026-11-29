const splashPhotos = ['assets/DSC_0530-2.JPG.jpeg', 'assets/DSC_0513.JPG.jpeg', 'assets/DSC_0529.JPG.jpeg'];
document.querySelectorAll('.splash-slide').forEach((slide, index) => { slide.style.backgroundImage = `url("${splashPhotos[index]}")`; });
document.querySelectorAll('[data-photo]').forEach(el => el.style.backgroundImage = `url("${photos[Number(el.dataset.photo)]}")`);
document.querySelector('.hero-photo').style.backgroundImage = 'url("assets/DSC_0513-2.JPG.jpeg")';
document.querySelector('.intro-image').style.backgroundImage = 'url("assets/DSC_0530.JPG.jpeg")';
const grid = document.getElementById('photo-grid');
photos.forEach((src, index) => { const item = document.createElement('div'); item.className = 'gallery-item reveal'; const img = document.createElement('img'); img.src = src; img.alt = `A favorite photo of you ${index + 1}`; img.loading = 'lazy'; item.appendChild(img); grid.appendChild(item); });
const strip = document.getElementById('film-strip');
films.forEach((src, index) => { const card = document.createElement('div'); card.className = 'film-card'; const video = document.createElement('video'); video.dataset.src = src; video.muted = true; video.defaultMuted = true; video.loop = true; video.playsInline = true; video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.preload = 'none'; video.setAttribute('aria-label', `Birthday memory ${index + 1}`); const label = document.createElement('p'); label.textContent = `A LITTLE MOMENT  /  ${String(index + 1).padStart(2, '0')}`; card.append(video, label); strip.appendChild(card); });
const videos = [...strip.querySelectorAll('video')];
let scheduled = false;
let activeVideo = null;
function updatePlayingVideo() {
  scheduled = false;
  const bounds = strip.getBoundingClientRect();
  const visible = !document.body.classList.contains('locked') && !document.hidden && bounds.bottom > 0 && bounds.top < window.innerHeight;
  const snapStart = Math.max(bounds.left, 0);
  let selected = null;
  let distance = Infinity;
  if (visible) videos.forEach(video => {
    const rect = video.getBoundingClientRect();
    if (rect.right <= bounds.left || rect.left >= bounds.right) return;
    const currentDistance = Math.abs(rect.left - snapStart);
    if (currentDistance < distance) { selected = video; distance = currentDistance; }
  });
  const selectedIndex = videos.indexOf(selected);
  activeVideo = selected;
  videos.forEach((video, index) => {
    if (selectedIndex >= 0 && Math.abs(index - selectedIndex) <= 1 && !video.src) {
      video.preload = 'auto';
      video.src = video.dataset.src;
      video.load();
    }
    if (video === selected) { if (video.paused) video.play().then(() => { if (activeVideo !== video) video.pause(); }).catch(() => {}); }
    else if (!video.paused) video.pause();
  });
}
function scheduleVideoUpdate() { if (!scheduled) { scheduled = true; requestAnimationFrame(updatePlayingVideo); } }
const filmPreloader = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    videos.slice(0, 3).forEach(video => { if (!video.src) { video.preload = 'auto'; video.src = video.dataset.src; video.load(); } });
    filmPreloader.disconnect();
  }
}, { rootMargin: '800px 0px' });
filmPreloader.observe(strip);
strip.addEventListener('scroll', scheduleVideoUpdate, { passive: true });
window.addEventListener('scroll', scheduleVideoUpdate, { passive: true });
window.addEventListener('resize', scheduleVideoUpdate);
document.addEventListener('visibilitychange', scheduleVideoUpdate);
document.getElementById('open').addEventListener('click', () => { document.getElementById('splash').classList.add('is-open'); document.body.classList.remove('locked'); document.querySelector('.brand').focus(); scheduleVideoUpdate(); });
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
