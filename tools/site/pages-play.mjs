// Home, servers, map pages, joining, rules and the FAQ.
import { ACCESS, FREE_ACCESS, MAP_NOTES } from '../../data/content.mjs';
import { DISCORD, copyButton, discordButton, esc, inline, mapArt, pageTop } from './layout.mjs';
import { answerHtml, cleanTitle, count, listOf, times, where } from './facts.mjs';

// Below 941px the picture sits under the text, so phones get a tighter crop. Keep in step with site.css.
const HERO = `<picture><source media="(max-width: 940px)" srcset="/assets/hero/adult-asa-twilight-mobile.webp" width="1080" height="836">
<img src="/assets/hero/adult-asa-twilight.webp" alt="" width="1881" height="836" fetchpriority="high"></picture>`;

const average = (cls = 'note') => `<span class="${cls}" data-average hidden></span>`;
const live = (heading = 'b') => `<${heading} class="big" data-live="total">Live player count</${heading}><span class="note" data-live="note">Counts refresh every minute.<noscript> They need JavaScript. Everything else works without it.</noscript></span>`;
const restart = '<b class="big" data-restart>6 AM Central</b>';

const liveStrip = () => `<div class="live">
<div><span class="sub small" data-average>Players online</span>${live()}<button class="linkbtn" type="button" data-live-retry hidden>Try again</button></div>
<div><span class="sub small">Daily restart, 6 AM Central</span>${restart}<span class="note">Every map restarts at the same time.</span></div>
<div><span class="sub small">Full wipe</span><b class="big">Only if needed</b><span class="note">In November, announced first.</span></div>
</div>`;

const aliasText = (map) => [map.name, map.key, ...map.aliases].join(' ').toLowerCase();
const mapData = (map) => `data-map="${map.key}" data-name="${esc(map.name)}" data-find="${esc(aliasText(map))}" data-session="${esc(map.session)}" data-slots="${map.slots}" data-mods="${map.mods.length}"`;
const mapTools = (id) => `<div class="tools"><div class="grow"><label class="note" for="${id}">Find a map</label><input class="field" id="${id}" type="search" placeholder="Try Center or SE" autocomplete="off" data-map-search></div>
<div class="row" role="group" aria-label="Sort maps"><button class="chip" type="button" aria-pressed="true" data-map-sort="order">Our order</button><button class="chip" type="button" aria-pressed="false" data-map-sort="busy">Most players</button></div></div>`;

const rateStrip = (rates) => `<section class="rates" aria-label="Standard rates"><div class="wrap">
${[['xp', 'XP'], ['harvest', 'Harvesting'], ['taming', 'Taming'], ['maturation', 'Baby growth'], ['hatching', 'Egg hatching']].map(([key, label]) => `<div><b>${times(rates[key])}</b><span>${label}</span></div>`).join('')}
</div></section>`;

const kitControls = (data) => listOf(Object.entries(data.starterKit.holdRadial).map(([platform, button], i) => `${i ? '' : 'Hold '}${button} on ${platform}`)).replace(/ and (?=[^,]+$)/, ' or ');
const kitMenu = (data) => data.starterKit.menu.join(', ');

const steps = (data, heading = 'h3') => `<p class="password"><b>You need a password to join.</b> <span>It’s in our Discord, in <strong class="nb">#ark-server-info</strong>. Type it exactly as it’s written there.</span></p>
<ol class="steps">
<li><${heading}>Join the Discord</${heading}><p>You need to be 18 or older. The server password is in <strong class="nb">#ark-server-info</strong>.</p>${discordButton('btn dark')}</li>
<li><${heading}>Open the server browser</${heading}><p>Launch ARK: Survival Ascended, open the browser and choose ${esc(data.join.tab)}.</p></li>
<li><${heading}>Search for us</${heading}><p>Turn on ${esc(data.join.enable)}, then search this name. Pick a map and enter the password.</p>${copyButton(data.join.search, `Copy “${data.join.search}”`, 'btn dark')}</li>
<li><${heading}>Grab your starter kit</${heading}><p>${kitControls(data)}. Then ${kitMenu(data)}.</p></li>
</ol>`;

