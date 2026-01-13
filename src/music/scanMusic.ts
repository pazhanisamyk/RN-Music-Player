import { getAll } from 'react-native-get-music-files';
import { Platform } from 'react-native';

export type LocalSong = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds
  path: string;
  artwork?: string; // optional
};

export async function scanLocalMusic(): Promise<LocalSong[]> {
  try {
    const results = await getAll({
      coverQuality: 50,
    });

    if (!results) {
      return [];
    }

    // Handle string return case (likely error or empty)
    if (typeof results === 'string') {
      console.warn('Got string result from getAll:', results);
      return [];
    }

    if (!Array.isArray(results)) {
      return [];
    }

    return results.map((track: any) => ({
      id: track.url || Math.random().toString(), // Use url as id if id is missing
      title: track.title || 'Unknown Title',
      artist: track.artist || 'Unknown Artist',
      album: track.album || 'Unknown Album',
      duration: track.duration ? (typeof track.duration === 'string' ? parseFloat(track.duration) / 1000 : track.duration / 1000) : 0,
      path: Platform.OS === 'android' && track.url && !track.url.startsWith('file://') ? `file://${track.url}` : track.url,
      artwork: track.cover || undefined,
    }));
  } catch (err) {
    console.error('Error scanning music with react-native-get-music-files:', err);
    return [];
  }
}
