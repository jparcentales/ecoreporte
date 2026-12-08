import { useState } from 'react';
import { Link, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Campo } from '@/components/Campo';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { REGLAS_CONTRASENA, validarRegistro, type DatosRegistro } from '@/seguridad/validacion';

const VACIO: DatosRegistro = { nombre: '', correo: '', contrasena: '', confirmacion: '' };

export default function RegistroScreen() {
  const { registrar } = useSesion();
  const [datos, setDatos] = useState(VACIO);
  const [barrio, setBarrio] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  const cambiar = (campo: keyof DatosRegistro, valor: string) => {
    setDatos((actual) => ({ ...actual, [campo]: valor }));
    setMensaje('');
  };

  const crearCuenta = async () => {
    const error = validarRegistro(datos);
    if (error) { setMensaje(error); return; }
    if (barrio.trim().length < 3) { setMensaje('El barrio debe tener al menos 3 caracteres.'); return; }
    setCargando(true);
    setMensaje('');
    try {
      await registrar(datos, barrio);
    } catch (resultado) {
      setMensaje(resultado instanceof Error ? resultado.message : 'No se pudo crear la cuenta.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.pantalla} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>Crear cuenta</Text>
      <Text style={styles.intro}>Tus reportes se guardarán en tu cuenta local.</Text>
      <View style={styles.tarjeta}>
        <Campo etiqueta="Nombre" value={datos.nombre} onChangeText={(v) => cambiar('nombre', v)} placeholder="Tu nombre" autoCapitalize="words" accessibilityLabel="Nombre" />
        <Campo etiqueta="Correo" value={datos.correo} onChangeText={(v) => cambiar('correo', v)} placeholder="nombre@correo.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} accessibilityLabel="Correo" />
        <Campo etiqueta="Contraseña" value={datos.contrasena} onChangeText={(v) => cambiar('contrasena', v)} placeholder="Crea una contraseña" secureTextEntry accessibilityLabel="Contraseña" />
        <View style={styles.reglas}>
          {REGLAS_CONTRASENA.map((regla) => {
            const cumple = regla.cumple(datos.contrasena);
            return <Text key={regla.texto} style={[styles.regla, cumple && styles.reglaCumple]}>{cumple ? '✓' : '•'} {regla.texto}</Text>;
          })}
        </View>
        <Campo etiqueta="Confirmar contraseña" value={datos.confirmacion} onChangeText={(v) => cambiar('confirmacion', v)} placeholder="Repite la contraseña" secureTextEntry accessibilityLabel="Confirmar contraseña" />
        <Campo etiqueta="Barrio" value={barrio} onChangeText={(v) => { setBarrio(v); setMensaje(''); }} placeholder="Ej. El Vecino" autoCapitalize="words" accessibilityLabel="Barrio" />
        {mensaje ? <Text accessibilityRole="alert" style={styles.error}>{mensaje}</Text> : null}
        <Pressable onPress={crearCuenta} disabled={cargando} style={[styles.boton, cargando && styles.deshabilitado]} accessibilityRole="button">
          <Text style={styles.textoBoton}>{cargando ? 'Creando…' : 'Crear cuenta'}</Text>
        </Pressable>
        <View style={styles.enlaceFila}><Text style={styles.secundario}>¿Ya tienes cuenta? </Text><Link href={'/login' as Href} style={styles.enlace}>Inicia sesión</Link></View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flexGrow: 1, justifyContent: 'center', backgroundColor: Colores.primario, padding: 20 },
  titulo: { color: '#FFFFFF', fontSize: 27, fontWeight: '800' },
  intro: { color: Colores.acento, marginTop: 6, marginBottom: 17 },
  tarjeta: { backgroundColor: Colores.fondo, borderRadius: 18, padding: 18 },
  reglas: { marginTop: 8, paddingVertical: 3, gap: 4 },
  regla: { color: Colores.textoSuave, fontSize: 13 },
  reglaCumple: { color: Colores.exito, fontWeight: '700' },
  error: { color: Colores.error, marginTop: 12, fontWeight: '600' },
  boton: { backgroundColor: Colores.acento, alignItems: 'center', padding: 14, borderRadius: 12, marginTop: 18 },
  deshabilitado: { opacity: 0.55 },
  textoBoton: { color: Colores.primario, fontWeight: '800', fontSize: 16 },
  enlaceFila: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  secundario: { color: Colores.textoSuave },
  enlace: { color: Colores.primario, fontWeight: '800' },
});
