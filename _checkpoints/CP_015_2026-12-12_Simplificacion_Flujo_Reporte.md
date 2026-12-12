# CP_015: Simplificación del flujo de reporte (v0.6)

Fecha: 12 de diciembre de 2026 | Repo: `redpatrimonio/redpatrimonio-v0.36` | Rama: `main`
**Estado: ETAPA 1 CERRADA (Sprints 1 a 4 completos y validados en producción).** Pendientes para la próxima etapa: Sprint 5 (Ficha pública del sitio) y Sprint 6 (Seguridad RLS).

---

## 1. Objetivo cumplido
Reducir al mínimo la fricción para quien reporta sin experiencia arqueológica. Lo esencial queda a la vista y todo lo técnico va detrás del botón **"Agregar más información"**. Se eliminó toda mención a "CMN" en textos visibles del flujo de reporte. Principio de trabajo respetado: no tocar lo que ya funciona (`aprobar/[id]`, `app/reportar/riesgo`, denuncia, ficha interna).

---

## 2. Estado final implementado (Sprints 1 a 4)

### Barra de progreso y navegación (`StepWrapper.tsx`, `app/reportar/page.tsx`, `lib/ui/stepStyles.ts`)
- 5 pasos fijos con nombres en mayúsculas y sin rótulo "OPCIONAL":
  1. **UBICACIÓN** — *"Registra el lugar"*
  2. **DATOS** — *"Describe qué encontraste"*
  3. **LUGAR** — *"Estado actual del lugar"*
  4. **FUENTES**
  5. **FOTOS**
- Al cambiar de paso (avanzar o volver): se quita el foco del campo activo (`blur()`) y el scroll vuelve arriba (`window.scrollTo(0, 0)`).
- `fontSize: 16` en inputs, selects y textareas (`lib/ui/stepStyles.ts`) para evitar el auto-zoom automático de Safari/iOS.

### Paso 1: Ubicación (`StepUbicacion.tsx`)
- Sin cambios funcionales. Obligatorio: ubicación (GPS, mapa o coordenadas manuales).

### Paso 2: Datos (`StepCaracterizacion.tsx`, `lib/constants/tipologiasBusqueda.ts`)
- **Obligatorio:** Título o nombre de referencia; Descripción breve (mínimo 1 carácter no blanco).
- **Visible, opcional:** Buscador de tipología con orden por relevancia (prioriza coincidencias al inicio de la tipología o de una de sus palabras, ignora tildes, mayúsculas y plurales) + botón **"Ver todas las opciones"** agrupadas por categoría con selección múltiple por chips. Sin tipología se guarda `['No determinado']`.
- **En "Agregar más información":** Tipo de registro (por defecto `Hallazgo Aislado`), Categoría (se autocompleta al elegir tipología, editable), Cultura asociada, Periodo cultural y **¿Tiene protección oficial?** (`No sé` = `null` / `Sin Protección` / `Monumento Nacional` / `Zona Típica`, guardado en `nivel_proteccion`).

### Paso 3: Lugar (`StepEstado.tsx`)
- **Obligatorio (arriba, en este orden):**
  1. Tipo de propiedad (`No determinado` se muestra como `"No sé"`).
  2. ¿Es posible contactar al propietario? (Sí / No) + texto opcional *"¿Cómo lo contactamos?"*.
  3. ¿Podemos contactarte a ti para saber más del hallazgo? (Sí / No) + texto opcional *"¿Cómo te contactamos?"*.
- **Visible, opcional:** Descripción del lugar y acceso; Nivel de acceso sin preselección (envía `null` explícito si no se elige; `'Prohibido'` se muestra como `"No admite público"`), con explicación inline de cada opción.
- **En "Agregar más información":** Estado de conservación, Condición de emplazamiento, Uso de suelo actual (con campo `"Otro"`), Amenazas o riesgos.

### Paso 4: Fuentes (`StepMultimedia.tsx`)
- Se mantiene completo y todo opcional (PDFs hasta 15 MB + links 360°, video y 3D).

### Paso 5: Fotos y envío (`StepFotos.tsx`)
- **Visible directamente en pantalla:** Fotos (máx. 5 · 10 MB c/u) y Videos (máx. 3 · 50 MB c/u) *(decisión de cierre: Videos queda visible directo, no oculto en panel desplegable)*.
- **Aviso no bloqueante al enviar con 0 fotos:** muestra botones **"Agregar fotos"** y **"Enviar igual"**.
- **Insert en `reportes_nuevos`:**
  - `descripcion_breve` (columna agregada en Supabase, migración `20261212180658`).
  - `categoria_sitio` (`'Hallazgo Aislado'` por defecto).
  - `nivel_proteccion` (`null` si "No sé").
  - `nivel_acceso` (`null` explícito si no se eligió; estado inicial corregido de `'Resguardado'` a `''`).
  - `codigo_accesibilidad: 'B'` explícito en el reporte normal (no se cambia el default `'C'` de la base).
  - `autoriza_contacto`, `contacto_propietario_posible`, `contacto_propietario_info`, `telefono_usuario_contacto` (sin renombrar columnas).
  - `estado_validacion: 'rojo'`.

---

## 3. Commits de la etapa en `main`
- `a22fd56` — Sprint 1: `types/reporte.ts` y base de `StepWrapper.tsx`.
- `78857fa` — Nombres y títulos de los 5 pasos en la barra.
- `a47a7cd` — Quitar rótulo "OPCIONAL" de la barra en `StepWrapper.tsx`.
- `4a3705e` — Sprint 2: `StepCaracterizacion.tsx`, `lib/constants/tipologiasBusqueda.ts` y `app/reportar/page.tsx`.
- `649a594` — Orden de relevancia en buscador de tipología y `window.scrollTo(0, 0)` al cambiar de paso.
- `9137691` — Sprints 3 y 4: `StepEstado.tsx`, `StepFotos.tsx` (aviso sin fotos + insert completo) y `app/reportar/page.tsx`.
- `39dcb66` — Ajuste Paso 5: mostrar Videos directamente en pantalla en `StepFotos.tsx`.
- `340179d` — Ajuste móvil: `fontSize: 16` en `lib/ui/stepStyles.ts` + `blur()` al cambiar de paso.

---

## 4. Próximos pasos (para retomar)

### Sprint 5: Ficha pública del sitio (`app/sitio/[id]`)
- Leer `app/sitio/[id]` y confirmar cómo se muestran reportes publicados (`reportes_nuevos`) vs sitios de `sitios_master`.
- Mostrar la protección oficial (`nivel_proteccion` vs `declarado_cmn`) y distinguir visualmente sitio conocido de sitio nuevo.

### Sprint 6: Seguridad (RLS)
- Activar RLS y definir políticas en `reportes_cmn`, `inv_cola`, `inv_fichas`, `inv_log` y `spatial_ref_sys` (siempre con políticas listas antes de activar).

### Pendientes posteriores (fuera de esta etapa)
- Revisión de `mis-reportes` (etiqueta "Clasificación CMN" y edición).
- Sistema de iconos y jerarquía por zoom (v0.5).
- Taxonomía dual: validar nombres públicos con arqueólogos.
- Capas nuevas y definición de *Rastros de Memoria*.
