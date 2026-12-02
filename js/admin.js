// =====================================================
// ADMIN PANEL LOGIC
// Login, edit contact links, add / delete projects.
// Only the logged-in admin can write (Supabase rules, step 6.3).
// =====================================================

// Stop if settings are missing
if (typeof supabase === 'undefined' || SUPABASE_URL.includes('PASTE_')) {
  alert('Supabase is not set up. Check js/config.js');
}
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const $ = id => document.getElementById(id);
const categoryNames = { dex: 'DEX', free: 'Free', soon: 'Coming Soon' };

// ---------- small helpers ----------
let toastTimer;
function toast(message, ok = true) {
  const t = $('toast');
  t.textContent = message;
  t.className = 'toast show' + (ok ? '' : ' error');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}
const validUrl = u => /^https?:\/\/\S+$/i.test(u);
const validEmail = m => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m);

// ---------- LOGIN / LOGOUT ----------
$('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('loginBtn');
  btn.disabled = true;
  $('loginMsg').textContent = '';

  const { error } = await sb.auth.signInWithPassword({
    email: $('loginEmail').value.trim(),
    password: $('loginPassword').value
  });

  btn.disabled = false;
  if (error) $('loginMsg').textContent = 'Wrong email or password.';
  else $('loginPassword').value = '';
});

$('logoutBtn').addEventListener('click', () => sb.auth.signOut());

// Show the login screen or the panel depending on login state
let currentUserId = null;
function showView(session) {
  const uid = session ? session.user.id : null;
  if (uid === currentUserId && uid !== null) return; // already showing, do nothing
  currentUserId = uid;

  $('loginView').hidden = !!session;
  $('panelView').hidden = !session;

  if (session) {
    $('who').textContent = session.user.email;
    loadLinks();
    loadProjects();
  }
}
sb.auth.getSession().then(({ data }) => showView(data.session));
sb.auth.onAuthStateChange((_event, session) => showView(session));

// ---------- CONTACT LINKS ----------
const linkInputs = { x: 'inX', telegram: 'inTelegram', discord: 'inDiscord', email: 'inEmail' };

async function loadLinks() {
  const { data, error } = await sb.from('site_links').select('id, url');
  if (error) return toast('Could not load links', false);
  data.forEach(row => {
    if (linkInputs[row.id]) $(linkInputs[row.id]).value = row.url;
  });
}

$('saveLinksBtn').addEventListener('click', async () => {
  const rows = [];
  for (const key in linkInputs) {
    const value = $(linkInputs[key]).value.trim();
    if (value) {
      if (key === 'email' && !validEmail(value)) return toast('Email is not valid', false);
      if (key !== 'email' && !validUrl(value)) return toast(key.toUpperCase() + ' link must start with https://', false);
    }
    rows.push({ id: key, url: value });
  }

  const btn = $('saveLinksBtn');
  btn.disabled = true;
  const { error } = await sb.from('site_links').upsert(rows);
  btn.disabled = false;

  if (error) toast('Save failed: ' + error.message, false);
  else toast('Links saved ✓');
});

// ---------- PROJECTS ----------
async function loadProjects() {
  const list = $('projectList');
  const { data, error } = await sb.from('projects').select('*').order('created_at', { ascending: false });
  if (error) return toast('Could not load projects', false);

  list.innerHTML = '';
  if (data.length === 0) {
    list.innerHTML = '<p class="empty">No projects yet. The website shows placeholders until you add one.</p>';
    return;
  }

  data.forEach(p => {
    const row = document.createElement('div');
    row.className = 'proj-row';

    const info = document.createElement('div');
    info.className = 'proj-info';
    const title = document.createElement('strong');
    title.textContent = p.name;
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = categoryNames[p.category] || p.category;
    const small = document.createElement('small');
    small.textContent = p.reward || '';
    title.appendChild(tag);
    info.append(title, small);

    const del = document.createElement('button');
    del.className = 'btn-del';
    del.textContent = 'Delete';
    del.addEventListener('click', () => deleteProject(p.id, p.name));

    row.append(info, del);
    list.appendChild(row);
  });
}

$('projectForm').addEventListener('submit', async e => {
  e.preventDefault();
  const link = $('pLink').value.trim();
  if (link && !validUrl(link)) return toast('Link must start with https://', false);

  const { error } = await sb.from('projects').insert({
    category: $('pCategory').value,
    name: $('pName').value.trim(),
    description: $('pDesc').value.trim(),
    reward: $('pReward').value.trim(),
    link: link
  });

  if (error) return toast('Could not add: ' + error.message, false);
  $('projectForm').reset();
  toast('Project added ✓');
  loadProjects();
});

async function deleteProject(id, name) {
  if (!confirm('Delete "' + name + '"?')) return;
  const { error } = await sb.from('projects').delete().eq('id', id);
  if (error) return toast('Delete failed: ' + error.message, false);
  toast('Deleted');
  loadProjects();
}