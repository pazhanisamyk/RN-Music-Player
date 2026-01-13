import SQLite from 'react-native-sqlite-storage';
import { getDB } from './db';

export async function initDatabase(): Promise<void> {
  const db = await getDB();

  await db.transaction((tx: SQLite.Transaction) => {
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS songs (
        id TEXT PRIMARY KEY,
        title TEXT,
        artist TEXT,
        album TEXT,
        duration INTEGER,
        path TEXT,
        artwork TEXT
      )
    `);

    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS playlists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT
      )
    `);

    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS playlist_songs (
        playlistId INTEGER,
        songId TEXT,
        PRIMARY KEY (playlistId, songId)
      )
    `);

    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS favorites (
        songId TEXT PRIMARY KEY
      )
    `);
  });
}
