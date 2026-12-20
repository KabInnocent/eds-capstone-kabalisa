import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * A cell is the image cell when it holds a picture and no text.
 * @param {Element} cell The cell element
 * @returns {boolean} true if the cell only contains a picture
 */
function isImageCell(cell) {
  return !!cell.querySelector('picture') && cell.textContent.trim() === '';
}

/**
 * Marks a paragraph that only holds bold text as the eyebrow label.
 * @param {Element} body The text cell
 */
function decorateEyebrow(body) {
  const first = body.querySelector(':scope > p');
  if (!first || first.children.length !== 1) return;
  const strong = first.firstElementChild;
  if (strong.tagName === 'STRONG' && strong.textContent.trim() === first.textContent.trim()) {
    first.className = 'teaser-eyebrow';
  }
}

/**
 * Decorates the teaser block: one card per row (image cell + text cell).
 * @param {Element} block The teaser block element
 */
export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const imageCell = cells.find(isImageCell);
    const body = cells.find((cell) => cell !== imageCell && cell.textContent.trim() !== '');
    // authors may leave a row half empty: skip it when there is nothing to show
    if (!imageCell && !body) return;

    const li = document.createElement('li');

    if (imageCell) {
      imageCell.className = 'teaser-image';
      const img = imageCell.querySelector('img');
      if (img) {
        imageCell.querySelector('picture').replaceWith(
          createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]),
        );
      }
      li.append(imageCell);
    }

    if (body) {
      body.className = 'teaser-body';
      decorateEyebrow(body);
      // a link inside the card makes the whole card clickable
      if (body.querySelector('a[href]')) li.classList.add('teaser-linked');
      li.append(body);
    }

    ul.append(li);
  });

  block.replaceChildren(ul);
}
