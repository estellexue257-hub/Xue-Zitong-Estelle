(() => {
  'use strict';
  const profile = window.PORTFOLIO || {};
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  const setMenu = open => {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('is-open', open);
  };
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); } });
  document.addEventListener('click', event => { if (!event.target.closest('.header')) setMenu(false); });
  window.matchMedia('(min-width: 641px)').addEventListener('change', event => { if (event.matches) setMenu(false); });

  if (typeof profile.name === 'string' && profile.name.trim()) {
    document.querySelector('#brand-name').textContent = profile.name.trim();
    document.title = profile.name.trim() + ' · Accounting & Finance';
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('.brand').setAttribute('aria-label', profile.name.trim() + ', home');
  }
  if (typeof profile.biography === 'string' && profile.biography.trim()) {
    const biographyNode = document.querySelector('#hero-bio');
    if (biographyNode.textContent.trim() !== profile.biography.trim()) biographyNode.textContent = profile.biography;
    document.querySelector('meta[name="description"]').content = profile.biography;
    document.querySelector('meta[property="og:description"]').content = profile.biography;
  }
  const safeHttpsUrl = value => {
    try { const url = new URL(value); return url.protocol === 'https:' ? url.href : null; } catch { return null; }
  };
  const contacts = [];
  if (typeof profile.email === 'string' && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(profile.email)) contacts.push({ label: 'Email me', url: 'mailto:' + encodeURIComponent(profile.email) });
  for (const [key, label] of [['github', 'GitHub'], ['linkedin', 'LinkedIn']]) {
    const url = safeHttpsUrl(profile[key]);
    if (url) contacts.push({label, url});
  }
  if (contacts.length) {
    document.querySelector('#contact').hidden = false;
    document.querySelector('.nav-contact').hidden = false;
    for (const contact of contacts) {
      const a = document.createElement('a');
      a.textContent = contact.label; a.href = contact.url;
      if (contact.url.startsWith('https:')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      document.querySelector('#contact-links').append(a);
    }
  }

  const dialog = document.querySelector('#note-dialog');
  const entryList = document.querySelector('#notebook-entries');
  const empty = document.querySelector('#empty-state');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const entries = Array.isArray(profile.entries) ? profile.entries.filter(entry => entry && ['note','project'].includes(entry.type) && typeof entry.id === 'string' && typeof entry.title === 'string') : [];
  let previousFocus = null;
  const make = (tag, className, content) => { const element = document.createElement(tag); if (className) element.className = className; if (content !== undefined) element.textContent = content; return element; };
  function openNote(entry) {
    previousFocus = document.activeElement;
    document.querySelector('#note-title').textContent = entry.title;
    document.querySelector('#note-category').textContent = (entry.label || (entry.type === 'project' ? 'Project' : 'Note')).toUpperCase();
    const body = document.querySelector('#note-body'); body.replaceChildren();
    const paragraphs = Array.isArray(entry.paragraphs) ? entry.paragraphs : [entry.summary || ''];
    paragraphs.filter(p => typeof p === 'string').forEach(p => body.append(make('p', '', p)));
    const url = safeHttpsUrl(entry.url);
    if (url) { const a = make('a','', 'View project'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; body.append(a); }
    dialog.showModal(); document.body.classList.add('modal-open');
    dialog.querySelector('.close-dialog').focus();
  }
  function render(filter = 'all') {
    const visible = entries.filter(entry => filter === 'all' || entry.type === filter);
    entryList.replaceChildren();
    visible.forEach(entry => {
      const card = make('button', 'entry-card'); card.type = 'button'; card.dataset.entry = entry.id; card.setAttribute('aria-haspopup', 'dialog');
      const art = make('span','entry-art'); art.setAttribute('aria-hidden','true');
      const paper = make('span','paper'); paper.append(make('span','paper-title',entry.type === 'project' ? 'in the making.' : 'a beginning.'));
      paper.append(make('span','paper-line'),make('span','paper-line'),make('span','paper-line short'),make('span','paper-flower','✳︎')); art.append(paper);
      const details = make('span','entry-details');
      details.append(make('span','entry-tag',(entry.label || entry.type).toUpperCase()),make('span','entry-title',entry.title),make('span','entry-summary',entry.summary || ''),make('span','read-label',entry.type === 'project' ? 'Explore the project' : 'Read the note'));
      card.append(art,details); card.addEventListener('click',() => openNote(entry)); entryList.append(card);
    });
    if (visible.length && filter === 'all') {
      const next = make('div','next-entry');
      const symbol = make('span','next-symbol','+'); symbol.setAttribute('aria-hidden','true');
      next.append(symbol, make('h3','','Room for what’s next.'),make('p','','Projects and new notes will find a home here.'),make('span','','MORE TO COME')); entryList.append(next);
    }
    empty.hidden = visible.length > 0; entryList.hidden = !visible.length;
    empty.querySelector('p').textContent = filter === 'project' ? 'Projects will appear here when they’re ready to share.' : 'New entries will appear here when they’re ready to share.';
    filters.forEach(button => { const active = button.dataset.filter === filter; button.classList.toggle('active',active); button.setAttribute('aria-pressed',String(active)); });
    document.querySelector('#filter-status').textContent = visible.length + (visible.length === 1 ? ' entry shown.' : ' entries shown.');
  }
  for (const node of document.querySelectorAll('[data-count]')) node.textContent = entries.filter(entry => node.dataset.count === 'all' || entry.type === node.dataset.count).length;
  filters.forEach(button => button.addEventListener('click', () => render(button.dataset.filter)));
  document.querySelector('#show-all').addEventListener('click', () => {render('all'); filters[0].focus();});
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { const r=dialog.getBoundingClientRect(); if (event.target===dialog && (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)) dialog.close(); });
  dialog.addEventListener('close', () => { document.body.classList.remove('modal-open'); if (previousFocus?.isConnected) previousFocus.focus(); });
  render();
})();
