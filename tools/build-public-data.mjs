// Turns the private registry into data/site.json, the only file the site is built from.
//   node tools/build-public-data.mjs /path/to/registry.json
// Copies named fields only and stops on anything it does not expect. The registry
// itself holds private Discord IDs: never copy it into this repository.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const EXPECT = { maps: 12, slots: 270, mods: 47, sharedMods: 37, memberships: 494, recipes: 21, rules: 25, tiers: 6 };
const MOD_URL = /^https:\/\/www\.curseforge\.com\/ark-survival-ascended\/mods\/[a-z0-9-]+$/;
// Player-facing Discord links the owner approved. Every other long ID is refused below.
const TICKET_LINK = /^https:\/\/discord\.com\/channels\/\d{17,20}\/\d{17,20}$/;

function check(ok, message) { if (!ok) throw Error(`Registry check failed: ${message}`); }
/** Returns only the named fields, and fails when one is missing. */
function pick(row, fields, label) {
  check(row && typeof row === 'object', `${label} is missing`);
  return Object.fromEntries(fields.map((field) => {
    check(row[field] !== undefined && row[field] !== null, `${label}.${field} is missing`);
    return [field, row[field]];
  }));
}
/** Fails when the source gains a field nobody has reviewed for publication. */
function onlyKnown(row, fields, label) {
  const extra = Object.keys(row).filter((field) => !fields.includes(field));
  check(!extra.length, `${label} has fields that need review: ${extra.join(', ')}`);
}
const number = (value, label) => {
  const parsed = Number(value);
  check(Number.isFinite(parsed), `${label} is not a number`);
  return parsed;
};

function publicMaps(maps) {
  return maps.map((map) => {
    onlyKnown(map, ['key', 'map', 'session', 'mapCode', 'slots', 'modIdsInOrder', 'supplyCrateOverrides',
      'wyvernTrenchEntryPresent', 'extraAliases', 'evidence'], map.key);
    check(/^[a-z0-9-]+$/.test(map.key) && map.session.startsWith('Adult ASA - '), `${map.key} name`);
    check(new Set(map.modIdsInOrder).size === map.modIdsInOrder.length, `${map.key} lists a mod twice`);
    return { key: map.key, name: map.map, session: map.session, slots: map.slots, aliases: map.extraAliases, mods: map.modIdsInOrder };
  });
}

function publicMods(projects) {
  return Object.entries(projects).map(([id, mod]) => {
    onlyKnown(mod, ['title', 'author', 'url', 'category', 'summary', 'identity', 'reviewedOn', 'editorialStatus',
      'loadEvidence', 'reviewNote'], `mod ${id}`);
    check(/^\d+$/.test(id) && MOD_URL.test(mod.url), `mod ${id} link`);
    check(['candidate', 'private-review'].includes(mod.editorialStatus), `mod ${id} status`);
    check(mod.identity === 'official-project-id-matched', `mod ${id} identity`);
    const row = { id, ...pick(mod, ['title', 'author', 'url'], `mod ${id}`) };
    // Server tools are listed by name only: no category, description or page.
    return mod.editorialStatus === 'candidate' ? { ...row, category: mod.category, page: true } : { ...row, page: false };
  });
}

const RATES = {
  xp: 'XPMultiplier', harvest: 'HarvestAmountMultiplier', taming: 'TamingSpeedMultiplier', mating: 'MatingSpeedMultiplier',
  matingInterval: 'MatingIntervalMultiplier', hatching: 'EggHatchSpeedMultiplier', maturation: 'BabyMatureSpeedMultiplier',
  cuddleInterval: 'BabyCuddleIntervalMultiplier', imprint: 'BabyImprintAmountMultiplier', crops: 'CropGrowthSpeedMultiplier',
  resourceRespawn: 'ResourcesRespawnPeriodMultiplier', passiveTame: 'PassiveTameIntervalMultiplier', bossXp: 'BossKillXPMultiplier',
  alphaXp: 'AlphaKillXPMultiplier', caveXp: 'CaveKillXPMultiplier', wildXp: 'WildKillXPMultiplier',
  difficulty: 'OverrideOfficialDifficulty', structureDecay: 'PvEStructureDecayPeriodMultiplier',
  shinyMin: 'Shiny.DinoLevelMin', shinyMax: 'Shiny.DinoLevelMax',
};

