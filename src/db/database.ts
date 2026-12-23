import * as SQLite from 'expo-sqlite';
import { SQLITE_SCHEMA_DDL } from './schema';
import { SEED_EXHIBITS, SEED_TOUR_STOPS, SEED_TOURS, SEED_VERSION } from '../data/seedData';

const DB_NAME = 'dau_viet_museum.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
  }
  return dbInstance;
}

export async function initAndSeedDatabase(): Promise<{
  exhibitCount: number;
  tourCount: number;
}> {
  const db = await getDatabase();
  await db.execAsync(SQLITE_SCHEMA_DDL);

  const versionRow = await db.getFirstAsync<{ value: string | null }>(
    `SELECT value FROM app_preferences WHERE key = 'seed_version'`
  );

  if (!versionRow || versionRow.value !== SEED_VERSION) {
    const now = new Date().toISOString();

    await db.withTransactionAsync(async () => {
      for (const ex of SEED_EXHIBITS) {
        await db.runAsync(
          `INSERT OR REPLACE INTO exhibits
            (code, title, room, theme, description, image_key, audio_key, audio_duration_sec, visit_minutes, has_3d_model)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            ex.code,
            ex.title,
            ex.room,
            ex.theme,
            ex.description,
            ex.imageKey,
            ex.audioKey,
            ex.audioDurationSec,
            ex.visitMinutes,
            ex.has3dModel ? 1 : 0,
          ]
        );
      }

      for (const t of SEED_TOURS) {
        await db.runAsync(
          `INSERT OR REPLACE INTO tours
            (id, title, theme, description, cover_image_key, estimated_minutes)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [t.id, t.title, t.theme, t.description, t.coverImageKey, t.estimatedMinutes]
        );
      }

      for (const s of SEED_TOUR_STOPS) {
        await db.runAsync(
          `INSERT OR REPLACE INTO tour_stops (tour_id, exhibit_code, stop_order)
           VALUES (?, ?, ?)`,
          [s.tourId, s.exhibitCode, s.stopOrder]
        );
      }

      await db.runAsync(
        `INSERT OR REPLACE INTO app_preferences (key, value, updated_at)
         VALUES ('seed_version', ?, ?)`,
        [SEED_VERSION, now]
      );
      await db.runAsync(
        `INSERT OR IGNORE INTO app_preferences (key, value, updated_at)
         VALUES ('active_tour_id', NULL, ?)`,
        [now]
      );
    });
  }

  const exCount = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM exhibits`
  );
  const tourCount = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM tours`
  );

  return {
    exhibitCount: exCount?.count ?? 0,
    tourCount: tourCount?.count ?? 0,
  };
}
