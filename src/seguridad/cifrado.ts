import * as Crypto from 'expo-crypto';

// La guía académica solicita estirar SHA-256 1000 veces. En producción, usa Argon2id o bcrypt.
export const ITERACIONES = 1000;

const aHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

/** Sal criptográficamente aleatoria de 16 bytes, única por cuenta. */
export async function generarSal(): Promise<string> {
  return aHex(await Crypto.getRandomBytesAsync(16));
}

/** Token de sesión aleatorio de 32 bytes. */
export async function generarToken(): Promise<string> {
  return aHex(await Crypto.getRandomBytesAsync(32));
}

/** Produce un hash hexadecimal de 64 caracteres; nunca se guarda la contraseña original. */
export async function hashContrasena(
  contrasena: string,
  sal: string,
  iteraciones = ITERACIONES
): Promise<string> {
  let hash = sal + contrasena;
  for (let vuelta = 0; vuelta < iteraciones; vuelta += 1) {
    hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, sal + hash);
  }
  return hash;
}

/** Compara hashes en tiempo constante respecto de su longitud. */
export function compararSeguro(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diferencia = 0;
  for (let indice = 0; indice < a.length; indice += 1) {
    diferencia |= a.charCodeAt(indice) ^ b.charCodeAt(indice);
  }
  return diferencia === 0;
}