const rexyPanel = ({ faq, answers }) => {
  const byId = new Map(answers.flatMap((section) => section.items).map((item) => [item.id, item]));
  const buttons = faq.rexyButtons.map((button, i) => ({ ...button, n: i + 1, ...byId.get(button.id) }));
  return `<section class="band raised" id="rexy"><div class="wrap rexy" id="faq">
<div class="stack loose"><h2>Ask Rexy.</h2><p class="sub">Rexy is our AI assistant in Discord. These are the questions players ask most, with saved answers. For anything else, start your Discord message with “Rexy”.</p>
<fieldset class="qs"><legend class="hide">Pick a question</legend>${buttons.map((b) => `<label class="q"><input type="radio" name="ask" id="ask-${b.n}"${b.n === 1 ? ' checked' : ''}><span>${esc(b.question)}</span></label>`).join('')}</fieldset>
<a class="link" href="/faq">Read all ${byId.size} answers</a></div>
<div class="answers" aria-live="polite">${buttons.map((b) => `<article class="ans"><h3>${esc(b.question)}</h3><div class="prose">${answerHtml(b.answer)}</div>
<div class="ask"><span class="note">Want more detail? Paste this in Discord:</span><b>${esc(b.ask)}</b><div class="row">${copyButton(b.ask, 'Copy question', 'btn')}${discordButton('btn')}</div></div></article>`).join('\n')}</div>
</div></section>`;
};

const chatPanel = (key, title, note) => `<section class="feed" data-chat="${key}" aria-labelledby="chat-${key}">
<div class="feedtop"><h3 id="chat-${key}">${title}</h3><p class="note">${note}</p></div>
<ol class="lines" tabindex="0" role="log" aria-live="off" aria-labelledby="chat-${key}" data-chat-lines></ol>
<p class="note empty" data-chat-note>Loading the chat…<noscript> It needs JavaScript.</noscript></p>
</section>`;

/** Who is playing and what people are saying, straight after the opening. */
const rightNow = () => `<section class="band raised now-on" id="now"><div class="wrap">
<div class="head"><h2>See who’s on.</h2><p class="sub">Live from our maps and our Discord. Jump in whenever you like.</p></div>
<div class="feeds">
<section class="feed who-on" aria-labelledby="who-on"><div class="feedtop"><h3 id="who-on" data-live="total">Players online</h3><p class="note" data-live="note">Counts refresh every minute.</p></div>
<ul class="lines" tabindex="0" aria-labelledby="who-on" data-online></ul>
<p class="note empty" data-online-note>Checking the maps…<noscript> The list needs JavaScript.</noscript></p></section>
${chatPanel('game', 'In-game chat', 'All maps share one chat.')}
${chatPanel('general', '#general', 'What our Discord is talking about.')}
</div>
<div class="row gap">${discordButton()}<a class="btn" href="/updates">Read the latest updates</a></div>
</div></section>`;

