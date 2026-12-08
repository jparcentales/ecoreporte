import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';

import { Colores } from '@/constants/colores';
import { CATEGORIAS, type Reporte } from '@/db/reportes';

type Props = {
  reporte: Reporte;
  onCambiarEstado: (id: number, resuelto: boolean) => void;
  onEliminar: (id: number) => void;
};

export function ReporteItem({ reporte, onCambiarEstado, onEliminar }: Props) {
  const categoria = CATEGORIAS.find((item) => item.valor === reporte.categoria);

  const confirmarEliminacion = () => {
    Alert.alert('Eliminar reporte', '¿Quieres eliminar este reporte?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => onEliminar(reporte.id) },
    ]);
  };

  return (
    <View style={[styles.tarjeta, reporte.resuelto && styles.tarjetaResuelta]}>
      <View style={styles.contenido}>
        <Text style={styles.icono}>{categoria?.icono ?? '📌'}</Text>
        <View style={styles.detalle}>
          <Text style={[styles.titulo, reporte.resuelto && styles.tachado]}>{reporte.titulo}</Text>
          <Text style={styles.subtitulo}>{categoria?.etiqueta ?? 'Otro'} · {reporte.barrio}</Text>
          <Text style={styles.estado}>{reporte.resuelto ? 'Resuelto' : 'Pendiente'}</Text>
        </View>
      </View>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push({ pathname: '/reporte/[id]', params: { id: String(reporte.id) } } as unknown as Href)}
        style={styles.detalleBoton}>
        <Text style={styles.detalleTexto}>Ver detalle</Text>
      </Pressable>
      <View style={styles.acciones}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={reporte.resuelto ? 'Marcar como pendiente' : 'Marcar como resuelto'}
          onPress={() => onCambiarEstado(reporte.id, !reporte.resuelto)}
          style={[styles.boton, styles.botonExito]}>
          <Text style={styles.textoBoton}>{reporte.resuelto ? '↶' : '✓'}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Eliminar reporte"
          onPress={confirmarEliminacion}
          style={[styles.boton, styles.botonError]}>
          <Text style={styles.textoBoton}>×</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: { backgroundColor: Colores.tarjeta, borderColor: Colores.borde, borderWidth: 1, borderRadius: 16, padding: 14, marginBottom: 12 },
  tarjetaResuelta: { opacity: 0.76 },
  contenido: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  icono: { fontSize: 24, width: 34, textAlign: 'center' },
  detalle: { flex: 1 },
  titulo: { color: Colores.texto, fontSize: 16, fontWeight: '700' },
  tachado: { textDecorationLine: 'line-through', color: Colores.textoSuave },
  subtitulo: { color: Colores.textoSuave, marginTop: 4 },
  estado: { color: Colores.textoSuave, fontSize: 12, marginTop: 7 },
  detalleBoton: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 2, marginTop: 3 },
  detalleTexto: { color: Colores.primario, fontWeight: '700' },
  acciones: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 12 },
  boton: { minWidth: 42, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  botonExito: { backgroundColor: '#DCFCE7' },
  botonError: { backgroundColor: '#FEE2E2' },
  textoBoton: { color: Colores.texto, fontSize: 22, fontWeight: '700', lineHeight: 26 },
});
