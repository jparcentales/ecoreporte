import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import {
  crearSesion, eliminarSesion, registrarUsuario, usuarioDeSesion, verificarCredenciales,
  type Usuario,
} from '@/db/usuarios';
import { guardarPerfil } from '@/storage/perfil';
import { borrarToken, guardarToken, leerToken } from '@/storage/sesion';
import type { DatosRegistro } from '@/seguridad/validacion';

const MAX_INTENTOS = 3;
const SEGUNDOS_BLOQUEO = 30;

type ValorSesion = {
  usuario: Usuario | null;
  cargando: boolean;
  errorCarga: string | null;
  bloqueadoHasta: number | null;
  reintentarCarga: () => void;
  registrar: (datos: DatosRegistro, barrio: string) => Promise<void>;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => Promise<void>;
};

const SesionContext = createContext<ValorSesion | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [intentoCarga, setIntentoCarga] = useState(0);
  const [intentosFallidos, setIntentosFallidos] = useState(0);
  const [bloqueadoHasta, setBloqueadoHasta] = useState<number | null>(null);

  useEffect(() => {
    let activo = true;
    const cargarSesion = async () => {
      try {
        setErrorCarga(null);
        const token = await leerToken();
        if (token) {
          const cuenta = await usuarioDeSesion(db, token);
          if (cuenta) {
            if (activo) setUsuario(cuenta);
          } else {
            await eliminarSesion(db, token);
            await borrarToken();
          }
        }
      } catch {
        if (activo) setErrorCarga('No se pudo verificar la sesión guardada.');
      } finally {
        if (activo) setCargando(false);
      }
    };
    void cargarSesion();
    return () => { activo = false; };
  }, [db, intentoCarga]);

  const reintentarCarga = useCallback(() => {
    setCargando(true);
    setIntentoCarga((intento) => intento + 1);
  }, []);

  const abrirSesion = useCallback(async (cuenta: Usuario) => {
    const token = await crearSesion(db, cuenta.id);
    try {
      await guardarToken(token);
      setUsuario(cuenta);
    } catch (error) {
      await eliminarSesion(db, token);
      throw error;
    }
  }, [db]);

  const registrar = useCallback(async (datos: DatosRegistro, barrio: string) => {
    const nuevo = await registrarUsuario(db, datos);
    if (barrio.trim()) await guardarPerfil(nuevo.id, { barrio: barrio.trim() });
    await abrirSesion(nuevo);
  }, [db, abrirSesion]);

  const iniciarSesion = useCallback(async (correo: string, contrasena: string) => {
    if (bloqueadoHasta && Date.now() < bloqueadoHasta) {
      const faltan = Math.ceil((bloqueadoHasta - Date.now()) / 1000);
      throw new Error(`Demasiados intentos. Espera ${faltan} s.`);
    }

    let cuenta: Usuario;
    try {
      cuenta = await verificarCredenciales(db, correo, contrasena);
    } catch (error) {
      const intentos = intentosFallidos + 1;
      if (intentos >= MAX_INTENTOS) {
        setIntentosFallidos(0);
        setBloqueadoHasta(Date.now() + SEGUNDOS_BLOQUEO * 1000);
        throw new Error(`Demasiados intentos. Espera ${SEGUNDOS_BLOQUEO} s.`);
      }
      setIntentosFallidos(intentos);
      throw error;
    }

    setIntentosFallidos(0);
    setBloqueadoHasta(null);
    await abrirSesion(cuenta);
  }, [db, abrirSesion, bloqueadoHasta, intentosFallidos]);

  const cerrarSesion = useCallback(async () => {
    const token = await leerToken();
    if (token) await eliminarSesion(db, token);
    await borrarToken();
    setUsuario(null);
  }, [db]);

  return (
    <SesionContext.Provider value={{
      usuario, cargando, errorCarga, bloqueadoHasta, reintentarCarga,
      registrar, iniciarSesion, cerrarSesion,
    }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion(): ValorSesion {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error('useSesion debe usarse dentro de SesionProvider.');
  return valor;
}
