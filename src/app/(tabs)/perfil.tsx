import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { obtenerPerfil, validarPerfil, guardarPerfil, type Perfil } from '@/storage/perfil';

export default function PerfilScreen() {
  const { usuario, cerrarSesion } = useSesion();
  const [perfil, setPerfil] = useState<Perfil>({ barrio: '' });
  const [mensaje, setMensaje] = useState('');
  const [esError, setEsError] = useState(false);
  const [cargando, setCargando] = useState(false);

  useFocusEffect(useCallback(() => {
    let activo = true;
    if (!usuario) return () => { activo = false; };
    obtenerPerfil(usuario.id).then((guardado) => {
      if (activo) setPerfil(guardado);
    }).catch(() => {
      if (activo) { setMensaje('No se pudo leer el perfil.'); setEsError(true); }
    });
    return () => { activo = false; };
  }, [usuario]));

  const guardar = async () => {
    if (!usuario) return;
    const error = validarPerfil(perfil);
    if (error) { setMensaje(error); setEsError(true); return; }
    try {
      await guardarPerfil(usuario.id, perfil);
      setPerfil({ barrio: perfil.barrio.trim() });
      setMensaje('Preferencias guardadas en este teléfono.');
      setEsError(false);
    } catch {
      setMensaje('No se pudo guardar el barrio.');
      setEsError(true);
    }
  };

  const salir = async () => {
    setCargando(true);
    try {
      await cerrarSesion();
    } catch {
      setMensaje('No se pudo cerrar la sesión. Inténtalo otra vez.');
      setEsError(true);
    } finally {
      setCargando(false);
    }
  };

  return (
    <ScrollView style={styles.pantalla} contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>Mi perfil</Text>
      <Text style={styles.intro}>Tu perfil y tus reportes pertenecen a esta cuenta.</Text>
      {usuario && <View style={styles.cuenta}><Text style={styles.nombre}>Hola, {usuario.nombre} 👋</Text><Text style={styles.correo}>{usuario.correo}</Text></View>}
      <View style={styles.tarjeta}>
        <Text style={styles.etiqueta}>Barrio</Text>
        <TextInput value={perfil.barrio} onChangeText={(barrio) => { setPerfil({ barrio }); setMensaje(''); }} placeholder="Tu barrio" placeholderTextColor={Colores.textoSuave} style={styles.input} accessibilityLabel="Barrio" />
        {mensaje ? <Text style={[styles.mensaje, esError && styles.error]}>{mensaje}</Text> : null}
        <Pressable onPress={guardar} style={styles.boton} accessibilityRole="button"><Text style={styles.textoBoton}>Guardar preferencias</Text></Pressable>
        <Pressable onPress={salir} disabled={cargando} style={styles.botonSalir} accessibilityRole="button"><Text style={styles.textoSalir}>{cargando ? 'Cerrando…' : 'Cerrar sesión'}</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo },
  contenido: { padding: 18, paddingBottom: 36 },
  titulo: { color: Colores.primario, fontSize: 26, fontWeight: '800' },
  intro: { color: Colores.textoSuave, fontSize: 15, lineHeight: 22, marginTop: 6 },
  cuenta: { backgroundColor: Colores.primario, borderRadius: 16, padding: 16, marginTop: 18 },
  nombre: { color: '#FFFFFF', fontWeight: '800', fontSize: 18 },
  correo: { color: Colores.acento, marginTop: 5 },
  tarjeta: { backgroundColor: Colores.tarjeta, borderRadius: 18, padding: 18, marginTop: 16, borderColor: Colores.borde, borderWidth: 1 },
  etiqueta: { color: Colores.texto, fontWeight: '700', marginBottom: 7 },
  input: { backgroundColor: '#FAF9FC', borderColor: Colores.borde, borderWidth: 1, borderRadius: 12, color: Colores.texto, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15 },
  mensaje: { color: Colores.exito, marginTop: 13, fontWeight: '700' },
  error: { color: Colores.error },
  boton: { backgroundColor: Colores.acento, alignItems: 'center', padding: 13, borderRadius: 12, marginTop: 18 },
  textoBoton: { color: Colores.primario, fontWeight: '800', fontSize: 16 },
  botonSalir: { alignItems: 'center', padding: 12, borderRadius: 12, marginTop: 12, borderColor: Colores.error, borderWidth: 1 },
  textoSalir: { color: Colores.error, fontWeight: '700' },
});
