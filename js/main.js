// ===== Sticky header shadow on scroll =====
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
});

// ===== Mobile menu open/close =====
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');

menuToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.classList.toggle('open', isOpen);
  menuToggle.setAttribute('aria-expanded', isOpen);
});

// Close the mobile menu after clicking a link
nav.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.classList.remove('open');
  });
});// ===== Footer: current year =====
document.getElementById('year').textContent = new Date().getFullYear();
// ===== PAGE SWITCHING (Main / About / Airdrop) =====
// Every link with data-page="..." switches the visible page without reloading.
const pages = document.querySelectorAll('.page');
const navLinks = document.querySelectorAll('.nav-link');

function showPage(name) {
  // fall back to "main" if the name is unknown
  if (!document.getElementById('page-' + name)) name = 'main';

  pages.forEach(p => p.classList.toggle('active', p.id === 'page-' + name));
  navLinks.forEach(l => l.classList.toggle('active', l.dataset.page === name));

  window.scrollTo({ top: 0, behavior: 'smooth' });
  history.replaceState(null, '', '#' + name); // keeps the URL like ...#about
}

// Click on any [data-page] link (header, buttons, footer)
document.querySelectorAll('[data-page]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    showPage(link.dataset.page);
  });
});

// When the site opens with #about or #airdrop in the URL, show that page
showPage(location.hash.replace('#', '') || 'main');
// ===== AIRDROP PAGE =====

// ---------------------------------------------------------
// PROJECT DATA (placeholders)
// Each project: { name, desc, reward, link }
//  - leave link as "" if there is no official link yet
// In step 7-8 this data will come from Supabase / Admin Panel.
// ---------------------------------------------------------
const projects = {
  dex: [
    { name: 'DEX Project 1 (Placeholder)', desc: 'Placeholder description. Real DEX opportunity will be added here.', reward: 'Reward: to be announced', link: '' },
    { name: 'DEX Project 2 (Placeholder)', desc: 'Placeholder description. Real DEX opportunity will be added here.', reward: 'Reward: to be announced', link: '' }
  ],
  free: [
    { name: 'Free Airdrop 1 (Placeholder)', desc: 'Placeholder description. A free airdrop will be added here.', reward: 'Reward: to be announced', link: '' },
    { name: 'Free Airdrop 2 (Placeholder)', desc: 'Placeholder description. A free airdrop will be added here.', reward: 'Reward: to be announced', link: '' }
  ],
  soon: [
    { name: 'Upcoming Project 1 (Placeholder)', desc: 'Placeholder description. An upcoming project will be added here.', reward: 'Status: coming soon', link: '' }
  ]
};

// Titles shown at the top of the center column
const tabInfo = {
  dex:  { title: 'DEX Airdrops',   sub: 'Opportunities from decentralized exchanges.' },
  free: { title: 'Free Airdrops',  sub: 'Free opportunities you can follow step by step.' },
  soon: { title: 'Coming Soon',    sub: 'Upcoming projects worth keeping an eye on.' }
};

const projectGrid = document.getElementById('projectGrid');
const adTitle = document.getElementById('adTitle');
const adSub = document.getElementById('adSub');
const adTabs = document.querySelectorAll('.ad-tab');

// Safety: stops text from being treated as HTML code
function esc(text) {
  const d = document.createElement('div');
  d.textContent = text;
  return d.innerHTML;
}

// Draw the cards for one tab
function renderTab(key) {
  adTabs.forEach(t => t.classList.toggle('active', t.dataset.tab === key));
  adTitle.textContent = tabInfo[key].title;
  adSub.textContent = tabInfo[key].sub;

  const list = projects[key] || [];
  if (list.length === 0) {
    projectGrid.innerHTML = '<p class="empty-note">Nothing here yet. Check back soon!</p>';
  } else {
    projectGrid.innerHTML = list.map(p => `
      <article class="project-card">
        <span class="badge">${p.link ? 'PROJECT' : 'PLACEHOLDER'}</span>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc)}</p>
        <div class="reward">${esc(p.reward)}</div>
        ${p.link
          ? `<a class="project-link" href="${esc(p.link)}" target="_blank" rel="noopener">OPEN PROJECT</a>`
          : `<span class="project-link disabled">LINK COMING SOON</span>`}
      </article>
    `).join('');
  }

  // replay the fade animation
  projectGrid.classList.remove('fade');
  void projectGrid.offsetWidth;
  projectGrid.classList.add('fade');
}

adTabs.forEach(tab => tab.addEventListener('click', () => renderTab(tab.dataset.tab)));
renderTab('dex'); // default tab

// ===== FAQ accordion (click to open / close) =====
document.querySelectorAll('.faq-item').forEach(item => {
  const btn = item.querySelector('.faq-q');
  btn.addEventListener('click', () => {
    const isOpen = item.classList.toggle('open');
    btn.setAttribute('aria-expanded', isOpen);
  });
});

// ===== SCROLL REVEAL =====
// Adds the class "visible" to .reveal sections when they enter the screen
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target); // animate only once
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));