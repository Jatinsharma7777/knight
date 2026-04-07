/* KNIGHT PIXEL – CURSED SMP
 */

'use strict';

/*  Custom Cursor */
const cursorGlow = document.getElementById('cursorGlow');
const cursorDot  = document.getElementById('cursorDot');
let mouseX = 0, mouseY = 0;
let glowX  = 0, glowY  = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX; mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

function animateCursor() {
  glowX += (mouseX - glowX) * 0.12;
  glowY += (mouseY - glowY) * 0.12;
  if (cursorGlow) {
    cursorGlow.style.left = glowX + 'px';
    cursorGlow.style.top  = glowY + 'px';
  }
  requestAnimationFrame(animateCursor);
}
animateCursor();

/*  Particle Canvas  */
const canvas  = document.getElementById('particleCanvas');
const ctx     = canvas.getContext('2d');
let W = canvas.width  = window.innerWidth;
let H = canvas.height = window.innerHeight;
let scrollY_cache = 0;

window.addEventListener('resize', () => {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
  initParticles();
});

const PARTICLE_COUNT = 160;
const particles = [];

const COLORS = [
  'rgba(136,0,255,',
  'rgba(170,51,255,',
  'rgba(200,100,255,',
  'rgba(139,0,0,',
  'rgba(90,0,160,',
  'rgba(220,80,255,',
];

class Particle {
  constructor() { this.reset(true); }
  reset(initial = false) {
    this.x    = Math.random() * W;
    this.y    = initial ? Math.random() * H : H + 10;
    this.size = Math.random() * 2.5 + 0.5;
    this.vx   = (Math.random() - 0.5) * 0.4;
    this.vy   = -(Math.random() * 0.8 + 0.2);
    this.alpha = Math.random() * 0.6 + 0.1;
    this.life  = 0;
    this.maxLife = Math.random() * 300 + 150;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.pulse = Math.random() * Math.PI * 2;
    this.pulseSpeed = Math.random() * 0.03 + 0.01;
    this.twinkle = Math.random() > 0.7;
  }
  update() {
    this.x += this.vx + Math.sin(this.life * 0.02) * 0.3;
    this.y += this.vy;
    this.life++;
    this.pulse += this.pulseSpeed;
    if (this.life > this.maxLife || this.y < -10) this.reset();
  }
  draw() {
    const progress = this.life / this.maxLife;
    const fade = progress < 0.1 ? progress * 10 : progress > 0.8 ? (1 - progress) * 5 : 1;
    const twinkleVal = this.twinkle ? (Math.sin(this.pulse) * 0.3 + 0.7) : 1;
    const a = this.alpha * fade * twinkleVal;
    if (a <= 0) return;

    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = this.color + a + ')';
    ctx.shadowBlur = this.size * 6;
    ctx.shadowColor = this.color + '0.8)';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();

    // Some particles get a cross/sparkle
    if (this.size > 1.8 && this.twinkle) {
      ctx.globalAlpha = a * 0.6;
      ctx.strokeStyle = this.color + a + ')';
      ctx.lineWidth = 0.5;
      const s = this.size * 3;
      ctx.beginPath();
      ctx.moveTo(this.x - s, this.y);
      ctx.lineTo(this.x + s, this.y);
      ctx.moveTo(this.x, this.y - s);
      ctx.lineTo(this.x, this.y + s);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Blood drips - slower, larger, red
class BloodParticle {
  constructor() { this.reset(true); }
  reset(initial = false) {
    this.x = Math.random() * W;
    this.y = initial ? Math.random() * H : -10;
    this.size = Math.random() * 1.5 + 0.8;
    this.vy = Math.random() * 0.5 + 0.2;
    this.vx = (Math.random() - 0.5) * 0.1;
    this.alpha = Math.random() * 0.3 + 0.05;
    this.life = 0;
    this.maxLife = Math.random() * 400 + 200;
  }
  update() {
    this.y += this.vy;
    this.x += this.vx;
    this.life++;
    if (this.life > this.maxLife || this.y > H + 10) this.reset();
  }
  draw() {
    const progress = this.life / this.maxLife;
    const fade = progress < 0.1 ? progress * 10 : progress > 0.9 ? (1 - progress) * 10 : 1;
    const a = this.alpha * fade;
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = `rgba(139,0,0,${a})`;
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(139,0,0,0.6)';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function initParticles() {
  particles.length = 0;
  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
  for (let i = 0; i < 30; i++) particles.push(new BloodParticle());
}
initParticles();

function animateParticles() {
  ctx.clearRect(0, 0, W, H);
  // Vignette overlay
  const vignette = ctx.createRadialGradient(W/2, H/2, H*0.2, W/2, H/2, H*0.9);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  for (const p of particles) { p.update(); p.draw(); }
  requestAnimationFrame(animateParticles);
}
animateParticles();

/* ─── Navbar scroll behavior ────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  scrollY_cache = window.scrollY;
  if (scrollY_cache > 60) { navbar.classList.add('scrolled'); }
  else { navbar.classList.remove('scrolled'); }
});

/* ─── Mobile menu ───────────────────────── */
function toggleMenu() {
  const links = document.getElementById('navLinks');
  const ham   = document.getElementById('hamburger');
  links.classList.toggle('open');
  ham.classList.toggle('open');
}
// Close on nav link click (mobile)
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('navLinks').classList.remove('open');
    document.getElementById('hamburger').classList.remove('open');
  });
});

