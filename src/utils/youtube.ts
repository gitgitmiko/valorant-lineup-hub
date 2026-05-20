const EMBED_BASE = 'https://www.youtube.com/embed';
const WATCH_BASE = 'https://www.youtube.com/watch';
const THUMB_BASE = 'https://i.ytimg.com/vi';

export function buildEmbedUrl(videoId: string): string {
  return `${EMBED_BASE}/${videoId}`;
}

export function buildWatchUrl(videoId: string): string {
  return `${WATCH_BASE}?v=${videoId}`;
}

export function buildThumbnailUrl(videoId: string, quality: 'default' | 'hq' | 'maxres' = 'hq'): string {
  const suffix = quality === 'default' ? 'default' : quality === 'hq' ? 'hqdefault' : 'maxresdefault';
  return `${THUMB_BASE}/${videoId}/${suffix}.jpg`;
}

export function extractVideoId(urlOrId: string): string | null {
  const trimmed = urlOrId.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function parseIso8601Duration(iso: string | undefined): number | null {
  if (!iso) return null;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return null;
  const hours = parseInt(match[1] ?? '0', 10);
  const minutes = parseInt(match[2] ?? '0', 10);
  const seconds = parseInt(match[3] ?? '0', 10);
  return hours * 3600 + minutes * 60 + seconds;
}
