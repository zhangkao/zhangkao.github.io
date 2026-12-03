const datasetBrowser = document.querySelector("[data-datasets]");
const tabs = Array.from(datasetBrowser.querySelectorAll(".dataset-tabs a"));
const panels = tabs.map(tab => document.querySelector(tab.hash));

function selectDataset(index, focus = false) {
  tabs.forEach((tab, position) => {
    const selected = position === index;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[position].hidden = !selected;
  });
  if (focus) tabs[index].focus();
}

datasetBrowser.querySelector(".dataset-tabs").setAttribute("role", "tablist");
tabs.forEach((tab, index) => {
  tab.setAttribute("role", "tab");
  tab.setAttribute("aria-controls", panels[index].id);
  panels[index].setAttribute("role", "tabpanel");
  panels[index].setAttribute("aria-labelledby", tab.id);
  panels[index].tabIndex = 0;
  tab.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (location.hash !== tab.hash) history.replaceState(null, "", location.pathname + location.search + tab.hash);
    selectDataset(index, true);
    syncContentsToHash();
  });
  tab.addEventListener("keydown", event => {
    const last = tabs.length - 1;
    const positions = { ArrowLeft: index === 0 ? last : index - 1, ArrowRight: index === last ? 0 : index + 1, Home: 0, End: last };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    tabs[positions[event.key]].click();
  });
});

function applyDeepLink() {
  const index = tabs.findIndex(tab => tab.hash === location.hash);
  if (index !== -1) selectDataset(index);
  else if (!tabs.some(tab => tab.getAttribute("aria-selected") === "true")) selectDataset(0);
}
applyDeepLink();
window.addEventListener("hashchange", applyDeepLink);

document.querySelector("[data-switch]").addEventListener("click", event => {
  const link = event.currentTarget;
  link.hash = location.hash;
});

const tocPanel = document.querySelector(".toc-panel");
const tocEntries = Array.from(document.querySelectorAll(".side a"), link => ({
  link,
  target: document.getElementById(link.hash.slice(1)),
  chapter: link.closest(".toc-entry"),
}));
const narrowLayout = matchMedia("(max-width: 720px)");
let currentEntry;
let scrollUpdatePending = false;

function markCurrent(entry, revealSubsections = false) {
  if (entry !== currentEntry) {
    currentEntry?.link.removeAttribute("aria-current");
    currentEntry?.chapter.querySelector(".toc-link").classList.remove("is-current-chapter");
    entry.link.setAttribute("aria-current", "location");
    entry.chapter.querySelector(".toc-link").classList.add("is-current-chapter");
    currentEntry = entry;
  }

  const subsectionList = entry.link.closest(".toc-subsections");
  if (revealSubsections && subsectionList) subsectionList.open = true;
}

function syncContentsToHash() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target) {
    updateContentsOnScroll();
    return;
  }

  const entry = tocEntries.find(item => item.target === target) ??
    tocEntries.findLast(item => item.target.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING) ??
    tocEntries[0];

  markCurrent(entry, true);
}

function updateContentsOnScroll() {
  scrollUpdatePending = false;
  const atBottom = window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const current = atBottom ? tocEntries.at(-1) :
    tocEntries.findLast(({ target }) => target.getBoundingClientRect().top <= 80) ?? tocEntries[0];

  markCurrent(current);
}

function syncContentsLayout() {
  tocPanel.open = !narrowLayout.matches;
}

tocPanel.addEventListener("click", event => {
  if (narrowLayout.matches && event.target.closest("a") && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    tocPanel.open = false;
  }
});
window.addEventListener("scroll", () => {
  if (!scrollUpdatePending) {
    scrollUpdatePending = true;
    requestAnimationFrame(updateContentsOnScroll);
  }
}, { passive: true });
window.addEventListener("hashchange", syncContentsToHash);
narrowLayout.addEventListener("change", syncContentsLayout);
syncContentsLayout();
syncContentsToHash();
