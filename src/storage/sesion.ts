import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const CLAVE_TOKEN = 'ecoreporte_token';
const esWeb = Platform.OS === 'web';

function almacenamientoWeb(): Storage {
  if (typeof localStorage === 'undefined') throw new Error('El almacenamiento del navegador no está disponible.');
  return localStorage;
}

export async function guardarToken(token: string): Promise<void> {
  if (esWeb) {
    almacenamientoWeb().setItem(CLAVE_TOKEN, token);
    return;
  }
  await SecureStore.setItemAsync(CLAVE_TOKEN, token);
}

export async function leerToken(): Promise<string | null> {
  if (esWeb) return almacenamientoWeb().getItem(CLAVE_TOKEN);
  return SecureStore.getItemAsync(CLAVE_TOKEN);
}

export async function borrarToken(): Promise<void> {
  if (esWeb) {
    almacenamientoWeb().removeItem(CLAVE_TOKEN);
    return;
  }
  await SecureStore.deleteItemAsync(CLAVE_TOKEN);
}
