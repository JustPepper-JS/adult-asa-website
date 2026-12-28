// Rates, guides and the mod directory.
import { INGREDIENTS, MOD_CATEGORIES, MOD_SUMMARIES, RECIPES, RECIPE_GROUPS } from '../../data/content.mjs';
import { esc, pageTop } from './layout.mjs';
import { answerHtml, cleanTitle, count, reviewed, times, where } from './facts.mjs';

const answerOf = ({ answers }, id) => answerHtml(answers.flatMap((section) => section.items).find((item) => item.id === id).answer);

function rates(site) {
  const { data: { rates: r } } = site;
  const groups = [
    ['XP', [['All XP', r.xp, 'The rate you notice every day.'], ['Boss kills', r.bossXp, ''], ['Alpha kills', r.alphaXp, ''], ['Cave kills', r.caveXp, ''], ['Wild kills', r.wildXp, '']]],
    ['Gathering', [['Harvesting', r.harvest, 'More from every hit.'], ['Resource respawn time', r.resourceRespawn, 'Resources come back in half the usual time.'], ['Crop growth', r.crops, 'Same as normal.']]],
    ['Taming', [['Taming speed', r.taming, ''], ['Time between passive feeds', r.passiveTame, 'A quarter of the usual wait.']]],
    ['Breeding', [['Mating speed', r.mating, ''], ['Wait before mating again', r.matingInterval, 'Almost none.'], ['Egg hatching', r.hatching, ''], ['Baby growth', r.maturation, 'Babies still eat at the normal rate.'], ['Time between care requests', r.cuddleInterval, 'Requests come quickly.'], ['Imprint per care request', r.imprint, '']]],
    ['Structures', [['Decay time', r.structureDecay, 'Bases are also cleared after 30 days away.']]],
  ];
  return `${pageTop('Rates', 'The same on every map, all season.')}
<section class="rates strong" aria-label="Main rates"><div class="wrap">${[[r.xp, 'XP'], [r.harvest, 'Harvesting'], [r.taming, 'Taming'], [r.maturation, 'Baby growth'], [r.hatching, 'Egg hatching']].map(([value, label]) => `<div><b>${times(value)}</b><span>${label}</span></div>`).join('')}</div></section>
<section class="band"><div class="wrap split">
<div class="stack"><h2>Every rate</h2><p class="sub">Kill rates are separate settings from All XP. Flyers can carry creatures, and you can level their speed.</p></div>
<table class="t notes"><thead><tr><th scope="col">Setting</th><th scope="col">What it means</th><th scope="col">Rate</th></tr></thead>${groups.map(([name, rows]) => `<tbody><tr class="group"><th colspan="3" scope="rowgroup">${name}</th></tr>${rows.map(([label, value, note]) => `<tr><th scope="row">${label}</th><td>${note}</td><td>${times(value)}</td></tr>`).join('')}</tbody>`).join('')}</table>
</div></section>
<section class="band raised" id="wild-levels"><div class="wrap split"><div class="stack"><h2>Highest wild levels</h2></div><div class="prose">${answerOf(site, 'wild-level')}</div></div></section>`;
}

function guides({ data, mods }) {
  const rows = [
    ['/join', 'How to join', 'Four steps, plus what to check if you can’t find us.'],
    ['/rates', 'Rates and wild levels', 'Every boosted setting and how high wild creatures go.'],
    ['/guides/breeding', 'Breeding', 'Raise babies safely, and never leave mating on.'],
    ['/guides/crafting', 'Crafting costs', `All ${data.recipes.length} recipes that use Simple Rubies.`],
    ['/guides/maintenance', 'Restarts, wipes and time away', 'When maps restart, what a wipe clears and how long your base stays.'],
    ['/community#starter-kit', 'Starter kit, rubies and shops', 'Claim your kit, earn Simple Rubies and find the casino.'],
    ['/mods', 'Mods', `What the ${mods.rows.length} mods do and where each one runs.`],
    ['/faq', 'Player FAQ', 'Short answers to everything else.'],
  ];
  return `${pageTop('Guides', 'How things work on Adult ASA, and where we differ from official servers.')}
<section class="under"><div class="wrap"><ul class="index">${rows.map(([href, title, text]) => `<li><a href="${href}"><h2>${title}</h2><p class="sub">${text}</p></a></li>`).join('')}</ul></div></section>`;
}

