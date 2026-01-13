// src/api/musicApi.ts

export type OnlineSong = {
  id: string;
  title: string;
  subtitle: string; // artist
  image: string;
  url: string;      // preview URL
  duration: number; // seconds
};

/* ================================
   iTunes Search (RECOMMENDED)
   ================================ */

export async function searchItunes(query: string): Promise<OnlineSong[]> {
  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(
        query
      )}&entity=song&limit=25`
    );

    if (!res.ok) {
      console.warn('iTunes API error:', res.status);
      return [];
    }

    const json = (await res.json()) as {
      results?: any[];
    };

    return (json.results ?? [])
      .filter(item => item.previewUrl)
      .map(item => ({
        id: String(item.trackId),
        title: item.trackName,
        subtitle: item.artistName,
        image: item.artworkUrl100,
        url: item.previewUrl, // ✅ playable 30s preview
        duration: Math.floor((item.trackTimeMillis ?? 0) / 1000),
      }));
  } catch (err) {
    console.warn('iTunes search failed', err);
    return [];
  }
}