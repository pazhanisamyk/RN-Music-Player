import SQLite from 'react-native-sqlite-storage';
import { getDB } from './db';
import { LocalSong, scanLocalMusic } from '../music/scanMusic';
import { requestMusicPermission } from '../music/permissions';

export async function insertSongs(songs: LocalSong[]): Promise<void> {
  const db = await getDB();

  await db.transaction(tx => {
    songs.forEach(s => {
      tx.executeSql(
        `
        INSERT OR REPLACE INTO songs
        (id, title, artist, album, duration, path, artwork)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [s.id, s.title, s.artist, s.album, s.duration, s.path, s.artwork],
      );
    });
  });
}

export async function getAllSongs(): Promise<LocalSong[]> {
  const db = await getDB();
  const [results] = await db.executeSql('SELECT * FROM songs');
  return results.rows.raw() as LocalSong[];
}

export async function loadAndInsertMusic(): Promise<LocalSong[]> {
  const granted = await requestMusicPermission();
  if (!granted) {
    console.warn('Permission denied for reading music');
    return [];
  }

  const songs = await scanLocalMusic();
  await insertSongs(songs);
  return songs;
}
