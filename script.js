(() => {
  const config = window.CUMPLE_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  $('year').textContent = new Date().getFullYear();

  const photos = Array.isArray(config.fotos) ? config.fotos : [];
  const gallery = $('photoGrid');
  if (!photos.length) {
    gallery.innerHTML = '<div class="photo-placeholder"><div><span class="placeholder-symbol">📸 💖 ✨</span><strong>¡Aquí irán las fotos de Carbuñiña!</strong><p>La galería está preparada para añadir sus recuerdos favoritos.</p></div></div>';
    $('photosMessage').textContent = 'Pendiente de añadir las fotografías.';
  } else {
    photos.forEach((photo, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'photo-card';
      btn.setAttribute('aria-label', 'Ampliar foto ' + (index + 1));
      const img = document.createElement('img');
      img.src = photo.archivo;
      img.alt = photo.texto || 'Fotografía de Carbuñiña';
      img.loading = 'lazy';
      btn.append(img);

      btn.addEventListener('click', () => {
        $('modalImage').src = photo.archivo;
        $('modalImage').alt = img.alt;
        $('modalCaption').textContent = photo.texto || '';
        $('photoModal').showModal();
      });
      gallery.append(btn);
    });
  }
  // Carrusel sin fin: avanza una foto cada tres segundos y vuelve al inicio.
  if (photos.length > 1) {
    let currentPhoto = 0;
    let photoTimer;
    const advanceGallery = () => {
      const cards = gallery.querySelectorAll('.photo-card');
      if (!cards.length || $('photoModal').open) return;
      currentPhoto = (currentPhoto + 1) % cards.length;
      const card = cards[currentPhoto];
      gallery.parentElement.scrollTo({ left: card.offsetLeft - gallery.offsetLeft, behavior: 'smooth' });
    };
    const beginGallery = () => { clearInterval(photoTimer); photoTimer = setInterval(advanceGallery, 3000); };
    beginGallery();
    gallery.parentElement.addEventListener('pointerdown', () => clearInterval(photoTimer), { passive: true });
    gallery.parentElement.addEventListener('pointerup', beginGallery, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(photoTimer) : beginGallery());
  }
  $('closeModal').addEventListener('click', () => $('photoModal').close());
  $('photoModal').addEventListener('click', (event) => { if (event.target === $('photoModal')) $('photoModal').close(); });

  const arena = $('prankArena');
  const button = $('runawayButton');
  const teaser = $('unlockTeaser');
  const attemptsNeeded = Math.max(1, Number(config.intentosParaDesbloquear) || 5);
  let attempts = 0;
  let lastEscape = 0;
  let unlocked = false;
  // Al desplazarse en cualquier dirección, ocultar el chiste y reiniciar
  // los cinco intentos para que pueda aparecer de nuevo al jugar.
  let previousScrollY = window.scrollY;
  window.addEventListener('scroll', () => {
    const nextScrollY = window.scrollY;
    if (Math.abs(nextScrollY - previousScrollY) < 1) return;
    previousScrollY = nextScrollY;
    attempts = 0;
    unlocked = false;
    teaser.hidden = true;
    teaser.textContent = '';
  }, { passive: true });
  function escapeButton() {
    const now = Date.now();
    if (now - lastEscape < 180) return;
    lastEscape = now;
    const arenaRect = arena.getBoundingClientRect();
    const btnWidth = button.offsetWidth;
    const btnHeight = button.offsetHeight;
    const pad = 13;
    const maxX = Math.max(pad, arenaRect.width - btnWidth - pad);
    // Leave room for the message immediately beneath the moving button.
    const maxY = Math.max(pad, arenaRect.height - btnHeight - 105);
    const x = pad + Math.random() * Math.max(0, maxX - pad);
    const y = pad + Math.random() * Math.max(0, maxY - pad);
    button.style.left = x + 'px';
    button.style.top = y + 'px';
    button.style.transform = 'none';
    // Keep the message directly below the button, including after it moves.
    teaser.style.left = x + 'px';
    teaser.style.top = (y + btnHeight + 8) + 'px';
    teaser.style.width = btnWidth + 'px';
    attempts += 1;
    if (attempts >= attemptsNeeded && !unlocked) {
      unlocked = true;
      teaser.textContent = 'Pobretona 😂';
      teaser.hidden = false;
    }
  }
  // Pointer proximity lets the button dodge a mouse. Pointerdown keeps the joke working on phones.
  arena.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const r = button.getBoundingClientRect();
    const dx = Math.max(r.left - event.clientX, 0, event.clientX - r.right);
    const dy = Math.max(r.top - event.clientY, 0, event.clientY - r.bottom);
    if (Math.hypot(dx, dy) < 65) escapeButton();
  });
  button.addEventListener('pointerdown', (event) => { event.preventDefault(); escapeButton(); });
  button.addEventListener('click', (event) => { event.preventDefault(); escapeButton(); });
  button.addEventListener('focus', escapeButton);

  // Lluvia continua de confeti, con retirada automática de cada pieza.
  const confettiHolder = document.querySelector('.sparkles');
  const confettiColors = ['#ff8eac', '#ffd28a', '#a8c9ff', '#d9a2ff', '#ffffff', '#ffd86b'];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function confetti(count = 42) {
    if (reducedMotion.matches) return;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + '%';
      piece.style.backgroundColor = confettiColors[Math.floor(Math.random() * confettiColors.length)];
      piece.style.animationDuration = (5 + Math.random() * 4) + 's';
      piece.style.animationDelay = (Math.random() * .35) + 's';
      piece.style.setProperty('--drift', (Math.random() * 210 - 105) + 'px');
      piece.style.setProperty('--spin', (Math.random() > .5 ? 1 : -1) * (400 + Math.random() * 500) + 'deg');
      piece.style.opacity = .7 + Math.random() * .3;
      if (Math.random() > .7) piece.style.borderRadius = '50%';
      confettiHolder.append(piece);
      piece.addEventListener('animationend', () => piece.remove(), { once: true });
    }
  }
  confetti(32);
  const confettiRain = setInterval(() => {
    if (!document.hidden && !reducedMotion.matches) confetti(3);
  }, 370);

  // Personaje siempre visible y parlante al pulsarlo.
  const character = $('carbuCharacter');
  const speech = $('carbuSpeech');
  let speechTimer;
  const phrases = [
    { chinese: '你好！', spoken: 'Nǐ hǎo' },
    { chinese: '谢谢！', spoken: 'Xièxie' }
  ];
  let phraseIndex = 0;
  character.addEventListener('click', () => {
    const phrase = phrases[phraseIndex++ % phrases.length];
    speech.replaceChildren(document.createTextNode(phrase.chinese));
    const caption = document.createElement('small');
    caption.textContent = phrase.spoken;
    speech.append(caption);
    speech.classList.add('visible');
    character.classList.remove('carbu-react');
    void character.offsetWidth;
    character.classList.add('carbu-react');
    clearTimeout(speechTimer);
    speechTimer = setTimeout(() => speech.classList.remove('visible'), 3300);
    // La voz usa la síntesis de voz del navegador cuando esté disponible.
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(phrase.chinese);
      utterance.lang = 'zh-CN';
      utterance.rate = .82;
      window.speechSynthesis.speak(utterance);
    }
    confetti(12);
  });

})();
