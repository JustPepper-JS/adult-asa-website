// Words written for players. Numbers, names, mod lists, rules and rewards live in
// site.json; the FAQ answers live in faq.json. Change those first.

/** Who can join each map, from the owner's December 22 answers. Maps not listed are free with the base game. */
export const ACCESS = {
  'lost-colony': 'You need to own the paid Lost Colony expansion.',
  dragontopia: 'You need to own the paid Dragontopia expansion.',
  bjarnheim: 'The map is a free mod, but it needs Lost Colony.',
  astraeos: 'Free to join. Without the paid version you’ll be missing about 30% of the map, a few creatures and the graphics updates.',
};
export const FREE_ACCESS = 'Free with the base game.';

/** What a player would notice on this map and not on every other one. */
export const MAP_NOTES = {
  island: ['The Island runs the same mods as Genesis 1, so your usual tools work on both.'],
  'scorched-earth': ['Griffins live here.', 'Better Horde Mode changes the encounters around orbital supply drops and element veins.'],
  aberration: ['This is the only map without the added Pyromane spawns.'],
  extinction: ['Better Horde Mode changes the encounters around orbital supply drops and element veins.'],
  'lost-colony': ['Better Outposts changes outpost fights and resource caches.', 'Better Horde Mode changes the encounters around orbital supply drops and element veins.'],
  ragnarok: ['Griffins live here.', 'Better Horde Mode changes the encounters around orbital supply drops and element veins.'],
  valguero: ['The casino is here. Open the Teleporter List and choose AASA Casino.'],
  center: ['In the server browser the name ends in “Center”, not “The Center”.', 'Better Horde Mode changes the encounters around orbital supply drops and element veins.'],
  astraeos: ['Griffins live here.', 'You can build a trireme, a Greek ship with a deck you can build on.'],
  'genesis-1': ['There are no obelisks, so bring an Awesome Teleporter and its remote to leave.'],
  bjarnheim: ['A Nordic fantasy map with unusual weather and merchants.', 'Better Outposts changes outpost fights and resource caches.'],
  dragontopia: ['Griffins live here.', 'It has the shortest mod list of our maps, so the first download is the smallest.'],
};

/** The owner's rule from December 22. It is newer than the v1.2 rules sheet. */
export const INACTIVITY_RULE = {
  id: 'game-inactive-bases', scope: 'in-game', section: 'Before you log off', heading: 'Bases are cleared after 30 days away',
  copy: 'If you need longer, ask staff in Discord before you go. Depending on how active you’ve been, they can extend it to between 60 and 90 days.',
};

/** Short descriptions of what each creator says their mod does. */
export const MOD_SUMMARIES = {
  912815: 'Adds glowing S-variants of familiar creatures.',
  927090: 'ARK’s winter holiday content, including Raptor Claus and holiday activities.',
  928501: 'Gives you a remote that makes a tame repeat its harvesting attack and filter out what you don’t want.',
  928548: 'Adds rare, colorful creatures with special traits that you can hunt or tame.',
  928621: 'Reusable versions of common survival consumables.',
  928708: 'Changes how often each wild level appears.',
  928793: 'Storage pods for your creatures, tools to call them back and a terminal that can collect babies.',
  928824: 'Adds two custom creatures, the Moro Rex and the Moro Raptor.',
  929110: 'Bigger stacks and less weight for many items. Ammo and kibble have their own limits.',
  929299: 'Stops wild thieves such as Pegomastax from taking your items.',
  929785: 'Moves your stat points into crafting skill for a while, then puts them back.',
  930025: 'Points you to nearby explorer notes with a direction indicator and map markers.',
  930366: 'A machine that trades raw metal for kibble.',
  931626: 'A clam you can place to produce underwater resources such as pearls and oil.',
  931874: 'More building styles, roof shapes and foundations, with looks you can swap.',
  932225: 'Hold one button to repeat a mount’s attack instead of clicking for every strike.',
  935408: 'A searchable creature finder on your map, with filters such as species and level.',
  937184: 'Trees, bushes, rocks and plants from ARK’s maps that you can craft and place around your base.',
  940786: 'Decorations for your base, including mounted displays, statues and eggs.',
  940975: 'Structures and utilities for building, storage and automation.',
  941697: 'Babies favor the higher wild stats and mutations of their parents.',
  947033: 'Shows extra details about the creatures, structures and eggs you look at.',
  947982: 'Color-coded narcotics and tranq ammo in different strengths.',
  948965: 'Trade with other players, pick your currency and use the shared Global Market.',
  950914: 'Teleport pads to move around, plus tools to find creatures you’re tracking.',
  953154: 'Unlocks engrams for you as you level up.',
  959521: 'Can turn off mating after a restart or when your last tribe member leaves. Don’t rely on it: turn mating off yourself before you log out.',
  966079: 'Hedges, rose bushes, flowers, paths, fountains and garden lights for your base.',
  979379: 'Babies ask for petting instead of walks or special food.',
  988598: 'The Greek fantasy map itself.',
  992510: 'A defensive structure that clears wild creatures from the area around it.',
  999254: 'Adds the Hatzegopteryx, a powerful flyer that can carry large creatures and swallow small ones. Tame it with Alpha Carrion.',
  1015955: 'A Greek trireme with a sail you can customize and a deck you can build on.',
  1022167: 'Tokens that change a tame’s colors.',
  1056780: 'Connects chat between our maps and with Discord.',
  1072821: 'Adds Pyromane spawns outside their original map. You need its DLC to tame and use one.',
  1163881: 'Changes horde encounters around orbital supply drops and element veins.',
  1177331: 'Adds S-variants of the Fantastic Tames. You need the matching DLC to tame them.',
  1179640: 'A mannequin that stores and shows off your gear, including its durability.',
  1298289: 'The games behind the casino on Valguero.',
  1319129: 'Adds Griffins to Scorched Earth.',
  1376189: 'The Nordic fantasy map itself, with unusual weather, merchants and Griffin nests.',
  1380284: 'Gives new tames and babies themed names. Craft its poster to turn that on or off.',
  1421976: 'Adds the Supercephalosornis, a giant flying predator that guards its nest. You can play here without paying, but taming and riding one needs the paid version of the mod.',
  1445744: 'Changes outpost fights and resource caches.',
  1603078: 'Adds orcas that behave as a group and fight in the water.',
};