/* ─── Copy IP ───────────────────────────── */
function copyIP() {
  const ip = 'play.knightpixel.xyz';
  navigator.clipboard.writeText(ip).then(() => {
    showToast('✓ Server IP Copied!');
  }).catch(() => {
    // Fallback
    const el = document.createElement('textarea');
    el.value = ip; document.body.appendChild(el);
    el.select(); document.execCommand('copy');
    document.body.removeChild(el);
    showToast('✓ Server IP Copied!');
  });
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ─── Rules Accordion ───────────────────── */
function toggleRule(btn) {
  const content = btn.nextElementSibling;
  const isOpen  = content.classList.contains('open');

  // Close all
  document.querySelectorAll('.rule-accordion-content').forEach(c => c.classList.remove('open'));
  document.querySelectorAll('.rule-accordion-btn').forEach(b => b.classList.remove('active'));

  // Open clicked (if it was closed)
  if (!isOpen) {
    content.classList.add('open');
    btn.classList.add('active');
  }
}

/* ─── Intersection Observer (fade in) ───── */
const fadeTargets = document.querySelectorAll(
  '.rank-card, .command-card, .special-rank-card, .purchase-step, .team-card, .rule-accordion'
);
fadeTargets.forEach((el, i) => {
  el.classList.add('fade-in-up');
  el.style.transitionDelay = `${(i % 6) * 80}ms`;
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

fadeTargets.forEach(el => observer.observe(el));

/* ─── Rank Card 3D Tilt ─────────────────── */
document.querySelectorAll('.rank-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width  / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    card.style.transform = `translateY(-12px) scale(1.02) rotateX(${-dy * 6}deg) rotateY(${dx * 6}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.6s cubic-bezier(0.34,1.56,0.64,1)';
  });
  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s linear, box-shadow 0.4s, border-color 0.4s';
  });
});

/* ─── Team Card 3D Tilt ─────────────────── */
document.querySelectorAll('.team-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width  / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    card.style.transform = `translateY(-12px) scale(1.02) rotateX(${-dy * 8}deg) rotateY(${dx * 8}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
  });
  card.addEventListener('mouseenter', () => {
    card.style.transition = 'transform 0.1s linear';
  });
});

/* ─── Parallax hero particles  ─────────── */
window.addEventListener('scroll', () => {
  const hero = document.getElementById('hero');
  if (hero) {
    const scrolled = window.scrollY;
    hero.style.backgroundPositionY = `${scrolled * 0.4}px`;
  }
});

/* ─── Active nav link highlight ─────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.remove('nav-active'));
      const activeLink = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (activeLink) activeLink.classList.add('nav-active');
    }
  });
}, { threshold: 0.4 });

sections.forEach(section => sectionObserver.observe(section));

// Nav active style
const styleEl = document.createElement('style');
styleEl.textContent = `.nav-links a.nav-active { color: var(--purple-300) !important; background: rgba(136,0,255,0.12) !important; }`;
document.head.appendChild(styleEl);

/* ─── Hover sound effect (subtle) ───────── */
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playHoverTone(freq = 440, duration = 0.06, vol = 0.03) {
  try {
    const ac  = getAudioCtx();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.connect(gain); gain.connect(ac.destination);
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ac.currentTime);
    gain.gain.linearRampToValueAtTime(vol, ac.currentTime + 0.02);
    gain.gain.linearRampToValueAtTime(0,  ac.currentTime + duration);
    osc.start(ac.currentTime);
    osc.stop(ac.currentTime + duration);
  } catch(e) {}
}

