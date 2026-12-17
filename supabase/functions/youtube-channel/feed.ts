export const CHANNEL_ID = 'UC1F5vMu87N6j-Fez28eeWWA';
export const CHANNEL_URL = 'https://www.youtube.com/@NabilMosali4AI';

function decode(value: string) {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (entity, key: string) => {
    const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
    if (named[key]) return named[key];
    const code = key.startsWith('#x') ? parseInt(key.slice(2), 16) : parseInt(key.slice(1), 10);
    return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  });
}

export function parseChannelFeed(xml: string) {
  if (!xml.includes('<feed')) throw new Error('Invalid YouTube feed');
  const text = (entry: string, tag: string) => decode(entry.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))?.[1] || '').trim();
  return Array.from(xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)).flatMap((match) => {
    const entry = match[1];
    const id = text(entry, 'yt:videoId');
    if (text(entry, 'yt:channelId') !== CHANNEL_ID || !/^[\w-]{11}$/.test(id)) return [];
    const title = text(entry, 'title');
    if (!title) return [];
    const description = text(entry, 'media:description');
    const shorts = entry.includes(`https://www.youtube.com/shorts/${id}`);
    return [{
      id, title, title_ar: title, description, description_ar: description,
      author: text(entry, 'name'), created_at: text(entry, 'published'),
      category: shorts ? 'shorts' : 'video', duration: '', likes: null,
      views: entry.match(/<media:statistics\s+views="(\d+)"/)?.[1] || null,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      youtube_url: `https://www.youtube.com/watch?v=${id}`, featured: false,
    }];
  }).sort((a, b) => b.created_at.localeCompare(a.created_at));
}