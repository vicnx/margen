# MARGEN — Estado actual del proyecto

**Actualizado el 29 de diciembre de 2026.** La referencia local de `origin/master` es `78a18c9`. La última revisión verificada en Pages es `73eeb2e`. La revisión local añade el historial y la rotación de copias descritos abajo. Se verificaron los recursos publicados y la búsqueda manual de actualizaciones en Brave. Queda validar la recuperación con [Google Drive real](GOOGLE_DRIVE.md) y completar el [checklist de Safari](RELEASE_READINESS.md).

## Fechas y versión · En local

La entrega local 1.0.0 incluye los tres formatos de fecha, el icono renovado, el README breve y las reglas de versión de AGENTS.md. Se verificaron los tres formatos tras recargar en Brave en inglés y los formularios en pruebas automatizadas. Queda validar el calendario en iPhone y la versión en Pages tras publicar.

## Me deben · En local

Nueva deuda ofrece tres personas con saldo pendiente y permite ampliar la lista. Editar conserva el campo libre. Queda verificar el teclado en iPhone.

## Incidencia de IndexedDB del navegador integrado

La versión local conserva el aviso de apertura y el mensaje de error con una sola solicitud de arranque. Brave abrió Inicio en un perfil aislado. Dentro de Codex fallaron tanto la base existente como dos bases ficticias en orígenes nuevos. Borrar los datos de navegación tampoco resolvió el fallo según el propietario, que continuará las pruebas en Brave. Las copias de recuperación quedan fuera del proyecto. [Pruebas de recuperación y actualización](RELEASE_READINESS.md).

La restauración de copias de Drive v1 y v2 se verificó en pruebas de integración locales con descargas simuladas y reapertura de IndexedDB. Falta el ensayo con Drive real en Safari y con la PWA instalada en iPhone. [Flujo de restauración y entorno de prueba](GOOGLE_DRIVE.md).

## Actualización de la PWA · Publicada

La versión publicada incluye la detección al regresar a la app, el aviso para aplicar la versión y la búsqueda manual en Ajustes. Se verificó el cambio real entre dos compilaciones locales en Brave con IndexedDB intacto. Falta actualizar desde el icono instalado en un iPhone. [Evidencia y checklist](RELEASE_READINESS.md).

## Copias de Drive · Historial en local

El historial local muestra cuántas copias están visibles y el total al terminar de cargar las páginas. Al cancelar una vista previa, conserva el historial abierto y devuelve el foco a la copia revisada. La versión local de referencia `edc6bdb` limita Drive a diez copias por cuenta y elimina automáticamente las más antiguas después de guardar y verificar una nueva. La publicación de referencia todavía conserva todas. Se verificó en Brave la transición entre esas dos versiones y la rotación con Drive simulado, conservando el contenido de IndexedDB. Falta comprobar el flujo con una cuenta de Drive de pruebas en iPhone.

## Ajustes · Datos de prueba

En local se retiró la opción de cargar o retirar datos de prueba y su configuración de desarrollo. Los registros existentes se conservan. Se verificó Ajustes en Brave a 390 px. La publicación de referencia ya ocultaba esta opción.

## Actividad · Resumen mensual en local

La revisión d7709ac incluye Actividad y el cambio directo de editor. El commit local e6d6417 añade navegación mensual y totales diarios. b2cde51 conserva la posición de lectura al volver desde otra sección. Ambas revisiones están por delante del remoto registrado.

El árbol de trabajo añade el borrado individual desde el editor. La confirmación reutilizada en Me deben identifica el registro y devuelve el foco al cancelar. En Actividad se conserva el borrador al cancelar y se protege el movimiento si otra pestaña lo ha modificado.

Los filtros por tipo y categoría se aplican antes de calcular los totales y dividir la lista en bloques. Al cambiar de mes o volver desde otra sección se conserva la selección. El resumen mensual local usa todas las coincidencias, agrupa gastos por moneda y consumos por unidad. [Evidencia de verificación](RELEASE_READINESS.md). Pendientes Safari real y revisión del propietario. Los gráficos de tendencias y el modal siguen siendo propuestas.

