[🇬🇧 English](README.md) | **🇪🇸 Español** | [🇯🇵 日本語](README.ja.md)

# 🔬🔋 Experimentos de carga y autonomía de baterías

**Versión:** 1.6.0  
**Fecha:** 24/12/2026  
**Tipo:** aplicación web progresiva (PWA), pensada para Android.

## Visualización y copias

Pulsa el ojo para comparar las pruebas. Se selecciona **T-3** si tiene ciclos completos. Elige una lámpara o deja «Todas». Pulsa **Fecha** para invertir el orden cronológico sin cambiar los filtros. Al volver a abrir la ventana aparecen primero las pruebas más antiguas.

Cada fila muestra la carga en naranja y la autonomía en azul, con una escala común para los ciclos visibles. El porcentaje se calcula como **100 × tiempo de autonomía / tiempo de carga**. Un 200 % significa dos horas de uso por cada hora de carga. Es una relación de tiempos y puede superar el 100 %. Para comparar la evolución, elige la misma lámpara y comprueba la fuente y las notas.

Para aparecer en el gráfico, la autonomía debe estar vinculada a una carga por su identificador. Ambas pruebas deben tener inicio, fin y duración positiva en minutos. Los registros incompletos siguen disponibles en las fichas y en las exportaciones.

**↑ XML** guarda una copia de todas las fases. **↑ CSV** exporta todos los registros para analizarlos. **↓ XML** permite combinar o reemplazar datos. Los filtros del gráfico no limitan las exportaciones.

## Un ciclo, una ficha

1. Pulsa **Nueva carga** o **+**. Indica una fuente, una lámpara de carga o ambas. Guarda la batería y la hora de inicio.
2. Pulsa **Finalizar carga**, comprueba la hora y guarda. La ficha quedará pendiente de autonomía.
3. Comprueba la lámpara propuesta o elige otra. **Iniciar fase 2** registra la hora en ese instante. El tiempo de reposo queda fuera de ambas duraciones. La batería se consulta en la carga mediante su identificador.
4. Abre los detalles de autonomía para añadir lecturas. Pulsa **Finalizar autonomía**, revisa la hora y guarda.

**Solo autonomía** permite registrar una prueba independiente. El filtro rojo **Revisar** incluye estas pruebas, cargas cerradas sin autonomía, vínculos ausentes, varias autonomías por carga o fechas incompatibles. Una carga en curso sin pareja queda fuera. El aviso por sí solo no implica un error.

Para reparar un vínculo, edita la autonomía y elige una carga terminada disponible. Si quieres conservar la autonomía al borrar la carga, desvincúlala primero y guarda. **Eliminar** pide confirmación y borra la fase indicada con sus fotos y lecturas. Exporta una copia XML antes de hacer limpieza.

## Tarjetas desplegables y fotografías
Cada experimento se presenta como una tarjeta desplegable. La vista compacta muestra el número, la identificación, una fotografía (si existe), el estado, la fecha y la duración cuando está finalizado. Al tocar la tarjeta se despliegan los valores eléctricos, la carga estimada cuando procede, las observaciones y los botones para editar, finalizar o eliminar.

En **Charging**, bajo el número del experimento aparece la identificación de la batería (o su química, formato y capacidad si no tiene identificación). En **Autonomy**, aparece **Dispositivo @ Batería** para identificar el montaje de descarga.

Cada experimento admite **hasta tres fotografías**. Desde el formulario, pulsa **Experiment photo**, toma una foto con la cámara o selecciona una imagen; se muestra una vista previa y puedes quitarla con **Remove photo**. La imagen se reduce automáticamente a un máximo de **800 píxeles en su lado más largo** y se comprime como **JPEG al 55 % de calidad**. La fotografía permanece visible incluso con la tarjeta contraída.

La foto se almacena junto con el experimento en el navegador y se incluye en el XML como datos JPEG codificados en Base64. **↑ XML** permite respaldar también las fotos e **↓ XML** las restaura. Los XML antiguos sin fotografías siguen siendo compatibles. Las imágenes aumentan el tamaño de los datos y pueden agotar el espacio disponible en IndexedDB; conviene exportar copias periódicamente.

