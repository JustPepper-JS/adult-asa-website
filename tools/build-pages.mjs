// Builds every public page from the data files.
//   node tools/build-pages.mjs          writes the pages
//   node tools/build-pages.mjs --check  fails when a committed page is out of date
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { INACTIVITY_RULE } from '../data/content.mjs';
import { DISCORD, ORIGIN, layout, pageTop } from './site/layout.mjs';
import { fillFaq, modFacts } from './site/facts.mjs';
import { playPages } from './site/pages-play.mjs';
import { guidePages } from './site/pages-guides.mjs';
import { peoplePages } from './site/pages-people.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const ROUTES_START = '// BEGIN GENERATED PAGES: run `npm run build` to change this block.';
const ROUTES_END = '// END GENERATED PAGES';

export const loadData = () => ({ data: JSON.parse(read('data/site.json')), faq: JSON.parse(read('data/faq.json')) });

/** The inactive-base rule sits with the other rules about logging off. */
function withInactivityRule(rules) {
  const last = rules.findLastIndex((rule) => rule.section === INACTIVITY_RULE.section);
  return rules.toSpliced(last + 1, 0, INACTIVITY_RULE);
}

export function buildPages({ data, faq }) {
  const site = { data, faq, answers: fillFaq(faq, data), mods: modFacts(data), rules: withInactivityRule(data.rules) };
  return [...playPages(site), ...guidePages(site), ...peoplePages(site)];
}

// Not a route of its own: the Worker sends it, with status 404, to anyone who opens an unknown address.
const NOT_FOUND = { path: '/', file: '404.html', section: '', name: 'not-found', index: false, title: 'Page not found | Adult ASA', description: 'That page isn’t here.',
  body: pageTop('That page isn’t here', 'It may have moved when we rebuilt the site.', `<div class="row"><a class="btn go" href="/">Go to the home page</a><a class="btn" href="/servers">Find a map</a><a class="btn" href="${DISCORD}">Ask in Discord · 18+</a></div>`) };

const sitemap = (pages) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `<url><loc>${ORIGIN}${page.path}</loc></url>`).join('\n')}
</urlset>
`;

/** The Worker serves only what this list names. */
function routes(pages) {
  return `${ROUTES_START}
const PAGES = new Map([
${pages.map((page) => `  ['${page.path}', '/${page.file}'],`).join('\n')}
]);
${ROUTES_END}`;
}

/** Every generated file and its contents, without writing anything. */
export function render(source = loadData(), worker = read('_worker.js')) {
  const pages = buildPages(source);
  const start = worker.indexOf(ROUTES_START), end = worker.indexOf(ROUTES_END);
  if (start < 0 || end < start) throw Error('The Worker has no generated page block');
  return new Map([
    ...[...pages, NOT_FOUND].map((page) => [page.file, layout(page, source.data)]),
    ['sitemap.xml', sitemap(pages)],
    ['_worker.js', worker.slice(0, start) + routes(pages) + worker.slice(end + ROUTES_END.length)],
  ]);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const files = render();
  const stale = [...files].filter(([file, text]) => !fs.existsSync(path.join(ROOT, file)) || read(file) !== text).map(([file]) => file);
  if (process.argv.includes('--check')) {
    if (stale.length) throw Error(`Out of date, run npm run build: ${stale.join(', ')}`);
    console.log(`${files.size} generated files are up to date`);
  } else {
    for (const file of stale) {
      fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
      fs.writeFileSync(path.join(ROOT, file), files.get(file));
    }
    console.log(`Built ${files.size} files, ${stale.length} changed`);
  }
}
