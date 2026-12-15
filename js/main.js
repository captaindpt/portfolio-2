const toggle = document.querySelector('.theme-toggle');
function syncBrowserTint() {
  const theme = document.querySelector('meta[name="theme-color"]');
  theme.content = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
}
syncBrowserTint();
toggle.addEventListener('click', () => {
  const dark = document.documentElement.classList.toggle('dark');
  syncBrowserTint();
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
});

const expand = document.querySelector('#expand-projects');
if (expand) {
  const groups = Array.from(document.querySelectorAll('details.catalog'));
  const allOpen = () => groups.every(group => group.open);
  function updateButton() {
    expand.textContent = allOpen() ? 'Collapse all' : 'Expand all';
  }
  function showLinkedGroup() {
    const group = groups.find(item => '#' + item.id === location.hash);
    if (!group) return;
    group.open = true;
    group.scrollIntoView({ block: 'start' });
  }
  expand.hidden = false;
  expand.addEventListener('click', () => {
    const open = !allOpen();
    groups.forEach(group => group.open = open);
  });
  groups.forEach(group => group.addEventListener('toggle', updateButton));
  window.addEventListener('hashchange', showLinkedGroup);
  showLinkedGroup();
  updateButton();
}

const images = document.querySelectorAll('a.enlarge');
if (images.length && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', 'Image preview');
  viewer.innerHTML = '<form method="dialog"><a>Full size ↗</a><button autofocus>Close ×</button></form><img alt="">';
  document.body.append(viewer);
  const preview = viewer.querySelector('img');
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  for (const link of images) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      preview.alt = link.querySelector('img')?.alt || link.getAttribute('aria-label') || '';
      preview.src = link.href;
      viewer.querySelector('a').href = link.href;
      viewer.showModal();
    });
  }
}


// With scripts disabled every example remains available in the document.
for (const figure of document.querySelectorAll('[data-examples]')) {
  const controls = figure.querySelector('.example-controls');
  const buttons = [...controls.querySelectorAll('button[aria-controls]')];
  function showExample(selected) {
    for (const button of buttons) {
      const visible = selected === button;
      button.setAttribute('aria-pressed', String(visible));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !visible;
    }
  }
  for (const button of buttons) button.addEventListener('click', () => showExample(button));
  showExample(buttons[0]);
  controls.hidden = false;
}
