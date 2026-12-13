# CP_016: Editor único de sitios (v0.6)

Fecha: 12 de diciembre de 2026 | Repo: `redpatrimonio/redpatrimonio-v0.36` | Rama: `main`
**Estado: diseño cerrado, código pendiente.** E0 (lectura del repo) completado. Continúa tras CP_015 (Etapa 1: flujo de reporte).

---

## 1. Objetivo
Un solo editor de sitios, con dos pestañas, que sirva a todos los roles (reportante, experto, partner y founder) en computador y en teléfono. El reportante hace un reporte rápido en terreno y lo completa después desde casa. Los revisores usan el mismo panel para evaluarlo y editarlo. Reemplaza los tres formularios actuales (`mis-reportes/[id]`, `dashboard/revisar/[id]`, `dashboard/aprobar/[id]`). Prioridad del protocolo de revisión: reducir la fricción, sin sistemas complejos ni sospechosos.

## 2. Estructura del editor
- **Pestaña 1 — Datos del sitio:** pasos 1, 2 y 3 juntos (ubicación, identificación y tipología, lugar y acceso, contacto). Todos los campos disponibles quedan siempre visibles, sin desplegables. Dos columnas en computador, una en teléfono.
- **Pestaña 2 — Archivos:** fotos, videos, PDFs y links (360°, video, 3D), todo a la vista.
- **Vista previa** de la ficha en formato teléfono (~375 px), desplegable. Se actualiza en vivo con lo editado, se cierra con un clic para quien trabaja con media pantalla y en teléfono se abre a pantalla completa.
- **Fotos ordenables** (Subir / Bajar). La primera es la portada: actualiza `reportes_medios.prioridad_visualizacion` y `reportes_nuevos.imagen_url`.
- **Bloques por rol:** Revisión (notas internas, aviso de último avance, devolver, pasar a Amarillo) para revisores; Denuncia solo si el reporte es de riesgo (`categoria_general = 'arqueologia_en_riesgo'`); Accesibilidad y publicación solo para partner y founder.
- **Visual:** tokens de `app/globals.css` (`--bg #171614`, `--surface`, `--accent #8FB5A4`, etc.), títulos en Cormorant Garamond (`.font-display`), cuerpo en DM Sans y campos de `lib/ui/stepStyles.ts` (16 px, sin zoom automático en móvil).

## 3. Roles y reglas
Jerarquía existente (`lib/utils/role.ts`): publico < experto < partner < founder.

| Acción | Reportante | Experto | Partner | Founder |
|---|---|---|---|---|
| Editar datos y archivos de su reporte (sin coordenadas) | Sí, si está abierto a él | No aplica | No aplica | No aplica |
| Editar cualquier reporte en Rojo o Amarillo (incluye coordenadas, título, fotos) | No | Sí | Sí | Sí |
| Notas internas y aviso de último avance | No | Sí | Sí | Sí |
| Rojo → Amarillo | No | Sí | Sí | Sí |
| Devolver al reportante (Rojo o Amarillo) | No | Sí | Sí | Sí |
| Amarillo → Rojo (devolución interna) | No | Sí | Sí | Sí |
| Amarillo → Verde (publicar) y definir accesibilidad A/B/C | No | No | Sí | Sí |
| Devolver un reporte en Verde | No | No | Por confirmar | Sí |
| Gestionar usuarios | No | No | No | Sí |

Reglas:
1. **Un reporte en Verde no se edita directamente.** Se devuelve primero (sale del mapa mientras se corrige), se edita y se vuelve a publicar.
2. **Reportante abierto:** el reportante edita solo mientras `editable_por_reportante = true` y el estado es Rojo. Nace en `true`. Pasa a `false` cuando un revisor guarda su primer avance ("lo tomó"). Vuelve a `true` cuando un revisor usa **Devolver al reportante**; en ese caso el reporte vuelve a Rojo si estaba en Amarillo o Verde.
3. **Devolver al reportante** sirve para reportes incompletos (por ejemplo, volver a terreno por mejores fotos). Las observaciones son **internas** (solo revisores). Si el reportante autorizó contacto, se le contacta por teléfono o correo. El reportante ve solo un aviso genérico ("El equipo revisor devolvió tu reporte para completarlo"). Un medio de contacto interno en la app queda para el futuro.
4. **Aviso suave entre revisores, sin bloqueos:** al abrir un reporte con avance guardado se muestra "Último avance: [nombre], hace X". Cualquier revisor puede continuar. Al pasar a Amarillo o publicar queda registrado quién lo hizo.
5. **Reportes duplicados:** se permiten varios reportes en el mismo lugar, cada uno con su autor. La homologación es manual: se devuelve el reporte publicado, se le suma a mano la información del otro y se vuelve a publicar. Sin lógica automática por ahora.
6. **Borrado de fotos por un revisor:** solo se elimina el registro en `reportes_medios`; el archivo queda en Storage para poder recuperarlo.
7. Mientras un reporte esté devuelto o en revisión, **no aparece en el mapa** (el mapa lee reportes publicados directo de `reportes_nuevos`). Opción más compleja descartada por ahora: mantenerlo visible mientras se edita.

