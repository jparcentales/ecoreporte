export type DatosRegistro = {
  nombre: string;
  correo: string;
  contrasena: string;
  confirmacion: string;
};

export const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const normalizarCorreo = (correo: string) => correo.trim().toLowerCase();

export const REGLAS_CONTRASENA: { texto: string; cumple: (valor: string) => boolean }[] = [
  { texto: 'Al menos 8 caracteres', cumple: (valor) => valor.length >= 8 },
  { texto: 'Una letra', cumple: (valor) => /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(valor) },
  { texto: 'Un número', cumple: (valor) => /\d/.test(valor) },
];

export function validarRegistro(datos: DatosRegistro): string | null {
  if (datos.nombre.trim().length < 3) return 'El nombre debe tener al menos 3 caracteres.';
  if (!REGEX_CORREO.test(normalizarCorreo(datos.correo))) return 'El correo no tiene un formato válido.';
  const reglaPendiente = REGLAS_CONTRASENA.find((regla) => !regla.cumple(datos.contrasena));
  if (reglaPendiente) return `La contraseña necesita: ${reglaPendiente.texto.toLowerCase()}.`;
  if (datos.contrasena !== datos.confirmacion) return 'Las contraseñas no coinciden.';
  return null;
}

export function validarLogin(correo: string, contrasena: string): string | null {
  if (!REGEX_CORREO.test(normalizarCorreo(correo))) return 'Escribe un correo válido.';
  if (contrasena.length === 0) return 'Escribe tu contraseña.';
  return null;
}
