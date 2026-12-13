# CP_016 — Editor Único de Sitios (Reportante · Experto · Partner · Founder)

- **Fecha inicio:** 12 de diciembre de 2026
- **Fecha cierre:** 13 de diciembre de 2026
- **Estado:** Completado (Sprints E1–E6 en `main`)
- **Repositorio:** `redpatrimonio/redpatrimonio-v0.36` (rama `main`)

---

## 1. Arquitectura implementada

Un único editor reutilizable (`components/sitio-editor/SitioEditor.tsx`) compartido por las cuatro rutas:
- `app/mis-reportes/[id]/page.tsx` (Reportante)
- `app/dashboard/revisar/[id]/page.tsx` (Experto / Revisor)
- `app/dashboard/aprobar/[id]/page.tsx` (Partner / Founder — Amarillo → Verde)
- `app/dashboard/publicados/[id]/page.tsx` (Partner / Founder — Verde y devolución desde Verde)

### Pestañas y componentes
- **Datos del sitio (`PestanaDatos.tsx`)**: todos los campos del reporte (identificación, ubicación con mapa interactivo, caracterización, riesgo/amenazas, contacto/recinto privado). En reportes `arqueologia_en_riesgo` muestra resumen de denuncia.
- **Archivos (`PestanaArchivos.tsx`)**: fotos (máx. 10, 10 MB c/u, reordenables; la primera pasa a ser portada y actualiza `imagen_url`), videos (máx. 3, 50 MB c/u), links y PDFs (máx. 20 MB). Borrar foto/video quita solo el registro en BD y conserva el archivo en Storage.
- **Vista previa en vivo (`PanelVistaPrevia.tsx`)**: panel desplegable tipo móvil reutilizable, refrescado en vivo al editar o cambiar de pestaña.
- **Aviso móvil (`AvisoEscritorio.tsx`)**: visible bajo 1024 px con el texto «Versión de escritorio disponible para editar reportes de forma eficiente», cerrable y recordado en `localStorage`.
- **Revisión (`BloqueRevision.tsx`)**: notas internas, pasar a Amarillo, devolver a reportante (habilitando `editable_por_reportante`) y devolución interna, todo registrado en `reportes_historial`.
- **Publicación (`BloquePublicacion.tsx`)**: selectores de `origen_acceso` y `nivel_accesibilidad` con cálculo en vivo del código A/B/C (`calcularCodigoAccesibilidad`), publicar a Verde y devolver desde Verde a Amarillo o Rojo.

---

## 2. Reglas de permisos y estados

| Rol / Estado | Rojo | Amarillo | Verde |
|---|---|---|---|
| **Reportante (dueño)** | Edita mientras `editable_por_reportante = true` | Solo lectura | Solo lectura |
| **Experto (revisor)** | Edita, notas internas, pasa a Amarillo o devuelve | Edita, notas internas o devuelve | Solo lectura |
| **Partner** | Igual que revisor | Igual que revisor + publica a Verde (A/B/C) | Solo lectura + **Devolver desde Verde** |
| **Founder** | Igual que revisor | Igual que revisor + publica a Verde (A/B/C) | Solo lectura + **Devolver desde Verde** |

- Ningún reporte en **Verde** se edita directo: debe devolverse primero a Amarillo o Rojo (sale temporalmente del mapa público).
- Reportes duplicados se permiten; la homologación es manual.
- Aviso suave de último editor visible para revisores (`textoUltimoAvance`).

---

## 3. Base de datos y migraciones aplicadas (Supabase)

1. **`editor_unico_sitios_base`**:
   - Columnas en `reportes_nuevos`: `editable_por_reportante`, `ultimo_editor_id`, `ultimo_editor_nombre`, `ultimo_editor_en`, `notas_internas`.
   - Tabla `reportes_historial` con columna temporal **`timestamp_accion`**.
2. **`rls_editor_y_tablas_internas`**:
   - Políticas RLS para edición del reportante bajo condiciones, permisos de medios y desvinculación de PDFs para dueño/revisores.
   - RLS habilitado en `reportes_cmn`, `inv_cola`, `inv_fichas`, `inv_log`.

---

## 4. Commits de referencia en `main`

- **Diseño inicial CP_016:** `6d377ec`
- **E1 (Editor básico):** `253da2d`
- **Aviso móvil profesional:** `6e57491`
- **E2 (Pestaña Archivos editable):** `32adc8c`
- **E3 (Vista previa en vivo):** `aac35b6`
- **E4 (Modo revisor en `dashboard/revisar/[id]`):** `7ea376e`
- **E5 (Modo partner en `dashboard/aprobar/[id]`):** `30d820a`, `15b7f9c`, `3bb020e`, `5129666`
- **E6 (`dashboard/publicados/[id]` + cierre CP_016):** `e2e98a6` + este commit
