import { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import { CATEGORIAS, obtenerReporte, type Reporte } from '@/db/reportes';

export default function DetalleReporteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const [reporte, setReporte] = useState<Reporte | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      setCargando(true);
      const idNumerico = Number(id);
      if (!Number.isSafeInteger(idNumerico) || idNumerico < 1) {
        setReporte(null);
        setError('El identificador del reporte no es válido.');
        setCargando(false);
        return () => { activo = false; };
      }

      if (!usuario) {
        setReporte(null);
        setError('Inicia sesión para consultar este reporte.');
        setCargando(false);
        return () => { activo = false; };
      }

      obtenerReporte(db, idNumerico, usuario.id)
        .then((resultado) => {
          if (activo) {
            setReporte(resultado);
            setError(resultado ? '' : 'No se encontró este reporte.');
          }
        })
        .catch(() => {
          if (activo) setError('No se pudo cargar el reporte.');
        })
        .finally(() => {
          if (activo) setCargando(false);
        });
      return () => { activo = false; };
    }, [db, id, usuario])
  );

  if (cargando) {
    return <View style={styles.centrado}><ActivityIndicator color={Colores.primario} /><Text style={styles.secundario}>Cargando reporte…</Text></View>;
  }

  if (!reporte) {
    return <View style={styles.centrado}><Text style={styles.error}>{error}</Text></View>;
  }

  const categoria = CATEGORIAS.find((item) => item.valor === reporte.categoria);
  const fecha = reporte.creado_en.replace('T', ' ').slice(0, 16);

  return (
    <View style={styles.pantalla}>
      <View style={styles.tarjeta}>
        <Text style={styles.icono}>{categoria?.icono ?? '📌'}</Text>
        <Text style={styles.categoria}>{categoria?.etiqueta ?? 'Otro'}</Text>
        <Text style={styles.titulo}>{reporte.titulo}</Text>
        <View style={styles.separador} />
        <Text style={styles.etiqueta}>Barrio</Text>
        <Text style={styles.valor}>{reporte.barrio}</Text>
        <Text style={styles.etiqueta}>Estado</Text>
        <Text style={styles.valor}>{reporte.resuelto ? 'Resuelto' : 'Pendiente'}</Text>
        <Text style={styles.etiqueta}>Fecha de creación</Text>
        <Text style={styles.valor}>{fecha}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo, padding: 18 },
  centrado: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colores.fondo, padding: 24, gap: 12 },
  tarjeta: { backgroundColor: Colores.tarjeta, borderColor: Colores.borde, borderWidth: 1, borderRadius: 18, padding: 20 },
  icono: { fontSize: 38 },
  categoria: { color: Colores.textoSuave, fontSize: 14, fontWeight: '700', marginTop: 10 },
  titulo: { color: Colores.primario, fontSize: 23, fontWeight: '800', marginTop: 6 },
  separador: { height: 1, backgroundColor: Colores.borde, marginVertical: 18 },
  etiqueta: { color: Colores.textoSuave, fontSize: 13, fontWeight: '700', marginTop: 12 },
  valor: { color: Colores.texto, fontSize: 16, marginTop: 4 },
  secundario: { color: Colores.textoSuave },
  error: { color: Colores.error, fontSize: 16, textAlign: 'center' },
});