function breeding(site) {
  const { data: { rates: r, offlineCreatureCap: cap }, mods } = site;
  const link = (id) => `<a class="link" href="/mods/${id}">${esc(cleanTitle(mods.byId.get(String(id)).title))}</a>`;
  return `${pageTop('Breeding', `Eggs hatch at ${times(r.hatching)} and babies grow at ${times(r.maturation)}, but they still eat at the normal rate.`)}
<section class="under"><div class="wrap split">
<div class="alert"><h2 class="mid">Turn mating off before you log out</h2><p>Offline breeding is never allowed. If yours disrupts the server, staff will remove all your creatures. ${link(959521)} can help, but don’t rely on it.</p><a class="link" href="/rules#game-no-offline-breeding">Read the rule</a></div>
<ol class="walk">
<li><h3>Get ready</h3><p>Set aside food and a safe place to raise the baby. A second mating can start almost right away.</p></li>
<li><h3>Pair your creatures</h3><p>Turn mating on for a male and a female. Mating runs at ${times(r.mating)}.</p></li>
<li><h3>Hatch and feed</h3><p>Watch the timer in game. Growth is fast, so stay close and keep food on the baby.</p></li>
<li><h3>Answer care requests</h3><p>They come quickly, and anyone can cuddle a baby. With ${link(979379)}, babies ask for petting instead of walks or special food.</p></li>
<li><h3>Cryo what you’re not using</h3><p>Leave no more than ${cap} creatures out while you’re offline. ${link(928793)} adds the storage pods.</p></li>
</ol></div></section>
<section class="band raised"><div class="wrap split"><div class="stack"><h2>What the mods change</h2></div>
<div class="prose"><h3>Better stats</h3><p>${link(941697)} favors the higher wild stats and mutations of the parents.</p><h3>The CS Propagator and CS Mutator</h3>${answerOf(site, 'propagator-mutator')}<p><a class="link" href="/guides/crafting#breeding">See what they cost to craft</a></p></div></div></section>`;
}

const slug = (text) => text.toLowerCase().replace(/[^a-z]+/g, '-');
function crafting({ data }) {
  const recipes = data.recipes.map((recipe) => {
    const [name, group] = RECIPES[recipe.key];
    const parts = recipe.ingredients.map((row) => ({ name: INGREDIENTS[row.item], quantity: row.quantity }));
    return { key: recipe.key, name, group, rubies: parts.find((row) => row.name === 'Simple Rubies').quantity, rest: parts.filter((row) => row.name !== 'Simple Rubies') };
  });
  return `${pageTop('Crafting costs', `${recipes.length} recipes cost Simple Rubies on our servers. These are the materials for one craft, not shop prices.`)}
<section class="under"><div class="wrap stack wide">
<div class="tools"><div class="grow"><label class="note" for="recipe-search">Find a recipe or ingredient</label><input class="field" id="recipe-search" type="search" placeholder="Try polymer or Propagator" autocomplete="off" data-filter="recipes"></div></div>
${RECIPE_GROUPS.map((group) => `<section id="${slug(group)}" data-filter-group><h2 class="mid">${group}</h2><ul class="recipes">${recipes.filter((row) => row.group === group).map((row) => `<li id="${row.key}" data-filter-row data-find="${esc([row.name, ...row.rest.map((part) => part.name)].join(' ').toLowerCase())}"><div><h3>${esc(row.name)}</h3><p class="ruby">${count(row.rubies)} ${row.rubies === 1 ? 'Ruby' : 'Rubies'}</p></div><ul class="parts">${row.rest.map((part) => `<li><b>${count(part.quantity)}</b> ${esc(part.name)}</li>`).join('')}</ul></li>`).join('')}</ul></section>`).join('\n')}
<p class="sub" data-filter-empty hidden>No recipe matches that.</p>
</div></section>`;
}

function maintenance(site) {
  return `${pageTop('Restarts, wipes and time away', 'What happens to the servers, and to your base while you’re gone.')}
<section class="under"><div class="wrap cards3">
<div><h2 class="mid">Every day at 6 AM Central</h2><p>Every map restarts at the same time. Your base, creatures and items stay.</p><p class="sub">Next restart: <span data-restart>6 AM Central</span></p></div>
<div><h2 class="mid">Full wipes</h2>${answerOf(site, 'wipe')}<p class="sub">Leaderboards and player history on this site stay.</p></div>
<div><h2 class="mid">After 30 days away</h2>${answerOf(site, 'inactivity')}</div>
</div></section>
<section class="band raised" id="performance"><div class="wrap split"><div class="stack"><h2>Make the game run smoother</h2><p class="sub">Console commands for your own game. They change nothing on the server.</p></div><div class="prose">${answerOf(site, 'performance')}</div></div></section>`;
}

