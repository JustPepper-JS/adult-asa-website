// Community, contributions, leaderboard, player profiles and Get Help.
import { DISCORD, discordButton, esc, pageTop } from './layout.mjs';
import { answerHtml, count } from './facts.mjs';
import { roles } from './pages-play.mjs';

const answerOf = ({ answers }, id) => answerHtml(answers.flatMap((section) => section.items).find((item) => item.id === id).answer);

// The casino's preview: Pepper's TikTok, and the public code of the post in the server media channel.
// If that post holds an uploaded video, site.js shows it in the page. Otherwise only the link shows.
const CASINO = { tiktok: 'https://www.tiktok.com/t/ZPFn2Y42k/', post: '4bb059bcec5de447' };

function community(site) {
  const { data } = site;
  return `${pageTop('Community', 'Trade with other survivors, earn Simple Rubies and settle in.', `<div class="row">${discordButton()}<a class="btn" href="/meet-the-players">Player profiles</a></div>`)}
<section class="under" id="starter-kit"><div class="wrap split"><div class="stack"><h2>Claim your starter kit</h2><p class="sub">You can do this as soon as you spawn.</p></div>
<div class="prose">${answerOf(site, 'starter-kit').replace('<p>Yes. ', '<p>')}</div></div></section>
<section class="band raised" id="economy"><div class="wrap split"><div class="stack"><h2>Earn Simple Rubies</h2><p class="sub">Our in-game currency.</p></div>
<div class="stack loose"><p class="figure"><b>${data.rubies.amount} Rubies</b> every ${data.rubies.intervalMinutes} minutes you play</p><p>You also earn them from kills, bosses, beaver dams and loot drops. Shinies, Astrals and Enraged creatures count too.</p><p><a class="link" href="/guides/crafting">See what you can craft with them</a></p></div></div></section>
<section class="band" id="shops"><div class="wrap"><div class="head"><h2>Buy, sell and trade</h2><p class="sub">Open the radial menu, then Simple Trade.</p></div>
<div class="two"><div><h3>Player markets</h3><p class="sub">Survivors create and run their own markets in game, and set their own prices.</p></div>
<div><h3>Admin Shop</h3><p class="sub">Offers every creature in the game.</p></div></div>
<div class="faq gap">${[['buy-market', 'How do I buy from the market?'], ['sell-currency', 'Can I ask for something other than Rubies when I sell?'], ['breed-bought', 'Can I breed creatures I buy?'], ['boss-packs', 'What are boss packs?']].map(([id, question]) => `<details class="qa"><summary>${question}</summary><div class="prose">${answerOf(site, id)}</div></details>`).join('')}</div>
</div></section>
<section class="band raised" id="casino"><div class="wrap casino"><div class="stack loose"><h2>The casino is open</h2>
<p class="lead">It’s on <a class="link" href="/servers/valguero">Valguero</a>. Open the Teleporter List and choose <strong>AASA Casino</strong>.</p>
<div class="row"><a class="btn go" href="${CASINO.tiktok}">Watch the preview on TikTok</a><a class="btn" href="/media">See all server media</a></div></div>
<video data-casino controls playsinline preload="metadata" src="/api/community/media/video?post=${CASINO.post}&amp;n=0" aria-label="Preview of the Adult ASA casino" hidden></video></div></section>
<section class="band" id="rexy"><div class="wrap split"><div class="stack"><h2>Say hi to Rexy</h2><p class="sub">Our AI assistant in Discord.</p></div>
<div class="prose">${answerOf(site, 'ask-rexy')}<h3>Link your ARK name</h3>${answerOf(site, 'link-name')}<p><a class="link" href="/#rexy">Try eight common questions here</a></p></div></div></section>
<section class="band raised"><div class="wrap"><div class="support flush"><div class="stack"><h2>Help keep Adult ASA online</h2><p class="sub">Pepper funds the servers out of pocket. Contributions are optional, and donors receive a special Discord role: ${data.contributions.roles.map(esc).join(' or ')}.</p></div>
<div class="stack loose"><div class="row">${roles(data)}</div><div class="row"><a class="btn" href="/contribute">See the rewards</a></div></div></div></div></section>`;
}

