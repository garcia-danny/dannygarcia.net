// Loads Giscus comments (https://giscus.app) into #giscus-comments and keeps
// their light/dark theme in sync with the site's theme toggle.
// Settings come from SITE.comments in src/consts.ts (via src/components/Comments.astro).
(() => {
  const container = document.getElementById("giscus-comments");
  if (!container || container.dataset.loaded) return;
  container.dataset.loaded = "true";

  const currentTheme = () =>
    document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

  const script = document.createElement("script");
  script.src = "https://giscus.app/client.js";
  script.async = true;
  script.crossOrigin = "anonymous";
  const settings = {
    repo: container.dataset.repo,
    repoId: container.dataset.repoId,
    category: container.dataset.category,
    categoryId: container.dataset.categoryId,
    mapping: "pathname",
    strict: "1",
    reactionsEnabled: "1",
    emitMetadata: "0",
    inputPosition: "top",
    theme: currentTheme(),
    lang: "en",
    loading: "lazy",
  };
  for (const [key, value] of Object.entries(settings)) {
    script.setAttribute(`data-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`, value);
  }
  container.appendChild(script);

  // When the visitor switches light/dark mode, tell the Giscus frame
  // (set up once, even though this script re-runs on every post page).
  if (window.giscusThemeSync) return;
  window.giscusThemeSync = true;
  new MutationObserver(() => {
    const frame = document.querySelector("iframe.giscus-frame");
    frame?.contentWindow?.postMessage(
      { giscus: { setConfig: { theme: currentTheme() } } },
      "https://giscus.app"
    );
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
