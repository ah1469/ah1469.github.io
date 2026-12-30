const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');
const installButton = document.querySelector('#install-app');
const installNote = document.querySelector('#install-note');
let deferredInstallPrompt = null;

document.querySelector('#year')?.replaceChildren(String(new Date().getFullYear()));

const revealSections = [...document.querySelectorAll('main > section')];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.documentElement.classList.add('js');
revealSections.forEach((section) => section.classList.add('reveal-section'));

if (reduceMotion || !('IntersectionObserver' in window)) {
  revealSections.forEach((section) => section.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px 24px 0px' });

  revealSections.forEach((section) => revealObserver.observe(section));
}

menuButton?.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});

navigation?.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    navigation.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }
});

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.hidden = false;
});

installButton?.addEventListener('click', async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.hidden = true;
    return;
  }

  const isiOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  installNote.textContent = isiOS
    ? 'On iPhone or iPad, open Share and choose Add to Home Screen.'
    : 'Use your browser menu and choose Install app or Add to Home Screen.';
});

if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone) {
  installButton.hidden = false;
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
}

const pcbWorkbench = document.querySelector('#pcb-workbench');

if (pcbWorkbench) {
  const setPcbView = (x, y) => {
    const offsetX = (x - 0.5) * 18;
    const offsetY = (y - 0.5) * 12;

    pcbWorkbench.style.setProperty('--pcb-x', `${offsetX}px`);
    pcbWorkbench.style.setProperty('--pcb-y', `${offsetY}px`);
    pcbWorkbench.style.setProperty('--pcb-tilt-x', `${(0.5 - y) * 5}deg`);
    pcbWorkbench.style.setProperty('--pcb-tilt-y', `${(x - 0.5) * 7}deg`);
    pcbWorkbench.style.setProperty('--probe-x', `${x * 100}%`);
    pcbWorkbench.style.setProperty('--probe-y', `${y * 100}%`);
  };

  pcbWorkbench.addEventListener('pointermove', (event) => {
    if (reduceMotion) return;
    const bounds = pcbWorkbench.getBoundingClientRect();
    const x = Math.min(Math.max((event.clientX - bounds.left) / bounds.width, 0), 1);
    const y = Math.min(Math.max((event.clientY - bounds.top) / bounds.height, 0), 1);
    setPcbView(x, y);
  }, { passive: true });

  pcbWorkbench.addEventListener('pointerleave', () => setPcbView(0.68, 0.42));
}

const scopeCanvas = document.querySelector('#scope-display');

