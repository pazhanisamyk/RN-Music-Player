import * as RNFS from 'react-native-fs';
import { parseLRC, LyricLine } from './lrcParser';

type LrcLibResponse = {
  syncedLyrics?: string;
  plainLyrics?: string;
};

export async function loadLyrics(songPath: string): Promise<LyricLine[]> {
  let lrcPath = songPath.replace(/\.\w+$/, '.lrc');

  // Strip file:// prefix for RNFS if present
  if (lrcPath.startsWith('file://')) {
    lrcPath = lrcPath.replace('file://', '');
  }

  try {
    const exists = await RNFS.exists(lrcPath);
    if (!exists) return [];

    const content = await RNFS.readFile(lrcPath, 'utf8');
    return parseLRC(content);
  } catch (err) {
    console.error('Error loading lyrics:', err);
    return [];
  }
}


/* ===========================
   ONLINE LYRICS FETCH (LRCLIB)
=========================== */
export type LyricsData = {
  synced?: string;
  plain?: string;
};

export async function fetchOnlineLyrics(
  artist?: string,
  title?: string,
): Promise<LyricsData | null> {
  if (!artist || !title) return null;

  try {
    const getUrl = `https://lrclib.net/api/get?artist_name=${encodeURIComponent(
      artist,
    )}&track_name=${encodeURIComponent(title)}`;

    const res = await fetch(getUrl);
    if (res.ok) {
      const data: any = await res.json();
      if (data.syncedLyrics || data.plainLyrics) {
        return {
          synced: data.syncedLyrics || undefined,
          plain: data.plainLyrics || undefined,
        };
      }
    }

    const searchUrl = `https://lrclib.net/api/search?artist_name=${encodeURIComponent(
      artist,
    )}&track_name=${encodeURIComponent(title)}`;
    const searchRes = await fetch(searchUrl);
    if (searchRes.ok) {
      const results = (await searchRes.json()) as any[];
      if (results && Array.isArray(results) && results.length > 0) {
        const best = results.find(r => r.syncedLyrics || r.plainLyrics) || results[0];
        return {
          synced: best.syncedLyrics || undefined,
          plain: best.plainLyrics || undefined,
        };
      }
    }

    return null;
  } catch (error) {
    console.warn('Lyrics fetch failed:', error);
    return null;
  }
}