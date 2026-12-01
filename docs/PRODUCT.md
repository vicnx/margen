# MARGEN — Definición del Producto

> *"Controla lo que gastas. Controla lo que consumes. Conoce siempre tu margen."*

## Qué es MARGEN

MARGEN es una aplicación web personal, 100 % frontend y sin servidor propio, diseñada para controlar límites de gasto monetario y consumo cuantificable en distintos periodos. No pretende ser un gestor financiero tradicional (sin cuentas bancarias, conciliaciones ni contabilidad compleja), sino un panel claro y tranquilo para saber en todo momento cuánto margen queda disponible.

## Tipos de categorías

1. **Presupuestos monetarios** (`monetary`): límites expresados en moneda (por ejemplo, `Alimentación: 250 €/mes`, `Gasolina: 100 €/mes`, `Ocio: 80 €/mes`).
2. **Contadores cuantificables** (`quantity`): límites expresados en unidades (por ejemplo, `Tabaco: 5 unidades/día`, `Bebidas: 3 unidades/semana`).

## Periodos y comportamiento

- Periodos soportados: **diario** (`daily`), **semanal** (`weekly`) y **mensual** (`monthly`).
- Cada categoría muestra: cantidad consumida, límite configurado, margen restante o exceso, porcentaje consumido, barra de progreso y periodo activo.
- **Nunca se bloquean registros** por superar un límite; la interfaz informa mediante tres estados visuales coherentes en todos los temas:
  - `normal`: menos del 80 % consumido.
  - `aviso`: entre el 80 % y menos del 100 % consumido.
  - `excedido`: 100 % o más consumido.
- El historial conservará los registros anteriores al cambiar de periodo, y modificar un límite futuro no alterará los registros pasados (previsto a partir de la Fase 2–4).

