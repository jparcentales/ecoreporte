import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { SesionProvider, useSesion } from '@/context/SesionContext';
import { migrarBaseDeDatos } from '@/db/database';

function NavegacionRaiz() {
  const { usuario, cargando, errorCarga, reintentarCarga } = useSesion();

  if (cargando) {
    return <View style={styles.cargando}><ActivityIndicator color={Colores.acento} size="large" /></View>;
  }

  if (errorCarga) {
    return (
      <View style={styles.error}>
        <Text style={styles.textoError}>{errorCarga}</Text>
        <Pressable onPress={reintentarCarga} style={styles.botonReintentar} accessibilityRole="button">
          <Text style={styles.textoBoton}>Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={usuario === null}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
      </Stack.Protected>
      <Stack.Protected guard={usuario !== null}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="ecoreporte.db" onInit={migrarBaseDeDatos}>
      <SesionProvider><NavegacionRaiz /></SesionProvider>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  cargando: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colores.primario },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colores.primario, padding: 24 },
  textoError: { color: '#FFFFFF', fontSize: 16, textAlign: 'center' },
  botonReintentar: { backgroundColor: Colores.acento, borderRadius: 12, marginTop: 16, paddingHorizontal: 20, paddingVertical: 12 },
  textoBoton: { color: Colores.primario, fontWeight: '800' },
});
