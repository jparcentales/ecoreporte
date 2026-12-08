import AsyncStorage from '@react-native-async-storage/async-storage';

const clavePerfil = (usuarioId: number) => `@ecoreporte/perfil/${usuarioId}`;

export type Perfil = { barrio: string };
export const PERFIL_VACIO: Perfil = { barrio: '' };

export function validarPerfil(perfil: Perfil): string | null {
  if (perfil.barrio.trim().length < 3) return 'El barrio debe tener al menos 3 caracteres.';
  return null;
}

export async function guardarPerfil(usuarioId: number, perfil: Perfil): Promise<void> {
  await AsyncStorage.setItem(clavePerfil(usuarioId), JSON.stringify({ barrio: perfil.barrio.trim() }));
}

export async function obtenerPerfil(usuarioId: number): Promise<Perfil> {
  const texto = await AsyncStorage.getItem(clavePerfil(usuarioId));
  if (texto === null) return PERFIL_VACIO;
  try {
    const dato: unknown = JSON.parse(texto);
    if (typeof dato === 'object' && dato !== null && 'barrio' in dato && typeof dato.barrio === 'string') {
      return { barrio: dato.barrio };
    }
    return PERFIL_VACIO;
  } catch {
    return PERFIL_VACIO;
  }
}
