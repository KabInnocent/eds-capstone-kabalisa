import { getLanguage } from '../../scripts/placeholders.js';

const DEFAULT_COUNT = 3;
const MAX_COUNT = 12;

/**
 * Reads how many pages to show from the block. A missing or invalid number means the default.
 * @param {Element} block The block element
 * @returns {number} The number of pages
 */
function getCount(block) {
  const number = Number.parseInt(block.textContent.trim(), 10);
  return Number.isInteger(number) && number > 0 ? Math.min(number, MAX_COUNT) : DEFAULT_COUNT;
}

const withoutTrailingSlash = (path) => path.replace(/\/+$/, '');

/**
 * Decorates the latest-pages block: the newest pages of the current language.
 * @param {Element} block The latest-pages block element
 */
export default async function decorate(block) {
  const count = getCount(block);
  block.textContent = '';

  const lang = getLanguage();
  const home = `/${lang}`;
  const current = withoutTrailingSlash(window.location.pathname);

  let rows = [];
  try {
    const resp = await fetch(`${home}/query-index.json`);
    if (!resp.ok) return;
    rows = (await resp.json()).data || [];
  } catch (e) {
    // no index yet: show nothing
    return;
  }

  const pages = rows
    .filter((row) => {
      const path = withoutTrailingSlash(row.path || '');
      return path.startsWith(`${home}/`)
        && path !== current
        && !path.includes('/fragments/')
        && !String(row.robots || '').includes('noindex')
        && row.title;
    })
    .sort((a, b) => Number(b.lastModified || 0) - Number(a.lastModified || 0))
    .slice(0, count);

  if (!pages.length) return;

  const ul = document.createElement('ul');
  pages.forEach((page) => {
    const li = document.createElement('li');
    const heading = document.createElement('h3');
    const a = document.createElement('a');
    a.href = withoutTrailingSlash(page.path);
    a.textContent = page.title;
    heading.append(a);
    li.append(heading);
    if (page.description) {
      const p = document.createElement('p');
      p.textContent = page.description;
      li.append(p);
    }
    ul.append(li);
  });
  block.append(ul);
}
