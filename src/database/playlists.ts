import SQLite from 'react-native-sqlite-storage';
import { getDB } from './db';

export async function createPlaylist(name: string): Promise<boolean> {
  const db = await getDB();

  return new Promise(resolve => {
    db.transaction((tx: SQLite.Transaction) => {
      tx.executeSql('INSERT INTO playlists (name) VALUES (?)', [name], () =>
        resolve(true),
      );
    });
  });
}

export async function getPlaylists(): Promise<any[]> {
  const db = await getDB();

  return new Promise(resolve => {
    db.transaction((tx: SQLite.Transaction) => {
      tx.executeSql(
        'SELECT * FROM playlists',
        [],
        (_: SQLite.Transaction, res: SQLite.ResultSet) => {
          resolve(res.rows.raw());
        },
      );
    });
  });
}

export async function addSongToPlaylist(
  playlistId: number,
  songId: string,
): Promise<void> {
  const db = await getDB();

  await db.transaction((tx: SQLite.Transaction) => {
    tx.executeSql(
      'INSERT INTO playlist_songs (playlistId, songId) VALUES (?, ?)',
      [playlistId, songId],
    );
  });
}

export async function getPlaylistSongs(playlistId: number): Promise<any[]> {
  const db = await getDB();

  return new Promise(resolve => {
    db.transaction((tx: SQLite.Transaction) => {
      tx.executeSql(
        `
        SELECT s.*
        FROM songs s
        JOIN playlist_songs p ON s.id = p.songId
        WHERE p.playlistId = ?
        `,
        [playlistId],
        (_: SQLite.Transaction, res: SQLite.ResultSet) => {
          resolve(res.rows.raw());
        },
      );
    });
  });
}
