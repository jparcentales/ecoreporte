import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ReporteItem } from '@/components/ReporteItem';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { CATEGORIAS, cambiarEstado, contarPendientes, contarReportes, crearReporte, eliminarReporte, listarReportes, type Categoria, type NuevoReporte, type Reporte } from '@/db/reportes';
import { obtenerPerfil } from '@/storage/perfil';

export default function ReportesScreen() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [totalReportes, setTotalReportes] = useState(0);
  const [pendientes, setPendientes] = useState(0);
  const [titulo, setTitulo] = useState('');
  const [barrio, setBarrio] = useState('');
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [filtro, setFiltro] = useState<Categoria | 'todas'>('todas');
  const [mensaje, setMensaje] = useState('');
  const [esError, setEsError] = useState(false);

  const mostrarMensaje = (texto: string, error = false) => {
    setMensaje(texto);
    setEsError(error);
  };

  const cargar = useCallback(async () => {
    if (!usuario) return;
    const [lista, total, cantidad] = await Promise.all([
      listarReportes(db, usuario.id, filtro === 'todas' ? undefined : filtro),
      contarPendientes(db, usuario.id),
      contarReportes(db, usuario.id),
    ]);
    setReportes(lista);
    setPendientes(total);
    setTotalReportes(cantidad);
  }, [db, filtro, usuario]);

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      (async () => {
        if (!usuario) return;
        const perfil = await obtenerPerfil(usuario.id);
        if (activo) {
          setBarrio((actual) => actual.trim() === '' ? perfil.barrio : actual);
          await cargar();
        }
      })().catch(() => mostrarMensaje('No se pudieron cargar los datos.', true));
      return () => { activo = false; };
    }, [cargar, usuario])
  );

  const guardar = async () => {
    if (!categoria) {
      mostrarMensaje('Elige una categoría.', true);
      return;
    }
    const datos: NuevoReporte = { titulo, categoria, barrio };
    try {
      if (!usuario) return;
      await crearReporte(db, usuario.id, datos);
      setTitulo('');
      setCategoria(null);
      mostrarMensaje('Reporte guardado en este teléfono.');
      await cargar();
    } catch (error) {
      mostrarMensaje(error instanceof Error ? error.message : 'No se pudo guardar el reporte.', true);
    }
  };

  const actualizarEstado = async (id: number, resuelto: boolean) => {
    if (!usuario) return;
    try {
      await cambiarEstado(db, id, usuario.id, resuelto);
      await cargar();
    } catch (error) {
      mostrarMensaje(error instanceof Error ? error.message : 'No se pudo actualizar el reporte.', true);
    }
  };

  const quitar = async (id: number) => {
    if (!usuario) return;
    try {
      await eliminarReporte(db, id, usuario.id);
      await cargar();
    } catch (error) {
      mostrarMensaje(error instanceof Error ? error.message : 'No se pudo eliminar el reporte.', true);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.pantalla} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <FlatList
        data={reportes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <ReporteItem reporte={item} onCambiarEstado={actualizarEstado} onEliminar={quitar} />}
        ListHeaderComponent={
          <View>
            <Text style={styles.encabezado}>EcoReporte Cuenca</Text>
            <Text style={styles.intro}>Cuida tu barrio. Registra un problema ambiental y haz seguimiento.</Text>
            <View style={styles.resumen}>
              <Text style={styles.resumenTexto}>{totalReportes} reportes</Text>
              <Text style={styles.resumenTexto}>{pendientes} pendientes</Text>
            </View>
            <View style={styles.formulario}>
              <Text style={styles.tituloSeccion}>Crear reporte</Text>
              <Text style={styles.etiqueta}>¿Qué sucede?</Text>
              <TextInput
                value={titulo}
                onChangeText={setTitulo}
                placeholder="Ej. Basura junto al parque"
                placeholderTextColor={Colores.textoSuave}
                style={styles.input}
                maxLength={120}
                accessibilityLabel="Título del reporte"
              />
              <Text style={styles.etiqueta}>Categoría</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                {CATEGORIAS.map((opcion) => (
                  <Pressable
                    key={opcion.valor}
                    onPress={() => setCategoria(opcion.valor)}
                    style={[styles.chip, categoria === opcion.valor && styles.chipSeleccionado]}>
                    <Text style={[styles.chipTexto, categoria === opcion.valor && styles.chipTextoSeleccionado]}>{opcion.icono} {opcion.etiqueta}</Text>
                  </Pressable>
                ))}
              </ScrollView>
              <Text style={styles.etiqueta}>Barrio</Text>
              <TextInput
                value={barrio}
                onChangeText={setBarrio}
                placeholder="Tu barrio"
                placeholderTextColor={Colores.textoSuave}
                style={styles.input}
                accessibilityLabel="Barrio del reporte"
              />
              {mensaje !== '' && <Text style={[styles.mensaje, esError && styles.mensajeError]}>{mensaje}</Text>}
              <Pressable onPress={guardar} style={styles.botonGuardar} accessibilityRole="button">
                <Text style={styles.botonGuardarTexto}>Guardar reporte</Text>
              </Pressable>
            </View>
            <Text style={styles.tituloLista}>Reportes recientes</Text>
            <Text style={styles.etiqueta}>Filtrar por categoría</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Pressable
                onPress={() => setFiltro('todas')}
                style={[styles.chip, filtro === 'todas' && styles.chipSeleccionado]}>
                <Text style={[styles.chipTexto, filtro === 'todas' && styles.chipTextoSeleccionado]}>Todas</Text>
              </Pressable>
              {CATEGORIAS.map((opcion) => (
                <Pressable
                  key={`filtro-${opcion.valor}`}
                  onPress={() => setFiltro(opcion.valor)}
                  style={[styles.chip, filtro === opcion.valor && styles.chipSeleccionado]}>
                  <Text style={[styles.chipTexto, filtro === opcion.valor && styles.chipTextoSeleccionado]}>{opcion.icono} {opcion.etiqueta}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.vacio}>
            {filtro === 'todas'
              ? 'Todavía no hay reportes. Puedes crear el primero arriba.'
              : 'No hay reportes en esta categoría todavía.'}
          </Text>
        }
        contentContainerStyle={styles.contenidoLista}
        keyboardShouldPersistTaps="handled"
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo },
  contenidoLista: { padding: 18, paddingBottom: 32 },
  encabezado: { color: Colores.primario, fontSize: 26, fontWeight: '800' },
  intro: { color: Colores.textoSuave, fontSize: 15, lineHeight: 22, marginTop: 6 },
  resumen: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#EDE8F7', padding: 14, borderRadius: 14, marginTop: 16 },
  resumenTexto: { color: Colores.primario, fontWeight: '700' },
  formulario: { backgroundColor: Colores.tarjeta, borderRadius: 18, padding: 16, marginTop: 18, borderColor: Colores.borde, borderWidth: 1 },
  tituloSeccion: { color: Colores.texto, fontSize: 19, fontWeight: '800', marginBottom: 12 },
  etiqueta: { color: Colores.texto, fontWeight: '700', marginTop: 8, marginBottom: 7 },
  input: { backgroundColor: '#FAF9FC', borderColor: Colores.borde, borderWidth: 1, borderRadius: 12, color: Colores.texto, paddingHorizontal: 12, paddingVertical: 11, fontSize: 15 },
  chips: { gap: 8, paddingVertical: 2 },
  chip: { borderWidth: 1, borderColor: Colores.borde, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 9, backgroundColor: Colores.tarjeta },
  chipSeleccionado: { backgroundColor: Colores.primario, borderColor: Colores.primario },
  chipTexto: { color: Colores.texto, fontWeight: '600' },
  chipTextoSeleccionado: { color: '#FFFFFF' },
  mensaje: { color: Colores.exito, marginTop: 10, fontWeight: '600' },
  mensajeError: { color: Colores.error },
  botonGuardar: { backgroundColor: Colores.primario, alignItems: 'center', padding: 13, borderRadius: 12, marginTop: 13 },
  botonGuardarTexto: { color: '#FFFFFF', fontWeight: '800', fontSize: 16 },
  tituloLista: { color: Colores.texto, fontSize: 20, fontWeight: '800', marginTop: 22, marginBottom: 12 },
  vacio: { color: Colores.textoSuave, textAlign: 'center', padding: 18, backgroundColor: Colores.tarjeta, borderRadius: 14 },
});
