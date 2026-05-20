import { env } from '../config/env.js';
import type { YouTubeSearchItem, YouTubeVideoDetails } from '../modules/youtube.types.js';
import { buildThumbnailUrl, parseIso8601Duration } from '../utils/youtube.js';

const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

interface YouTubeApiSearchResponse {
  items?: Array<{
    id: { videoId?: string };
    snippet: {
      title: string;
      description: string;
      channelId: string;
      channelTitle: string;
      publishedAt: string;
      thumbnails: { high?: { url: string }; medium?: { url: string } };
    };
  }>;
}

interface YouTubeApiVideosResponse {
  items?: Array<{
    id: string;
    snippet: {
      title: string;
      description: string;
      channelId: string;
      channelTitle: string;
      publishedAt: string;
      thumbnails: { high?: { url: string } };
    };
    statistics?: { viewCount?: string; likeCount?: string };
    contentDetails?: { duration?: string };
  }>;
}

export class YouTubeService {
  private readonly apiKey = env.YOUTUBE_API_KEY;

  async search(query: string, maxResults: number): Promise<YouTubeSearchItem[]> {
    const params = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      q: query,
      maxResults: String(Math.min(maxResults, 50)),
      order: 'date',
      relevanceLanguage: 'en',
      safeSearch: 'none',
      key: this.apiKey,
    });

    const res = await fetch(`${YOUTUBE_API_BASE}/search?${params}`);
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`YouTube search failed (${res.status}): ${body}`);
    }

    const data = (await res.json()) as YouTubeApiSearchResponse;
    const items: YouTubeSearchItem[] = [];

    for (const item of data.items ?? []) {
      const videoId = item.id.videoId;
      if (!videoId) continue;
      const thumb =
        item.snippet.thumbnails.high?.url ??
        item.snippet.thumbnails.medium?.url ??
        buildThumbnailUrl(videoId);
      items.push({
        videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        channelId: item.snippet.channelId,
        channelTitle: item.snippet.channelTitle,
        publishedAt: item.snippet.publishedAt,
        thumbnailUrl: thumb,
      });
    }
    return items;
  }

  async getVideoDetails(videoIds: string[]): Promise<YouTubeVideoDetails[]> {
    if (videoIds.length === 0) return [];

    const params = new URLSearchParams({
      part: 'snippet,statistics,contentDetails',
      id: videoIds.join(','),
      key: this.apiKey,
    });

    const res = await fetch(`${YOUTUBE_API_BASE}/videos?${params}`);
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`YouTube videos failed (${res.status}): ${body}`);
    }

    const data = (await res.json()) as YouTubeApiVideosResponse;
    return (data.items ?? []).map((item) => ({
      videoId: item.id,
      title: item.snippet.title,
      description: item.snippet.description,
      channelId: item.snippet.channelId,
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt,
      thumbnailUrl: item.snippet.thumbnails.high?.url ?? buildThumbnailUrl(item.id),
      viewCount: parseInt(item.statistics?.viewCount ?? '0', 10),
      likeCount: parseInt(item.statistics?.likeCount ?? '0', 10),
      durationSeconds: parseIso8601Duration(item.contentDetails?.duration),
    }));
  }
}

export const youtubeService = new YouTubeService();
