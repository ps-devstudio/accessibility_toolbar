(() => {
  'use strict';

  const root = document.querySelector('[data-accessibility-toolbar]');
  if (!root) return;

  const config = root.dataset;
  const enabledFeatures = new Set((config.features || '').split(',').map((item) => item.trim()).filter(Boolean));
  const panel = root.querySelector('.at-panel');
  const launcher = root.querySelector('.at-launcher');
  const close = root.querySelector('.at-close');
  const guide = root.querySelector('.at-reading-guide');
  const buttons = new Map();
  const persisted = config.persistSettings === '1' && config.persistWithoutConsent === '1';
  let state = {};

  const css = {
    '--at-radius': config.radius || '4px', '--at-height': config.desktopHeight || '700px', '--at-mobile-height': config.mobileHeight || '90vh',
    '--at-z': config.toolbarZIndex || '2000', '--at-launcher-z': config.launcherZIndex || '1000', '--at-x': config.offsetX || '12px', '--at-y': config.offsetY || '12px',
    '--at-launcher-radius': config.launcherRadius || '30px', '--at-launcher-bg': config.launcherBackground || 'var(--at-brand-color, #505050)', '--at-launcher-fg': config.launcherForeground || '#fff',
    '--at-panel-bg': config.panelBackground || '#fff', '--at-title-bg': config.titleBackground || 'var(--at-brand-color, #505050)', '--at-title-fg': config.titleForeground || '#fff',
    '--at-close-bg': config.closeBackground || '#fff', '--at-close-fg': config.closeForeground || 'var(--at-brand-color, #505050)', '--at-button-bg': config.buttonBackground || '#f2f4f7',
    '--at-button-fg': config.buttonForeground || 'var(--at-brand-color, #505050)', '--at-button-icon': config.buttonIconColor || 'var(--at-brand-color, #505050)',
    '--at-report-bg': config.reportBackground || '#ededed', '--at-report-fg': config.reportForeground || '#242424', '--at-report-icon': config.reportIconColor || '#242424',
  };
  Object.entries(css).forEach(([name, value]) => root.style.setProperty(name, value));

  root.querySelectorAll('[data-feature]').forEach((control) => {
    const feature = control.dataset.feature;
    if (!enabledFeatures.has(feature)) { control.hidden = true; return; }
    if (control.tagName === 'BUTTON') buttons.set(feature, control);
  });

  if (persisted) {
    try { state = JSON.parse(localStorage.getItem('accessibility-toolbar') || '{}') || {}; } catch (_) { state = {}; }
  }

  const open = (show) => {
    panel.hidden = !show;
    launcher.setAttribute('aria-expanded', String(show));
    if (show) close.focus(); else launcher.focus();
  };
  launcher.addEventListener('click', () => open(panel.hidden));
  close.addEventListener('click', () => open(false));
  // Close when tapping/clicking outside the panel (the panel can cover the launcher on small screens).
  document.addEventListener('pointerdown', (event) => {
    if (panel.hidden || panel.contains(event.target) || launcher.contains(event.target)) return;
    panel.hidden = true;
    launcher.setAttribute('aria-expanded', 'false');
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { open(false); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...panel.querySelectorAll('button:not([disabled]):not([hidden]), a[href]:not([hidden])')];
    if (!focusable.length) return;
    if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable.at(-1).focus(); }
    else if (!event.shiftKey && document.activeElement === focusable.at(-1)) { event.preventDefault(); focusable[0].focus(); }
  });

  function apply(feature, active) {
    const html = document.documentElement;
    const classNames = {
      underlineLinks: 'at-underline-links', readableFont: 'at-readable-font', stopAnimations: 'at-stop-animations', largeCursor: 'at-large-cursor',
      highlightHeadings: 'at-highlight-headings', hideImages: 'at-hide-images',
    };
    const pageEffectClasses = {
      invert: 'at-page-invert', monochrome: 'at-page-monochrome', lowSaturation: 'at-page-low-saturation', highSaturation: 'at-page-high-saturation',
    };
    if (feature === 'textSize') html.style.setProperty('--at-text-scale', active ? '1.2' : '1');
    if (feature === 'readingGuide') guide.hidden = !active;
    if (feature === 'contrast') document.body.classList.toggle('at-high-contrast', active);
    if (pageEffectClasses[feature]) {
      applyPageEffect(pageEffectClasses[feature], active);
    }
    if (classNames[feature]) html.classList.toggle(classNames[feature], active);

    if (feature === 'contrast' && active) {
      (config.contrastExcludeClasses || '').split(',').map((name) => name.trim()).filter(Boolean).forEach((name) => {
        document.querySelectorAll(`.${CSS.escape(name)}`).forEach((node) => node.classList.add('at-contrast-excluded'));
      });
    } else if (feature === 'contrast') {
      document.querySelectorAll('.at-contrast-excluded').forEach((node) => node.classList.remove('at-contrast-excluded'));
    }

    state[feature] = active;
    buttons.get(feature)?.setAttribute('aria-pressed', String(active));
    if (persisted) { try { localStorage.setItem('accessibility-toolbar', JSON.stringify(state)); } catch (_) { /* Storage can be unavailable. */ } }
  }

  buttons.forEach((button, feature) => button.addEventListener('click', () => {
    if (feature === 'reset') {
      Object.keys(state).forEach((key) => apply(key, false));
      state = {};
      htmlReset();
      if (persisted) { try { localStorage.removeItem('accessibility-toolbar'); } catch (_) { /* Storage can be unavailable. */ } }
      return;
    }
    if (['contrast', 'invert', 'monochrome', 'lowSaturation', 'highSaturation'].includes(feature)) {
      ['contrast', 'invert', 'monochrome', 'lowSaturation', 'highSaturation'].forEach((other) => { if (other !== feature && state[other]) apply(other, false); });
    }
    apply(feature, !state[feature]);
  }));

  function htmlReset() {
    document.documentElement.style.removeProperty('--at-text-scale');
    document.documentElement.classList.forEach((name) => { if (name.startsWith('at-')) document.documentElement.classList.remove(name); });
    document.body.classList.remove('at-high-contrast');
    document.querySelectorAll('.at-page-invert, .at-page-monochrome, .at-page-low-saturation, .at-page-high-saturation').forEach((element) => {
      element.classList.remove('at-page-invert', 'at-page-monochrome', 'at-page-low-saturation', 'at-page-high-saturation');
    });
    document.querySelectorAll('.at-contrast-excluded').forEach((node) => node.classList.remove('at-contrast-excluded'));
    guide.hidden = true;
  }

  function applyPageEffect(effectClass, active) {
    if (!active) {
      document.querySelectorAll(`.${effectClass}`).forEach((element) => element.classList.remove(effectClass));
      return;
    }

    // Filters can create containing blocks and shift site headers. Protect
    // positioned elements, header/navigation regions, and their wrappers while
    // filtering other page branches. The toolbar itself is always excluded.
    const protectedAncestors = new Set();
    const filterExcluded = new Set();
    const headerRegions = new Set(document.body.querySelectorAll('header, nav, [role="banner"], #main-navbar, .navbar, .fixed-top, .sticky-top'));
    document.body.querySelectorAll('*').forEach((element) => {
      if (element === root) return;
      const position = window.getComputedStyle(element).position;
      if (position !== 'fixed' && position !== 'sticky') return;
      filterExcluded.add(element);
      let ancestor = element;
      while (ancestor && ancestor !== document.body) {
        protectedAncestors.add(ancestor);
        ancestor = ancestor.parentElement;
      }
    });
    document.body.querySelectorAll('[data-accessibility-filter-exclude]').forEach((element) => {
      if (element === root || root.contains(element)) return;
      filterExcluded.add(element);
      let ancestor = element;
      while (ancestor && ancestor !== document.body) {
        protectedAncestors.add(ancestor);
        ancestor = ancestor.parentElement;
      }
    });

    const visit = (element) => {
      if (element === root) return;
      if (headerRegions.has(element)) {
        applyToSafeHeaderDescendants(element);
        return;
      }
      if (filterExcluded.has(element)) return;
      if (protectedAncestors.has(element)) {
        [...element.children].forEach(visit);
        return;
      }
      element.classList.add(effectClass);
    };
    [...document.body.children].forEach(visit);

    function applyToSafeHeaderDescendants(header) {
      const applySafely = (element) => {
        if (element === root || filterExcluded.has(element)) return;
        const position = window.getComputedStyle(element).position;
        const hasPositionedDescendant = [...element.querySelectorAll('*')].some((descendant) => {
          const descendantPosition = window.getComputedStyle(descendant).position;
          return descendantPosition === 'fixed' || descendantPosition === 'sticky' || descendantPosition === 'absolute';
        });
        if (position === 'fixed' || position === 'sticky' || position === 'absolute' || hasPositionedDescendant) {
          [...element.children].forEach(applySafely);
          return;
        }
        element.classList.add(effectClass);
      };
      [...header.children].forEach(applySafely);
    }
  }

  Object.entries(state).forEach(([feature, active]) => { if (active && buttons.has(feature)) apply(feature, true); });
  if (config.initiallyOpen === '1') open(true);
  document.addEventListener('pointermove', (event) => { if (!guide.hidden) guide.style.top = `${event.clientY}px`; }, { passive: true });
})();
