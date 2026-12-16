# MARGEN — Estado actual del proyecto

**Actualizado el 16 de diciembre de 2026.** Rama `master`, base `41ce0060c9d6d36e9b54b6b2d960be9fe2d734a0` como referencia anterior y revisión que reúne PWA, mascotas, Me deben, Google Drive y páginas informativas. Los resultados de la publicación de la base proceden de GitHub Actions. La compilación local auditada está **preparada con condiciones**. La recuperación entre perfiles se verificó con archivos en la versión anterior. La integración local de Drive sustituye ese flujo y requiere [configuración OAuth y prueba real](GOOGLE_DRIVE.md). Antes del uso diario en iPhone quedan la validación en Safari real y la comprobación de una copia del origen definitivo. [Informe de preparación](RELEASE_READINESS.md).

## Disponible en la referencia anterior `41ce006`

| Área | Estado y evidencia |
|---|---|
| Inicio, límites y registro | Implementados. Totales de hoy, progreso por periodo, alta en formulario, `+1` y deshacer. Reglas de límite y conservación del foco cubiertas por el código y por pruebas del repositorio. |
| Categorías, detalle y gráfica | Implementados. Alta, edición, archivado, historial agrupado y gráfica de hasta seis periodos completos con su unidad o moneda. |
| Historial | Implementado. Corrección, paginación de 30 registros y recuperación ante fallos de lectura. |
| Ajustes, IndexedDB y copias | Implementados. Cuatro temas, cinco acentos, créditos, persistencia local y restauración JSON con validación y confirmación. |
| Sitio estático e instalación | GitHub Pages publicó la revisión de referencia. El manifiesto, el icono y los metadatos de instalación están versionados. La instalación depende del navegador y queda pendiente su comprobación en dispositivos. |