const PAUSED_NOTE = 'It’s off every map until the mod itself is fixed.';
const TRIAL_NOTE = 'We’re trying this mod out. If it causes problems, we’ll remove it.';

function modList({ data, mods }) {
  const rows = [...mods.rows].sort((a, b) => cleanTitle(a.title).localeCompare(cleanTitle(b.title)));
  const categories = [...new Set(rows.filter((mod) => mod.page).map((mod) => MOD_CATEGORIES[mod.category]))].sort();
  const find = (mod) => [cleanTitle(mod.title), mod.author, mod.id, mod.page ? `${MOD_CATEGORIES[mod.category]} ${MOD_SUMMARIES[mod.id]}` : 'server tool', ...(mod.maps.length < data.maps.length ? mod.maps.map((map) => map.name) : [])].join(' ').toLowerCase();
  return `${pageTop('Mods', `${rows.length} mods are listed across our ${data.maps.length} maps. The game downloads them the first time you join.`)}
<section class="under"><div class="wrap stack wide">
<div class="tools"><div class="grow"><label class="note" for="mod-search">Search by mod, creator or number</label><input class="field" id="mod-search" type="search" placeholder="Try spyglass or ChrisMods" autocomplete="off" data-filter="mods"></div>
<div><label class="note" for="mod-map">Map</label><select class="field" id="mod-map" data-filter-map><option value="">Every map</option>${data.maps.map((map) => `<option value="${map.key}">${esc(map.name)}</option>`).join('')}</select></div>
<div><label class="note" for="mod-category">Type</label><select class="field" id="mod-category" data-filter-category><option value="">Every type</option>${categories.map((name) => `<option>${esc(name)}</option>`).join('')}<option>Server tools</option></select></div></div>
<p class="note" role="status" data-filter-count>${rows.length} mods</p>
${mods.paused.map((mod) => `<p class="notice"><b>${esc(cleanTitle(mod.title))} is temporarily off.</b> ${PAUSED_NOTE} <a class="link" href="/mods/${mod.id}">About this mod</a></p>`).join('')}
<ul class="mods">${rows.map((mod) => `<li data-filter-row data-find="${esc(find(mod))}" data-maps="${mod.maps.length === data.maps.length ? 'all' : mod.maps.map((map) => map.key).join(' ')}" data-category="${mod.page ? esc(MOD_CATEGORIES[mod.category]) : 'Server tools'}">
<div><h2>${mod.page ? `<a href="/mods/${mod.id}">${esc(cleanTitle(mod.title))}</a>` : esc(cleanTitle(mod.title))}</h2><p class="note">by ${esc(mod.author)}</p></div>
<p>${mod.page ? esc(MOD_SUMMARIES[mod.id]) : 'Helps staff run the servers.'}</p>
<p class="note">${esc(where(mod, data))}${mod.trial ? '<br><b class="tag">On trial</b>' : ''}<br><a class="link" href="${mod.url}">CurseForge page</a></p></li>`).join('\n')}</ul>
<p class="sub" data-filter-empty hidden>No mod matches that. Clear a filter to see more.</p>
<p class="note">Mod lists updated ${reviewed(data)}. A listed mod is set up on that map. This page doesn’t check whether it’s running right now.</p>
</div></section>`;
}

