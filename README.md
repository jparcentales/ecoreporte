# EcoReporte Cuenca

Aplicación móvil educativa para registrar reportes ambientales de Cuenca. El perfil se conserva en AsyncStorage y los reportes en SQLite, incluso al cerrar y volver a abrir la app.

## Funciones

- Crear reportes de basura, áreas verdes, agua u otros problemas.
- Validar título, categoría y barrio antes de guardar.
- Ver reportes pendientes y resueltos; los pendientes aparecen primero y los más nuevos arriba.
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
  app/        _layout.tsx, index.tsx, perfil.tsx
  components/ ReporteItem.tsx
  constants/  colores.ts
  db/         database.ts, reportes.ts
  storage/    perfil.ts
```

## Evidencias de funcionamiento

Agrega aquí tres capturas tomadas después de ejecutar y probar la app: lista de reportes, creación de un reporte y perfil guardado. No se incluyen capturas porque la app todavía debe abrirse en Expo Go en el teléfono.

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
| Cierre y reapertura en Expo Go | — | Pendiente de probar en el teléfono |
| Evidencias de tres capturas | — | Pendiente de tomar y agregar |
