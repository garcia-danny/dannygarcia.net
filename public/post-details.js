// Post page behaviour: reading progress bar, heading links, code copy buttons,
// back-to-top, YouTube embeds and keyboard navigation.
// Loaded by src/layouts/PostDetails.astro (kept as a file so the site's
// Content-Security-Policy doesn't need 'unsafe-inline').
/** Create a progress indicator
 *  at the top */
function createProgressBar() {
  // Create the main container div
  const progressContainer = document.createElement("div");
  progressContainer.className = "progress-container fixed top-0 z-10 h-1 w-full bg-background";

  // Create the progress bar div
  const progressBar = document.createElement("div");
  progressBar.className = "progress-bar h-1 w-0 bg-accent";
  progressBar.id = "myBar";

  // Append the progress bar to the progress container
  progressContainer.appendChild(progressBar);

  // Append the progress container to the document body or any other desired parent element
  document.body.appendChild(progressContainer);
}
createProgressBar();

/** Update the progress bar
 *  when user scrolls */
function updateScrollProgress() {
  document.addEventListener("scroll", () => {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    if (document) {
      const myBar = document.getElementById("myBar");
      if (myBar) {
        myBar.style.width = scrolled + "%";
      }
    }
  });
}
updateScrollProgress();

/** Attaches links to headings in the document,
 *  allowing sharing of sections easily */
function addHeadingLinks() {
  // Only headings inside the post itself (not related posts or comments)
  const headings = Array.from(
    document.querySelectorAll(
      "#article h2[id], #article h3[id], #article h4[id], #article h5[id], #article h6[id]"
    )
  );
  for (const heading of headings) {
    heading.classList.add("group");
    const link = document.createElement("a");
    link.className = "heading-link ml-2 opacity-0 group-hover:opacity-100 focus:opacity-100";
    link.href = "#" + heading.id;

    const span = document.createElement("span");
    span.ariaHidden = "true";
    span.innerText = "#";
    link.appendChild(span);
    heading.appendChild(link);
  }
}
addHeadingLinks();

/** Attaches copy buttons to code blocks in the document,
 * allowing users to copy code easily. */
function attachCopyButtons() {
  const copyButtonLabel = "Copy";
  const codeBlocks = Array.from(document.querySelectorAll("pre"));

  for (const codeBlock of codeBlocks) {
    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";

    const copyButton = document.createElement("button");
    copyButton.className =
      "copy-code absolute right-3 -top-3 rounded bg-muted px-2 py-1 text-xs leading-4 text-foreground font-medium";
    copyButton.innerHTML = copyButtonLabel;
    codeBlock.setAttribute("tabindex", "0");
    codeBlock.appendChild(copyButton);

    // wrap codebock with relative parent element
    codeBlock?.parentNode?.insertBefore(wrapper, codeBlock);
    wrapper.appendChild(codeBlock);

    copyButton.addEventListener("click", async () => {
      await copyCode(codeBlock, copyButton);
    });
  }

  async function copyCode(block, button) {
    const code = block.querySelector("code");
    const text = code?.innerText;

    await navigator.clipboard.writeText(text ?? "");

    // visual feedback that task is completed
    button.innerText = "Copied";

    setTimeout(() => {
      button.innerText = copyButtonLabel;
    }, 700);
  }
}
attachCopyButtons();

/** Scrolls the document to the top when
 * the "Back to Top" button is clicked. */
function backToTop() {
  document.querySelector("#back-to-top")?.addEventListener("click", () => {
    document.body.scrollTop = 0; // For Safari
    document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
  });
}
backToTop();

/* Go to page start after page swap */
document.addEventListener("astro:after-swap", () =>
  window.scrollTo({ left: 0, top: 0, behavior: "instant" })
);

/** Add lazy loading to all images in the article */
function addLazyLoading() {
  const article = document.querySelector("#article");
  if (!article) return;

  const images = article.querySelectorAll("img:not([loading])");
  images.forEach((img) => {
    img.setAttribute("loading", "lazy");
  });
}
addLazyLoading();

