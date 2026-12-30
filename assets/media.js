/* Pictures, videos and video links from the server media channel. Everything comes through our own
   address, and nothing in a post can add its own HTML. */
import { blocks, dayOf, feedPage, make, toNode } from './updates.js';

const file = (kind, post, n) => `/api/community/media/${kind}?post=${post}&n=${n}`;

function picture(post, item, n, alt) {
  const image = make('img');
  image.loading = 'lazy';
  image.alt = alt;
  if (item.width && item.height) { image.width = item.width; image.height = item.height; }
  image.src = file('image', post.id, n);
  return image;
}
const missing = (words) => make('p', words, 'gone');

function mediaItem(post, item, n) {
  const frame = make('div', '', `frame ${item.kind}`);
  if (item.kind === 'image') {
    const link = make('a'), image = picture(post, item, n, `Picture ${n + 1} posted by ${post.author}`);
    link.href = image.src;
    link.append(image);
    image.addEventListener('error', () => link.replaceWith(missing('This picture isn’t loading right now.')));
    frame.append(link);
  } else if (item.kind === 'video' && item.playable) {
    const video = make('video');
    // Nothing is downloaded until someone presses play, except the still picture.
    Object.assign(video, { controls: true, playsInline: true, preload: item.poster ? 'none' : 'metadata', src: file('video', post.id, n) });
    if (item.poster) video.poster = file('image', post.id, n);
    video.setAttribute('aria-label', `Video posted by ${post.author}`);
    video.addEventListener('error', () => video.replaceWith(missing('This video won’t play here. You can watch it in our Discord.')));
    frame.append(video);
  } else if (item.kind === 'video') {
    frame.append(missing('This video is too large to play here. You can watch it in our Discord.'));
  } else {
    const link = make('a');
    link.href = item.url;
    link.rel = 'noopener nofollow';
    if (item.poster) {
      const image = picture(post, item, n, '');
      image.addEventListener('error', () => image.remove());
      link.append(image);
    }
    link.append(make('span', `Watch on ${item.site}`, 'watch'));
    frame.append(link);
  }
  return frame;
}

export function mediaCard(post) {
  const node = make('article', '', 'clip'), items = make('div', '', 'frames'), about = make('div', '', 'prose');
  items.append(...post.items.map((item, n) => mediaItem(post, item, n)));
  const title = post.items.length === 1 && !post.text ? post.items[0].title : '';
  if (title) about.append(make('p', title));
  about.append(...blocks(post.text).map(toNode), make('p', `${post.author}, ${dayOf(post.at)}`, 'note'));
  node.append(items, about);
  return node;
}
if (typeof document !== 'undefined' && document.body?.dataset.page === 'media') {
  feedPage({ name: 'media', address: '/api/community/media', card: mediaCard, words: {
    count: (total) => `${total.toLocaleString('en-US')} ${total === 1 ? 'post' : 'posts'}. New ones show up here on their own.`,
    none: 'Nothing posted yet.',
    failed: 'The pictures and videos aren’t loading right now. They’re also in our Discord.',
    olderFailed: 'Older posts aren’t loading right now. Try again in a minute.',
  } });
}