function home(site) {
  const { data } = site;
  const pick = data.maps.find((map) => map.key === 'valguero');
  const total = data.maps.length;
  return `<section class="hero">${HERO}
<div class="wrap"><div class="copy">
<h1>Your ARK,<br>Your Adventure.</h1>
<p>A PvE crossplay community for adults, across ${total} ARK: Survival Ascended maps. Play at your own pace, even when life gets busy.</p>
<div class="row">${discordButton()}<a class="btn" href="#maps">Pick a map</a></div>
<div class="status"><div class="now"><span class="count"><i class="dot" data-live="dot"></i><span data-live="total">${total} maps, one community</span></span>${average('avg')}</div>
<p class="small"><a class="link" href="/rules">Read the rules</a> before you join.</p></div>
</div></div></section>
${busiestMaps('hot', 'wrap stack')}
${rateStrip(data.rates)}
${rightNow()}
<section class="band" id="maps"><div class="wrap">
<div class="head"><h2>Pick a map, copy the name, get in.</h2><p class="sub">Same rates and one community on all ${total}. Choose a map to see its exact session name.</p></div>
${liveStrip()}
<div class="maps"><div class="stack">
${mapTools('home-map-search')}
<div class="grid" data-map-list>${data.maps.map((map) => `<a class="tile" href="/servers/${map.key}" ${mapData(map)}${map === pick ? ' aria-current="true"' : ''}>${mapArt(map.key)}<span class="cap"><b>${esc(map.name)}</b><span data-map-count>${map.slots} slots</span></span></a>`).join('\n')}</div>
<p class="sub" data-map-empty hidden>No map matches that. Clear the search to see all ${total}.</p>
</div>
<aside class="pick" aria-label="Selected map" data-pick="${pick.key}">${mapArt(pick.key, { large: true })}<div class="body" aria-live="polite">
<h3 data-pick-name>${esc(pick.name)}</h3>
<div class="stack tight"><span class="note">Session name</span><div class="sess"><code data-pick-session>${esc(pick.session)}</code>${copyButton(pick.session)}</div></div>
<dl class="facts"><div><dt>Playing</dt><dd data-pick-playing>–</dd></div><div><dt>Slots</dt><dd data-pick-slots>${pick.slots}</dd></div><div><dt>Mods</dt><dd data-pick-mods>${pick.mods.length}</dd></div></dl>
<a class="btn" data-pick-link href="/servers/${pick.key}">Open the map page</a>
</div></aside></div>
</div></section>
<section class="band join" id="how-to-join"><div class="wrap">
<div class="head"><h2>Four steps to your first base.</h2><p class="sub">We play crossplay, so bring friends on other platforms.</p></div>
${steps(data)}
</div></section>
${rexyPanel(site)}
<section class="band"><div class="wrap two">
<div class="stack loose"><h2 data-top-title>Season leaderboard</h2><p class="sub" data-top-dates>Everyone’s playtime this season. Search any survivor, or look back at earlier seasons.</p><div class="row"><a class="btn go" href="/playtime">See all</a><a class="btn" href="/meet-the-players">Player profiles</a></div></div>
<div><table class="t ranks"><caption class="hide">Top five by playtime this season</caption><thead><tr><th scope="col">Rank</th><th scope="col">Survivor</th><th scope="col">Playtime</th></tr></thead><tbody data-top>${'<tr><td>–</td><th scope="row">–</th><td>–</td></tr>'.repeat(5)}</tbody></table><p class="note" data-top-note hidden>The leaderboard isn’t loading right now. Open the full page to try again.</p></div>
</div></section>
<section class="band pale" id="rules"><div class="wrap">
<div class="head"><h2>Never kill the vibe.</h2><p class="sub">Respect others, play fair and have fun. These four catch people out most.</p></div>
<div class="rules">
<div><b>Never</b><h3>breed offline</h3><p class="sub">Turn off mating before you log out. If it disrupts the server, staff remove all your creatures.</p></div>
<div><b>${data.offlineCreatureCap}</b><h3>creatures left out, at most</h3><p class="sub">Any creature counts while you are offline. Over ${data.offlineCreatureCap} gets a warning first.</p></div>
<div><b>1 + 1</b><h3>bases per tribe</h3><p class="sub">One mega base across the whole cluster and one base per map.</p></div>
<div><b>PG-13</b><h3>in global chat</h3><p class="sub">The Discord is 18+. In-game chat stays friendly.</p></div>
</div>
<div class="wipe"><p><strong>Full wipes only if needed.</strong> One can happen in November, and we’d announce it first. If it happens, everyone starts fresh and no in-game progress carries over. Leaderboards and player history on this site stay.</p><div class="row"><a class="link" href="/rules#in-game">In-game rules</a><a class="link" href="/rules#discord">Discord rules</a></div></div>
</div></section>
<section class="band"><div class="wrap">
<div class="head"><h2>More to do than survive.</h2><p class="sub">You earn ${data.rubies.amount} Simple Rubies every ${data.rubies.intervalMinutes} minutes, plus more for Shinies, Astrals, Enraged creatures and bosses.</p></div>
<div class="com"><div><h3>Player markets</h3><p class="sub">Players create and run their own markets in game.</p></div><div><h3>Admin Shop</h3><p class="sub">Offers every creature in the game.</p></div><div><h3>The casino</h3><p class="sub">Open now on <a class="link" href="/servers/valguero">Valguero</a>. <a class="link" href="/community#casino">Watch the preview</a>.</p></div></div>
<div class="support"><div class="stack"><h2>Help keep Adult ASA online</h2><p class="sub">Pepper funds the servers out of pocket. Contributions are optional, and donors receive a special Discord role.</p></div>
<div class="stack loose"><div class="row">${roles(data)}</div><div class="row"><a class="btn" href="/contribute">See the rewards</a></div></div></div>
</div></section>`;
}

