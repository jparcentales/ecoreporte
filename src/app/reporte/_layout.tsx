import { Stack } from 'expo-router';

import { Colores } from '@/constants/colores';

export default function ReporteStackLayout() {
  return (
    <Stack
      screenOptions={{
        title: 'Detalle del reporte',
        headerStyle: { backgroundColor: Colores.primario },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: '700' },
      }}>
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
