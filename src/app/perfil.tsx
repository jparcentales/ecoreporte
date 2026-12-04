import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { borrarPerfil, obtenerPerfil, PERFIL_VACIO, guardarPerfil, validarPerfil, type Perfil } from '@/storage/perfil';

export default function PerfilScreen() {
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_VACIO);
  const [mensaje, setMensaje] = useState('');
  const [esError, setEsError] = useState(false);

  useEffect(() => {
    let activo = true;
    obtenerPerfil().then((guardado) => {
      if (activo) setPerfil(guardado);
    }).catch(() => {
      if (activo) {
        setMensaje('No se pudo leer el perfil guardado.');
        setEsError(true);
      }
    });
    return () => { activo = false; };
  }, []);

  const actualizar = (campo: keyof Perfil, valor: string) => {
    setPerfil((actual) => ({ ...actual, [campo]: valor }));
    setMensaje('');
  };

  const guardar = useCallback(async () => {
    const error = validarPerfil(perfil);
    if (error) {
      setMensaje(error);
      setEsError(true);
      return;
    }
    try {
      const limpio = { nombre: perfil.nombre.trim(), barrio: perfil.barrio.trim(), correo: perfil.correo.trim() };
      await guardarPerfil(limpio);
      setPerfil(limpio);
      setMensaje('Perfil guardado en el teléfono.');
      setEsError(false);
    } catch {
      setMensaje('No se pudo guardar el perfil.');
      setEsError(true);
    }
  }, [perfil]);

  const confirmarBorrado = () => {
    Alert.alert('Borrar perfil', 'Se eliminarán los datos guardados del perfil.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Borrar perfil',
        style: 'destructive',
        onPress: async () => {
          try {
            await borrarPerfil();
            setPerfil(PERFIL_VACIO);
            setMensaje('Perfil borrado.');
            setEsError(false);
          } catch {
            setMensaje('No se pudo borrar el perfil.');
            setEsError(true);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.pantalla} contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>Mi perfil</Text>
      <Text style={styles.intro}>Tus datos se guardan en este teléfono con AsyncStorage.</Text>
      <View style={styles.tarjeta}>
        <Text style={styles.etiqueta}>Nombre *</Text>
        <TextInput value={perfil.nombre} onChangeText={(valor) => actualizar('nombre', valor)} placeholder="Tu nombre" placeholderTextColor={Colores.textoSuave} style={styles.input} accessibilityLabel="Nombre" />
        <Text style={styles.etiqueta}>Barrio</Text>
        <TextInput value={perfil.barrio} onChangeText={(valor) => actualizar('barrio', valor)} placeholder="Tu barrio" placeholderTextColor={Colores.textoSuave} style={styles.input} accessibilityLabel="Barrio" />
        <Text style={styles.etiqueta}>Correo (opcional)</Text>
        <TextInput value={perfil.correo} onChangeText={(valor) => actualizar('correo', valor)} placeholder="nombre@correo.com" placeholderTextColor={Colores.textoSuave} style={styles.input} keyboardType="email-address" autoCapitalize="none" accessibilityLabel="Correo electrónico" />
        {mensaje !== '' && <Text style={[styles.mensaje, esError && styles.error]}>{mensaje}</Text>}
        {!esError && perfil.nombre.trim().length >= 3 && mensaje === '' && <Text style={styles.saludo}>¡Hola, {perfil.nombre.trim()}! 🌱</Text>}
        <Pressable onPress={guardar} style={styles.boton} accessibilityRole="button">
          <Text style={styles.textoBoton}>Guardar perfil</Text>
        </Pressable>
        <Pressable onPress={confirmarBorrado} style={styles.botonBorrar} accessibilityRole="button">
          <Text style={styles.textoBorrar}>Borrar perfil</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo },
  contenido: { padding: 18, paddingBottom: 36 },
  titulo: { color: Colores.primario, fontSize: 26, fontWeight: '800' },
  intro: { color: Colores.textoSuave, fontSize: 15, lineHeight: 22, marginTop: 6 },
  tarjeta: { backgroundColor: Colores.tarjeta, borderRadius: 18, padding: 18, marginTop: 20, borderColor: Colores.borde, borderWidth: 1 },
  etiqueta: { color: Colores.texto, fontWeight: '700', marginTop: 12, marginBottom: 7 },
  input: { backgroundColor: '#FAF9FC', borderColor: Colores.borde, borderWidth: 1, borderRadius: 12, color: Colores.texto, paddingHorizontal: 12, paddingVertical: 12, fontSize: 15 },
  mensaje: { color: Colores.exito, marginTop: 13, fontWeight: '700' },
  error: { color: Colores.error },
  saludo: { color: Colores.primario, fontWeight: '700', marginTop: 15 },
  boton: { backgroundColor: Colores.primario, alignItems: 'center', padding: 13, borderRadius: 12, marginTop: 18 },
  textoBoton: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
  botonBorrar: { alignItems: 'center', padding: 12, borderRadius: 12, marginTop: 8, borderColor: '#FECACA', borderWidth: 1 },
  textoBorrar: { color: Colores.error, fontWeight: '700' },
});