export const roles = (data) => data.contributions.roles.map((name, i) => `<span class="role ${i ? 'c' : 'm'}"><i></i>${esc(name)}</span>`).join('');

// Filled in by site.js, and hidden until the bot sends a ranking.
const busiestMaps = (outer = 'stack', inner = '') => `<section class="${outer}" aria-labelledby="busiest" data-busiest hidden>${inner && `<div class="${inner}">`}
<div class="row apart"><h2 class="mid" id="busiest">Most active maps</h2><p class="note">Top 3 by players over the last 24 hours.</p></div>
<ol class="busiest" data-busiest-list></ol>${inner && '</div>'}</section>`;

function servers({ data }) {
  return `${pageTop('Servers', `All ${data.maps.length} maps share one community, the same rates and the same shops. Copy a session name and paste it into the server browser.`)}
<section class="under"><div class="wrap stack loose">
${liveStrip()}
${busiestMaps()}
${mapTools('server-map-search')}
<ul class="roster" data-map-list>${data.maps.map((map) => `<li ${mapData(map)}>${mapArt(map.key)}
<div class="who"><h2><a href="/servers/${map.key}">${esc(map.name)}</a></h2><p class="note">${esc(ACCESS[map.key] || FREE_ACCESS)}</p></div>
<div class="sess"><code>${esc(map.session)}</code>${copyButton(map.session)}</div>
<p class="load"><b data-map-count>${map.slots} slots</b><span class="note">${map.slots} slots, ${map.mods.length} mods</span></p></li>`).join('\n')}</ul>
<p class="sub" data-map-empty hidden>No map matches that. Clear the search to see all ${data.maps.length}.</p>
<p class="sub">You need the server password from #ark-server-info in our Discord. <a class="link" href="/join">See how to join</a>.</p>
</div></section>`;
}