Para los comportamientos y casos límite consulta [Producto](PRODUCT.md). Las pruebas automatizadas, la compilación y el despliegue de la base terminaron correctamente en el [flujo de GitHub Actions de `41ce006`](https://github.com/vicnx/margen/actions/runs/46866658381). Se comprobó el resultado de esos pasos. La interacción con el navegador y la disponibilidad en vivo quedan sin verificar en esta revisión documental.

## Versión preparada para GitHub Pages

El propietario quiere abrir Drive a usuarios externos sin lista de pruebas. Las páginas de presentación, privacidad y términos están incluidas en la compilación y enlazadas desde Ajustes. Se probaron en Chrome con y sin conexión. Siguen pendientes la revisión de los textos e identidad de contacto para uso público, la comprobación del despliegue, la verificación de propiedad y la configuración de producción en Google. [Guía de producción](GOOGLE_DRIVE.md#acceso-público-en-producción).

| Área | Estado observado | Pendiente |
|---|---|---|
| Google Drive | Copias manuales, versiones, verificación y restauración en Ajustes. Se retiraron los controles de archivos. Pasaron 88 pruebas en 16 archivos, TypeScript, compilación Pages y prueba móvil en Chrome con Google simulado. | ID público del cliente web integrado. Falta activar OAuth en Google y comprobar la autorización y la recuperación con datos ficticios en Drive. |
| PWA y uso sin conexión | **M-001 validada en Chrome de escritorio** con dos compilaciones locales bajo `/margen/`. El manifiesto pasó la comprobación de instalabilidad de Chrome. Tras la precarga, se recargó sin acceso al servidor y se navegaron todas las pantallas. Se creó una categoría y un consumo y se cambió el tema offline. La segunda compilación se instaló y adoptó mediante recarga y conservó las tres tablas de IndexedDB. | [Instalación y ciclo offline en Safari de iPhone](RELEASE_READINESS.md#checklist-de-safari-en-iphone) con una compilación de producción HTTPS. La comprobación de escritorio fue local. |
| Mascotas y copias | Chrome comprobó el selector, temas y acentos, y el movimiento reducido. M-003 resuelto en la copia local. Las copias restauran mascota y acento por separado y las anteriores conservan la selección local. | Confirmar la experiencia instalada en Safari. No se dispone de la especificación de M-002 para certificar su alcance original. |
| M-005 · Me deben | Implementada y probada localmente. La tarjeta queda debajo de las categorías de Inicio. Las deudas se agrupan por persona con totales y desglose de cada anotación. Pendientes y cobradas se muestran por separado. La migración conserva los datos y las copias v1 conservan las deudas locales. Las v2 incluyen ambas listas. | Comprobar la app instalada en Safari. La comprobación de Chrome fue local. |
| Transferencia de contexto | Los tres adjuntos y las capturas de auditoría se guardan en la carpeta ignorada `.chatgpt/`. Los adjuntos se generan a partir de la documentación del proyecto. | En futuras tareas se actualizan las fuentes y se vuelven a generar los adjuntos. |

La revisión previa al commit no detectó credenciales en los cambios. Se excluyeron los adjuntos privados, archivos de entorno y copias personales. La configuración de VS Code coincide con la referencia. El propietario autorizó publicar la aplicación completa mediante push a `master`. La versión incluye el ID público del cliente web y retira los archivos. Antes de confiar en Drive, comprueba el acceso en Google y la recuperación entre perfiles.

## Problemas, límites y dependencias

- La documentación previa presentaba el funcionamiento sin conexión como disponible. Se corrigió su alcance al comprobar que la referencia anterior carecía del worker.
- IndexedDB y el contenido de las copias carecen de cifrado propio de MARGEN. Las versiones de Drive ocupan espacio y se conservan hasta que se eliminan fuera de la aplicación. Los totales de valores artificialmente extremos tienen límites de representación y queda por acordar el rango admitido.
- El detalle lee todos los registros de una categoría. Es un posible coste en historiales largos, sin evidencia de lentitud en esta revisión. Inicio e Historial ya limitan las lecturas. El histórico no aporta mediciones de volumen, una matriz completa de contraste ni pruebas en dispositivos para la PWA o las mascotas.
- La arquitectura concentra el acceso a datos y comparte las reglas de periodos entre pantallas, lo que facilita comprobar el cálculo fuera de la interfaz. La exportación y restauración cargan el conjunto completo de datos en memoria. Es una limitación técnica para copias grandes cuyo impacto real no se ha medido.
- M-004 comprobó 33 recursos y conservó las tres tablas de IndexedDB al actualizar la PWA en Chrome. Pasaron **74 tests en 14 archivos**, TypeScript y los dos builds de producción. El paquete inicial supera el presupuesto de aviso en 123 bytes (`500,12 kB`). [Resultados y límites](RELEASE_READINESS.md).
- M-005 comprobó 37 recursos precargados, incluido el paquete bajo demanda de Me deben. Pasaron **79 tests en 14 archivos**, TypeScript y ambos builds. El paquete inicial queda en `501,62 kB`, 1,62 kB sobre el presupuesto de aviso. En Chrome se verificaron la migración desde M-004 y las copias v1 y v2. [Resultados de M-005](RELEASE_READINESS.md#revalidación-con-m-005).
- La revisión visual de M-005 pasó **81 tests en 15 archivos**, TypeScript y la compilación para Pages, con un aviso de 9,16 kB sobre el presupuesto inicial. Chrome comprobó el desglose de dos anotaciones de prueba, el cobro individual y su reversión.
- El cierre de M-001 depende de ejecutar el checklist en Safari de iPhone con una compilación de producción disponible por HTTPS. Las notificaciones siguen pendientes de definición y autorización. El propietario priorizó Drive antes de cerrar las comprobaciones en iPhone.

## Trabajo pendiente

Las fases de base visual, persistencia, categorías, registros, historial y copias por archivo están completadas en la referencia. La fase 7 continúa con la validación en Safari. Las mejoras de mantenimiento y revisión ya completadas quedan documentadas en el [historial](CHANGELOG.md).

| Tarea | Estado y aprobación | Prioridad | Complejidad estimada | Dependencia y beneficio |
|---|---|---|---|---|
| M-001 · Validar instalación y uso sin conexión | Validación de escritorio realizada. Pendiente el checklist en iPhone. | Acordada antes de nuevas funcionalidades. | Media por las pruebas en dispositivo. | Hace falta una compilación de producción con worker disponible por HTTPS. [Checklist de Safari](RELEASE_READINESS.md#checklist-de-safari-en-iphone). |
| M-004 · Preparación para uso real | Recuperación externa v2 y compatibilidad v1 comprobadas en Chrome con datos ficticios. Pendientes Safari en iPhone y copia del origen definitivo. | Acordada antes de nuevas funcionalidades. | Pendiente comprobación en dispositivo. | [Informe y checklist](RELEASE_READINESS.md). |
| Definir rangos para valores extraordinariamente grandes | Propuesta pendiente de decisión. | Sin confirmar. | Depende de la compatibilidad con los datos anteriores. | Acordar qué hacer con importes y consumos cuyos totales superan la representación numérica actual. |
| Notificaciones | Idea previa pendiente de definición y aprobación. | Sin confirmar. | Por determinar. Depende de la disponibilidad de avisos en cada plataforma. | Definir casos de uso, frecuencia, permisos y plataformas. Podrían recordar un registro o avisar de un umbral. |
| Google Drive | Sustitución autorizada de archivos por Drive. Implementación local parcial hasta comprobar el servicio real. | Actual. | Pendiente configuración externa. | [Guía de activación](GOOGLE_DRIVE.md). |

## Últimos cambios

La referencia anterior incluye las consultas acotadas y la paginación (`2dd0ea2`), el formato con Prettier (`e516145`), la gráfica por categoría (`4b10041`) y las copias JSON (`41ce006`). La nueva versión añade Me deben, IndexedDB v4 y copias v2 en Drive. Continúa pendiente el checklist en iPhone.
