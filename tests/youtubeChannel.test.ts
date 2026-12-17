import { describe, expect, test } from 'bun:test';
import { CHANNEL_ID, CHANNEL_URL, parseChannelFeed } from '../supabase/functions/youtube-channel/feed';

const entry = (channel = CHANNEL_ID, id = 's98Hm8MobEI', date = '2026-12-17T09:27:37+00:00') => `<entry><yt:channelId>${channel}</yt:channelId><yt:videoId>${id}</yt:videoId><title>Claude &amp; AI</title><author><name>Nabil Mosali</name></author><published>${date}</published><link href="https://www.youtube.com/shorts/${id}"/><media:description>Learn &lt;code&gt;</media:description><media:statistics views="123"/></entry>`;

describe('Official YouTube channel videos', () => {
  test('uses the channel supplied by the owner', () => expect(CHANNEL_URL).toBe('https://www.youtube.com/@NabilMosali4AI'));
  test('rejects videos from other channels', () => expect(parseChannelFeed(`<feed>${entry('UC-other')}</feed>`)).toEqual([]));
  test('returns real video links and decoded metadata without invented duration or likes', () => {
    const [video] = parseChannelFeed(`<feed>${entry()}</feed>`);
    expect(video).toMatchObject({ id: 's98Hm8MobEI', youtube_url: 'https://www.youtube.com/watch?v=s98Hm8MobEI', title: 'Claude & AI', description: 'Learn <code>', views: '123', category: 'shorts', duration: '', likes: null });
  });
  test('sorts newest uploads first', () => expect(parseChannelFeed(`<feed>${entry(CHANNEL_ID, 'abcdefghijk', '2026-12-01')}${entry()}</feed>`).map(v => v.id)).toEqual(['s98Hm8MobEI', 'abcdefghijk']));
  test('rejects malformed upstream responses', () => expect(() => parseChannelFeed('<html>Unavailable</html>')).toThrow());
  test('does not invent videos for an empty feed', () => expect(parseChannelFeed('<feed></feed>')).toEqual([]));
});