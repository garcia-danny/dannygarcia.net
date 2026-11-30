// Queue Plausible events until its script (loaded async in Layout.astro) is ready.
window.plausible =
  window.plausible ||
  ((...args) => {
    window.plausible.q = window.plausible.q || [];
    window.plausible.q.push(args);
  });
window.plausible.init =
  window.plausible.init ||
  ((options) => {
    window.plausible.o = options || {};
  });
window.plausible.init();
