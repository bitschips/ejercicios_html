# 🔬🔋 Battery Charging and Autonomy Experiments

**🇬🇧 English** | [🇪🇸 Español](README.es.md)

**Version:** 1.6.0  
**Date:** 24/12/2026  
**Type:** Progressive Web App (PWA), designed for Android.

## Charts and backups

Open the eye button. T-3 is preselected when it has complete cycles. Select a lamp or keep all lamps. The **Fecha** button reverses the order by autonomy start time while preserving the filters. Reopening the window restores oldest first.

Orange shows charge time and blue shows runtime. All visible bars share a scale. The percentage is **100 × runtime / charging time**. For example, 200% means two hours of use per hour of charging. This time ratio can exceed 100% and does not measure energy efficiency.

Each runtime must explicitly link to a charge by ID. Both records need start and end times with positive durations in minutes. Incomplete records remain in the cards and exports.

**↑ XML** backs up all phases. **↑ CSV** exports all experiments for analysis. **↓ XML** merges or replaces data. Chart filters do not restrict exports.

## One card per cycle

1. Choose **Nueva carga** or **+**, enter the battery details and select a power supply, charging lamp or both. Save the start time.
2. Use **Finalizar carga** and save. Check the proposed lamp or select another one. **Iniciar fase 2** starts runtime immediately using the linked battery. Rest time is excluded.
3. Expand runtime details to add readings. Use **Finalizar autonomía**, check the time and save.

**Solo autonomía** records standalone tests. **Revisar** flags unpaired finished charges, independent tests, missing links, multiple runtimes and conflicting dates. A flag can be intentional. Edit the runtime to link an available completed charge. Unlink it before deleting a linked charge. Back up XML before cleanup. Deletion requires confirmation and removes the selected phase with its photos and readings.

## Expandable cards
Cards show experiment number, identification, optional photo, status, date and (when available) duration while collapsed. Tap a card to expand voltage and current readings, estimated charge (if applicable), notes and action buttons.

Under the experiment number, **Charging** shows battery identification, falling back to chemistry, size and capacity. **Autonomy** shows **Device @ Battery**.

## Experiment photos
Each experiment supports **up to three photos**, visible even when its card is collapsed. In the edit form, choose **Experiment photo** to take a picture or select an existing image; use **Remove photo** to clear it. Images are automatically resized to a maximum of **800 pixels on the longest side** and compressed to **JPEG quality 55%**.

Photos are stored locally with the records and included in exported XML as Base64-encoded JPEG data. XML import restores them; older XML backups without photos remain compatible. Photos consume browser storage, so export backups regularly.

## Battery details
Supported battery formats include AAA, AA, A, Sub-C, C, D, 9 V (PP3), 18650, 21700, 26650, Button cell (generic), Rechargeable button cell, CR2032, prismatic, pouch and other. Size is separate from chemistry and capacity. The **Battery identification** field distinguishes individual batteries (for example, “old drill battery”).

## Language
The main interface is in English and charts are in Spanish. Switching documentation language does not change stored data or XML.

## Local storage and XML backups
Records and photos are saved in your browser's **IndexedDB**, not on GitHub or a server. They persist across normal browser restarts but may be lost if site data is cleared, the browser is uninstalled, or the phone is reset. Clearing cached files alone does not normally remove IndexedDB.

- **↑ XML** downloads all experiments, including photos, as a backup.
- **↓ XML** supports **MERGE** (skip existing IDs) or **REPLACE** (overwrite local records). Export a backup before replacing.

Back up the XML outside your browser, such as to another device or cloud storage. Data does not automatically sync between phones.

## Installation and offline use
Open https://bitschips.github.io/ejercicios_html/experimentos/ in Chrome. You can add the PWA to your home screen. A service worker caches application resources for offline use after the first visit; updates may take time to appear because of caching. The footer's **User manual (README)** link opens this GitHub documentation and requires internet access.

## Project files
- `index.html`: user interface, form and styling.
- `app.js`: experiment logic, calculations, IndexedDB and XML import/export.
- `manifest.webmanifest`: PWA installation metadata.
- `sw.js`: offline cache.
- `icon.svg`: installation icon.
- `brand-icon.svg`: header illustration.
- `README.md`: English manual.
- `README.es.md`: Spanish manual.
- `README.uk.md`: Ukrainian manual.
- `README.ca.md`: Catalan manual.
- `README.ja.md`: Japanese manual.

