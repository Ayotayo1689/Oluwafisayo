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
// A gentle, synthesized xylophone arrangement of Happy Birthday.
const soundToggle = document.getElementById('sound-toggle');
let audioContext, musicTimer, musicEnabled = false;
const birthdayNotes = [[392,.25],[392,.25],[440,.5],[392,.5],[523.25,.5],[493.88,1],[392,.25],[392,.25],[440,.5],[392,.5],[587.33,.5],[523.25,1],[392,.25],[392,.25],[783.99,.5],[659.25,.5],[523.25,.5],[493.88,.5],[440,1],[698.46,.25],[698.46,.25],[659.25,.5],[523.25,.5],[587.33,.5],[523.25,1.5]];
function playBirthdayMelody() {
  if (!musicEnabled || !audioContext) return;
  let time = audioContext.currentTime + .05;
  birthdayNotes.forEach(([frequency, beats]) => {
    const oscillator = audioContext.createOscillator();
    const overtone = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const overtoneGain = audioContext.createGain();
    oscillator.type = 'sine'; oscillator.frequency.value = frequency;
    overtone.type = 'sine'; overtone.frequency.value = frequency * 3;
    gain.gain.setValueAtTime(.0001, time); gain.gain.exponentialRampToValueAtTime(.1, time + .01); gain.gain.exponentialRampToValueAtTime(.0001, time + Math.min(.8, beats * .65));
    overtoneGain.gain.setValueAtTime(.0001, time); overtoneGain.gain.exponentialRampToValueAtTime(.025, time + .01); overtoneGain.gain.exponentialRampToValueAtTime(.0001, time + .12);
    oscillator.connect(gain).connect(audioContext.destination); overtone.connect(overtoneGain).connect(audioContext.destination);
    oscillator.start(time); overtone.start(time); oscillator.stop(time + .85); overtone.stop(time + .2); time += beats * .55;
  });
  musicTimer = setTimeout(playBirthdayMelody, (time - audioContext.currentTime + 2) * 1000);
}
function setMusic(enabled) {
  musicEnabled = enabled; clearTimeout(musicTimer);
  soundToggle.textContent = enabled ? 'MUSIC ON' : 'MUSIC OFF';
  soundToggle.setAttribute('aria-pressed', String(enabled)); soundToggle.setAttribute('aria-label', enabled ? 'Turn birthday music off' : 'Turn birthday music on');
  if (enabled) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) { musicEnabled = false; soundToggle.textContent = 'MUSIC UNAVAILABLE'; return; }
    audioContext ||= new AudioContextClass();
    audioContext.resume().then(() => { if (musicEnabled) playBirthdayMelody(); });
  } else if (audioContext) { audioContext.close(); audioContext = null; }
}
soundToggle.addEventListener('click', () => setMusic(!musicEnabled));
document.getElementById('open').addEventListener('click', () => { document.getElementById('splash').classList.add('is-open'); document.body.classList.remove('locked'); document.querySelector('.brand').focus(); playActiveVideo(); });
const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