export const MOD_CATEGORIES = {
  Creatures: 'Creatures', Building: 'Building', Tools: 'Tools', Gathering: 'Gathering', Travel: 'Travel and storage', Storage: 'Travel and storage',
  Breeding: 'Breeding and taming', Taming: 'Breeding and taming', Crafting: 'Crafting and trading', Trading: 'Crafting and trading',
  Progression: 'Tools', Exploration: 'Exploration', Events: 'Events and encounters', Activities: 'Events and encounters',
  Community: 'Community', Maps: 'Maps',
};

/** Player names for the crafting overrides, grouped the way the guide shows them. */
export const RECIPES = {
  'dinocolortoken': ['Dino Color Token', 'Creatures'],
  'awesometeleporters-dinotracker': ['Awesome Teleporters creature tracker', 'Creatures'],
  'weaponemptycryopod-mod': ['Empty cryopod', 'Creatures'],
  'rr-dinoinstanttamepotion': ['RR instant tame potion', 'Taming'],
  'rr-narcotic-cyan': ['RR narcotic, cyan', 'Taming'],
  'rr-narcotic-yellow': ['RR narcotic, yellow', 'Taming'],
  'rr-narcotic-orange': ['RR narcotic, orange', 'Taming'],
  'rr-narcotic-red': ['RR narcotic, red', 'Taming'],
  'rr-narcotic-purple': ['RR narcotic, purple', 'Taming'],
  'rr-narcotic-blue': ['RR narcotic, blue', 'Taming'],
  'rr-narcotic-pink': ['RR narcotic, pink', 'Taming'],
  'propagator-cs': ['CS Propagator', 'Breeding'],
  'mutator-cs': ['CS Mutator', 'Breeding'],
  'transmutator-cs': ['CS Transmutator', 'Breeding'],
  'cloningchamber-cs': ['CS Cloning Chamber', 'Breeding'],
  'tekcloningchamber': ['Tek Cloning Chamber', 'Breeding'],
  'vivarium-cs': ['CS Vivarium', 'Breeding'],
  'dedicatedstorage-cs': ['CS Dedicated Storage', 'Base and tools'],
  'gachagavager-cs': ['CS Gacha Gavager', 'Base and tools'],
  'tamegrinder-cs': ['CS Tame Grinder', 'Base and tools'],
  'omnitool-cs': ['CS Omni Tool', 'Base and tools'],
};
export const RECIPE_GROUPS = ['Creatures', 'Taming', 'Breeding', 'Base and tools'];

/** Ingredient names as players see them in game. */
export const INGREDIENTS = {
  'Simple Ruby': 'Simple Rubies', ArtifactGeneric: 'Artifact', 'Flag Dragon': 'Dragon Flag', 'Flag Gorilla': 'Gorilla Flag',
  'Flag Spider': 'Spider Flag', RawMeat: 'Raw Meat', 'Berry Azulberry': 'Azulberry', 'CookedMeat Fish': 'Cooked Fish Meat',
  'Berry Narcoberry': 'Narcoberry', SpoiledMeat: 'Spoiled Meat', MetalIngot: 'Metal Ingot', BlackPearl: 'Black Pearl',
  ChitinPaste: 'Cementing Paste', SubstrateAbsorbent: 'Absorbent Substrate', RespecSoup: 'Mindwipe Tonic', Fibers: 'Fiber',
  Narcotic: 'Narcotic', Stimulant: 'Stimulant', Element: 'Element', Crystal: 'Crystal', Polymer: 'Polymer',
  Electronics: 'Electronics', Metal: 'Metal', Stone: 'Stone', Hide: 'Hide', Oil: 'Oil',
};
