[🇬🇧 English](README.md) | **🇪🇸 Español** | [🇯🇵 日本語](README.ja.md)

# 🔬🔋 Experimentos de carga y autonomía de baterías

**Versión:** 1.5.9  
**Fecha:** 24/12/2026  
**Tipo:** aplicación web progresiva (PWA), pensada para Android.

## Visualización y copias

Pulsa el ojo para comparar las pruebas. Se selecciona **T-3** si tiene ciclos completos. Elige una lámpara o deja «Todas». Pulsa **Fecha** para invertir el orden cronológico sin cambiar los filtros. Al volver a abrir la ventana aparecen primero las pruebas más antiguas.

Cada fila muestra la carga en naranja y la autonomía en azul, con una escala común para los ciclos visibles. El porcentaje se calcula como **100 × tiempo de autonomía / tiempo de carga**. Un 200 % significa dos horas de uso por cada hora de carga. Es una relación de tiempos y puede superar el 100 %. Para comparar la evolución, elige la misma lámpara y comprueba la fuente y las notas.

Para aparecer en el gráfico, la autonomía debe estar vinculada a una carga por su identificador. Ambas pruebas deben tener inicio, fin y duración positiva en minutos. Los registros incompletos siguen disponibles en las pestañas y en las exportaciones.

**↑ XML** guarda una copia de ambas pestañas. **↑ CSV** exporta todos los registros para analizarlos. **↓ XML** permite combinar o reemplazar datos. Los filtros del gráfico no limitan las exportaciones.

## Descripción
Cuaderno digital para registrar experimentos de carga de pilas y baterías. Permite crear, consultar, editar, finalizar y eliminar experimentos desde el móvil, sin cuenta ni servidor de datos.

## Pestañas de carga y autonomía
La aplicación muestra dos pestañas independientes: **Charging** y **Autonomy**. Los registros anteriores se consideran experimentos de carga y se mantienen en el mismo almacenamiento local. En autonomía se introduce el dispositivo o lámpara, la tensión inicial, la hora de inicio, la hora de fin y la tensión final. La duración se calcula automáticamente, sin estimar capacidad ni registrar aporte solar. Ambas categorías se incluyen en exportación e importación XML mediante el campo `clase`; los XML antiguos siguen siendo compatibles.

## Uso
1. Abre la aplicación y pulsa **+** para crear un experimento.
2. Introduce el tipo de pila (química), formato físico y capacidad nominal (mAh), tensión inicial (V), tensión de carga (V), intensidad de carga (mA) y fecha y hora de inicio.
3. Pulsa **Guardar**. El experimento aparece como **En curso**, destacado en rojo.
4. Para terminarlo, pulsa **Editar / finalizar**, indica fecha y hora de fin y tensión final, y guarda. Pasará a **Finalizado**.
5. Puedes añadir observaciones o eliminar una ficha (con confirmación).

Las tarjetas muestran la fecha de inicio en formato **dd/mm/aa** y una etiqueta roja (**In progress**) o verde (**Completed**), según el estado. Si se introduce una hora de fin y una corriente de carga, se calculan la duración y una **carga estimada en mAh**, suponiendo corriente constante: mAh = mA × horas. No es una medición real de capacidad ni de eficiencia de carga.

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

## Vincular autonomía con una carga completada (v1.4.4)
Al crear o editar un experimento de autonomía, puedes seleccionar opcionalmente una carga completada. Solo aparecen cargas finalizadas, de más reciente a más antigua. Se copian la química, el formato, la capacidad y la identificación de la batería; el voltaje final de carga pasa a ser el voltaje inicial de autonomía. Todos los valores se pueden modificar. Con **None — Enter details manually** puedes introducirlos manualmente. El vínculo se conserva al exportar e importar XML; los experimentos anteriores siguen siendo compatibles.

## Diagrama de funcionamiento de la aplicación

```mermaid
flowchart TD
    A["Abrir Battery Experiments"] --> B{"Elegir pestaña"}
    B --> C["Carga"]
    B --> D["Autonomía"]
    C --> E["Crear o editar experimento de carga"]
    E --> F["Introducir batería, tensión, corriente e inicio"]
    F --> G["Guardar: En progreso"]
    G --> H["Añadir fecha final y tensión final"]
    H --> I["Carga completada"]
    D --> J["Crear o editar experimento de autonomía"]
    J --> K{"¿Vincular una carga completada?"}
    K -->|Sí| L["Seleccionar carga completada"]
    I -.-> L
    L --> M["Copiar datos de batería y tensión final como inicial"]
    K -->|No| N["Introducir datos manualmente"]
    M --> O["Indicar dispositivo y ajustar datos si procede"]
    N --> O
    O --> P["Guardar: En progreso"]
    P --> Q["Añadir fecha final y tensión final"]
    Q --> R["Autonomía completada"]
    I --> S["Tarjetas con foto y detalles desplegables"]
    R --> S
    S --> T["Almacenamiento local del navegador"]
    T <--> U["Exportar / Importar copia XML con fotos y vínculos"]
    T --> V["Filtrar ciclos completos vinculados y ordenar por fecha"]
```

La vinculación es opcional. Solo se pueden seleccionar cargas completadas y los datos copiados son editables. Ambos tipos de experimentos admiten una foto comprimida, tarjetas desplegables y copias de seguridad XML.

[Ver el diagrama de funcionamiento Mermaid](diagram.html) · [Ver el código Mermaid en este manual](#diagrama-de-funcionamiento-de-la-aplicación).

## Exportación CSV completa (v1.4.8 · 23/11/2026)
El botón **↑ CSV** exporta todos los experimentos de carga y autonomía, no solo las mediciones. Incluye identificadores, vínculos entre experimentos, características de la batería, fechas, tensiones, intensidades, dispositivo, observaciones y fotografías en formato JPEG Base64 dentro de una columna de texto (puede ocupar mucho espacio). Si un experimento tiene lecturas en el array `mediciones`, se genera una fila por lectura con identificador, fecha, horas transcurridas y tensión; los campos comunes se repiten, pero la fotografía se escribe solo en la primera fila para reducir el tamaño. Los experimentos sin lecturas ocupan una fila. CSV en UTF-8, separado por comas y entrecomillado, para Excel, LibreOffice o Google Colab. **La exportación/importación XML sigue siendo la vía recomendada para restaurar copias completas**; todavía no se admite importar archivos CSV.