if (scopeCanvas) {
  const scopeSection = scopeCanvas.closest('.scope-section');
  const scopeContext = scopeCanvas.getContext('2d');
  const frequencyReadout = document.querySelector('#scope-frequency');
  const amplitudeReadout = document.querySelector('#scope-amplitude');

  if (scopeSection && scopeContext) {
    let width = 0;
    let height = 0;
    let running = false;
    let active = true;
    let animationFrame = 0;
    let lastTime = 0;
    let phase = 0;
    let frequency = 1;
    let amplitude = 0.2;
    let targetFrequency = frequency;
    let targetAmplitude = amplitude;
    let cursorX = 0.62;
    let cursorY = 0.34;

    const resizeScope = () => {
      const bounds = scopeSection.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(bounds.width, 1);
      height = Math.max(bounds.height, 1);
      scopeCanvas.width = Math.round(width * pixelRatio);
      scopeCanvas.height = Math.round(height * pixelRatio);
      scopeCanvas.style.width = `${width}px`;
      scopeCanvas.style.height = `${height}px`;
      scopeContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      if (reduceMotion) drawScope(0);
    };

    const drawGrid = () => {
      scopeContext.fillStyle = '#030403';
      scopeContext.fillRect(0, 0, width, height);

      for (let column = 0; column <= 12; column += 1) {
        const x = (column / 12) * width;
        scopeContext.beginPath();
        scopeContext.moveTo(x, 0);
        scopeContext.lineTo(x, height);
        scopeContext.lineWidth = column % 3 === 0 ? 1 : 0.55;
        scopeContext.strokeStyle = column % 3 === 0
          ? 'rgba(181, 188, 174, 0.20)'
          : 'rgba(181, 188, 174, 0.09)';
        scopeContext.stroke();
      }

      for (let row = 0; row <= 8; row += 1) {
        const y = (row / 8) * height;
        scopeContext.beginPath();
        scopeContext.moveTo(0, y);
        scopeContext.lineTo(width, y);
        scopeContext.lineWidth = row % 2 === 0 ? 1 : 0.55;
        scopeContext.strokeStyle = row % 2 === 0
          ? 'rgba(181, 188, 174, 0.20)'
          : 'rgba(181, 188, 174, 0.09)';
        scopeContext.stroke();
      }

      scopeContext.setLineDash([4, 5]);
      scopeContext.strokeStyle = 'rgba(224, 132, 26, 0.72)';
      scopeContext.lineWidth = 1;
      scopeContext.beginPath();
      scopeContext.moveTo(width * 0.5, 0);
      scopeContext.lineTo(width * 0.5, height);
      scopeContext.stroke();
      scopeContext.beginPath();
      scopeContext.moveTo(0, height * 0.5);
      scopeContext.lineTo(width, height * 0.5);
      scopeContext.stroke();
      scopeContext.setLineDash([]);
    };

    const drawWave = ({ color, baseY, strength, phaseOffset = 0, shape = 'sine', lineWidth = 2.2 }) => {
      scopeContext.beginPath();

      for (let x = 0; x <= width; x += 2) {
        const angle = (x / width) * Math.PI * 2 * frequency * 2.2 + phase + phaseOffset;
        let signal = Math.sin(angle);
        if (shape === 'square') signal = Math.tanh(Math.sin(angle) * 7);
        if (shape === 'harmonic') signal = Math.sin(angle) * 0.72 + Math.sin(angle * 2.6) * 0.28;
        const y = baseY * height + signal * amplitude * height * strength;
        if (x === 0) scopeContext.moveTo(x, y);
        else scopeContext.lineTo(x, y);
      }

      scopeContext.strokeStyle = color;
      scopeContext.lineWidth = lineWidth;
      scopeContext.shadowColor = color;
      scopeContext.shadowBlur = 9;
      scopeContext.stroke();
      scopeContext.shadowBlur = 0;
    };

    const drawScope = (time = 0) => {
      const delta = Math.min((time - lastTime) / 1000 || 0, 0.05);
      lastTime = time;
      frequency += (targetFrequency - frequency) * 0.07;
      amplitude += (targetAmplitude - amplitude) * 0.07;
      if (!reduceMotion) phase += delta * (1.4 + frequency * 0.42);

      drawGrid();
      drawWave({ color: '#f4e91f', baseY: 0.31, strength: 0.86, lineWidth: 2.7 });
      drawWave({ color: '#45e04e', baseY: 0.57, strength: 0.27, phaseOffset: 1.4, shape: 'harmonic', lineWidth: 1.8 });
      drawWave({ color: '#54a8ff', baseY: 0.69, strength: 0.17, phaseOffset: 0.8, shape: 'square', lineWidth: 1.6 });
      drawWave({ color: '#ff3153', baseY: 0.82, strength: 0.11, phaseOffset: 2.2, lineWidth: 1.4 });

      scopeContext.setLineDash([3, 5]);
      scopeContext.strokeStyle = 'rgba(244, 233, 31, 0.62)';
      scopeContext.lineWidth = 1;
      scopeContext.beginPath();
      scopeContext.moveTo(cursorX * width, 0);
      scopeContext.lineTo(cursorX * width, height);
      scopeContext.stroke();
      scopeContext.beginPath();
      scopeContext.moveTo(0, cursorY * height);
      scopeContext.lineTo(width, cursorY * height);
      scopeContext.stroke();
      scopeContext.setLineDash([]);

      frequencyReadout?.replaceChildren(`${frequency.toFixed(2)} kHz`);
      amplitudeReadout?.replaceChildren(`${(amplitude * 6).toFixed(2)} V`);

      if (active && !reduceMotion && document.visibilityState !== 'hidden') {
        animationFrame = window.requestAnimationFrame(drawScope);
      } else {
        running = false;
      }
    };

    const startScope = () => {
      if (running) return;
      running = true;
      lastTime = performance.now();
      animationFrame = window.requestAnimationFrame(drawScope);
    };

    const updateScopePointer = (event) => {
      const bounds = scopeSection.getBoundingClientRect();
      cursorX = Math.min(Math.max((event.clientX - bounds.left) / bounds.width, 0), 1);
      cursorY = Math.min(Math.max((event.clientY - bounds.top) / bounds.height, 0), 1);
      targetFrequency = 0.55 + cursorX * 3.45;
      targetAmplitude = 0.1 + (1 - cursorY) * 0.28;
      if (reduceMotion) {
        frequency = targetFrequency;
        amplitude = targetAmplitude;
        drawScope(0);
      }
    };

    scopeSection.addEventListener('pointermove', updateScopePointer, { passive: true });
    scopeSection.addEventListener('pointerdown', updateScopePointer, { passive: true });
    scopeSection.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch' || reduceMotion) return;
      targetFrequency = 1;
      targetAmplitude = 0.2;
      cursorX = 0.62;
      cursorY = 0.34;
    });

    if ('ResizeObserver' in window) {
      new ResizeObserver(resizeScope).observe(scopeSection);
    } else {
      window.addEventListener('resize', resizeScope);
    }

    if ('IntersectionObserver' in window && !reduceMotion) {
      new IntersectionObserver(([entry]) => {
        active = entry.isIntersecting;
        if (active) startScope();
        else {
          window.cancelAnimationFrame(animationFrame);
          running = false;
        }
      }).observe(scopeSection);
    }

    resizeScope();
    if (!reduceMotion) startScope();
  }
}