function playClickTone() {
  try {
    const ac = getAudioCtx();
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.connect(gain); gain.connect(ac.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(300, ac.currentTime);
    osc.frequency.linearRampToValueAtTime(150, ac.currentTime + 0.1);
    gain.gain.setValueAtTime(0.05, ac.currentTime);
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.12);
    osc.start(ac.currentTime);
    osc.stop(ac.currentTime + 0.15);
  } catch(e) {}
}

// Attach hover sounds to buttons
let firstInteraction = false;
document.addEventListener('click', () => { firstInteraction = true; }, { once: true });

document.querySelectorAll('.rank-btn, .btn-primary, .btn-secondary, .nav-ip-btn').forEach(btn => {
  btn.addEventListener('mouseenter', () => { if (firstInteraction) playHoverTone(520, 0.08, 0.025); });
  btn.addEventListener('click', () => { if (firstInteraction) playClickTone(); });
});

/* ─── Typing effect in hero ─────────────── */
const subtitle = document.querySelector('.hero-subtitle');
if (subtitle) {
  const text = subtitle.textContent;
  subtitle.textContent = '';
  subtitle.style.borderRight = '2px solid var(--purple-400)';
  let i = 0;
  function typeChar() {
    if (i < text.length) {
      subtitle.textContent += text[i++];
      setTimeout(typeChar, 80 + Math.random() * 40);
    } else {
      // Blinking cursor fade out
      setTimeout(() => { subtitle.style.borderRight = 'none'; }, 2000);
    }
  }
  setTimeout(typeChar, 1200);
}

/* ─── Hero title glitch effect ──────────── */
const glitchTarget = document.querySelector('.title-line-2');
if (glitchTarget) {
  const original = glitchTarget.textContent;
  const glitchChars = '☠✦⚔✧⚡▓░▒█▄▀';

  setInterval(() => {
    if (Math.random() > 0.92) {
      let glitched = '';
      for (let c of original) {
        glitched += Math.random() > 0.85
          ? glitchChars[Math.floor(Math.random() * glitchChars.length)]
          : c;
      }
      glitchTarget.textContent = glitched;
      setTimeout(() => { glitchTarget.textContent = original; }, 80);
    }
  }, 1500);
}

/* ─── Section header counter animation ─── */
function animateCounter(el, target, duration = 1500) {
  const start = performance.now();
  function update(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(progress * target);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target;
  }
  requestAnimationFrame(update);
}

/* ─── Lightning strike effect ────────────
   Periodically shoots a lightning bolt across the hero */
function createLightning() {
  const hero = document.getElementById('hero');
  if (!hero || window.scrollY > window.innerHeight) return;

  const el = document.createElement('div');
  el.style.cssText = `
    position: absolute;
    top: ${Math.random() * 60}%;
    left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent 0%, rgba(136,0,255,0.8) ${Math.random()*30+20}%, rgba(200,150,255,1) 50%, rgba(136,0,255,0.8) ${100 - Math.random()*30-20}%, transparent 100%);
    box-shadow: 0 0 10px rgba(136,0,255,0.8), 0 0 30px rgba(136,0,255,0.4);
    z-index: 1;
    opacity: 0;
    animation: lightningStrike 0.4s ease-out forwards;
  `;
  hero.appendChild(el);
  setTimeout(() => el.remove(), 500);
}

const lightningStyle = document.createElement('style');
lightningStyle.textContent = `
  @keyframes lightningStrike {
    0%   { opacity: 0; transform: scaleX(0); }
    10%  { opacity: 1; transform: scaleX(1); }
    80%  { opacity: 0.6; }
    100% { opacity: 0; }
  }
`;
document.head.appendChild(lightningStyle);
setInterval(createLightning, 6000 + Math.random() * 8000);

/* ─── Void energy rings on rank cards ───── */
document.querySelectorAll('.rank-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    const ring = document.createElement('div');
    ring.style.cssText = `
      position: absolute; inset: 0; border-radius: 20px;
      border: 2px solid rgba(136,0,255,0.6);
      animation: ringExpand 0.6s ease-out forwards;
      pointer-events: none; z-index: 10;
    `;
    card.appendChild(ring);
    setTimeout(() => ring.remove(), 650);
  });
});

