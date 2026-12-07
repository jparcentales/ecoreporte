# EcoReporte Cuenca

Aplicación móvil educativa para registrar reportes ambientales de Cuenca. El perfil se conserva en AsyncStorage y los reportes en SQLite, incluso al cerrar y volver a abrir la app.

## Funciones

- Crear reportes de basura, áreas verdes, agua u otros problemas.
- Validar título, categoría y barrio antes de guardar.
- Ver reportes pendientes y resueltos; los pendientes aparecen primero y los más nuevos arriba.
- Filtrar reportes por categoría y abrir el detalle de cada reporte.
- Marcar un reporte como resuelto o eliminarlo con confirmación.
- Guardar, validar y borrar el perfil local del usuario.

## Ejecutar

```bash
npm install
npx expo start
```

Abre el proyecto con Expo Go en un teléfono. Las librerías Expo se instalaron con `npx expo install` para usar las versiones compatibles con el SDK del proyecto.

## Estructura principal

```text
src/
  app/        _layout.tsx, index.tsx, perfil.tsx, reporte/_layout.tsx, reporte/[id].tsx
  components/ ReporteItem.tsx
  constants/  colores.ts
  db/         database.ts, reportes.ts
  storage/    perfil.ts
```

## Evidencias de funcionamiento

El informe breve incluye espacios para pegar tres capturas propias: perfil guardado, lista de reportes y app después de cerrarla y volverla a abrir. Inserta las capturas después de verificar la persistencia en Expo Go.

## Informe Semana 7

- [Informe en Word](docs/Informe_Semana_7_Persistencia.docx)
- [Informe en PDF](docs/Informe_Semana_7_Persistencia.pdf)

## Comprobación manual sugerida

| Caso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Primera apertura | Lista vacía, 0 reportes y 0 pendientes. |
| 2 | Guardar el nombre `An` | Mensaje de error: mínimo 3 caracteres. |
| 3 | Escribir el correo `ana@` | Mensaje de error: formato no válido. |
| 4 | Guardar un perfil válido | Mensaje de guardado y saludo con el nombre. |
| 5 | Volver a Reportes | El barrio del perfil aparece precargado. |
| 6 | Escribir el título `abc` y guardar | Mensaje de error: mínimo 5 caracteres. |
| 7 | Intentar guardar sin categoría | Mensaje de error: elige una categoría. |
| 8 | Crear tres reportes válidos | 3 reportes, 3 pendientes y el más nuevo primero. |
| 9 | Marcar un reporte como resuelto | El título queda tachado y el reporte pasa al final. |
| 10 | Usar `x'); DROP TABLE reportes;--` como título | Se guarda como texto y la tabla sigue disponible. |
| 11 | Eliminar un reporte y confirmar | El reporte desaparece de la lista. |
| 12 | Cerrar por completo y volver a abrir Expo Go | Los reportes y el perfil siguen guardados. |
| 13 | Borrar el perfil y volver a abrir la app | Los campos del perfil permanecen vacíos. |

La guía también incluye el filtro de categoría y el detalle de un reporte, que están implementados como ampliaciones para la Parte A.

## Referencias

Expo. (2026). *Create a project*. Expo Documentation. https://docs.expo.dev/get-started/create-a-project/

Expo. (2026). *SQLite*. Expo Documentation. https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/

Expo. (2026). *@react-native-async-storage/async-storage*. Expo Documentation. https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/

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
