# EcoReporte Cuenca

Aplicación móvil educativa para registrar reportes ambientales de Cuenca. Cada cuenta tiene sus propios reportes y preferencias; SQLite conserva las cuentas y reportes, AsyncStorage guarda el barrio por usuario y el token móvil se conserva en SecureStore.

## Funciones

- Crear una cuenta e iniciar sesión con correo y contraseña validados.
- Guardar contraseñas como hash SHA-256 con sal individual y 1000 iteraciones; nunca se almacena la contraseña original.
- Mantener la sesión con un token aleatorio (SecureStore en iOS/Android y localStorage solo para la demo web), con vencimiento a los 7 días.
- Proteger Reportes y Perfil para que solo sean accesibles con sesión, y cerrar la sesión invalidando el token.
- Limitar la lectura, creación, edición y eliminación de reportes al usuario autenticado.
- Bloquear el inicio de sesión durante 30 segundos tras tres intentos fallidos.
- Crear reportes de basura, áreas verdes, agua u otros problemas.
- Validar título, categoría y barrio antes de guardar.
- Ver reportes pendientes y resueltos; los pendientes aparecen primero y los más nuevos arriba.
- Filtrar reportes por categoría y abrir el detalle de cada reporte.
- Marcar un reporte como resuelto o eliminarlo con confirmación.
- Guardar y validar las preferencias de barrio por cuenta.

## Autenticación, autorización y sesión

- **Autenticación:** comprobar la identidad de la cuenta al iniciar sesión verificando el correo y el hash de la contraseña.
- **Autorización:** usar el usuario autenticado como dueño de cada consulta; por ejemplo, Luis no puede listar ni modificar los reportes de Ana.
- **Sesión:** conservar un token aleatorio ligado a la cuenta durante un máximo de 7 días y revocarlo al cerrar sesión.

## Ejecutar

```bash
npm install
npx expo start
```

Abre el proyecto con Expo Go en un teléfono. Las librerías Expo se instalaron con `npx expo install` para usar las versiones compatibles con el SDK del proyecto.

## Estructura principal

```text
src/
  app/        _layout.tsx, login.tsx, registro.tsx, (tabs)/index.tsx, perfil.tsx, reporte/[id].tsx
  components/ Campo.tsx, ReporteItem.tsx
  constants/  colores.ts
  context/    SesionContext.tsx
  db/         database.ts, reportes.ts, usuarios.ts
  seguridad/  cifrado.ts, validacion.ts
  storage/    perfil.ts, sesion.ts
```

## Evidencias de funcionamiento

El informe breve incluye espacios para pegar tres capturas propias: perfil guardado, lista de reportes y app después de cerrarla y volverla a abrir. Inserta las capturas después de verificar la persistencia en Expo Go.

## Informe Semana 7

- [Informe en Word](docs/Informe_Semana_7_Persistencia.docx)
- [Informe en PDF](docs/Informe_Semana_7_Persistencia.pdf)

## Comprobación manual

| Caso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Abrir la app sin sesión | Aparece el login. |
| 2 | Abrir `/perfil` directamente en web sin sesión | La ruta protegida vuelve al login. |
| 3 | Ingresar la contraseña `clave` al registrarse | Reglas de contraseña no cumplidas en gris y mensaje de validación. |
| 4 | Confirmar con una contraseña distinta | Mensaje “Las contraseñas no coinciden.” |
| 5 | Completar un registro válido | Entra a Reportes con el barrio indicado precargado. |
| 6 | Revisar la tabla `usuarios` en SQLite | Se guardan hash de 64 caracteres y sal; no existe una columna con la contraseña. |
| 7 | Registrar dos usuarios con la misma contraseña | Los hashes son distintos porque cada cuenta tiene su propia sal. |
| 8 | Registrar un correo ya utilizado | Mensaje “Ese correo ya está registrado.” |
| 9 | Cerrar y volver a abrir Expo Go | La sesión sigue iniciada. |
| 10 | Cerrar sesión desde Perfil | Vuelve al login y el token queda invalidado. |
| 11 | Probar un correo válido inexistente y una clave incorrecta | Ambos muestran el mismo mensaje genérico de credenciales. |
| 12 | Fallar el inicio de sesión tres veces | Bloqueo de 30 segundos con cuenta regresiva. |
| 13 | Registrar dos cuentas y crear reportes desde ambas | Cada usuario solo ve y modifica sus propios reportes. |

## Referencias

Expo. (2026). *Create a project*. Expo Documentation. https://docs.expo.dev/get-started/create-a-project/

Expo. (2026). *SQLite*. Expo Documentation. https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/

Expo. (2026). *@react-native-async-storage/async-storage*. Expo Documentation. https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/

Expo. (2026). *Crypto*. Expo Documentation. https://docs.expo.dev/versions/v58.0.0/sdk/crypto/

Expo. (2026). *SecureStore*. Expo Documentation. https://docs.expo.dev/versions/v58.0.0/sdk/securestore/

Expo. (2026). *Expo Router Stack*. Expo Documentation. https://docs.expo.dev/versions/v58.0.0/sdk/router/stack/

## Declaración de uso de inteligencia artificial

Se utilizó ChatGPT/Codex como apoyo para crear la estructura inicial de Expo, redactar y organizar archivos de la aplicación, y preparar este README a partir de la guía de clase. El estudiante debe revisar el código, ejecutar la aplicación, realizar las pruebas manuales y completar la tabla de trazabilidad con los cambios que haya hecho.

## Trazabilidad del uso de IA

| N.º | Prompt escrito | Respuesta de IA (resumen) | Verificación o cambio |
| --- | --- | --- | --- |
| 1 | Revisar el proyecto y quitar el apartado de uso de IA. | Se revisó el código y se preparó el informe anterior. | La nueva rúbrica exige declaración y trazabilidad; se incorporaron ambas. |
| 2 | Agregar evidencias e intentar incluir imágenes reales de la app. | Se señaló que las capturas deben tomarse desde la app en ejecución. | Se reservaron espacios en el informe; no se usaron imágenes simuladas. |
| 3 | Ejecuta el archivo para que yo tome las fotos. | Se inició EcoReporte para facilitar las capturas. | La app cargó; las tres evidencias deben insertarse tras la prueba en Expo Go. |
| 4 | Cumplir la nueva tarea con un reto SQLite, informe APA 7 y uso de IA. | Se eligió el filtro por categoría y se redactó su explicación. | Se verificó la consulta `WHERE categoria = ?`, el parámetro y las comprobaciones estáticas. |

La tabla resume la evolución de las consultas; el informe contiene la declaración completa y sus espacios para evidencias.
