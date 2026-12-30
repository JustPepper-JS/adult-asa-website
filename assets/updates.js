/* Every post from the updates channel. Reads only our own public address, and builds the page
   from plain text: nothing in a post can add its own HTML. */
const REFRESH_MS = 60000, PAGE_SIZE = 20;

/** Discord's text formatting as nested pieces: strings and { tag, href?, children }. */
export function inlineParts(text) {
  const parts = [];
  const add = (value) => { if (typeof value === 'string' && typeof parts.at(-1) === 'string') parts[parts.length - 1] += value; else if (value) parts.push(value); };
  const pattern = /\\([^\sA-Za-z0-9])|``([^`]+)``|`([^`\n]+)`|\[([^\]\n]+)\]\(<?(https:\/\/[^\s)>]+)>?(?: "[^"\n]*")?\)|<?(https:\/\/[^\s<>]+)>?|\*\*(.+?)\*\*(?!\*)|__(.+?)__(?!_)|~~(.+?)~~|\|\|(.+?)\|\||\*(?![\s*])(.+?)(?<![\s*])\*(?!\*)|(?<![A-Za-z0-9])_(?![\s_])(.+?)(?<![\s_])_(?![A-Za-z0-9])/s;
  let rest = text;
  while (rest) {
    const match = pattern.exec(rest);
    if (!match) { add(rest); break; }
    add(rest.slice(0, match.index));
    rest = rest.slice(match.index + match[0].length);
    const [, escaped, code2, code, label, href, bare, bold, underline, strike, spoiler, italic, italic2] = match;
    if (escaped) add(escaped);
    else if (code2 || code) add({ tag: 'code', children: [(code2 || code).trim()] });
    else if (label) add({ tag: 'a', href, children: inlineParts(label.replace(/https?:\/\//g, '')) });
    else if (bare) {
      // A full stop or bracket after an address belongs to the sentence.
      const end = bare.match(/[).,!?:;'"*_~|]*$/)[0], url = end ? bare.slice(0, -end.length) : bare;
      add({ tag: 'a', href: url, children: [url.replace(/^https:\/\//, '').replace(/\/$/, '')] });
      rest = end + rest;
    } else if (bold) add({ tag: 'strong', children: inlineParts(bold) });
    else if (underline) add({ tag: 'u', children: inlineParts(underline) });
    else if (strike) add({ tag: 's', children: inlineParts(strike) });
    else if (spoiler) inlineParts(spoiler).forEach(add);
    else add({ tag: 'em', children: inlineParts(italic || italic2) });
  }
  return parts;
}

/** Headings, lists, quotes, code blocks and paragraphs, in order. */
export function blocks(text) {
  const out = [];
  const lines = String(text || '').split('\n');
  let open = null;
  const into = (tag, make) => { if (open?.tag !== tag) { open = make(); out.push(open); } return open; };
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^\s*```/.test(line)) {
      const code = [], first = line.replace(/^\s*```/, '');
      if (first.includes('```')) code.push(first.replace(/```.*$/, ''));
      else {
        if (first && !/^[a-z0-9+#-]+$/i.test(first)) code.push(first);
        for (i += 1; i < lines.length; i += 1) {
          const end = lines[i].indexOf('```');
          if (end < 0) { code.push(lines[i]); continue; }
          if (end) code.push(lines[i].slice(0, end));
          break;
        }
      }
      out.push({ tag: 'pre', children: [code.join('\n')] });
      open = null;
      continue;
    }
    const heading = line.match(/^\s*(#{1,3})\s+(.+)$/), bullet = line.match(/^\s*[-*•]\s+(.+)$/), numbered = line.match(/^\s*(\d{1,3})[.)]\s+(.+)$/), quote = line.match(/^>(?:>>)?\s?(.*)$/);
    if (!line.trim()) open = null;
    else if (heading) { out.push({ tag: heading[1].length === 1 ? 'h2' : 'h3', children: inlineParts(heading[2]) }); open = null; }
    else if (bullet) into('ul', () => ({ tag: 'ul', children: [] })).children.push({ tag: 'li', children: inlineParts(bullet[1]) });
    else if (numbered) into('ol', () => ({ tag: 'ol', start: Number(numbered[1]), children: [] })).children.push({ tag: 'li', children: inlineParts(numbered[2]) });
    else {
      const small = line.match(/^-#\s+(.+)$/), words = quote ? quote[1] : small ? small[1] : line;
      const block = into(quote ? 'blockquote' : 'p', () => ({ tag: quote ? 'blockquote' : 'p', children: [] }));
      if (block.children.length) block.children.push({ tag: 'br', children: [] });
      block.children.push(...(small ? [{ tag: 'small', children: inlineParts(words) }] : inlineParts(words)));
    }
  }
  return out;
}

/** Pieces from blocks() as page elements. Words only ever become text. */
export function toNode(part) {
  if (typeof part === 'string') return document.createTextNode(part);
  const node = document.createElement(part.tag);
  if (part.tag === 'a') { node.href = part.href; node.className = 'link'; node.rel = 'noopener nofollow'; }
  if (part.start > 1) node.start = part.start;
  node.append(...part.children.map(toNode));
  return node;
}

export const imageUrl = (post, n) => `/api/community/updates/image?post=${post}&n=${n}`;

export function make(tag, words = '', className = '') {
  const node = document.createElement(tag);
  if (words) node.textContent = words;
  if (className) node.className = className;
  return node;
}
export const dayOf = (at) => new Date(at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

/** Loads posts page by page, keeps checking for new ones, and shows them newest first.
    `name` starts the ids of the list, status, button and retry row. */
export function feedPage({ name, address, card, words }) {
  const $ = (part) => document.getElementById(`${name}-${part}`);
  const list = $('list'), status = $('status'), more = $('more'), retry = $('retry');
  const posts = new Map();
  let total = 0, busy = false, lastTry = 0;

  const get = async (number) => {
    const response = await fetch(address + (number > 1 ? `?page=${number}` : ''), { credentials: 'omit', cache: 'no-store', headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Posts unavailable');
    const data = await response.json();
    if (data.state !== 'ready') throw new Error('Posts not ready');
    return data;
  };
  function show() {
    const wanted = [...posts.values()].sort((a, b) => b.post.at.localeCompare(a.post.at)).map((item) => item.node);
    // Posts already in place are never moved: moving one would stop a video someone is watching.
    const keep = new Set(wanted);
    for (const node of [...list.children]) if (!keep.has(node)) node.remove();
    wanted.forEach((node, i) => { if (list.children[i] !== node) list.insertBefore(node, list.children[i] || null); });
    status.textContent = total ? words.count(total) : words.none;
    more.hidden = posts.size >= total;
    retry.hidden = true;
  }
  /** Page 1 holds every new post, so it is also the one that is checked again while someone reads. */
  async function load(page, whenItFails = () => {}) {
    if (busy) return;
    busy = true;
    more.disabled = true;
    lastTry = Date.now();
    try {
      const data = await get(page);
      total = data.total;
      if (page === 1) {
        // Anything newer than this page's last post that isn't on it was deleted in Discord.
        const listed = new Set(data.posts.map((post) => post.id)), oldest = total > data.posts.length ? data.posts.at(-1).at : '';
        for (const [id, item] of posts) if (!listed.has(id) && item.post.at > oldest) posts.delete(id);
      }
      for (const post of data.posts) {
        const key = JSON.stringify(post);
        if (posts.get(post.id)?.key !== key) posts.set(post.id, { key, post, node: card(post) });
      }
      show();
    } catch { whenItFails(); }
    finally { busy = false; more.disabled = false; }
  }
  const first = () => load(1, () => { status.textContent = words.failed; retry.hidden = false; });
  const older = () => load(Math.floor(posts.size / PAGE_SIZE) + 1, () => { status.textContent = words.olderFailed; });
  const check = () => { if (posts.size && document.visibilityState === 'visible' && Date.now() - lastTry >= REFRESH_MS) load(1); };
  more.addEventListener('click', older);
  retry.querySelector('button').addEventListener('click', first);
  setInterval(check, 5000);
  document.addEventListener('visibilitychange', check);
  first();
}

function updateCard(post) {
  const node = make('article', '', 'post'), when = make('div', '', 'when'), body = make('div', '', 'prose');
  when.append(make('b', dayOf(post.at)),
    make('span', `${post.author}, ${new Date(post.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}${post.editedAt ? ' (edited)' : ''}`, 'note'));
  body.append(...blocks(post.text).map(toNode));
  if (post.images.length) {
    const shots = make('div', '', 'shots');
    shots.append(...post.images.map((image, n) => {
      const picture = make('img');
      picture.loading = 'lazy';
      picture.alt = `Picture ${n + 1} from this update`;
      if (image.width && image.height) { picture.width = image.width; picture.height = image.height; }
      picture.addEventListener('error', () => picture.remove());
      picture.src = imageUrl(post.id, n);
      return picture;
    }));
    body.append(shots);
  }
  if (post.files) body.append(make('p', post.files === 1 ? 'This update also has a video or file. Open it in our Discord.' : `This update also has ${post.files} videos or files. Open them in our Discord.`, 'note'));
  node.append(when, body);
  return node;
}
if (typeof document !== 'undefined' && document.body?.dataset.page === 'updates') {
  feedPage({ name: 'updates', address: '/api/community/updates', card: updateCard, words: {
    count: (total) => `${total.toLocaleString('en-US')} ${total === 1 ? 'update' : 'updates'}. New ones show up here on their own.`,
    none: 'No updates yet.',
    failed: 'The updates aren’t loading right now. They’re also in our Discord.',
    olderFailed: 'Older updates aren’t loading right now. Try again in a minute.',
  } });
}
