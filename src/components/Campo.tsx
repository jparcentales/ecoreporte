import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Colores } from '@/constants/colores';

type Props = TextInputProps & { etiqueta: string; error?: string };

export function Campo({ etiqueta, error, secureTextEntry, style, ...props }: Props) {
  const [mostrar, setMostrar] = useState(false);
  const esContrasena = secureTextEntry === true;

  return (
    <View style={styles.grupo}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <View style={[styles.contenedor, error ? styles.contenedorError : null]}>
        <TextInput
          {...props}
          secureTextEntry={esContrasena && !mostrar}
          style={[styles.input, style]}
          placeholderTextColor={Colores.textoSuave}
        />
        {esContrasena && (
          <Pressable onPress={() => setMostrar((valor) => !valor)} accessibilityRole="button">
            <Text style={styles.mostrar}>{mostrar ? 'Ocultar' : 'Mostrar'}</Text>
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { marginTop: 12 },
  etiqueta: { color: Colores.texto, fontWeight: '700', marginBottom: 7 },
  contenedor: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: Colores.borde, borderRadius: 12,
    backgroundColor: '#FAF9FC', paddingHorizontal: 12,
  },
  contenedorError: { borderColor: Colores.error },
  input: { flex: 1, minHeight: 46, color: Colores.texto, fontSize: 15, paddingVertical: 9 },
  mostrar: { color: Colores.primario, fontWeight: '700', paddingVertical: 10, paddingLeft: 10 },
  error: { color: Colores.error, marginTop: 5, fontSize: 13 },
});