## Formato de pila
El formulario permite elegir **AAA, AA, A, Sub-C, C, D, 9 V (PP3), 18650, 21700, 26650, botón genérica (Button cell), botón recargable (Rechargeable button cell), CR2032, prismática, bolsa (pouch) u otro**. El formato es independiente de la química y de la capacidad. Se muestra en el título de cada experimento y se incluye en las exportaciones e importaciones XML. Los registros antiguos siguen siendo compatibles y muestran el formato vacío hasta que se editen.

El campo **Identificación de batería** permite distinguir baterías de igual capacidad, por ejemplo «taladro antiguo» o «comprada en MediaMarkt».

## Idioma de la aplicación
La interfaz principal está en inglés y la visualización en español. Los datos almacenados y el XML no cambian por el idioma de la interfaz. Las fechas siguen en formato día/mes/año.

## Almacenamiento y copias
**Aviso visible al pie:** los experimentos deben exportarse a XML y guardarse fuera del navegador para conservarlos al cambiar de móvil. Borrar únicamente archivos e imágenes en caché normalmente no elimina IndexedDB, pero borrar datos del sitio sí puede hacerlo.

Los registros se guardan en **IndexedDB** del navegador del dispositivo. Persisten al cerrar la pestaña, pero pueden perderse al borrar los datos del sitio, desinstalar el navegador o restablecer el móvil. No se sincronizan automáticamente entre dispositivos ni se publican en GitHub.

- **Exportar XML:** descarga todos los experimentos en un archivo XML que puedes conservar o compartir como copia de seguridad.
- **Importar XML:** permite **COMBINAR** registros (sin duplicar identificadores) o **SUSTITUIR** los registros existentes. Exporta una copia antes de sustituir.

## Instalación y uso sin conexión
Abre https://bitschips.github.io/ejercicios_html/experimentos/ en Chrome. Con GitHub Pages (HTTPS), la PWA puede añadirse a la pantalla de inicio. Un service worker almacena recursos para facilitar el uso sin conexión después de la primera carga; las actualizaciones pueden tardar en aparecer por la caché.

## Archivos
- `index.html`: interfaz, formulario y estilos.
- `app.js`: lógica de registros, cálculos, IndexedDB e importación/exportación XML.
- `manifest.webmanifest`: nombre y configuración de instalación PWA.
- `sw.js`: almacenamiento en caché para uso sin conexión.
- `icon.svg`: icono de instalación.
- `brand-icon.svg`: imagen única de la cabecera.