La comparación de `961c343` se abre desde el resumen y consulta el mes anterior solo cuando se solicita. Aplica la misma selección a ambos meses y avisa si el mes actual sigue en curso. `86a7d30` añade la diferencia absoluta para meses cerrados sin mezclar monedas ni unidades.

`4f02c7d` añade la evolución de los últimos seis meses cerrados. Se carga solo al abrirla y permite elegir una serie por moneda o unidad. La comprobación visual en Safari queda pendiente.

El árbol de trabajo separa los iconos exclusivos de Ajustes del paquete inicial. La compilación local mide 499,64 kB y cumple el presupuesto de 500 kB.

## Mascota de Inicio · En la referencia

Miga, Tiza y Nimbo tienen cuerpo completo y seis estados en un resumen general de Inicio. El porcentaje de cada tarjeta abre la explicación del margen. Ajustes permite ocultar las mascotas y detener sus animaciones. [Criterios](PRODUCT.md) y [pruebas](RELEASE_READINESS.md). Pendientes validación del propietario y Safari real.

## Selector de iconos · En la referencia

Panel centrado y desplazable con los 80 iconos en ocho secciones, sin buscador ni filtros. [Verificación](RELEASE_READINESS.md). Pendientes Safari y revisión del propietario.

## Orden manual en Inicio · En la referencia

Las tarjetas se arrastran directamente en Inicio. Ajustes permite bloquear la reordenación sin borrar las posiciones guardadas. En móvil se mantienen pulsadas 350 ms antes de moverlas. Al soltar, el orden se guarda en el dispositivo. Avisos conserva las posiciones ocultas. [Comprobaciones](RELEASE_READINESS.md). Pendientes Safari en iPhone y revisión del propietario.

## Lista de Me deben · En la referencia

Se destaca el total, se anticipan fecha y concepto de deudas individuales y se separan el formulario y las acciones. [Pruebas](RELEASE_READINESS.md). Pendientes revisión del propietario y Safari real.

## Navegación de Me deben · En la referencia

El acceso de la cabecera se ajusta al contenido. Inicio y Me deben usan botones internos para el viaje de ida y vuelta en la misma pestaña. [Prueba y limitaciones](RELEASE_READINESS.md).

## Fecha de Me deben · En la referencia

Formulario adaptable al ancho real y ajuste de campos de fecha en iOS. [Mediciones y pruebas pendientes en Safari](RELEASE_READINESS.md).

## Revisión de avisos · En la referencia

El paquete inicial queda en 487,10 kB con el presupuesto de 500 kB. Los iconos de interfaz comparten el componente dinámico de Lucide. Pasaron 109 pruebas, TypeScript, Prettier y las compilaciones de desarrollo, producción y Pages. [Evidencia en Chrome y pendientes de Safari](RELEASE_READINESS.md).

## Revisión visual transversal · En la referencia

Inicio y Categorías comparten el enlace al detalle. Se adaptaron textos, márgenes y acciones al ampliar la fuente. [Comprobaciones en Chrome](RELEASE_READINESS.md). Pendientes la revisión del propietario y Safari real.

## Ajustes y Google Drive · En la referencia

Drive permanece arriba con acceso directo y copias manuales. Apariencia resume los valores actuales. La revisión de una copia detalla los datos afectados. Se probó la interfaz con respuestas simuladas de Drive. Faltan Google Drive real, Safari y revisión del propietario. [Pruebas](RELEASE_READINESS.md).

## Primera categoría y pantallas sin datos · En la referencia

Inicio permite comenzar con euros o unidades y regresar tras guardar la primera categoría activa. Se han unificado los estados vacíos y el indicador de carga. [Flujos](PRODUCT.md) y [comprobaciones](RELEASE_READINESS.md). Pendientes Safari real y revisión del propietario. Las propuestas posteriores al rediseño siguen pendientes.

## Confirmaciones y errores · En la referencia

Inicio, Categorías, Actividad y Me deben comparten confirmaciones flotantes y el aviso de fallo de carga con reintento. Deshacer sigue asociado al último +1. [Verificación y pendientes en iPhone](RELEASE_READINESS.md).

## Después del rediseño completo · Pendientes de valorar

El propietario pide revisar estos puntos uno a uno al terminar el rediseño. Aún no se ha decidido su implementación.

