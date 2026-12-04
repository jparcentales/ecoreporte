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

Agrega aquí tres capturas tomadas después de ejecutar y probar la app: perfil guardado, lista de reportes y detalle con el filtro por categoría. No se incluyen capturas porque la app todavía debe abrirse en Expo Go en el teléfono.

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

## Trazabilidad

| Requisito de la guía | Archivo(s) relacionado(s) | Estado |
| --- | --- | --- |
| Paleta EcoReporte | `src/constants/colores.ts` | Implementado |
| Migración y tabla SQLite | `src/db/database.ts` | Implementado |
| CRUD y validación de reportes | `src/db/reportes.ts` | Implementado |
| Perfil persistente con AsyncStorage | `src/storage/perfil.ts`, `src/app/perfil.tsx` | Implementado |
| Pestañas Reportes y Mi perfil | `src/app/_layout.tsx` | Implementado |
| Crear, listar, resolver y eliminar reportes | `src/app/index.tsx`, `src/components/ReporteItem.tsx` | Implementado |
| Filtro SQL parametrizado por categoría | `src/db/reportes.ts`, `src/app/index.tsx` | Implementado |
| Pantalla de detalle con consulta por identificador | `src/app/reporte/[id].tsx`, `src/db/reportes.ts` | Implementado |
| Cierre y reapertura en Expo Go | — | Pendiente de probar en el teléfono |
| Evidencias de tres capturas | — | Pendiente de tomar y agregar |
