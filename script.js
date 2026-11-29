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
const dots = document.getElementById('film-dots');
const groupStarts = [0, Math.ceil(videos.length / 3), Math.ceil(videos.length * 2 / 3)];
let activeIndex = 0;
let carouselVisible = false;
let carouselTimer;
let scrollTimer;
let programmaticScroll = false;
groupStarts.forEach((start, index) => {
  const dot = document.createElement('button');
  dot.type = 'button'; dot.className = 'carousel-dot'; dot.setAttribute('aria-label', `Go to video group ${index + 1}`);
  dot.addEventListener('click', () => goToVideo(start)); dots.appendChild(dot);
});
function prepareVideo(index) {
  const video = videos[index];
  if (video && !video.src) { video.preload = 'auto'; video.src = video.dataset.src; video.load(); }
}
function syncCarousel() {
  const active = videos[activeIndex];
  prepareVideo(activeIndex); prepareVideo((activeIndex + 1) % videos.length);
  videos.forEach(video => { if (video !== active && !video.paused) video.pause(); });
  if (carouselVisible && !document.hidden && !document.body.classList.contains('locked')) {
    active.play().then(() => { if (videos[activeIndex] !== active || !carouselVisible || document.hidden) active.pause(); }).catch(() => {});
  } else if (!active.paused) active.pause();
  const group = groupStarts.reduce((current, start, index) => activeIndex >= start ? index : current, 0);
  [...dots.children].forEach((dot, index) => { dot.classList.toggle('active', index === group); dot.setAttribute('aria-current', index === group ? 'true' : 'false'); });
}
function resetCarouselTimer() {
  clearInterval(carouselTimer);
  if (carouselVisible && !document.hidden && !document.body.classList.contains('locked')) carouselTimer = setInterval(() => goToVideo((activeIndex + 1) % videos.length), 5000);
}
function goToVideo(index) {
  activeIndex = (index + videos.length) % videos.length;
  programmaticScroll = true;
  strip.scrollTo({left: videos[activeIndex].parentElement.offsetLeft - strip.offsetLeft, behavior: 'smooth'});
  syncCarousel(); resetCarouselTimer();
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => { programmaticScroll = false; }, 600);
}
document.getElementById('film-prev').addEventListener('click', () => goToVideo(activeIndex - 1));
document.getElementById('film-next').addEventListener('click', () => goToVideo(activeIndex + 1));
strip.addEventListener('pointerdown', () => { programmaticScroll = false; clearTimeout(scrollTimer); clearInterval(carouselTimer); }, {passive:true});
strip.addEventListener('scroll', () => {
  if (programmaticScroll) return;
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    const left = strip.getBoundingClientRect().left;
    let closest = 0, distance = Infinity;
    videos.forEach((video, index) => { const d = Math.abs(video.getBoundingClientRect().left - left); if (d < distance) { closest = index; distance = d; } });
    activeIndex = closest; syncCarousel(); resetCarouselTimer();
  }, 120);
}, {passive:true});
const filmObserver = new IntersectionObserver(entries => {
  carouselVisible = entries[0].isIntersecting;
  syncCarousel(); resetCarouselTimer();
}, {threshold: 0.3});
filmObserver.observe(strip);
document.addEventListener('visibilitychange', () => { syncCarousel(); resetCarouselTimer(); });
document.getElementById('open').addEventListener('click', () => { document.getElementById('splash').classList.add('is-open'); document.body.classList.remove('locked'); document.querySelector('.brand').focus(); syncCarousel(); resetCarouselTimer(); });
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