function mapPage({ data, mods }, map) {
  const rows = map.mods.map((id) => mods.byId.get(id));
  const special = rows.filter((mod) => mod.maps.length < data.maps.length).sort((a, b) => a.maps.length - b.maps.length || a.title.localeCompare(b.title));
  return `<section class="maphero"><div class="wrap">${mapArt(map.key, { large: true, lazy: false })}
<div class="stack"><a class="link small" href="/servers">All ${data.maps.length} maps</a><h1>${esc(map.name)}</h1><p class="sub" data-map-line="${map.key}">${map.slots} slots</p></div></div></section>
<section class="mapbody"><div class="wrap two">
<div class="stack wide">
<div class="stack tight"><span class="note">Session name</span><div class="sess large"><code>${esc(map.session)}</code>${copyButton(map.session)}</div><p class="note">Password required. Find it in #ark-server-info in our <a class="link" href="${DISCORD}">18+ Discord</a>.</p></div>
<dl class="facts"><div><dt>Slots</dt><dd>${map.slots}</dd></div><div><dt>Mods</dt><dd>${map.mods.length}</dd></div><div><dt>Next restart</dt><dd data-restart>6 AM Central</dd></div></dl>
<div class="stack"><h2 class="mid">Who can join</h2><p>${esc(ACCESS[map.key] || FREE_ACCESS)}</p></div>
<div class="stack"><h2 class="mid">What’s different here</h2><ul class="plain">${MAP_NOTES[map.key].map((note) => `<li>${inline(note)}</li>`).join('')}</ul></div>
${special.length ? `<table class="t special"><caption>Mods that aren’t on every map</caption><thead><tr><th scope="col">Mod</th><th scope="col">Creator</th><th scope="col">Where</th></tr></thead><tbody>${special.map((mod) => `<tr><th scope="row">${mod.page ? `<a href="/mods/${mod.id}">${esc(cleanTitle(mod.title))}</a>` : esc(cleanTitle(mod.title))}</th><td>${esc(mod.author)}</td><td>${esc(where(mod, data))}</td></tr>`).join('')}</tbody></table>` : ''}
<div class="row"><a class="btn" href="/mods?map=${map.key}">All ${map.mods.length} mods on this map</a><a class="btn" href="/recovery?map=${map.key}">Get help on ${esc(map.name)}</a></div>
</div>
<div class="stack loose"><h2 class="mid">Where everyone is</h2><p class="note" data-live="note">Counts refresh every minute.</p>
<div class="bars" data-bars>${data.maps.map((row) => `<div class="b${row === map ? ' me' : ''}" data-bar="${row.key}"><span><a href="/servers/${row.key}">${esc(row.name)}</a></span><span class="tr"><i></i></span><span data-bar-count>–</span></div>`).join('')}</div>
<p class="sub"><a class="link" href="/rates">Rates</a> and <a class="link" href="/rules#in-game">rules</a> are the same on every map.</p></div>
</div></section>`;
}

function join(site) {
  const { data, answers } = site;
  const byId = new Map(answers.flatMap((section) => section.items).map((item) => [item.id, item]));
  const more = ['find-servers', 'why-password', 'mods-download', 'dlc', 'pve-crossplay', 'bring-character'];
  return `<section class="join top"><div class="wrap">
<div class="head"><h1>Four steps to your first base.</h1><p class="sub">We play crossplay, so bring friends on other platforms.</p></div>
${steps(data, 'h2')}
</div></section>
<section class="band"><div class="wrap split">
<div class="stack loose"><h2>Match the full name</h2><p class="sub">Every map’s name starts with Adult ASA. Copy the one you want, then enter the password from Discord when the game asks.</p>
<a class="link" href="/servers">Compare the maps</a></div>
<ul class="names">${data.maps.map((map) => `<li><code>${esc(map.session)}</code>${copyButton(map.session, 'Copy', 'btn')}</li>`).join('')}</ul>
</div></section>
<section class="band raised"><div class="wrap split">
<div class="stack loose"><h2>If something gets in the way</h2><p class="sub">Read the <a class="link" href="/rules">rules</a> before you play. They’re short.</p></div>
<div class="faq">${more.map((id) => faqItem(byId.get(id), 'join-')).join('')}</div>
</div></section>`;
}

const faqItem = (item, prefix = '') => `<details class="qa" id="${prefix}${item.id}"><summary>${esc(item.question)}</summary><div class="prose">${answerHtml(item.answer)}</div></details>`;

function faqPage({ answers }) {
  const total = answers.reduce((sum, section) => sum + section.items.length, 0);
  return `${pageTop('Questions players ask', `${total} answers about joining, rates, creatures, shops, travel and rules.`)}
<section class="under"><div class="wrap split aside">
<nav class="toc" aria-label="Topics">${answers.map((section) => `<a href="#${section.id}">${esc(section.title)}</a>`).join('')}</nav>
<div class="stack wide"><div><label class="note" for="faq-search">Search the answers</label><input class="field" id="faq-search" type="search" placeholder="Try wipe, Griffin or rubies" autocomplete="off" data-faq-search></div>
${answers.map((section) => `<section id="${section.id}" data-faq-section><h2 class="mid">${esc(section.title)}</h2><div class="faq">${section.items.map((item) => faqItem(item)).join('')}</div></section>`).join('\n')}
<p class="sub" data-faq-empty hidden>No answer matches that. Ask Rexy or the community in <a class="link" href="${DISCORD}">Discord</a>.</p></div>
</div></section>`;
}

