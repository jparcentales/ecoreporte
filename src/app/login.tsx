import { useEffect, useState } from 'react';
import { Link, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Campo } from '@/components/Campo';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { validarLogin } from '@/seguridad/validacion';

export default function LoginScreen() {
  const { iniciarSesion, bloqueadoHasta } = useSesion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);
  const [ahora, setAhora] = useState(0);

  useEffect(() => {
    if (!bloqueadoHasta) return;
    const reloj = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(reloj);
  }, [bloqueadoHasta]);

  const segundosRestantes = bloqueadoHasta && ahora
    ? Math.max(0, Math.ceil((bloqueadoHasta - ahora) / 1000))
    : 0;

  const ingresar = async () => {
    const error = validarLogin(correo, contrasena);
    if (error) { setMensaje(error); return; }
    setCargando(true);
    setMensaje('');
    try {
      await iniciarSesion(correo, contrasena);
    } catch (resultado) {
      setMensaje(resultado instanceof Error ? resultado.message : 'No se pudo iniciar sesión.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.pantalla} keyboardShouldPersistTaps="handled">
      <View style={styles.marca}><Text style={styles.icono}>🌱</Text><Text style={styles.titulo}>EcoReporte Cuenca</Text><Text style={styles.subtitulo}>Inicia sesión para ver tus reportes</Text></View>
      <View style={styles.tarjeta}>
        <Campo etiqueta="Correo" value={correo} onChangeText={(v) => { setCorreo(v); setMensaje(''); }} placeholder="nombre@correo.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} accessibilityLabel="Correo" />
        <Campo etiqueta="Contraseña" value={contrasena} onChangeText={(v) => { setContrasena(v); setMensaje(''); }} placeholder="Tu contraseña" secureTextEntry accessibilityLabel="Contraseña" />
        {mensaje ? <Text accessibilityRole="alert" style={styles.error}>{mensaje}</Text> : null}
        {segundosRestantes > 0 ? <Text style={styles.bloqueo}>Espera {segundosRestantes} s para volver a intentarlo.</Text> : null}
        <Pressable onPress={ingresar} disabled={cargando || segundosRestantes > 0} style={[styles.boton, (cargando || segundosRestantes > 0) && styles.deshabilitado]} accessibilityRole="button">
          <Text style={styles.textoBoton}>{cargando ? 'Ingresando…' : 'Ingresar'}</Text>
        </Pressable>
        <View style={styles.enlaceFila}><Text style={styles.secundario}>¿No tienes cuenta? </Text><Link href={'/registro' as Href} style={styles.enlace}>Regístrate</Link></View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flexGrow: 1, justifyContent: 'center', backgroundColor: Colores.primario, padding: 20 },
  marca: { alignItems: 'center', marginBottom: 24 },
  icono: { fontSize: 42 },
  titulo: { color: '#FFFFFF', fontSize: 25, fontWeight: '800', marginTop: 7 },
  subtitulo: { color: Colores.acento, marginTop: 6 },
  tarjeta: { backgroundColor: Colores.fondo, borderRadius: 18, padding: 18 },
  error: { color: Colores.error, marginTop: 12, fontWeight: '600' },
  bloqueo: { color: Colores.error, marginTop: 10, fontWeight: '700' },
  boton: { backgroundColor: Colores.acento, alignItems: 'center', padding: 14, borderRadius: 12, marginTop: 18 },
  deshabilitado: { opacity: 0.55 },
  textoBoton: { color: Colores.primario, fontWeight: '800', fontSize: 16 },
  enlaceFila: { flexDirection: 'row', justifyContent: 'center', marginTop: 18 },
  secundario: { color: Colores.textoSuave },
  enlace: { color: Colores.primario, fontWeight: '800' },
});
