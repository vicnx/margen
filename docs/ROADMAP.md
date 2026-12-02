# MARGEN — Roadmap de Implementación

| Fase | Nombre | Estado | Alcance resumido |
|---|---|---|---|
| **Fase 1** | Base visual | Completada | Estructura Angular, Tailwind CSS 4, sistema de 4 temas + acento, layout responsive, dashboard con datos demo, GitHub Pages y Actions. |
| **Fase 2** | Persistencia | Completada | Modelos definitivos, Dexie, IndexedDB y servicios de acceso a datos. |
| **Fase 3** | Categorías | Completada | Crear, editar y archivar categorías monetarias y cuantificables; configurar límites y periodos. |
| **Fase 4** | Registros | Completada | Añadir y corregir gastos/consumos, cálculo de periodos y actualización del margen. |
| **Fase 5** | Historial y estadísticas | Completada | Historial por periodo, resúmenes y gráfica de los seis periodos completos más recientes. |
| **Fase 6** | Configuración y copias | Completada | Ajustes de apariencia y copias JSON versionadas con validación, vista previa y restauración opcional del tema y el acento. |
| **Fase 7** | Mejoras futuras | Pendiente | Google Drive, PWA, notificaciones y mejoras adicionales. |

## Mejoras de legibilidad y mantenimiento

| Paso | Estado | Alcance |
|---|---|---|
| 1. Conversión a céntimos | Completado | Validar límites e importes monetarios con una función compartida y distinguir cuándo se acepta el cero. |
| 2. Cálculo del historial | Completado | Extraer una función pura para agrupar periodos y calcular sus resúmenes. Compartir la regla que asigna un registro a un periodo. |
| 3. Formulario de categorías | Completado | Agrupar los campos en un borrador tipado y distinguir el error de carga de una lista vacía. |
| 4. Preferencias visuales | Completado | Restaurar tema y acento juntos al completar la transacción. |
| 5. Documentación y despliegue | Completado | Alinear el README con la rama `master` y ejecutar las pruebas antes de compilar para Pages. |
| 6. Formato | Completado | Revisar el formato con la configuración de Prettier en un cambio separado. |

## Mejoras de la revisión de código

| Bloque | Estado | Alcance |
|---|---|---|
| 1. Margen y cantidades | Completado | Sumar cantidades decimales con precisión y usar los mismos avisos en Inicio y el detalle. |
| 2. Registro rápido | Completado | Deshacer un `+1` accidental y conservar el foco al guardar con teclado. |
| 3. Fecha y recuperación de datos | Completado | Actualizar el día al volver a la app y conservar la lista de Historial si falla una recarga. |
| 4. Contraste | Completado | Mejorar la legibilidad de botones y enlaces en los acentos afectados. |
| 5. Consultas y pruebas de datos | Completado | Acotar las lecturas, paginar Historial y cubrir altas, correcciones, archivado y fallos con pruebas de integración. Separar los datos de prueba de su carga. |
| 6. Formato | Completado | Aplicar el paso de Prettier en un cambio dedicado. |

