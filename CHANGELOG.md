# Changelog

Todos los cambios relevantes de BiblioTech UTP. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las versiones siguen [Versionado Semántico](https://semver.org/lang/es/).

## [1.4.0] - 2026-12-03

### Añadido
- Portada nueva con video de la Biblioteca Virtual UTP, contadores con datos reales y galería de imágenes (#48).
- Cabecera con el logo de la UTP, el nombre del usuario y el botón para cerrar sesión (#48).
- Dashboard con cuatro gráficos en carrusel y filtros por rango de fechas (#48).
- Asistente virtual (chatbot) que responde con los indicadores de la biblioteca (#48).

### Cambiado
- Socios, Préstamos y Dashboard ahora piden iniciar sesión; Inicio y Libros siguen abiertos (#48).
- Nuevo diseño de los modales y de las páginas de Socios y Préstamos (#48).

## [1.3.0] - 2026-12-02

### Añadido
- El sistema completo corre en contenedores con `docker compose`: base de datos PostgreSQL, backend y frontend, con dos redes (`web` y `datos`), un volumen para los datos, *healthchecks* y reinicio automático (#40, #41, #42).
- Contenedor del frontend: Nginx sirve React y reenvía `/api` al backend (#40).
- El backend funciona con PostgreSQL además de SQLite; el CI corre las pruebas sobre las dos bases y prueba los contenedores de punta a punta: API, volumen y escalado (#41, #42).
- El pipeline de CD publica también la imagen del frontend en GHCR (#39).
- Despliegue en Render descrito como código en `render.yaml` (#46) y guía de contenedores en `docs/DOCKER.md` (#39).

### Corregido
- Las búsquedas de libros y socios distinguían mayúsculas en PostgreSQL (#41).
- El servidor del backend ignoraba las variables de entorno del contenedor y usaba SQLite aunque se configurara PostgreSQL (#45).
- Nginx dejaba de responder (error 502) si el contenedor del backend se recreaba con otra IP, y no repartía las peticiones entre las copias del backend (#46).
- La tabla de socios se cortaba y partía los nombres en varias líneas; el ícono del carnet no se veía en Windows 10 (#44).

## [1.2.1] - 2026-11-30

### Corregido
- La imagen Docker del backend no se construía: la etapa de dependencias usaba el PHP 8.6 de `composer:2` y ahora usa PHP 8.2, el mismo de la imagen final (#37).

## [1.2.0] - 2026-11-17

### Añadido
- Pruebas automatizadas de la API con PHPUnit: libros, socios, las 4 reglas de préstamos y reportes; el CI pasa de 3 a 24 pruebas (#18, #30).
- Plantillas de reporte de error, nueva funcionalidad y pull request, y guía del proceso de incidentes en `docs/INCIDENTES.md` (#27, #31).

### Corregido
- El dashboard se mostraba pegado a los bordes de la pantalla (#28, #32).
- Advertencias del lint en el módulo de préstamos (#29, #33).

## [1.1.0] - 2026-11-17

### Añadido
- Pipeline de entrega continua: imagen Docker del backend en GHCR, frontend en GitHub Pages y GitHub Releases por tag (#25, #26).
- Integración continua con GitHub Actions: pruebas del backend, lint y build del frontend en cada PR (#15, #19).
- Carnet digital del socio, historial de préstamos, exportación a CSV y vista tabla/tarjetas (#17, #21).
- Catálogo de libros en tarjetas con portada y estado de disponibilidad (#5, #6).
- Filtro por categoría y mejoras de navegación en el frontend (#7).
- Búsqueda de libros con espera para no lanzar una petición por tecla (#6).
- Exportación de informes de préstamo en PDF (#2).
- Filtros por rango de fechas en el dashboard (#4).
- Rediseño de la interfaz de socios con modal de registro, filtros y tarjetas KPI.
- Contador de resultados en las búsquedas de socios y préstamos.
- Pantalla de inicio de sesión y rediseño visual del dashboard.

### Corregido
- La tasa de devolución del dashboard salía 0% aunque hubiera devoluciones (#23, #24).
- Desbordamiento horizontal en pantallas de 320 px y diseño responsive en todas las páginas.

## [1.0.1] - 2026-09-08

### Corregido
- Las rutas `/api/*` devolvían HTML en los errores de validación; ahora siempre responden JSON (#14).

## [1.0.0] - 2026-09-08

### Añadido
- Módulo 1: catálogo de libros (#8).
- Módulo 2: gestión de socios (#9).
- Módulo 3: préstamos y devoluciones (#10).
- Módulo 4: reportes y dashboard (#11).

[1.4.0]: https://github.com/nocompe/Herramienta-de-desarrollo-biblioteca/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/nocompe/Herramienta-de-desarrollo-biblioteca/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/nocompe/Herramienta-de-desarrollo-biblioteca/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/nocompe/Herramienta-de-desarrollo-biblioteca/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/nocompe/Herramienta-de-desarrollo-biblioteca/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/nocompe/Herramienta-de-desarrollo-biblioteca/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/nocompe/Herramienta-de-desarrollo-biblioteca/releases/tag/v1.0.0
