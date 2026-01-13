import SQLite from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDB(): Promise<SQLite.SQLiteDatabase> {
  if (databasePromise) {
    return databasePromise;
  }

  databasePromise = SQLite.openDatabase({
    name: 'music.db',
    location: 'default',
  }).then(db => {
    return db;
  }).catch(err => {
    databasePromise = null;
    throw err;
  });

  return databasePromise;
}