1. Comprobar si Fecha sigue siendo más largo que los demás campos de Me deben, en especial en iPhone.
2. Revisar la pantalla completa de Me deben.
3. Valorar ordenar las categorías de Inicio arrastrándolas.
4. Ampliar las opciones de iconos de categoría.
5. Decidir entre retirar las mascotas o mostrar en Inicio un personaje grande de cuerpo entero, animado y con expresiones según el estado conjunto de las categorías.

## Navegación móvil · En la referencia

La barra inferior destaca el destino activo y permite volver arriba al tocarlo de nuevo. El router restablece el desplazamiento al cambiar de pantalla. Se revisó el movimiento reducido en Chrome. [Comprobaciones y pendientes de iPhone](RELEASE_READINESS.md).

## Registro móvil · En la referencia

Inicio y Actividad comparten un formulario con fecha visible, Hoy, Ayer y entrada decimal con coma o punto. Comprobados el alta de ayer y la corrección a hoy en Chrome. Pendiente teclado real de Safari. [Evidencia](RELEASE_READINESS.md).

## Pantallas móviles · En la referencia

Continúa la revisión de diseño en Categorías, detalle, Historial, Me deben y Ajustes. Se priorizan la lista y los movimientos y se aclara el alcance de restablecer la apariencia. [Flujos](PRODUCT.md) y [pruebas locales](RELEASE_READINESS.md). Pendientes la revisión visual del propietario y Safari real.

## Inicio móvil · En la referencia

El propietario autorizó revisar y aplicar mejoras de diseño a Inicio. La nueva cabecera integra la fecha y Me deben, las tarjetas muestran el margen y se puede filtrar por Avisos. En la publicación verificada de 424c951 Me deben seguía tras la lista. [Decisiones y propuestas pendientes](INICIO_MOVIL.md). Pasaron 100 pruebas, la compilación para Pages y las [comprobaciones en Chrome](RELEASE_READINESS.md). Quedan el teclado, VoiceOver y la validación desde el icono del iPhone.

## Zoom táctil · Publicado en GitHub Pages