## Author
**Luis T Escolar** · [Bits Chips YouTube channel](https://www.youtube.com/BitsChips).

## Version history

- **1.6.0** (24/12/2026) · Cycle cards, phase two and link review.
- **1.5.9** (24/12/2026) · Slightly smaller version label in the header.
- **1.5.8** (24/12/2026) · Linking a charge fills **Power supply**. Select another source or use **+ Add power supply** to override it. The editor and charts use the saved autonomy source first, then the linked charge source if empty. The original charge stays unchanged.
- **1.5.7** (24/12/2026) · In **Autonomy**, choose **Device / lamp** or use **+ Add lamp** to save and select a name. The form and charts ignore case and spaces when matching names. XML includes lamps used in experiments. Unused additions stay in this browser.
- **1.5.6** (24/12/2026) · Charge time and runtime appear on separate lines on the left. Use **Notas** on the right to expand available notes.
- **1.5.5** (24/12/2026) · Content-sized toolbar buttons and updated manuals.
- **1.5.4** (24/12/2026) · Larger version number in the header.
- **1.5.3** (24/12/2026) · Sort by autonomy start time, oldest first or newest first.
- **1.5.2** (24/12/2026) · Single row of export, import and chart controls.
- **1.5.1** (24/12/2026) · Charts include only linked, complete cycles.
- **1.5.0** (24/12/2026) · Battery and lamp filters with charging source, duration bars and time ratio.

**1.4.6 (11/11/2026):** Five-language documentation with flag navigation and application footer links.

**1.4.4 (25/10/2026):** Separate generic and rechargeable button-cell formats; CR2032 remains available.

**1.4.2 (25/10/2026):** Added generic Button cell to the battery size selector while retaining CR2032 as a specific option.

**1.4.1 (25/10/2026):** Expandable experiment cards with photo, identification, status, date and duration in the collapsed view; detailed measurements and actions when expanded.

**1.4.0 (25/10/2026):** One automatically compressed JPEG photo per experiment (800 px maximum, 55% quality), stored locally and included in XML import/export, compatible with older backups.

**1.3.1 (25/10/2026):** Red/green status indicators, dd/mm/yy dates, battery identification for charging and “Device @ Battery” for autonomy.

**1.3.0 (24/10/2026):** Charging and Autonomy tabs, device runtime, backwards-compatible XML and PWA cache update.

**1.2.4 (23/10/2026):** Unified SVG header icon; manual and cache updated.

**1.2.3 (23/10/2026):** Responsive header layout.

**1.2.2 (23/10/2026):** Microscope and battery icons added to app title.

**1.2.1 (23/10/2026):** README manual link in footer.

**1.2.0 (23/10/2026):** English interface and backup reminder.

**1.1.1 (23/10/2026):** Author and YouTube channel in footer.

**1.1.0 (23/10/2026):** Physical battery format added to records and XML.

**1.0.0 (23/10/2026):** Initial documented release.

When changing the application, update both manuals and the version history.

## Safety
This app is a record-keeping notebook, **not a charging controller**. Always use appropriate charging hardware and voltage/current limits for each battery chemistry.

## Workflow

[Cycle diagram](diagram.html)

## Full CSV export (v1.4.8 · 23/11/2026)
**↑ CSV** exports every experiment from all phases, not only voltage samples. It includes IDs, type, linked charging experiment, chemistry, size, capacity, voltages, currents, timestamps, device, notes, and the complete JPEG data URL for the photo (large text field). When individual voltage readings are present in a record's `mediciones` array, a separate CSV row is produced for each reading, with `medicion_id`, `medicion_fecha`, elapsed hours, and `medicion_tension`; common experiment fields are repeated, while the large photo field is included in the first row only. Experiments without readings get one row. CSV uses comma delimiters, UTF-8 with BOM, CRLF lines and escaped quoted values. CSV is for analysis in Excel/LibreOffice/Colab; **XML remains the supported full-fidelity restoration/import backup**. The CSV export does not implement CSV import.

