const contentsPanel = document.querySelector(".toc-panel");
const narrowLayout = matchMedia("(max-width: 720px)");
const languageLink = document.querySelector("[data-switch]");
const contentsEntries = Array.from(contentsPanel.querySelectorAll("a"), link => ({
  link,
  chapter: link.closest(".toc-entry").querySelector(".toc-link"),
}));
let activeEntry;

function showCurrentEntry(entry) {
  if (entry === activeEntry) return;
  activeEntry?.link.removeAttribute("aria-current");
  activeEntry?.chapter.classList.remove("is-current-chapter");
  entry.link.setAttribute("aria-current", "location");
  entry.chapter.classList.add("is-current-chapter");
  activeEntry = entry;
}

function syncContentsToHash() {
  languageLink.hash = location.hash;

  if (location.hash === "#contents") contentsPanel.open = true;
  const match = contentsEntries.find(entry => entry.link.hash === location.hash);
  if (!match) return;
  showCurrentEntry(match);
  const branch = match.link.closest(".toc-subsections");
  if (branch) branch.open = true;
}

function syncContentsLayout() {
  contentsPanel.open = !narrowLayout.matches;
}

contentsPanel.addEventListener("click", event => {
  if (narrowLayout.matches && event.target.closest("a") &&
      !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    contentsPanel.open = false;
  }
});
narrowLayout.addEventListener("change", syncContentsLayout);
window.addEventListener("hashchange", syncContentsToHash);
syncContentsLayout();
syncContentsToHash();