// Newer than the registry file: the owner set base XP back to 1x on 2026-12-22. Double XP is only a temporary event.
const OWNER_RATES = { xp: 1 };

// Newer than the registry file: Update 14.8, posted by the owner on 2026-12-28.
const CF = 'https://www.curseforge.com/ark-survival-ascended/mods/';
const ADDED_MODS = [ // on every map; trial mods go if they cause problems
  { id: '966079', title: 'JVH Garden Decor', author: 'JVHModding', url: `${CF}jvh-garden-decor`, category: 'Building', page: true },
  { id: '937184', title: 'JVH Landscaping', author: 'JVHModding', url: `${CF}jvh-landscaping-mod`, category: 'Building', page: true },
  { id: '1421976', title: 'Moro\'s Supercephalosornis (Freemium)', author: 'MoroNada', url: `${CF}moros-supercephalosornis`, category: 'Creatures', page: true, trial: true },
  { id: '999254', title: 'Xyphias\' Creatures: Hatzegopteryx', author: 'Xyphias', url: `${CF}xyphias-creatures-hatzegopteryx`, category: 'Creatures', page: true, trial: true },
];
// Off every map for now. Delete the id from this list, rebuild, and the mod is back on the maps it was on.
const PAUSED_MODS = ['927090']; // Winter Wonderland: the mod itself is corrupt

/** Applies the owner's mod changes on top of the checked registry. */
function applyModUpdates(maps, mods) {
  for (const mod of ADDED_MODS) check(MOD_URL.test(mod.url) && !mods.some((row) => row.id === mod.id), `added mod ${mod.id}`);
  for (const id of PAUSED_MODS) check(mods.some((row) => row.id === id), `paused mod ${id}`);
  return {
    maps: maps.map((map) => ({ ...map, mods: [...map.mods.filter((id) => !PAUSED_MODS.includes(id)), ...ADDED_MODS.map((mod) => mod.id)] })),
    mods: [...mods.map((mod) => (PAUSED_MODS.includes(mod.id) ? { ...mod, paused: true } : mod)), ...ADDED_MODS],
  };
}

function publicRules(rules) {
  return rules.map((rule) => {
    check(['discord', 'in-game'].includes(rule.scope), `rule ${rule.id} scope`);
    check(rule.approval === rules[0].approval && rule.visibility === rules[0].visibility, `rule ${rule.id} approval`);
    return pick(rule, ['id', 'scope', 'section', 'heading', 'copy'], `rule ${rule.id}`);
  });
}

function publicContributions(source, community) {
  const ticketChannel = community.discord.channels[source.destinations.redeemChannelKey];
  const ticketLink = `https://discord.com/channels/${community.discord.guildId}/${ticketChannel}`;
  check(TICKET_LINK.test(ticketLink), 'rewards ticket link');
  return {
    kofi: source.destinations.primary,
    paypal: source.destinations.direct,
    rewardTickets: ticketLink,
    roles: Object.values(source.roleDisplayNames),
    tiers: source.tiers.map((tier) => {
      onlyKnown(tier, ['amount', 'name', 'creaturesPlusBossPacks', 'rubyAlternativeTotal', 'eitherOption'], `tier ${tier.name}`);
      return {
        amount: tier.amount, name: tier.name, rubies: tier.rubyAlternativeTotal,
        ...pick(tier.creaturesPlusBossPacks, ['maxLevelCreatures', 'packUnlocked', 'packMapCount'], `tier ${tier.name}`),
        ...pick(tier.eitherOption, ['dinoColorTokens', 'extras'], `tier ${tier.name}`),
      };
    }),
    customShop: source.customShop.map((row) => pick(row, ['amount', 'chooseOne'], 'custom shop')),
  };
}