const RELATED = {
  941697: ['/guides/breeding', 'Breeding guide'], 959521: ['/guides/breeding', 'Breeding guide'], 979379: ['/guides/breeding', 'Breeding guide'], 928793: ['/guides/breeding', 'Breeding guide'],
  948965: ['/community#shops', 'How our shops work'], 1022167: ['/guides/crafting#dinocolortoken', 'What a token costs to craft'], 947982: ['/guides/crafting#taming', 'What the narcotics cost'],
  940975: ['/guides/crafting#breeding', 'What the CS machines cost'], 950914: ['/faq#move-maps', 'How to move between maps'], 1298289: ['/servers/valguero', 'Valguero’s map page'],
  935408: ['/faq#track-creatures', 'How to track creatures'], 928548: ['/faq#tame-shinies', 'Taming Shinies'], 947033: ['/faq#spyglass-outline', 'How to turn on the outline'], 1380284: ['/faq#auto-names', 'How to turn names off'],
  928708: ['/rates#wild-levels', 'Highest wild levels'], 1319129: ['/faq#griffins', 'Where to find Griffins'], 1376189: ['/servers/bjarnheim', 'Bjarnheim’s map page'], 988598: ['/servers/astraeos', 'Astraeos’ map page'],
};
function modPage({ data, mods }, mod) {
  const everywhere = mod.maps.length === data.maps.length;
  const related = RELATED[mod.id];
  const similar = mods.rows.filter((row) => row.page && row !== mod && MOD_CATEGORIES[row.category] === MOD_CATEGORIES[mod.category]).slice(0, 5);
  return `<section class="top"><div class="wrap stack"><a class="link small" href="/mods">All ${mods.rows.length} mods</a><h1 class="long">${esc(cleanTitle(mod.title))}</h1><p class="sub lead">${esc(MOD_SUMMARIES[mod.id])}</p>
<div class="row"><a class="btn go" href="${mod.url}">Read more on CurseForge</a>${related ? `<a class="btn" href="${related[0]}">${related[1]}</a>` : ''}</div></div></section>
<section class="under"><div class="wrap split">
<dl class="facts one"><div><dt>Creator</dt><dd>${esc(mod.author)}</dd></div><div><dt>Type</dt><dd>${esc(MOD_CATEGORIES[mod.category])}</dd></div><div><dt>Mod number</dt><dd>${mod.id}</dd></div></dl>
<div class="stack loose">${mod.trial ? `<p class="notice"><b>On trial.</b> ${TRIAL_NOTE}</p>` : ''}${mod.paused ? `<p class="notice"><b>Temporarily off.</b> ${PAUSED_NOTE}</p>` : `<h2 class="mid">${everywhere ? `Listed on all ${data.maps.length} maps` : `Listed on ${mod.maps.length} of ${data.maps.length} maps`}</h2>
<ul class="chips">${mod.maps.map((map) => `<li><a class="chip" href="/servers/${map.key}">${esc(map.name)}</a></li>`).join('')}</ul>`}
${similar.length ? `<h2 class="mid">Similar mods</h2><ul class="plain links">${similar.map((row) => `<li><a class="link" href="/mods/${row.id}">${esc(cleanTitle(row.title))}</a></li>`).join('')}</ul>` : ''}
<p class="note">Mod lists updated ${reviewed(data)}.</p></div>
</div></section>`;
}

export function guidePages(site) {
  const { data, mods } = site;
  const r = data.rates;
  return [
    { path: '/rates', file: 'rates.html', section: '/guides', name: 'rates', title: 'Rates | Adult ASA', description: `Adult ASA runs ${times(r.xp)} XP, ${times(r.harvest)} harvesting, ${times(r.taming)} taming, ${times(r.hatching)} egg hatching and ${times(r.maturation)} baby growth on every map.`, body: rates(site) },
    { path: '/guides', file: 'guides.html', name: 'guides', title: 'Guides | Adult ASA', description: 'Joining, rates, breeding, crafting costs, restarts, wipes and mods on Adult ASA.', body: guides(site) },
    { path: '/guides/breeding', file: 'guides/breeding.html', section: '/guides', name: 'guide', title: 'Breeding guide | Adult ASA', description: `Breed and raise babies at ${times(r.maturation)} growth on Adult ASA, and keep clear of the offline breeding rule.`, body: breeding(site) },
    { path: '/guides/crafting', file: 'guides/crafting.html', section: '/guides', name: 'crafting', title: 'Crafting costs | Adult ASA', description: `Materials and Simple Ruby costs for ${data.recipes.length} custom recipes on Adult ASA.`, body: crafting(site) },
    { path: '/guides/maintenance', file: 'guides/maintenance.html', section: '/guides', name: 'guide', title: 'Restarts, wipes and time away | Adult ASA', description: 'Daily restarts at 6 AM Central, when a full wipe can happen, and what happens to your base after 30 days away.', body: maintenance(site) },
    { path: '/mods', file: 'mods.html', name: 'mods', title: 'Mods | Adult ASA', description: `Search the ${mods.rows.length} mods on Adult ASA’s ${data.maps.length} ARK maps by name, creator, type or map.`, body: modList(site) },
    ...[...mods.rows, ...mods.paused].filter((mod) => mod.page).map((mod) => ({ path: `/mods/${mod.id}`, file: `mods/${mod.id}.html`, section: '/mods', name: 'mod', title: `${cleanTitle(mod.title)} | Mods on Adult ASA`, description: `${MOD_SUMMARIES[mod.id]} ${where(mod, data)}.`, body: modPage(site, mod) })),
  ];
}