const plural = (value, one, many = `${one}s`) => `${count(value)} ${value === 1 ? one : many}`;
function tier(row) {
  const [kind, contents] = row.packUnlocked.split(' with ');
  const pack = `${kind} for ${row.packMapCount === 'all' ? 'all maps' : plural(row.packMapCount, 'map')}${contents ? `: ${contents}` : ''}`;
  return `<article class="tier"><div class="row apart"><span class="amt">$${row.amount}</span><h3>${esc(row.name)}</h3></div>
<div class="reward creatures"><strong>${plural(row.maxLevelCreatures, 'max-level creature')}</strong><span>${esc(pack)}${row.amount === 5 ? '' : ', plus the packs from lower tiers'}</span></div>
<div class="reward rubies"><strong>${count(row.rubies)} Rubies</strong><span>In place of creatures and boss packs</span></div>
<ul><li class="note">Included either way</li><li>${plural(row.dinoColorTokens, 'Dino Color Token')}</li>${row.extras.map((extra) => `<li>${esc(extra)}</li>`).join('')}</ul></article>`;
}
function contribute({ data }) {
  const c = data.contributions;
  return `<section class="top raised"><div class="wrap two middle">
<div class="stack loose"><h1>Help keep Adult ASA online</h1><p class="lead">Pepper funds the servers out of pocket. Contributions are optional and go toward keeping the cluster running and expanding it. Whether you contribute, help a new survivor or just show up to play, you’re part of Adult ASA.</p>
<div class="row"><a class="btn go" href="${c.kofi}">Contribute on Ko-fi</a><a class="btn" href="${c.paypal}">Use PayPal</a></div><p class="note">On PayPal, include your Discord or in-game name.</p></div>
<div class="stack loose"><h2 class="mid">Donors receive a special Discord role</h2><div class="row bigroles">${roles(data)}</div><p class="sub">Rewards are thank-you gifts and may be adjusted or customized.</p></div>
</div></section>
<section class="band"><div class="wrap rewards">
<div class="head"><div class="stack"><h2>Choose one reward per tier</h2><p class="sub">Creatures are your choice, at the maximum level for that species.</p></div>
<fieldset class="seg"><legend class="hide">Reward type</legend><label><input type="radio" name="reward" id="pick-creatures" checked><span>Creatures and boss packs</span></label><label><input type="radio" name="reward" id="pick-rubies"><span>Rubies</span></label></fieldset></div>
<div class="tiers">${c.tiers.map(tier).join('\n')}</div>
<p class="sub gap">Each tier is a total. Creatures, Rubies and tokens from lower tiers aren’t added on top.</p>
</div></section>
<section class="band raised"><div class="wrap two"><div class="stack loose"><h2>Custom Shop</h2><p class="sub">Separate from the tiers above. Custom requests are welcome.</p></div>
<table class="t"><thead><tr><th scope="col">You get</th><th scope="col">Amount</th></tr></thead><tbody>${c.customShop.map((row) => `<tr><th scope="row">${esc(row.chooseOne.join(', or '))}</th><td>$${row.amount}</td></tr>`).join('')}</tbody></table></div></section>
<section class="band"><div class="wrap split"><div class="stack"><h2>Claim your reward</h2></div><div class="stack loose"><p>After you contribute, open a rewards ticket in Discord and say which reward you’d like. You need to be in our Discord for the ticket link to work.</p><div class="row"><a class="btn go" href="${c.rewardTickets}">Open a rewards ticket</a>${discordButton('btn')}</div></div></div></section>`;
}

const playtime = () => `<section class="top"><div class="wrap stack loose">
<div class="row views"><a class="chip" href="/playtime" aria-current="page">Leaderboard</a><a class="chip" href="/meet-the-players">Player profiles</a></div>
<div class="stack"><h1 id="playtime-title">Season playtime</h1><p class="sub" id="playtime-season-dates">Ranked by time on our servers.</p></div>
<div class="tools"><div class="row grow" role="group" aria-label="Season" id="playtime-seasons"></div>
<div class="find"><label class="note" for="playtime-search">Find a survivor</label><input class="field" id="playtime-search" type="search" placeholder="Name" autocomplete="off" maxlength="80"></div></div>
<p id="playtime-status" class="note" role="status">Loading the leaderboard…</p>
<noscript><p>The leaderboard needs JavaScript. You can also see the top players in our Discord.</p></noscript>
<table id="playtime-table" class="t ranks" hidden><caption class="hide">Survivors ranked by playtime</caption><thead><tr><th scope="col">Rank</th><th scope="col">Survivor</th><th scope="col">Playtime</th></tr></thead><tbody id="playtime-rows"></tbody></table>
<button id="playtime-retry" class="btn" type="button" hidden>Try again</button>
<p class="note">Leaderboard seasons don’t depend on a full wipe. Past seasons stay here after one.</p>
</div></section>`;