/** Refuses private field names, credentials and any long ID outside the one approved link. */
export function assertPublic(text) {
  const withoutTicketLink = text.replace(/https:\/\/discord\.com\/channels\/\d{17,20}\/\d{17,20}/g, '');
  check(!/\d{17,20}/.test(withoutTicketLink), 'a private ID reached the public data');
  check(!/staffOnly|roleId|channelId|guildId|evidence|editorialStatus|reviewNote|webhook|rcon/i.test(text), 'a private field reached the public data');
  check(!/password"\s*:|\b\d{1,3}(?:\.\d{1,3}){3}\b/i.test(text), 'a credential or address reached the public data');
}

export function buildPublicData(registry) {
  onlyKnown(registry, ['schemaVersion', 'asOf', 'purpose', 'evidence', 'identity', 'schedule', 'maps', 'sharedConfigStrings',
    'supplementalConfig', 'crafting', 'modProjects', 'policyReview', 'editorial', 'liveData', 'contentRevision', 'community',
    'contributions', 'staffOnly', 'releaseScope'], 'registry');
  const maps = publicMaps(registry.maps);
  const mods = publicMods(registry.modProjects);
  const recipes = registry.crafting.recipes.map((recipe) => ({
    key: recipe.key,
    ingredients: recipe.ingredients.map((row) => {
      check(Number.isInteger(row.quantity) && row.quantity > 0, `${recipe.key} quantity`);
      return pick(row, ['item', 'quantity'], recipe.key);
    }),
  }));
  const rules = publicRules(registry.editorial.rules);
  const known = new Set(mods.map((mod) => mod.id));
  check(maps.every((map) => map.mods.every((id) => known.has(id))), 'a map lists an unknown mod');
  const counts = {
    maps: new Set(maps.map((map) => map.key)).size,
    slots: maps.reduce((sum, map) => sum + map.slots, 0),
    mods: mods.length,
    sharedMods: mods.filter((mod) => maps.every((map) => map.mods.includes(mod.id))).length,
    memberships: maps.reduce((sum, map) => sum + map.mods.length, 0),
    recipes: new Set(recipes.map((recipe) => recipe.key)).size,
    rules: new Set(rules.map((rule) => rule.id)).size,
    tiers: registry.contributions.tiers.length,
  };
  for (const [name, expected] of Object.entries(EXPECT)) check(counts[name] === expected, `${name} is ${counts[name]}, not ${expected}`);

  const { starterKit, economy, join } = registry.community;
  const limit = registry.editorial.rules.find((rule) => rule.id === 'game-offline-limit');
  const data = {
    schemaVersion: 1,
    reviewedOn: '2026-12-28',
    identity: { name: registry.identity.cluster, tagline: registry.identity.tagline, discord: registry.identity.discord },
    restart: pick(registry.schedule.dailyRestart, ['localTime', 'timeZone'], 'restart'),
    join: pick(join, ['tab', 'search', 'enable'], 'join'),
    starterKit: pick(starterKit, ['holdRadial', 'menu'], 'starter kit'),
    rubies: pick(economy.periodic, ['amount', 'intervalMinutes'], 'rubies'),
    offlineCreatureCap: limit.maxCreaturesOutWhileOffline,
    rates: { ...Object.fromEntries(Object.entries(RATES).map(([name, key]) => [name, number(registry.sharedConfigStrings[key], key)])), ...OWNER_RATES },
    ...applyModUpdates(maps, mods), recipes, rules,
    contributions: publicContributions(registry.contributions, registry.community),
  };
  assertPublic(JSON.stringify(data));
  return data;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const source = process.argv[2];
  if (!source) throw Error('Usage: node tools/build-public-data.mjs <registry.json>');
  const data = buildPublicData(JSON.parse(fs.readFileSync(source, 'utf8')));
  fs.writeFileSync(new URL('../data/site.json', import.meta.url), `${JSON.stringify(data, null, 1)}\n`);
  console.log(`Wrote data/site.json: ${data.maps.length} maps, ${data.mods.length} mods, ${data.recipes.length} recipes`);
}
