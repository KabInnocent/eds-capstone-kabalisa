import { toCamelCase } from './aem.js';

const SUPPORTED_LANGUAGES = ['en', 'it'];
const cache = {};

/**
 * Gets the language of the current page from the first part of its path.
 * @returns {string} The language code, `en` when the path has none
 */
export function getLanguage() {
  const first = window.location.pathname.split('/')[1];
  return SUPPORTED_LANGUAGES.includes(first) ? first : 'en';
}

/**
 * Fetches the interface texts of a language from `/<lang>/placeholders.json`.
 * Keys are camelCased: `all-locations` becomes `allLocations`.
 * Always resolves; when the sheet is missing the result is empty and callers use defaults.
 * @param {string} [lang] The language code, defaults to the page language
 * @returns {Promise<Object<string, string>>} The placeholders
 */
export function fetchPlaceholders(lang = getLanguage()) {
  if (!cache[lang]) {
    cache[lang] = (async () => {
      const placeholders = {};
      try {
        const resp = await fetch(`/${lang}/placeholders.json`);
        if (resp.ok) {
          const json = await resp.json();
          (json.data || []).forEach((row) => {
            const key = row.Key ?? row.key;
            const text = row.Text ?? row.text;
            if (key && text) placeholders[toCamelCase(key)] = text;
          });
        }
      } catch (e) {
        // no placeholders: the block falls back to its default texts
      }
      return placeholders;
    })();
  }
  return cache[lang];
}
