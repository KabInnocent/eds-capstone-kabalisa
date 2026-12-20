import { fetchPlaceholders } from '../../scripts/placeholders.js';

const DEFAULT_TEXTS = {
  locationLabel: 'Location',
  allLocations: 'All locations',
  noJobs: 'No open positions for this location.',
};

let instance = 0;

/**
 * Turns an authored link or path into a path on this site.
 * Only the path is kept, so data is never read from another origin.
 * @param {string} value A path or URL
 * @returns {string|null} The local path, or null when there is none
 */
function toLocalPath(value) {
  if (!value) return null;
  try {
    return new URL(value, window.location.href).pathname;
  } catch (e) {
    return null;
  }
}

/**
 * Reads a column by name, ignoring the case of the column header.
 * @param {object} row A row of the sheet
 * @param {string} name The column name
 * @returns {string} The trimmed value, empty when the column is missing
 */
function readColumn(row, name) {
  const key = Object.keys(row).find((k) => k.toLowerCase() === name);
  return key && row[key] !== undefined && row[key] !== null ? String(row[key]).trim() : '';
}

/**
 * Loads the jobs from the sheet. Rows without a role are skipped.
 * @param {string} path The path of the sheet
 * @returns {Promise<Array<object>>} The jobs
 */
async function loadJobs(path) {
  const resp = await fetch(path.endsWith('.json') ? path : `${path}.json`);
  if (!resp.ok) throw new Error(`Jobs sheet not available (${resp.status})`);
  const json = await resp.json();
  return (json.data || [])
    .map((row) => ({
      role: readColumn(row, 'role'),
      location: readColumn(row, 'location'),
      team: readColumn(row, 'team'),
      link: toLocalPath(readColumn(row, 'link')),
    }))
    .filter((job) => job.role);
}

/**
 * Builds the list item of one job.
 * @param {object} job The job
 * @returns {HTMLLIElement} The list item
 */
function buildJob(job) {
  const li = document.createElement('li');
  const heading = document.createElement('h3');
  if (job.link) {
    const a = document.createElement('a');
    a.href = job.link;
    a.textContent = job.role;
    heading.append(a);
  } else {
    heading.textContent = job.role;
  }
  li.append(heading);

  const labels = document.createElement('p');
  labels.className = 'jobs-labels';
  [job.location, job.team].filter(Boolean).forEach((text) => {
    const span = document.createElement('span');
    span.textContent = text;
    labels.append(span);
  });
  if (labels.children.length) li.append(labels);
  return li;
}

/**
 * Decorates the jobs block: a location filter and the list of open positions.
 * @param {Element} block The jobs block element
 */
export default async function decorate(block) {
  const link = block.querySelector('a');
  const path = toLocalPath(link ? link.getAttribute('href') : block.textContent.trim());
  block.textContent = '';
  if (!path) return;

  const texts = { ...DEFAULT_TEXTS, ...(await fetchPlaceholders()) };

  const message = document.createElement('p');
  message.className = 'jobs-message';
  message.setAttribute('role', 'status');

  let jobs = [];
  try {
    jobs = await loadJobs(path);
  } catch (e) {
    // a missing or broken sheet is shown like an empty one
  }

  if (!jobs.length) {
    message.textContent = texts.noJobs;
    block.append(message);
    return;
  }

  const list = document.createElement('ul');
  list.className = 'jobs-list';

  const render = (location) => {
    const shown = jobs.filter((job) => !location || job.location === location);
    list.replaceChildren(...shown.map(buildJob));
    message.textContent = shown.length ? '' : texts.noJobs;
  };

  const locations = [...new Set(jobs.map((job) => job.location).filter(Boolean))];
  if (locations.length > 1) {
    instance += 1;
    const id = `jobs-location-${instance}`;
    const filter = document.createElement('div');
    filter.className = 'jobs-filter';

    const label = document.createElement('label');
    label.htmlFor = id;
    label.textContent = texts.locationLabel;

    const select = document.createElement('select');
    select.id = id;
    select.append(new Option(texts.allLocations, ''));
    locations.forEach((location) => select.append(new Option(location, location)));
    select.addEventListener('change', () => render(select.value));

    filter.append(label, select);
    block.append(filter);
  }

  block.append(list, message);
  render('');
}