const ringStyle = document.createElement('style');
ringStyle.textContent = `
  @keyframes ringExpand {
    0%   { transform: scale(0.9); opacity: 1; }
    100% { transform: scale(1.05); opacity: 0; }
  }
`;
document.head.appendChild(ringStyle);

/* ─── Star constellation background ─────── */
(function createStars() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  for (let i = 0; i < 80; i++) {
    const star = document.createElement('div');
    const size = Math.random() * 2 + 0.5;
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const delay = Math.random() * 4;
    const dur = Math.random() * 3 + 2;
    star.style.cssText = `
      position: absolute;
      left: ${x}%; top: ${y}%;
      width: ${size}px; height: ${size}px;
      border-radius: 50%;
      background: rgba(${Math.random() > 0.5 ? '200,150,255' : '255,255,255'},${Math.random() * 0.5 + 0.2});
      box-shadow: 0 0 ${size * 3}px rgba(136,0,255,0.6);
      animation: starTwinkle ${dur}s ${delay}s ease-in-out infinite;
      z-index: 1; pointer-events: none;
    `;
    hero.appendChild(star);
  }
  const starStyle = document.createElement('style');
  starStyle.textContent = `
    @keyframes starTwinkle {
      0%, 100% { opacity: 0.2; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.5); }
    }
  `;
  document.head.appendChild(starStyle);
})();

/* ─── Blood moon rising (hero decoration) ─ */
(function createBloodMoon() {
  const hero = document.getElementById('hero');
  if (!hero) return;
  const moon = document.createElement('div');
  moon.style.cssText = `
    position: absolute;
    top: 8%; right: 6%;
    width: 120px; height: 120px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #cc2200, #660000, #2a0000);
    box-shadow: 0 0 40px rgba(180,0,0,0.4), 0 0 80px rgba(100,0,0,0.3), inset -10px -10px 20px rgba(0,0,0,0.5);
    animation: moonFloat 8s ease-in-out infinite;
    z-index: 1; pointer-events: none;
    opacity: 0.7;
  `;
  hero.appendChild(moon);

  // Crater details
  const craters = [
    { x: 30, y: 40, r: 12 }, { x: 60, y: 60, r: 8 }, { x: 45, y: 25, r: 6 }
  ];
  craters.forEach(c => {
    const crater = document.createElement('div');
    crater.style.cssText = `
      position: absolute;
      left: ${c.x}%; top: ${c.y}%;
      width: ${c.r}px; height: ${c.r}px;
      border-radius: 50%;
      background: rgba(0,0,0,0.3);
      box-shadow: inset 2px 2px 4px rgba(0,0,0,0.5);
    `;
    moon.appendChild(crater);
  });

  const moonStyle = document.createElement('style');
  moonStyle.textContent = `
    @keyframes moonFloat {
      0%, 100% { transform: translateY(0px) rotate(-5deg); }
      50% { transform: translateY(-20px) rotate(5deg); }
    }
  `;
  document.head.appendChild(moonStyle);
})();

/* ─── DOMContentLoaded init ─────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Stagger hero content appearance
  const heroContent = document.querySelector('.hero-content');
  if (heroContent) {
    heroContent.querySelectorAll('.hero-badge, .hero-title, .hero-subtitle, .hero-desc, .hero-buttons, .hero-ip-display').forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = `opacity 0.7s ease ${i * 0.15}s, transform 0.7s ease ${i * 0.15}s`;
      requestAnimationFrame(() => {
        setTimeout(() => {
          el.style.opacity = '1';
          el.style.transform = 'translateY(0)';
        }, 100);
      });
    });
  }

  // Section background pulse
  document.querySelectorAll('section').forEach(section => {
    if (section.id !== 'hero') {
      const divider = document.createElement('div');
      divider.style.cssText = `
        position: absolute; left: 50%; transform: translateX(-50%) translateY(-50%);
        top: 0; width: 60%; height: 1px;
        background: linear-gradient(90deg, transparent, rgba(136,0,255,0.3), transparent);
        pointer-events: none;
      `;
      section.style.position = 'relative';
      section.appendChild(divider);
    }
  });
});

console.log('%c☠ KNIGHT PIXEL – CURSED SMP ☠', 'color: #aa33ff; font-size: 20px; font-weight: bold; text-shadow: 0 0 10px #8800ff;');
console.log('%cFight. Survive. Dominate.', 'color: #cc2222; font-size: 14px;');


