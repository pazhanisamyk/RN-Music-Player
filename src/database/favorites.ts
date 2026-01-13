import { getDB } from './db';

export async function toggleFavorite(songId: string): Promise<boolean> {
  const db = await getDB();

  // 1. Check if it exists
  const [results] = await db.executeSql(
    'SELECT songId FROM favorites WHERE songId = ?',
    [songId],
  );

  if (results.rows.length > 0) {
    // 2. If exists, delete
    await db.executeSql('DELETE FROM favorites WHERE songId = ?', [songId]);
    return false;
  } else {
    // 3. If not, insert
    await db.executeSql('INSERT INTO favorites (songId) VALUES (?)', [songId]);
    return true;
  }
}

export async function isSongFavorite(songId: string): Promise<boolean> {
  const db = await getDB();
  const [results] = await db.executeSql(
    'SELECT songId FROM favorites WHERE songId = ?',
    [songId],
  );
  return results.rows.length > 0;
}

export async function getFavorites(): Promise<any[]> {
  const db = await getDB();
  const [results] = await db.executeSql(
    `
    SELECT s.*
    FROM songs s
    JOIN favorites f ON s.id = f.songId
    `,
    [],
  );
  return results.rows.raw();
}
