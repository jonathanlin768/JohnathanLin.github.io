import * as params from '@params';

const input = document.getElementById('searchInput');
const status = document.getElementById('searchStatus');
const resultsList = document.getElementById('searchResults');
const config = params.fuseOpts;
const keys = ['title', 'permalink', 'summary', 'content'];
const options = config ? {
  isCaseSensitive: config.iscasesensitive ?? false,
  includeScore: config.includescore ?? false,
  includeMatches: config.includematches ?? false,
  minMatchCharLength: config.minmatchcharlength ?? 1,
  shouldSort: config.shouldsort ?? true,
  findAllMatches: config.findallmatches ?? false,
  keys: config.keys ?? keys,
  location: config.location ?? 0,
  threshold: config.threshold ?? 0.4,
  distance: config.distance ?? 100,
  ignoreLocation: config.ignorelocation ?? true,
} : { distance: 100, threshold: 0.4, ignoreLocation: true, keys };

let fuse;
let indexUnavailable = false;

function renderResult({ item: { title, permalink } }) {
  const result = document.createElement('li');
  result.className = 'post-entry';

  const heading = document.createElement('header');
  heading.className = 'entry-header';
  heading.textContent = `${title}\u00a0»`;

  const link = document.createElement('a');
  link.href = permalink;
  link.setAttribute('aria-label', title);
  result.append(heading, link);
  return result;
}

function updateResults() {
  const query = input.value.trim();
  let results = [];
  let message = '';

  if (query && fuse) {
    results = fuse.search(query, { limit: config?.limit });
    if (results.length === 0) message = status.dataset.noResults;
  } else if (query) {
    message = indexUnavailable ? status.dataset.unavailable : status.dataset.loading;
  }

  resultsList.replaceChildren(...results.map(renderResult));
  if (status.textContent !== message) status.textContent = message;
}

async function loadIndex() {
  try {
    const response = await fetch('../index.json');
    if (!response.ok) throw new Error('Search index request failed');

    const entries = await response.json();
    if (!Array.isArray(entries)) throw new Error('Invalid search index');

    fuse = new Fuse(entries, options);
  } catch {
    indexUnavailable = true;
  }
  updateResults();
}

input.addEventListener('input', (event) => {
  if (!event.isComposing) updateResults();
});
input.addEventListener('compositionend', updateResults);
input.addEventListener('search', updateResults);

document.addEventListener('keydown', (event) => {
  if (event.isComposing) return;

  if (event.key === 'Escape') {
    input.value = '';
    updateResults();
    input.focus();
    return;
  }

  const focused = document.activeElement;
  const row = resultsList.contains(focused) ? focused.closest('li') : null;
  if (!resultsList.firstElementChild || (!row && focused !== input)) return;

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    const next = row ? row.nextElementSibling : resultsList.firstElementChild;
    next?.querySelector('a').focus();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    if (!row) return;
    const previous = row.previousElementSibling;
    (previous ? previous.querySelector('a') : input).focus();
  } else if (event.key === 'ArrowRight' && row) {
    focused.click();
  }
});

loadIndex();