const players = () => `<section class="top"><div class="wrap stack loose">
<div class="row views"><a class="chip" href="/playtime">Leaderboard</a><a class="chip" href="/meet-the-players" aria-current="page">Player profiles</a></div>
<div class="stack"><h1>Meet the players</h1><p class="sub lead">Look up a survivor to see their recorded hours, favorite map and visits.</p></div>
<dl class="facts totals"><div><dt>Survivors on record</dt><dd id="player-total-all">–</dd></div><div><dt>Seen on our current maps</dt><dd id="player-total-legacy">–</dd></div><div hidden><dt>Seen on the retired Limited maps</dt><dd id="player-total-limited">–</dd></div></dl>
<div class="tools" role="search" aria-label="Search player profiles"><div class="grow"><label class="note" for="player-search">Find a survivor</label><input class="field" id="player-search" type="search" placeholder="Name" autocomplete="off" maxlength="50"></div>
<div><label class="note" for="player-cluster">Played on</label><select class="field" id="player-cluster"><option value="all">Any map</option><option value="legacy">Current maps</option><option value="limited">Retired Limited maps</option></select></div></div>
<p id="directory-status" class="note" role="status">Loading player profiles…</p>
<noscript><p>Player profiles need JavaScript.</p></noscript>
<div class="profiles" id="player-directory"></div>
<button id="player-load-more" class="btn" type="button" hidden>Show more survivors</button>
<button id="player-retry" class="btn" type="button" hidden>Try again</button>
</div></section>
<section class="band raised"><div class="wrap split"><div class="stack"><h2>About these records</h2></div>
<div class="prose"><p>A profile is an in-game name, not a verified person. Someone who changed their name can appear twice, and two people can share one.</p><p>We only show what was recorded while tracking was running. Gaps stay blank, so older hours can be missing. Bjarnheim and Dragontopia visits aren’t in the history.</p><div id="player-coverage"></div></div></div></section>`;

const media = () => `<section class="top"><div class="wrap stack"><h1>Server media</h1><p class="sub lead">Pictures and videos from our Discord’s server media channel, newest first.</p>
<p class="note" id="media-status" role="status">Loading pictures and videos…</p>
<noscript><p>This page needs JavaScript. You can also see everything in our Discord.</p></noscript></div></section>
<section class="under"><div class="wrap stack loose">
<div class="clips" id="media-list"></div>
<button id="media-more" class="btn" type="button" hidden>Show older posts</button>
<div class="row" id="media-retry" hidden><button class="btn" type="button">Try again</button>${discordButton('btn')}</div>
</div></section>`;

const updates = () => `<section class="top"><div class="wrap stack"><h1>Updates</h1><p class="sub lead">Everything Pepper has posted in our Discord’s updates channel, newest first.</p>
<p class="note" id="updates-status" role="status">Loading the updates…</p>
<noscript><p>The updates need JavaScript. You can also read them in our Discord.</p></noscript></div></section>
<section class="under"><div class="wrap stack loose">
<div class="posts" id="updates-list"></div>
<button id="updates-more" class="btn" type="button" hidden>Show older updates</button>
<div class="row" id="updates-retry" hidden><button class="btn" type="button">Try again</button>${discordButton('btn')}</div>
</div></section>`;

