import type { SQLiteDatabase } from 'expo-sqlite';

import { compararSeguro, generarSal, generarToken, hashContrasena } from '@/seguridad/cifrado';
import { normalizarCorreo, validarLogin, validarRegistro, type DatosRegistro } from '@/seguridad/validacion';

export type Usuario = { id: number; nombre: string; correo: string };
export const ERROR_CREDENCIALES = 'Correo o contraseña incorrectos.';
const DIAS_SESION = 7;

/** Registra una cuenta; la base guarda solo el hash y la sal, nunca la contraseña. */
export async function registrarUsuario(db: SQLiteDatabase, datos: DatosRegistro): Promise<Usuario> {
  const error = validarRegistro(datos);
  if (error) throw new Error(error);

  const correo = normalizarCorreo(datos.correo);
  const existe = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM usuarios WHERE correo = ?',
    correo
  );
  if (existe) throw new Error('Ese correo ya está registrado.');

  const sal = await generarSal();
  const hash = await hashContrasena(datos.contrasena, sal);
  try {
    const resultado = await db.runAsync(
      'INSERT INTO usuarios (nombre, correo, hash, sal, creado_en) VALUES (?, ?, ?, ?, ?)',
      datos.nombre.trim(), correo, hash, sal, new Date().toISOString()
    );
    const id = resultado.lastInsertRowId;

    // Los reportes heredados de la semana 7 aún no tenían dueño; se asignan al primer usuario local.
    await db.runAsync('UPDATE reportes SET usuario_id = ? WHERE usuario_id IS NULL', id);
    return { id, nombre: datos.nombre.trim(), correo };
  } catch (errorRegistro) {
    const yaExiste = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM usuarios WHERE correo = ?', correo
    );
    if (yaExiste) throw new Error('Ese correo ya está registrado.');
    throw errorRegistro;
  }
}

/** Devuelve un mensaje idéntico cuando el correo no existe o la clave no coincide. */
export async function verificarCredenciales(
  db: SQLiteDatabase,
  correoIngresado: string,
  contrasena: string
): Promise<Usuario> {
  const errorValidacion = validarLogin(correoIngresado, contrasena);
  if (errorValidacion) throw new Error(errorValidacion);

  const fila = await db.getFirstAsync<Usuario & { hash: string; sal: string }>(
    'SELECT id, nombre, correo, hash, sal FROM usuarios WHERE correo = ?',
    normalizarCorreo(correoIngresado)
  );
  if (!fila) throw new Error(ERROR_CREDENCIALES);

  const hashIngresado = await hashContrasena(contrasena, fila.sal);
  if (!compararSeguro(hashIngresado, fila.hash)) throw new Error(ERROR_CREDENCIALES);
  return { id: fila.id, nombre: fila.nombre, correo: fila.correo };
}

export async function crearSesion(db: SQLiteDatabase, usuarioId: number): Promise<string> {
  const token = await generarToken();
  const expira = new Date(Date.now() + DIAS_SESION * 24 * 60 * 60 * 1000).toISOString();
  await db.runAsync(
    'INSERT INTO sesiones (token, usuario_id, expira_en) VALUES (?, ?, ?)',
    token, usuarioId, expira
  );
  return token;
}

export async function usuarioDeSesion(db: SQLiteDatabase, token: string): Promise<Usuario | null> {
  return db.getFirstAsync<Usuario>(
    `SELECT u.id, u.nombre, u.correo
       FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
      WHERE s.token = ? AND s.expira_en > ?`,
    token, new Date().toISOString()
  );
}

export async function eliminarSesion(db: SQLiteDatabase, token: string): Promise<void> {
  await db.runAsync('DELETE FROM sesiones WHERE token = ?', token);
}
