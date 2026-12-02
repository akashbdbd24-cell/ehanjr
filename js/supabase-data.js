// =====================================================
// Loads site links + airdrop projects from Supabase
// If anything fails, the site still works with its defaults.
// =====================================================

// Only allow normal web links (blocks harmful "javascript:" links)
function safeUrl(url) {
  url = (url || '').trim();
  return /^https?:\/\//i.test(url) ? url : '';
}

// Basic email check
function safeEmail(mail) {
  mail = (mail || '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) ? mail : '';
}

// Which page elements belong to which link
const linkTargets = {
  x:        ['footerX', 'aboutX', 'airdropX'],
  telegram: ['footerTelegram', 'aboutTelegram', 'airdropTelegram'],
  discord:  ['footerDiscord', 'aboutDiscord', 'airdropDiscord'],
  email:    ['footerEmail', 'aboutEmail', 'airdropEmail']
};

// Put one link into all its places. Hide the button if the link is empty.
function applyLink(key, value) {
  const isEmail = key === 'email';
  const clean = isEmail ? safeEmail(value) : safeUrl(value);

  linkTargets[key].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const holder = el.closest('li') || el; // hide the whole list item if there is one

    if (clean) {
      el.href = isEmail ? 'mailto:' + clean : clean;
      holder.style.display = '';
    } else {
      holder.style.display = 'none';
    }
  });
}

async function loadFromSupabase() {
  // Stop quietly if the settings are not filled in yet
  if (typeof supabase === 'undefined' || SUPABASE_URL.includes('PASTE_')) {
    console.warn('Supabase is not set up yet. Check js/config.js');
    return;
  }

  const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  // ---------- 1. Contact links ----------
  try {
    const { data, error } = await sb.from('site_links').select('id, url');
    if (error) throw error;

    // start with every link hidden, then show the ones that have a value
    Object.keys(linkTargets).forEach(key => applyLink(key, ''));
    data.forEach(row => { if (linkTargets[row.id]) applyLink(row.id, row.url); });
  } catch (err) {
    console.error('Could not load links:', err.message);
  }

  // ---------- 2. Airdrop projects ----------
  try {
    const { data, error } = await sb
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;

    // If you added at least one real project, replace the placeholders
    if (data.length > 0) {
      projects.dex = [];
      projects.free = [];
      projects.soon = [];

      data.forEach(row => {
        if (!projects[row.category]) return;
        projects[row.category].push({
          name: row.name,
          desc: row.description,
          reward: row.reward,
          link: safeUrl(row.link)
        });
      });

      // Redraw the tab that is open right now
      const activeTab = document.querySelector('.ad-tab.active');
      renderTab(activeTab ? activeTab.dataset.tab : 'dex');
    }
  } catch (err) {
    console.error('Could not load projects:', err.message);
  }
}

loadFromSupabase();