/** Keyboard navigation for posts */
function setupKeyboardNavigation() {
  const navContainer = document.querySelector("[data-prev-url]");
  if (!navContainer) return;

  const prevUrl = navContainer.getAttribute("data-prev-url");
  const nextUrl = navContainer.getAttribute("data-next-url");

  document.addEventListener("keydown", (e) => {
    // Ignore if user is typing in an input, textarea, or contenteditable
    if (e.target.matches('input, textarea, [contenteditable="true"]')) return;

    // J key for next post
    if (e.key === "j" && nextUrl) {
      window.location.href = nextUrl;
    }
    // K key for previous post
    else if (e.key === "k" && prevUrl) {
      window.location.href = prevUrl;
    }
  });
}
setupKeyboardNavigation();

/** Process YouTube and Twitter embeds */
function processEmbeds() {
  const article = document.querySelector("#article");
  if (!article) return;

  // Look for YouTube embeds
  const youtubeEmbedRegex = /\{% youtube (https:\/\/[^\s]+|[a-zA-Z0-9_-]+) %\}/g;

  let foundYoutubeEmbeds = false;

  // Helper to extract a YouTube video ID from various URL formats
  const extractYouTubeId = (input) => {
    let videoId = input;
    try {
      if (videoId.includes("youtube.com/watch")) {
        const url = new URL(videoId);
        videoId = url.searchParams.get("v") || "";
      } else if (videoId.includes("youtu.be/")) {
        videoId = videoId.split("youtu.be/")[1]?.split("?")[0] || "";
      } else if (videoId.includes("youtube.com/embed/")) {
        videoId = videoId.split("youtube.com/embed/")[1]?.split("?")[0] || "";
      }
    } catch (_) {
      // If URL parsing fails, fall back to the raw input
    }
    return videoId;
  };

  // 1) Pre-pass: replace whole-paragraph shortcodes (most common case)
  const pNodes = article.querySelectorAll("p");
  pNodes.forEach((p) => {
    const text = (p.textContent || "").trim();
    const ytMatch = text.match(/\{% youtube (https:\/\/[^\s]+|[a-zA-Z0-9_-]+) %\}/);

    if (ytMatch?.[1]) {
      foundYoutubeEmbeds = true;
      const videoId = extractYouTubeId(ytMatch[1]);
      const container = document.createElement("div");
      container.className = "youtube-embed-container";
      container.innerHTML = `
          <iframe
            width="560"
            height="315"
            src="https://www.youtube.com/embed/${videoId}"
            title="YouTube video player"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        `;
      p.replaceWith(container);
    }
  });

  // 2) Fallback: process any remaining text nodes that still contain shortcodes
  const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, null, false);

  const textNodes = [];
  let node = walker.nextNode();
  while (node) {
    textNodes.push(node);
    node = walker.nextNode();
  }

  textNodes.forEach((textNode) => {
    let content = textNode.textContent;
    let hasChanges = false;

    // Process YouTube embeds
    content = content.replace(youtubeEmbedRegex, (_match, videoId) => {
      foundYoutubeEmbeds = true;
      hasChanges = true;
      videoId = extractYouTubeId(videoId);

      return `<div class="youtube-embed-container">
            <iframe
              width="560"
              height="315"
              src="https://www.youtube.com/embed/${videoId}"
              title="YouTube video player"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>`;
    });

    if (hasChanges) {
      // Replace the text node with HTML content
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = content;

      // Replace the text node with the new HTML elements
      const parent = textNode.parentNode;
      while (tempDiv.firstChild) {
        parent.insertBefore(tempDiv.firstChild, textNode);
      }
      parent.removeChild(textNode);
    }
  });
}

// Run the embed processing
processEmbeds();

// Also run after astro navigation
document.addEventListener("astro:page-load", processEmbeds);
