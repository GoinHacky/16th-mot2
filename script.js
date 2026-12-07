const dialog = document.querySelector('#letter-dialog');
const openLetter = document.querySelector('#open-letter');
const envelopeNote = openLetter.querySelector('.envelope-note');
const letter = window.LOVE_LETTER;
document.querySelector('#dialog-title').textContent = letter.greeting;
document.querySelector('#letter-signoff').textContent = letter.signoff;
for (const paragraph of letter.paragraphs) {
  const p = document.createElement('p');
  p.textContent = paragraph;
  document.querySelector('#letter-body').append(p);
}
let pendingSlide = null;

function sealEnvelope() {
  pendingSlide = null;
  openLetter.classList.remove('is-opening');
  // Resolve the closed styles so reopening in the same frame starts a fresh animation.
  envelopeNote.getAnimations?.();
}

openLetter.addEventListener('click', async () => {
  if (dialog.open || openLetter.classList.contains('is-opening')) return;
  openLetter.classList.add('is-opening');

  // Reduced motion (or no animation support) takes the reader straight to the letter.
  const [slide] = envelopeNote.getAnimations?.() ?? [];
  if (slide) {
    pendingSlide = slide;
    await slide.finished.catch(() => {}); // A change in motion preference can cancel the animation.
    if (pendingSlide !== slide) return;
    pendingSlide = null;
  }

  dialog.showModal();
  dialog.scrollTop = 0;
  document.body.style.overflow = 'hidden';
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && pendingSlide) {
    sealEnvelope();
  }
});

document.querySelector('#close-letter').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  sealEnvelope();
  document.body.style.overflow = '';
  openLetter.focus({ preventScroll: true });
});
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  }
});
document.querySelector('#send-love').addEventListener('click', (event) => {
  document.querySelector('#love-message').textContent = 'A little more love in our little universe. ♡';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = event.currentTarget.getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const heart = document.createElement('span');
    heart.className = 'love-particle';
    heart.textContent = ['♡', '✦', '♥'][i % 3];
    heart.setAttribute('aria-hidden', 'true');
    heart.style.left = `${rect.left + Math.random() * rect.width}px`;
    heart.style.top = `${rect.top}px`;
    heart.style.setProperty('--drift', `${(Math.random() - .5) * 220}px`);
    // Keep particles inside the dialog's top layer.
    dialog.append(heart);
    setTimeout(() => heart.remove(), 1900);
  }
});
for (let i = 0; i < 18; i++) {
  const star = document.createElement('span');
  star.className = 'sparkle';
  star.textContent = i % 2 ? '✧' : '·';
  star.style.left = `${5 + (i * 37 % 90)}%`;
  star.style.top = `${7 + (i * 23 % 86)}%`;
  star.style.animationDelay = `${i * .3}s`;
  document.querySelector('.sparkles').append(star);
}

for (const layer of document.querySelectorAll('.falling-flowers')) {
  const count = 24;
  for (let i = 0; i < count; i++) {
    const flower = document.createElement('span');
    const duration = 10 + Math.random() * 8;
    // Scatter consecutive flowers across the width so a smaller screen can show fewer.
    flower.style.left = `${((i * 7) % count + Math.random()) * 100 / count}%`;
    flower.style.setProperty('--size', `${12 + Math.random() * 12}px`);
    flower.style.setProperty('--fall-time', `${duration}s`);
    flower.style.setProperty('--start', `${-Math.random() * duration}s`);
    layer.append(flower);
  }
}

const themeMusic = document.querySelector('#theme-music');
const soundButton = document.querySelector('#sound-button');
const soundLabel = document.querySelector('#sound-label');
themeMusic.volume = 0.35;

function updateSoundLabel() {
  if (themeMusic.error) {
    soundLabel.textContent = 'Retry theme';
    return;
  }
  soundLabel.textContent = themeMusic.paused ? 'Play theme' : 'Pause theme';
}

themeMusic.addEventListener('play', updateSoundLabel);
themeMusic.addEventListener('pause', updateSoundLabel);
themeMusic.addEventListener('error', updateSoundLabel);

soundButton.addEventListener('click', async () => {
  if (themeMusic.error) themeMusic.load();
  if (!themeMusic.paused) {
    themeMusic.pause();
    return;
  }

  try {
    await themeMusic.play();
  } catch (error) {
    if (error.name !== 'AbortError' && themeMusic.paused) {
      soundLabel.textContent = 'Retry theme';
    }
  }
});
soundButton.disabled = false;
