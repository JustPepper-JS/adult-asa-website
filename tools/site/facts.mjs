// Everything the pages say about rates, limits and maps, worked out once from the data files.
import { esc, inline } from './layout.mjs';

const amount = new Intl.NumberFormat('en-US');
export const count = (value) => amount.format(value);
export const times = (value) => `${amount.format(value)}×`;
export const listOf = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

/** Values an FAQ answer may use as {name}. */
export function answerValues(data) {
  const token = data.recipes.find((recipe) => recipe.key === 'dinocolortoken');
  return {
    ...Object.fromEntries(['xp', 'harvest', 'taming', 'mating', 'hatching', 'maturation', 'crops'].map((name) => [name, times(data.rates[name])])),
    difficulty: count(data.rates.difficulty), shinyMax: count(data.rates.shinyMax),
    mapCount: count(data.maps.length), mapNames: listOf(data.maps.map((map) => map.name)),
    colorTokenRubies: count(token.ingredients.find((row) => row.item === 'Simple Ruby').quantity),
    rubyAmount: count(data.rubies.amount), rubyMinutes: count(data.rubies.intervalMinutes), creatureCap: count(data.offlineCreatureCap),
  };
}

export function fillFaq(faq, data) {
  const values = answerValues(data);
  const fill = (text) => text.replace(/\{(\w+)\}/g, (_, name) => {
    if (!(name in values)) throw Error(`Unknown FAQ value {${name}}`);
    return values[name];
  });
  const block = (part) => {
    const [[kind, value]] = Object.entries(part);
    if (kind === 'code') return part;
    if (kind === 'p') return { p: fill(value) };
    if (kind === 'table') return { table: value.map((row) => row.map(fill)) };
    return { [kind]: value.map(fill) };
  };
  return faq.sections.map((section) => ({ ...section, items: section.items.map((item) => ({ ...item, answer: item.answer.map(block) })) }));
}

/** One FAQ answer as HTML. */
export function answerHtml(answer) {
  return answer.map((part) => {
    if (part.p) return `<p>${inline(part.p)}</p>`;
    if (part.steps) return `<ol>${part.steps.map((row) => `<li>${inline(row)}</li>`).join('')}</ol>`;
    if (part.list) return `<ul>${part.list.map((row) => `<li>${inline(row)}</li>`).join('')}</ul>`;
    if (part.code) return `<div class="line"><code>${esc(part.code)}</code><button class="btn" type="button" data-copy="${esc(part.code)}"><span data-copy-label aria-live="polite">Copy</span></button></div>`;
    const [head, ...rows] = part.table;
    return `<table class="t"><thead><tr>${head.map((cell) => `<th scope="col">${inline(cell)}</th>`).join('')}</tr></thead><tbody>${rows.map(([first, ...rest]) =>
      `<tr><th scope="row">${inline(first)}</th>${rest.map((cell) => `<td>${inline(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }).join('\n');
}

export function modFacts(data) {
  const rows = data.mods.map((mod) => ({ ...mod, maps: data.maps.filter((map) => map.mods.includes(mod.id)) }));
  // rows are the mods running now. A paused mod keeps its page but is on no map and in no count.
  return { rows: rows.filter((mod) => !mod.paused), paused: rows.filter((mod) => mod.paused), byId: new Map(rows.map((mod) => [mod.id, mod])) };
}
/** "On all 12 maps", "On 9 of 12 maps", "Only on Valguero". */
export function where(mod, data) {
  if (mod.paused) return 'Temporarily off every map';
  if (mod.maps.length === data.maps.length) return `On all ${data.maps.length} maps`;
  if (mod.maps.length === 1) return `Only on ${mod.maps[0].name}`;
  return `On ${mod.maps.length} of ${data.maps.length} maps`;
}
/** The date the mod lists were last changed or checked, such as "December 28, 2026". */
export const reviewed = (data) => new Date(`${data.reviewedOn}T12:00:00Z`).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
export const cleanTitle = (title) => title.replace(/\s*\[UPDATE NOV 2024\]/, '').replace(/\s*\|\s*Gaia Studios$/, '');
