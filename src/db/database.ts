import type { SQLiteDatabase } from 'expo-sqlite';

const VERSION_BD = 2;

/** Actualiza el esquema sin eliminar los reportes creados en la versión anterior. */
export async function migrarBaseDeDatos(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const fila = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let versionActual = fila?.user_version ?? 0;
  if (versionActual >= VERSION_BD) return;

  if (versionActual < 1) {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS reportes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        categoria TEXT NOT NULL,
        barrio TEXT NOT NULL,
        resuelto INTEGER NOT NULL DEFAULT 0,
        creado_en TEXT NOT NULL
      );
    `);
    versionActual = 1;
    await db.execAsync('PRAGMA user_version = 1;');
  }

  if (versionActual < 2) {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        correo TEXT NOT NULL UNIQUE,
        hash TEXT NOT NULL,
        sal TEXT NOT NULL,
        creado_en TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sesiones (
        token TEXT PRIMARY KEY,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        expira_en TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sesiones_usuario ON sesiones(usuario_id);
    `);

    const columnas = await db.getAllAsync<{ name: string }>('PRAGMA table_info(reportes)');
    if (!columnas.some((columna) => columna.name === 'usuario_id')) {
      await db.execAsync('ALTER TABLE reportes ADD COLUMN usuario_id INTEGER REFERENCES usuarios(id);');
    }
    await db.execAsync(`PRAGMA user_version = ${VERSION_BD};`);
  }
}