## Autor y canal
**Luis T Escolar** · [Canal de YouTube Bits Chips](https://www.youtube.com/BitsChips). El nombre y el enlace aparecen en el pie de la aplicación, encima de la versión.

## Manual desde la aplicación
En el pie de la aplicación hay un enlace **User manual (README)** que abre este manual Markdown en GitHub en una nueva pestaña. Se requiere conexión para consultar GitHub.

## Iconos del título
La cabecera presenta una imagen SVG única (batería, matraz y rayo sobre fondo rojo) a la izquierda y, a la derecha, el título y subtítulo alineados. El diseño usa Flexbox y se adapta a pantallas pequeñas. El título de la pestaña conserva los iconos.

## Versionado

- **1.6.0** (24/12/2026) · Ficha por ciclo, inicio de fase 2 y revisión de vínculos.
- **1.5.9** (24/12/2026) · Versión ligeramente más pequeña en la cabecera.
- **1.5.8** (24/12/2026) · Al vincular una carga, **Power supply** copia su fuente. Puedes cambiarla o añadir otra con **+ Add power supply**. Al editar o visualizar la autonomía, se usa su fuente guardada y, si falta, la de la carga. Cambiar la fuente de la autonomía deja intacta la carga original.
- **1.5.7** (24/12/2026) · En **Autonomy**, elige **Device / lamp** o pulsa **+ Add lamp** para guardar y seleccionar un nombre. Puedes añadir varios antes de guardar el ensayo. Las diferencias de espacios y mayúsculas se ignoran también en los gráficos. El XML conserva los nombres usados en los experimentos. Las lámparas añadidas aún sin usar se guardan solo en este navegador.
- **1.5.6** (24/12/2026) · Carga y descarga se leen a la izquierda, una debajo de la otra. Si hay notas, pulsa **Notas** a la derecha para desplegarlas.
- **1.5.5** (24/12/2026) · Botones ajustados al contenido y manuales actualizados.
- **1.5.4** (24/12/2026) · Número de versión más grande en la cabecera.
- **1.5.3** (24/12/2026) · Orden por inicio de autonomía, con los más antiguos primero y opción de invertirlo.
- **1.5.2** (24/12/2026) · Cuatro botones en una fila para exportar, importar y consultar gráficos.
- **1.5.1** (24/12/2026) · Solo se comparan ciclos cerrados y vinculados.
- **1.5.0** (24/12/2026) · Gráficos por batería y lámpara con tiempos, fuente y porcentaje.

**1.4.6 (11/11/2026):** documentación en cinco idiomas con banderas, enlaces de navegación y accesos desde la aplicación.

**1.4.4 (25/10/2026):** diferenciadas las pilas de botón genéricas y recargables, conservando CR2032.

**1.4.2 (25/10/2026):** añadido el formato genérico de pila de botón (Button cell) al selector, manteniendo CR2032 como opción específica.

**1.4.1 (25/10/2026):** tarjetas desplegables con fotografía, identificación, estado, fecha y duración en la vista compacta; detalles y acciones al expandir.

**1.4.0 (25/10/2026):** una fotografía comprimida por experimento (JPEG, 800 px máximo, calidad 55 %), guardada localmente e incluida en exportación e importación XML; compatibilidad con copias antiguas.

**1.3.1 (25/10/2026):** indicadores rojo/verde según el estado, fecha dd/mm/aa, identificación de batería en carga y «Dispositivo @ Batería» en autonomía.

**1.3.0 (24/10/2026):** pestañas Charging y Autonomy, registro de dispositivo y duración de descarga, XML compatible con registros anteriores y actualización de caché PWA.

**1.2.4 (23/10/2026):** sustituido el par de emojis de la cabecera por un icono SVG único y adaptable; manual y caché actualizados.

**1.2.3 (23/10/2026):** cabecera responsive con iconos en un bloque independiente y título/subtítulo alineados a la derecha; manual actualizado.

**1.2.2 (23/10/2026):** añadidos iconos de microscopio y batería al título de la aplicación y de la pestaña; versión y manual actualizados.

**1.2.1 (23/10/2026):** enlace directo al manual Markdown en el pie de la aplicación; documentación actualizada.

**1.2.0 (23/10/2026):** interfaz y mensajes en inglés, inglés como idioma predeterminado, aviso visible de conservación de datos y copias XML antes del autor, documentación actualizada.


**1.1.1 (23/10/2026):** añadido nombre del autor y enlace al canal de YouTube en el pie de página; manual actualizado.

**1.1.0 (23/10/2026):** añadido formato físico de pila, visible en la tarjeta y conservado en XML; documentación actualizada.\n\n**1.0.0 (23/10/2026):** versión documentada inicial. Registro de experimentos, estados en curso/finalizado, fechas en formato español, cálculos orientativos, importación/exportación XML, instalación PWA y visualización del número de versión en el pie.

El número de versión visible está en el pie de la aplicación. En futuras actualizaciones conviene modificar también este archivo y la versión mostrada.

## Aviso
La aplicación es un cuaderno de registro, no un controlador de carga. Usa siempre un cargador y límites de tensión/corriente apropiados para la química de cada batería.

## Diagrama

[Flujo del ciclo](diagram.html)

## Exportación CSV completa (v1.4.8 · 23/11/2026)
El botón **↑ CSV** exporta todos los experimentos de carga y autonomía, no solo las mediciones. Incluye identificadores, vínculos entre experimentos, características de la batería, fechas, tensiones, intensidades, dispositivo, observaciones y fotografías en formato JPEG Base64 dentro de una columna de texto (puede ocupar mucho espacio). Si un experimento tiene lecturas en el array `mediciones`, se genera una fila por lectura con identificador, fecha, horas transcurridas y tensión; los campos comunes se repiten, pero la fotografía se escribe solo en la primera fila para reducir el tamaño. Los experimentos sin lecturas ocupan una fila. CSV en UTF-8, separado por comas y entrecomillado, para Excel, LibreOffice o Google Colab. **La exportación/importación XML sigue siendo la vía recomendada para restaurar copias completas**; todavía no se admite importar archivos CSV.

