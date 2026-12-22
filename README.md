<div align="center">
  <img src="public/icon-192.png" width="88" height="88" alt="Logotipo de MARGEN">
  <h1>MARGEN</h1>
  <p><strong>Controla lo que gastas. Controla lo que consumes. Conoce siempre tu margen.</strong></p>
  <p>
    <a href="https://vicnx.github.io/margen/"><strong>🚀 Abrir MARGEN</strong></a> ·
    <a href="#-cómo-funciona">Cómo funciona</a> ·
    <a href="#-funciones">Funciones</a> ·
    <a href="#-capturas-en-móvil">Capturas</a>
  </p>
</div>

---

## 🎯 ¿Qué es MARGEN?

**MARGEN** es una aplicación web personal para saber cuánto llevas gastado o consumido y cuánto margen te queda. Puedes usarla para llevar el presupuesto de alimentación, seguir tu consumo diario de café o controlar cualquier otra cantidad que puedas medir.

## 🧭 Cómo funciona

1. **Fija un límite por categoría.** Usa dinero para un presupuesto, como **200 € al mes** para alimentación, o unidades para un contador, como **3 tazas al día**. Puedes elegir un periodo diario, semanal o mensual.
2. **Apunta lo que gastas o consumes.** Registra el importe de un gasto o toca **+1** para sumar una unidad. También puedes introducir otra cantidad, cambiar la fecha y añadir una nota.
3. **Consulta tu margen.** En Inicio ves el acumulado de cada periodo y el progreso de cada límite. En categorías semanales o mensuales puedes activar **Mostrar «Hoy» en Inicio**. La barra avisa al llegar al **80 %** y señala cuando alcanzas o superas el **100 %**. Puedes seguir registrando en cualquier momento.

## ✨ Funciones

- 📅 **Actividad.** Elige el mes, filtra por tipo y categoría, consulta los totales diarios por moneda y unidad y pulsa una fila para corregirla o eliminarla con confirmación. Abre una categoría para ver sus totales agrupados por día, semana o mes, según el periodo elegido.
- 🗂️ **Categorías a tu medida.** Edita los límites y los periodos en cualquier momento. Puedes archivar una categoría cuando dejes de usarla.
- 🎨 **Apariencia personalizable.** Elige entre cuatro temas y cinco colores de acento. La interfaz se adapta a ordenador y móvil.
- 💾 **Copias de seguridad.** Guarda y recupera copias manuales en Google Drive desde Ajustes. La conexión es opcional. Consulta [cómo guardar y recuperar una copia](docs/GOOGLE_DRIVE.md).
- 🔒 **Datos en tu navegador.** Las categorías, los registros y las preferencias se guardan en IndexedDB. Puedes usar MARGEN sin crear una cuenta.

## 📲 Instalar y usar sin conexión

Abre [MARGEN](https://vicnx.github.io/margen/) con conexión. Si tu navegador ofrece **Instalar**, usa esa opción para abrirlo como aplicación. En iPhone, usa **Safari → Compartir → Añadir a pantalla de inicio** y activa **Abrir como app web** si aparece. [Guía de Apple](https://support.apple.com/es-es/guide/iphone/iphea86e5236/27/ios/27)

El uso sin conexión se ha probado en Chrome y sigue pendiente de verificación en Safari de iPhone. Consulta el [estado del proyecto](docs/PROJECT_STATUS.md) para conocer su disponibilidad. Usar Google Drive desde Ajustes requiere conexión a internet.

## Documentación del proyecto

El [estado actual](docs/PROJECT_STATUS.md) indica qué está disponible y qué queda pendiente. El [registro de actividad](docs/CHANGELOG.md) recoge los cambios y sus verificaciones.

## 📸 Capturas en móvil

### 🏠 Inicio

Los totales por categoría, los avisos de límite y los botones para añadir gastos o consumos.

<p align="center">
  <img src="docs/capturas/inicio.png" width="425" alt="Inicio de MARGEN en móvil con los márgenes de Alimentación, Café y Ocio">
</p>

### 📊 Detalle de categoría

El margen mensual de Alimentación y su historial, con el mes actual desplegado para consultar los registros.

<p align="center">
  <img src="docs/capturas/historial.png" width="425" alt="Detalle de Alimentación en móvil con el margen mensual y el historial desplegado">
</p>
