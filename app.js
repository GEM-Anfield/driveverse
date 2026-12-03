(() => {
  'use strict';
  const mainVideo = document.getElementById('project-video');
  const allVideos = [...document.querySelectorAll('video')];
  // Keep audio and moving comparisons from competing when the reader starts a clip.
  allVideos.forEach(video => video.addEventListener('play', () => allVideos.forEach(other => { if (other !== video) other.pause(); })));
  document.querySelectorAll('[data-seek]').forEach(button => button.addEventListener('click', () => {
    const seek = () => { mainVideo.currentTime = Number(button.dataset.seek); mainVideo.play().catch(() => mainVideo.focus()); };
    if (mainVideo.readyState >= 1) seek(); else { mainVideo.addEventListener('loadedmetadata', seek, { once: true }); mainVideo.load(); }
    document.getElementById('film').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }));
  const modelVideo = document.getElementById('model-video');
  const labels = { nuscenes: 'nuScenes / OpenDWM', waymo: 'Waymo / OpenDWM', pav: 'PAV / Cosmos' };
  const tabs = [...document.querySelectorAll('[data-model]')];
  function selectModel(name) {
    const wasPlaying = !modelVideo.paused;
    modelVideo.pause();
    tabs.forEach(tab => { const selected = tab.dataset.model === name; tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1; });
    document.getElementById('model-panel').setAttribute('aria-labelledby', name + '-tab');
    modelVideo.poster = 'assets/rollout-' + name + '.jpg';
    modelVideo.querySelector('source').src = 'assets/rollout-' + name + '.mp4';
    modelVideo.setAttribute('aria-label', labels[name] + ' multi-view rollout');
    document.getElementById('model-caption').textContent = labels[name] + '. Synchronized observations and ego-plan visualization, extracted from the project film.';
    modelVideo.load();
    if (wasPlaying) modelVideo.play().catch(() => {});
  }
  tabs.forEach(tab => tab.addEventListener('click', () => selectModel(tab.dataset.model)));
  document.querySelector('[role=tablist]').addEventListener('keydown', event => {
    const index = tabs.indexOf(document.activeElement); if (index < 0) return;
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); tabs[next].focus(); tabs[next].click(); }
  });
  const config = window.DRIVEVERSE || {};
  for (const [id, url] of [['paper-resource', config.paperUrl], ['code-resource', config.codeUrl]]) {
    if (url && /^https?:\/\//i.test(url)) { const link = document.getElementById(id); link.href = url; link.removeAttribute('aria-disabled'); link.querySelector('span').textContent = 'Open'; }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) document.querySelectorAll('.nav-links a').forEach(link => link.classList.toggle('current', link.hash === '#' + entry.target.id)); }), { rootMargin: '-10% 0px -60% 0px' });
    ['problem','framework','scenarios','evaluation','results'].forEach(id => observer.observe(document.getElementById(id)));
  }
})();