## 4. Datos (propuesto, SQL por ejecutar en E1)
Columnas nuevas en `reportes_nuevos`, todas nullable salvo `editable_por_reportante`:
- `editable_por_reportante boolean default true`
- `ultimo_editor_id uuid`, `ultimo_editor_nombre text`, `ultimo_editor_rol text`, `timestamp_ultima_edicion timestamptz`
- `notas_revision text` (solo si no existe una columna equivalente; confirmar en E1)

Tabla nueva `reportes_historial` (solo inserciones): `id`, `id_reporte`, `accion` (devolver_reportante, devolver_interna, pasar_amarillo, publicar), `estado_desde`, `estado_hasta`, `motivo`, `id_usuario`, `timestamp`. Define las políticas junto con el Sprint 6 (RLS).

## 5. Hallazgos del repo (E0)
- `app/mis-reportes/[id]/page.tsx` y `app/dashboard/aprobar/[id]/page.tsx` siguen con estilo antiguo (Tailwind `bg-white`, `text-gray-900`). `dashboard/revisar/[id]` y `app/perfil` ya usan los tokens vigentes.
- Hoy hay tres formularios casi iguales: ciudadano (`mis-reportes/[id]`), experto (`dashboard/revisar/[id]`) y partner (`dashboard/aprobar/[id]`). El de partner edita una sola tipología y deja `nivel_acceso` deshabilitado como "deprecado".
- Publicar (`aprobar/[id]`) exige nombre, región y categoría, y exige `origen_acceso` y `nivel_accesibilidad`; calcula `codigo_accesibilidad` con `calcularCodigoAccesibilidad` y guarda `id_usuario_publico`, `timestamp_publicacion` e `imagen_url` (primera foto si falta). **Esa lógica se conserva tal cual.**
- El botón a Amarillo de `dashboard/revisar/[id]` hoy envía todo `formData` en el update. En el editor nuevo se reemplaza por una lista explícita de campos.
- Roles vía `usuario.rol` y `usuario.id_usuario` (`AuthProvider`, tabla `usuarios_autorizados`). Paneles en `app/perfil`: Revisar (experto+), Aprobar y Publicados (partner+), Gestionar usuarios (founder), Mis reportes.
- Sin leer aún: final de `dashboard/revisar/[id]`, `dashboard/publicados/[id]`, `app/mis-reportes/page.tsx` y `app/dashboard/revisar/page.tsx` (se leen al iniciar los sprints que los tocan).

## 6. Sprints (máx. 3 a 5 archivos cada uno)
- **E1 — Base y pestaña Datos:** SQL (columnas y `reportes_historial`), tipos y permisos por rol y estado, hook de carga y guardado, estructura del editor y pestaña Datos con todos los campos visibles. Se conecta en `mis-reportes/[id]` (modo reportante), sin "CMN".
- **E2 — Pestaña Archivos:** subir, borrar y reordenar fotos y videos, elegir portada, PDFs y links. Antes: revisar políticas de Storage y RLS de `reportes_medios` y `publicaciones`.
- **E3 — Vista previa:** panel desplegable con formato teléfono y actualización en vivo.
- **E4 — Modo revisor:** el editor en `dashboard/revisar/[id]` con edición total, coordenadas, aviso suave, guardar avance, pasar a Amarillo y las devoluciones, con registro en `reportes_historial`. Incluye el bloque Denuncia para reportes de riesgo.
- **E5 — Modo partner:** el editor en `dashboard/aprobar/[id]` con el bloque de accesibilidad y publicación (lógica de publicar sin cambios) y la devolución desde Verde.
- **E6 — Listas y cierre:** nuevo estilo de `mis-reportes/page.tsx` y `dashboard/revisar/page.tsx` (y `publicados` si corresponde), y cierre del checkpoint.

Después: Sprint 5 original (ficha pública del sitio) y Sprint 6 original (RLS).

## 7. Validación al cierre de cada sprint
- El reportante abierto edita todos sus campos y archivos; pasa a solo lectura cuando un revisor toma el reporte.
- Un revisor guarda avance, otro revisor ve el aviso y puede continuar; al pasar a Amarillo queda registrado quién.
- Devolver al reportante vuelve a abrir su edición y el reporte queda fuera del mapa.
- Reordenar fotos cambia la portada (`imagen_url`).
- Sin fondos blancos antiguos y sin zoom automático en teléfono.

## 8. Pendientes y fuera de alcance
- Confirmar si el partner también puede devolver desde Verde (hoy: founder).
- Contactos internos por la app y observaciones visibles al reportante: futuro.
- Homologación automática de reportes duplicados: futuro.
- Mantener visible en el mapa un sitio en edición: futuro.
- Mapa con pin arrastrable para editar coordenadas: futuro.
