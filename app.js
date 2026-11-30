(() => {
  'use strict';
  const config = window.DRIVEVERSE;
  const video = document.querySelector('#project-video');
  const dialog = document.querySelector('#scene-dialog');
  let returnFocus;
  function playAt(time) {
    if (dialog.open) dialog.close();
    const seek = () => { video.currentTime = time; video.play().catch(() => video.focus()); };
    if (video.readyState >= 1) seek(); else video.addEventListener('loadedmetadata', seek, { once: true });
    document.querySelector('#film').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  document.querySelectorAll('[data-seek]').forEach(button => button.addEventListener('click', () => playAt(Number(button.dataset.seek))));
  document.querySelector('.hero-actions .primary').addEventListener('click', () => video.play().catch(() => {}));
  video.addEventListener('timeupdate', () => {
    const index = video.currentTime >= 35.7 ? 2 : video.currentTime >= 17.5 ? 1 : 0;
    document.querySelectorAll('.chapter').forEach((b, i) => b.classList.toggle('active', i === index));
  });
  const gallery = document.querySelector('#scene-grid');
  config.scenes.forEach((scene, i) => {
    const card = document.createElement('button'); card.className = 'scene-card'; card.dataset.condition = scene.condition;
    card.setAttribute('aria-label', `Inspect ${scene.title}`);
    const imageWrap = document.createElement('span'); imageWrap.className = 'scene-image'; imageWrap.style.display = 'block';
    const image = document.createElement('img'); image.src = scene.image; image.alt = scene.title; image.loading = 'lazy'; image.width = 666; image.height = 375;
    const zoom = document.createElement('span'); zoom.className = 'scene-zoom'; zoom.textContent = '↗'; zoom.setAttribute('aria-hidden', 'true');
    imageWrap.append(image, zoom);
    const caption = document.createElement('span'); caption.className = 'scene-caption';
    const title = document.createElement('strong'); title.textContent = scene.title;
    const condition = document.createElement('small'); condition.textContent = `${String(i + 1).padStart(2, '0')} / ${scene.condition === 'night' ? 'Dusk & night' : 'Day'}`;
    caption.append(title, condition); card.append(imageWrap, caption); gallery.append(card);
    card.addEventListener('click', () => {
      returnFocus = card; document.querySelector('#dialog-title').textContent = scene.title;
      const target = document.querySelector('#dialog-image'); target.src = scene.image; target.alt = scene.title;
      dialog.showModal();
    });
  });
  document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    document.querySelectorAll('.filter').forEach(b => { const selected = b === button; b.classList.toggle('active', selected); b.setAttribute('aria-pressed', String(selected)); });
    document.querySelectorAll('.scene-card').forEach(card => { card.hidden = filter !== 'all' && card.dataset.condition !== filter; });
  }));
  document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('close', () => { if (returnFocus) returnFocus.focus({ preventScroll: true }); });
  document.querySelector('#dialog-watch').addEventListener('click', () => playAt(11.7));
  const loops = {
    inner: { label: 'CLOSED-LOOP INTERACTION', title: 'Act. Observe. Respond.', copy: 'Compose a scenario, execute the traffic state, synthesize camera observations, and receive the ego policy’s next action. Online actor control responds as the world evolves.', nodes: ['Scenario composition', 'Traffic execution', 'Ego-policy action', 'Video observations'] },
    outer: { label: 'EXPERIENCE-GUIDED REFINEMENT', title: 'Assess. Remember. Refine.', copy: 'Assess reference and tested policies in separate matched rollouts. Store execution feedback and capability-gap evidence in experience memory to guide subsequent scenario construction.', nodes: ['Matched policy rollouts', 'Solvability assessment', 'Scenario refinement', 'Experience memory'] }
  };
  function showLoop(name) {
    const data = loops[name];
    document.querySelectorAll('[data-loop]').forEach(tab => { const selected = tab.dataset.loop === name; tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1; });
    document.querySelector('#loop-panel').setAttribute('aria-labelledby', `${name}-tab`);
    document.querySelector('#loop-label').textContent = data.label; document.querySelector('#loop-title').textContent = data.title; document.querySelector('#loop-copy').textContent = data.copy;
    const flow = document.querySelector('#loop-flow'); flow.replaceChildren();
    data.nodes.forEach((label, i) => { const node = document.createElement('div'); node.className = 'flow-node'; const number = document.createElement('span'); number.textContent = `0${[1,2,4,3][i]}`; const title = document.createElement('strong'); title.textContent = label; node.append(number, title); flow.append(node); });
  }
  document.querySelectorAll('[data-loop]').forEach(button => button.addEventListener('click', () => showLoop(button.dataset.loop)));
  showLoop('inner');
  const models = {
    nuscenes: { caption: 'nuScenes / OpenDWM', alt: 'nuScenes and OpenDWM synchronized camera observations with ego-plan visualization', time: 18.2 },
    waymo: { caption: 'Waymo / OpenDWM', alt: 'Waymo and OpenDWM synchronized camera observations with ego-plan visualization', time: 24 },
    pav: { caption: 'PAV / Cosmos', alt: 'PAV and Cosmos synchronized camera observations with ego-plan visualization', time: 28 }
  };
  let currentModel = 'nuscenes';
  function showModel(name) {
    currentModel = name; const data = models[name];
    document.querySelectorAll('[data-model]').forEach(tab => { const selected = tab.dataset.model === name; tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1; });
    document.querySelector('#model-panel').setAttribute('aria-labelledby', `${name}-tab`);
    const image = document.querySelector('#model-image'); image.src = `assets/model-${name}.webp`; image.alt = data.alt;
    document.querySelector('#model-caption').textContent = data.caption;
  }
  document.querySelectorAll('[data-model]').forEach(button => button.addEventListener('click', () => showModel(button.dataset.model)));
  // This control uses the currently selected model, rather than the generic chapter handler.
  const oldWatch = document.querySelector('#model-watch'); const modelWatch = oldWatch.cloneNode(true); oldWatch.replaceWith(modelWatch); modelWatch.removeAttribute('data-seek'); modelWatch.addEventListener('click', () => playAt(models[currentModel].time));
  document.querySelectorAll('[role=tablist]').forEach(list => list.addEventListener('keydown', event => {
    const tabs = Array.from(list.querySelectorAll('[role=tab]')); const index = tabs.indexOf(document.activeElement); if (index < 0) return;
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0; if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); tabs[next].focus(); tabs[next].click(); }
  }));
  for (const [id, url] of [['paper-resource', config.paperUrl], ['code-resource', config.codeUrl]]) {
    if (url && /^https?:\/\//i.test(url)) { const link = document.getElementById(id); link.href = url; link.removeAttribute('aria-disabled'); link.querySelector('.resource-status').textContent = 'Explore ↗'; }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) document.querySelectorAll('.nav-links a').forEach(a => a.classList.toggle('current', a.hash === `#${entry.target.id}`)); }); }, { rootMargin: '-15% 0px -60% 0px' });
    ['overview','scenarios','framework','models','results'].forEach(id => observer.observe(document.getElementById(id)));
  }
})();
