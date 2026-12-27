const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const hasObserver = 'IntersectionObserver' in window;

// All prose and meaningful images are present without scripting.
if (hasObserver && !reduceMotion.matches) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      reveals.unobserve(entry.target);
    }
  }, { threshold: .08, rootMargin: '0px 0px -30px 0px' });
  document.querySelectorAll('[data-reveal]').forEach(element => {
    element.classList.add('will-reveal');
    reveals.observe(element);
  });
}

const scenes = [...document.querySelectorAll('[data-scene]')];
const sceneImages = [...document.querySelectorAll('[data-scene-image]')];
const caption = document.querySelector('[data-visual-caption]');
const progress = document.querySelector('.reading-progress span');
const turn = document.querySelector('.turn');
let queued = false;
let currentScene = -1;

function updateScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const amount = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  progress.style.transform = `scaleX(${amount})`;
  if (window.innerWidth > 700 && turn) {
    const line = window.innerHeight * .55;
    let active = 0;
    scenes.forEach((scene, index) => { if (scene.getBoundingClientRect().top < line) active = index; });
    if (active !== currentScene) {
      currentScene = active;
      sceneImages.forEach((image, index) => image.classList.toggle('is-active', index === active));
      caption.textContent = active ? 'The same voice.' : 'A little longer.';
    }
  }
  queued = false;
}
function queueScroll() { if (!queued) { queued = true; requestAnimationFrame(updateScroll); } }
addEventListener('scroll', queueScroll, { passive: true });
addEventListener('resize', queueScroll, { passive: true });
addEventListener('load', queueScroll, { once: true });
updateScroll();

const memory = document.querySelector('.memory');
const memoryButton = document.querySelector('.memory-button');
const memoryLabel = document.querySelector('[data-memory-label]');
const memoryResponse = document.querySelector('.memory-response');
memoryButton.hidden = false;
memory.classList.add('is-interactive');
memoryButton.addEventListener('click', () => {
  const remembered = memory.classList.toggle('is-remembered');
  memoryButton.setAttribute('aria-expanded', String(remembered));
  memoryLabel.textContent = remembered ? 'Let the memory rest' : 'Remember dinner';
  memoryResponse.textContent = remembered ? 'The same smile. A different understanding.' : '';
});

const profile = document.querySelector('.profile');
const profileTitle = document.querySelector('#profile-title');
const closeProfile = document.querySelector('[data-profile-close]');
let profileOrigin = null;
let profileScroll = 0;
closeProfile.hidden = false;
function openProfile(trigger, fromHash = false) {
  profileOrigin = trigger || null;
  profileScroll = window.scrollY;
  profile.hidden = false;
  if (!fromHash) history.replaceState(null, '', '#maki');
  profile.scrollIntoView({ behavior: 'instant', block: 'start' });
  profileTitle.focus({ preventScroll: true });
  queueScroll();
}
document.querySelectorAll('[data-profile-open]').forEach(link => {
  link.setAttribute('aria-controls', 'maki');
  link.addEventListener('click', event => {
    event.preventDefault();
    openProfile(link);
  });
});
closeProfile.addEventListener('click', () => {
  profile.hidden = true;
  history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo({ top: profileScroll, behavior: 'instant' });
  profileOrigin?.focus({ preventScroll: true });
  queueScroll();
});
if (location.hash === '#maki') requestAnimationFrame(() => openProfile(null, true));
addEventListener('hashchange', () => { if (location.hash === '#maki') openProfile(null, true); });

const references = {
  profile: { file: 'assets/profile-1024.webp', alt: 'Mechydyne’s supplied Maki character sheet, including portraits, personal details and mechanical components.', caption: 'Maki’s character reference, by Mechybara.', width: 1024, height: 1536 },
  engineering: { file: 'assets/engineering-1672.webp', alt: 'Mechydyne’s supplied exploded assembly sheet showing Maki’s frame, modules, synthetic exterior and office outfit.', caption: 'Maki’s mechanical assembly, by Mechybara. Specifications remain provisional.', width: 1672, height: 941 }
};
document.querySelectorAll('[data-reference]').forEach(button => {
  button.addEventListener('click', () => {
    const reference = references[button.dataset.reference];
    const image = document.querySelector('[data-reference-image]');
    image.src = reference.file;
    image.alt = reference.alt;
    image.width = reference.width;
    image.height = reference.height;
    document.querySelector('[data-reference-caption]').textContent = reference.caption;
    document.querySelector('[data-reference-link]').href = reference.file;
    document.querySelectorAll('[data-reference]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    queueScroll();
  });
});

reduceMotion.addEventListener('change', event => {
  if (event.matches) document.querySelectorAll('.will-reveal').forEach(element => element.classList.add('is-visible'));
});