function rules({ rules: all }) {
  const scopes = [['in-game', 'In-game rules', 'These apply on every map.'], ['discord', 'Discord rules', 'These apply in our Discord server, which is 18+.']];
  const sections = (scope) => [...Map.groupBy(all.filter((rule) => rule.scope === scope), (rule) => rule.section)];
  return `${pageTop('Never kill the vibe.', 'Respect others, play fair and have fun.', '<div class="row"><a class="btn" href="#in-game">In-game rules</a><a class="btn" href="#discord">Discord rules</a></div>')}
${scopes.map(([scope, title, intro], i) => `<section class="band${i ? ' raised' : ' pale'}" id="${scope}"><div class="wrap split">
<div class="stack"><h2>${title}</h2><p class="sub">${intro}</p></div>
<div class="stack wide">${sections(scope).map(([name, rows]) => `<div class="ruleset"><h3>${esc(name)}</h3><dl>${rows.map((rule) => `<div id="${rule.id}"><dt>${esc(rule.heading)}</dt><dd>${inline(rule.copy)}</dd></div>`).join('')}</dl></div>`).join('')}</div>
</div></section>`).join('\n')}
<section class="band" id="wipe"><div class="wrap split"><div class="stack"><h2>Full wipes</h2></div><div class="stack"><p>A full wipe can happen in November, but only if it’s needed, and we’d announce it first. If it happens, everyone starts fresh and no in-game progress carries over. The daily 6 AM Central restart is separate.</p><p class="sub">Leaderboards and player history on this site stay.</p></div></div></section>`;
}

export function playPages(site) {
  const { data } = site;
  const total = data.maps.length;
  const mapNames = listOf(data.maps.map((map) => map.name));
  return [
    { path: '/', file: 'index.html', section: '', name: 'home', title: 'Adult ASA | ARK: Survival Ascended PvE crossplay servers',
      description: `An 18+ PvE crossplay community on ${total} ARK: Survival Ascended maps. ${times(data.rates.xp)} XP, ${times(data.rates.harvest)} harvesting and ${times(data.rates.taming)} taming.`, body: home(site) },
    { path: '/servers', file: 'servers.html', name: 'servers', title: `Servers | Adult ASA’s ${total} ARK maps`,
      description: `Session names, slots and players online for ${mapNames}.`, body: servers(site) },
    ...data.maps.map((map) => ({ path: `/servers/${map.key}`, file: `servers/${map.key}.html`, section: '/servers', name: 'map', title: `${map.name} | Adult ASA server, rates and mods`,
      description: `Join Adult ASA on ${map.name}: session name, ${count(map.slots)} slots, ${count(map.mods.length)} mods, who can join and what’s different on this map.`, body: mapPage(site, map) })),
    { path: '/join', file: 'join.html', name: 'join', title: 'How to join | Adult ASA', description: 'Join the Discord, find Adult ASA in the Unofficial server browser and claim your starter kit.', body: join(site) },
    { path: '/rules', file: 'rules.html', name: 'rules', title: 'Rules | Adult ASA', description: 'Adult ASA’s in-game and Discord rules, base and creature limits, and full wipes.', body: rules(site) },
    { path: '/faq', file: 'faq.html', name: 'faq', section: '/guides', title: 'Player FAQ | Adult ASA', description: 'Answers about joining, rates, breeding, Shinies, Simple Rubies, travel, wipes and getting help on Adult ASA.', body: faqPage(site) },
  ];
}