// Staff tools compare these two values exactly, so their labels and values differ.
const HELP_VALUES = { 'genesis-1': 'Genesis' };
function recovery({ data }) {
  const options = data.maps.map((map) => `<option data-key="${map.key}"${HELP_VALUES[map.key] ? ` value="${HELP_VALUES[map.key]}"` : ''}>${esc(map.name)}</option>`).join('');
  return `${pageTop('Report an <span class="nb">in-game</span> bug loss', 'If a bug cost you gear or creatures, tell us what happened. Staff review every report, but a replacement isn’t guaranteed.')}
<section class="under"><div class="wrap split form">
<form id="recovery-request-form" class="stack loose" autocomplete="off" novalidate>
<div class="account" id="discord-account"><p id="discord-status" role="status" tabindex="-1">Connect your Discord so our moderators know who to contact about this report.</p>
<div class="row"><a class="btn" id="discord-connect" href="/control/report/connect">Connect Discord</a><button type="button" class="linkbtn" id="discord-switch" hidden>Switch account</button><a class="link" id="discord-help" href="${DISCORD}" hidden>Ask staff in Discord</a></div>
<p class="note">We keep your username and account ID, and only our staff see them.</p></div>
<div class="fieldset"><div><label for="survivor-name">Your in-game name</label><input class="field" id="survivor-name" name="survivorName" maxlength="80" required></div>
<div><label for="map-choice">Map</label><select class="field" id="map-choice" name="map" required><option value="">Choose a map</option>${options}<option value="Unknown">Not sure</option></select></div></div>
<div><label for="description">What happened, and what did you lose?</label><p class="note" id="description-hint">Include the date, the time and your time zone. Up to 800 characters.</p><textarea class="field" id="description" name="description" aria-describedby="description-hint" required minlength="15" maxlength="800" rows="7"></textarea></div>
<div class="trap" aria-hidden="true"><label for="website">Website</label><input type="text" tabindex="-1" id="website" name="website"></div>
<div class="row"><button id="recovery-submit" type="submit" class="btn go" aria-describedby="send-hint" disabled>Send report</button><p class="note" id="send-hint">Connect Discord to send your report.</p></div>
<p id="recovery-feedback" role="status" class="feedback"></p>
<noscript><p>This form needs JavaScript. You can open a ticket in our Discord instead.</p></noscript>
</form>
<div class="stack wide"><div class="stack"><h2 class="mid">What happens next</h2><ol class="plain numbers"><li>Staff check the report and any saves we have.</li><li>A senior staff member decides on a replacement.</li><li>We contact you on Discord.</li></ol><p class="note">Your report goes to our staff only. Send one report per incident.</p></div>
<div class="stack"><h2 class="mid">Need something else?</h2><p class="sub">For questions, a blocked spot or more time away, ask staff in Discord. For donor rewards, use <a class="link" href="${data.contributions.rewardTickets}">rewards tickets</a>.</p><div class="row">${discordButton('btn')}</div></div></div>
</div></section>`;
}

export function peoplePages(site) {
  return [
    { path: '/community', file: 'community.html', name: 'community', title: 'Community | Adult ASA', description: 'Starter kits, Simple Rubies, player markets, the Admin Shop and the Valguero casino on Adult ASA.', body: community(site) },
    { path: '/contribute', file: 'contribute.html', section: '/community', name: 'contribute', title: 'Support Adult ASA', description: 'Help fund the Adult ASA servers and choose creatures, boss packs or Simple Rubies as a thank-you.', body: contribute(site) },
    { path: '/playtime', file: 'playtime.html', name: 'playtime', title: 'Playtime leaderboard | Adult ASA', description: 'Every Adult ASA survivor and their playtime, for this season and past ones.', scripts: ['/assets/playtime.js'], body: playtime() },
    { path: '/updates', file: 'updates.html', name: 'updates', title: 'Updates | Adult ASA', description: 'Every Adult ASA announcement and server update from Pepper, straight from our Discord.', scripts: ['/assets/updates.js'], body: updates() },
    { path: '/media', file: 'media.html', name: 'media', title: 'Server media | Adult ASA', description: 'Pictures and videos from the Adult ASA servers, straight from our Discord.', scripts: ['/assets/media.js'], body: media() },
    { path: '/meet-the-players', file: 'meet-the-players.html', section: '/playtime', name: 'meet-players', title: 'Meet the players | Adult ASA', description: 'Look up Adult ASA survivors and see their recorded hours, favorite maps and visits.', scripts: ['/assets/players.js'], body: players() },
    { path: '/recovery', file: 'recovery.html', name: 'recovery', title: 'Get help | Adult ASA', description: 'Report gear or creatures lost to an in-game bug to Adult ASA staff.', scripts: ['/assets/recovery.js'], body: recovery(site) },
  ];
}