La aplicación limita el zoom por gesto en dispositivos con puntero principal grueso y sin hover. Campos de 16 px como mínimo para reducir la ampliación al enfocarlos. Comprobado en Chrome con emulación táctil sobre la web publicada. Falta validar en iPhone desde el icono y Safari según el [checklist](RELEASE_READINESS.md#checklist-de-safari-en-iphone).

## Totales por periodo y Hoy opcional · En la referencia

Las tarjetas de gastos y consumos muestran el total del periodo aunque la categoría no tenga límite. En las semanales y mensuales se puede añadir Hoy al crear o editar. Viene desactivado también para las existentes. Las diarias solo muestran Hoy. La preferencia se incluye en copias y se aceptan versiones anteriores. La confirmación indica si el gasto queda fuera del periodo. La edición de categorías separa y alinea sus acciones. Las barras compactas evitan repetir la palabra límite. Falta validar en iPhone.

## Optimización de Inicio en la referencia · 18 de diciembre

Inicio lee los registros del periodo en bloque. La mejora se aprecia sobre todo con cientos de registros activos en las [mediciones de Chrome](RELEASE_READINESS.md). El propietario informa de buena fluidez sin ahorro de batería. Falta comparar la revisión en el iPhone con ambos modos.

## Ajustes de copias en la referencia · 17 de diciembre

El propietario eligió copias manuales y opcionales desde Ajustes. Se descartaron la pantalla de acceso, los recordatorios, la automatización y la limpieza de versiones. Inicio abre directamente y la base de datos sigue en v4. Un único botón inicia la conexión. Navegar conserva la sesión. Al recargar o caducar el permiso se recuerda el correo para renovar el acceso. La tarjeta separa conexión, historial y vista previa. Se avisa si Drive muestra una versión distinta y se vuelve a consultar antes de guardar. La sincronización entre dispositivos queda aplazada. [Evidencia y pendientes](RELEASE_READINESS.md).

## Disponible en la referencia anterior `41ce006`

| Área | Estado y evidencia |
|---|---|
| Inicio, límites y registro | Implementados. Totales de hoy, progreso por periodo, alta en formulario, `+1` y deshacer. Reglas de límite y conservación del foco cubiertas por el código y por pruebas del repositorio. |
| Categorías, detalle y gráfica | Implementados. Alta, edición, archivado, historial agrupado y gráfica de hasta seis periodos completos con su unidad o moneda. |
| Actividad | Consulta mensual y recuperación de la posición en b2cde51. Borrado con confirmación y filtros por categoría y tipo en el árbol de trabajo. |
| Ajustes, IndexedDB y copias | Implementados. Cuatro temas, cinco acentos, créditos, persistencia local y restauración JSON con validación y confirmación. |
| Sitio estático e instalación | GitHub Pages publicó la revisión de referencia. El manifiesto, el icono y los metadatos de instalación están versionados. La instalación depende del navegador y queda pendiente su comprobación en dispositivos. |

Para los comportamientos y casos límite consulta [Producto](PRODUCT.md). Las pruebas automatizadas, la compilación y el despliegue de la base terminaron correctamente en el [flujo de GitHub Actions de `41ce006`](https://github.com/vicnx/margen/actions/runs/46866658381). Se comprobó el resultado de esos pasos. La interacción con el navegador y la disponibilidad en vivo quedan sin verificar en esta revisión documental.

## Versión publicada en GitHub Pages `bb941a6`

El propietario quiere abrir Drive a usuarios externos sin lista de pruebas. Las páginas de presentación, privacidad y términos están incluidas en la compilación y enlazadas desde Ajustes. Se probaron en Chrome con y sin conexión. La publicación de OAuth fue confirmada por el propietario. No se ha revisado la consola ni la verificación de dominio desde esta sesión. [Guía de producción](GOOGLE_DRIVE.md#acceso-público-en-producción).

| Área | Estado observado | Pendiente |
|---|---|---|
| Google Drive | Copias manuales, versiones, verificación y restauración en Ajustes. Se retiraron los controles de archivos. Pasaron 88 pruebas en 16 archivos, TypeScript, compilación Pages y prueba móvil en Chrome con Google simulado. | ID público del cliente web integrado. Falta comprobar la autorización y la recuperación con datos ficticios en Drive. |
| PWA y uso sin conexión | **M-001 validada en Chrome de escritorio** con dos compilaciones locales bajo `/margen/`. El manifiesto pasó la comprobación de instalabilidad de Chrome. Tras la precarga, se recargó sin acceso al servidor y se navegaron todas las pantallas. Se creó una categoría y un consumo y se cambió el tema offline. La segunda compilación se instaló y adoptó mediante recarga y conservó las tres tablas de IndexedDB. | [Instalación y ciclo offline en Safari de iPhone](RELEASE_READINESS.md#checklist-de-safari-en-iphone) con una compilación de producción HTTPS. La comprobación de escritorio fue local. |
| Mascotas y copias | Chrome comprobó el selector, temas y acentos, y el movimiento reducido. M-003 resuelto en la copia local. Las copias restauran mascota y acento por separado y las anteriores conservan la selección local. | Confirmar la experiencia instalada en Safari. No se dispone de la especificación de M-002 para certificar su alcance original. |
| M-005 · Me deben | Implementada y probada localmente. En la revisión móvil local se abre desde la cabecera. Las deudas se agrupan por persona con totales y desglose de cada anotación. Pendientes y cobradas se muestran por separado. La migración conserva los datos y las copias v1 conservan las deudas locales. Las v2 incluyen ambas listas. | Comprobar la app instalada en Safari. La comprobación de Chrome fue local. |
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
| Google Drive | Sustitución autorizada de archivos por Drive. Cliente web publicado, acceso real pendiente. | Actual. | Pendiente prueba con cuenta real. | [Guía de activación](GOOGLE_DRIVE.md). |

## Últimos cambios

La referencia anterior incluye las consultas acotadas y la paginación (`2dd0ea2`), el formato con Prettier (`e516145`), la gráfica por categoría (`4b10041`) y las copias JSON (`41ce006`). La nueva versión añade Me deben, IndexedDB v4 y copias v2 en Drive. Continúa pendiente el checklist en iPhone.
