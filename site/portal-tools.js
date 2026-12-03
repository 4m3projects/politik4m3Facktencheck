/* 4M3 – gemeinsame Seitenfunktionen. Keine Drittabrufe ohne explizite Handlung. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  const themeKey = '4m3.theme.v1';
  const themes = new Set(['system', 'light', 'dark']);
  let theme = 'system';
  function applyTheme(value) {
    theme = themes.has(value) ? value : 'system';
    root.dataset.theme = theme;
    document.querySelectorAll('input[name="portal-theme"]').forEach(input => { input.checked = input.value === theme; });
  }
  function loadTheme() {
    try { applyTheme(localStorage.getItem(themeKey)); } catch (_) { applyTheme(theme); }
  }
  loadTheme();
  window.addEventListener('storage', e => { if (e.key === themeKey || e.key === null) loadTheme(); });
  $('portal-settings-dialog').addEventListener('change', e => {
    const input = e.target;
    if (input.name !== 'portal-theme' || !themes.has(input.value)) return;
    applyTheme(input.value);
    try { localStorage.setItem(themeKey, theme); } catch (_) { /* Nur für diesen Aufruf anwenden. */ }
  });

  const bar = document.querySelector('.portal-tools');
  function measureBar() { root.style.setProperty('--portal-tools-height', Math.ceil(bar.getBoundingClientRect().height) + 'px'); }
  measureBar();
  if (typeof ResizeObserver === 'function') new ResizeObserver(measureBar).observe(bar);
  else window.addEventListener('resize', measureBar);

  const dialogOpeners = new WeakMap();
  function openDialog(dialog, opener) {
    if (dialog.open) return;
    dialogOpeners.set(dialog, opener);
    dialog.showModal();
  }
  for (const dialog of document.querySelectorAll('.portal-dialog')) {
    dialog.querySelector('[data-portal-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => dialogOpeners.get(dialog)?.focus({ preventScroll: true }));
  }
  $('portal-settings-open').addEventListener('click', e => openDialog($('portal-settings-dialog'), e.currentTarget));

  const enter = $('portal-fullscreen-toggle'), exit = $('portal-fullscreen-exit');
  let fullMode = '';
  function displayFull(mode) {
    fullMode = mode;
    root.classList.toggle('portal-focus-mode', Boolean(mode));
    exit.hidden = !mode;
    enter.setAttribute('aria-pressed', String(Boolean(mode)));
    (mode ? exit : enter).focus({ preventScroll: true });
  }
  enter.addEventListener('click', async () => {
    if (fullMode) return;
    if (document.fullscreenEnabled && typeof root.requestFullscreen === 'function') {
      try {
        await root.requestFullscreen();
        if (document.fullscreenElement === root) { displayFull('native'); return; }
      } catch (_) { /* Browser lässt nur die Ansicht ohne untere Leiste zu. */ }
    }
    displayFull('focus');
  });
  async function leaveFull() {
    if (fullMode === 'native' && document.fullscreenElement === root) {
      try { await document.exitFullscreen(); } catch (_) { return; }
    }
    if (fullMode) displayFull('');
  }
  exit.addEventListener('click', leaveFull);
  document.addEventListener('fullscreenchange', () => {
    if (fullMode === 'native' && document.fullscreenElement !== root) displayFull('');
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || fullMode !== 'focus' || e.defaultPrevented ||
        document.querySelector('dialog[open], #vc[aria-modal="true"]')) return;
    e.preventDefault();
    void leaveFull();
  });

  const share = $('portal-share-dialog'), shareInput = $('portal-share-link');
  const shareStatus = $('portal-share-status'), nativeShare = $('portal-native-share');
  $('portal-share-open').addEventListener('click', e => {
    const url = new URL(location.href);
    // "/start" is a transient playback action, never a link someone else should open with playback.
    if (/^#\/video\/[\w-]{11}\/video\/start$/.test(url.hash)) url.hash = url.hash.replace(/\/start$/, '');
    shareInput.value = url.href;
    shareStatus.textContent = '';
    $('portal-whatsapp').href = 'https://wa.me/?text=' + encodeURIComponent(shareInput.value);
    nativeShare.hidden = typeof navigator.share !== 'function';
    openDialog(share, e.currentTarget);
  });
  $('portal-copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareInput.value);
      shareStatus.textContent = 'Link kopiert.';
    } catch (_) {
      shareInput.focus();
      shareInput.select();
      shareStatus.textContent = 'Der Link ist markiert und kann manuell kopiert werden.';
    }
  });
  nativeShare.addEventListener('click', async () => {
    try { await navigator.share({ title: document.title, url: shareInput.value }); }
    catch (e) { if (e?.name !== 'AbortError') shareStatus.textContent = 'Du kannst den Link stattdessen kopieren.'; }
  });

  const heading = (tag, text) => {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    return element;
  };
  const labels = Object.freeze({
    navigation: 'Faktenchecks finden',
    aussagen: 'Aussagen und Quellen prüfen',
    verteilung: 'Verteilungsbalken und Filter benutzen',
    ampel: 'Gesamtampel und Prüfumfang verstehen',
    player: 'Video und YouTube-Freigabe'
  });
  function helpKey(hash) {
    if (hash.startsWith('#/hilfe#')) {
      const explicit = hash.slice('#/hilfe#'.length);
      return Object.hasOwn(labels, explicit) ? explicit : 'navigation';
    }
    if (hash.startsWith('#/methodik') || hash.startsWith('#/rangliste')) return 'ampel';
    if (/^#\/video\/[^/]+\/video(?:\/|$)/.test(hash)) return 'player';
    if (hash.startsWith('#/video/')) return 'aussagen';
    return 'navigation';
  }
  let helpRequest;
  function helpData() {
    // Use the deployed JS's version, matching the rest of the portal's static resources.
    const source = document.querySelector('script[src^="portal-tools.js"]')?.src;
    const url = new URL('./help-topics.json', location.href);
    if (source) url.search = new URL(source).search;
    helpRequest ??= fetch(url, { credentials: 'same-origin' }).then(response => {
      if (!response.ok) throw new Error('Hilfetexte konnten nicht geladen werden.');
      return response.json();
    }).then(entries => {
      if (!entries || !Object.keys(labels).every(key => {
        const topic = entries[key];
        return typeof topic?.title === 'string' && typeof topic.intro === 'string' &&
          Array.isArray(topic.steps) && topic.steps.every(step => typeof step === 'string');
      })) throw new Error('Hilfetexte fehlen.');
      return entries;
    }).catch(error => { helpRequest = null; throw error; });
    return helpRequest;
  }
  function helpSection(topic, level) {
    const section = heading('section'), title = heading(level, topic.title), list = heading('ol');
    section.className = 'portal-help-section';
    list.append(...topic.steps.map(step => heading('li', step)));
    section.append(title, heading('p', topic.intro), list);
    return section;
  }
  const helpDialog = $('portal-help-dialog'), picker = $('portal-help-topic'), content = $('portal-help-content');
  picker.replaceChildren(...Object.entries(labels).map(([key, title]) => new Option(title, key)));
  let helpSequence = 0;
  async function showHelp() {
    const attempt = ++helpSequence, key = picker.value;
    $('portal-help-route').href = '#/hilfe#' + key;
    content.textContent = 'Hilfe wird geladen …';
    helpDialog.querySelector('.portal-dialog-body').scrollTop = 0;
    try {
      const entries = await helpData();
      if (helpDialog.open && attempt === helpSequence) content.replaceChildren(helpSection(entries[key], 'h3'));
    } catch (_) {
      if (helpDialog.open && attempt === helpSequence) content.textContent = 'Hilfe konnte nicht geladen werden. Schließe sie und versuch es erneut.';
    }
  }
  $('portal-help-open').addEventListener('click', e => {
    if (helpDialog.open) return;
    picker.value = helpKey(location.hash);
    openDialog(helpDialog, e.currentTarget);
    void showHelp();
  });
  picker.addEventListener('change', showHelp);
  helpDialog.addEventListener('close', () => { helpSequence++; });
  $('portal-help-route').addEventListener('click', () => helpDialog.close());

  async function helpPage(anchor, hash, setPage) {
    let topics;
    try { topics = await helpData(); } catch (_) { /* Hilfelinks bleiben lauffähig. */ }
    if (location.hash !== hash) return;
    setPage('<div class="wrap portal-help-page"><nav class="crumbs" aria-label="Brotkrumen"><a href="#/">Faktenchecks</a> / Hilfe</nav><header class="video-head"><h1>Hilfe zur Webseite</h1><p class="lead">So findest und nutzt du die Faktenchecks.</p></header><nav id="portal-help-links" aria-label="Hilfethemen"></nav><div id="portal-help-sections" class="prose-plain"></div><p><a href="#/methodik">Ausführliche Methodik ansehen</a></p></div>', '');
    document.title = 'Hilfe zur Webseite – ' + document.querySelector('meta[property="og:site_name"]').content;
    const sections = $('portal-help-sections');
    if (!topics) { sections.append(heading('p', 'Die Hilfetexte sind gerade nicht verfügbar. Versuche es nach dem Neuladen erneut.')); return; }
    const items = heading('ul');
    for (const key of Object.keys(labels)) {
      const section = helpSection(topics[key], 'h2'), item = heading('li'), link = heading('a', topics[key].title);
      link.href = '#/hilfe#' + key;
      item.append(link);
      items.append(item);
      section.id = 'hilfe-' + key;
      sections.append(section);
    }
    $('portal-help-links').append(items);
    if (Object.hasOwn(labels, anchor)) {
      const target = $('hilfe-' + anchor).querySelector('h2');
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView();
    } else window.scrollTo(0, 0);
  }
  window.FactPortalTools = Object.freeze({ helpPage });
})();
