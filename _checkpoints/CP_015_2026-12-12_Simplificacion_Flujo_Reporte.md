# CP_015: Simplificación del flujo de reporte (v0.6)

Fecha: 12 de diciembre de 2026 | Repo: redpatrimonio/redpatrimonio-v0.36 | Estado: decisiones cerradas, código pendiente

## 1. Objetivo
Reducir al mínimo la fricción para quien reporta sin experiencia arqueológica. Lo esencial queda a la vista y todo lo demás va detrás del botón "Agregar más información". La app no debe mencionar al CMN en textos visibles del flujo de reporte.

## 2. Decisiones cerradas
1. Se mantienen 5 pasos y el envío sigue en el último (StepFotos). No se reordena el proceso interno.
2. Barra de progreso arriba en todos los pasos, con los 5 pasos visibles desde el inicio. Pasos: 1 Ubicación | 2 Caracterización | 3 Condición y acceso | 4 Documentación | 5 Fotos.
3. Se elimina toda mención a "CMN" en textos visibles del reporte. Los nombres internos (variables, constantes, columnas) no se renombran.
4. Clasificación por defecto: "Hallazgo Aislado". Un experto la cambia después a "Sitio Arqueológico".
5. Tipología: opcional. Buscador más botón "Ver todas las opciones" (lista agrupada por categoría). Al elegir una tipología se asigna la categoría. Tambo, Pukará y Minas aparecen en dos categorías y se muestran como resultados separados con su categoría. Sin tipología se guarda ['No determinado'].
6. Aviso al enviar sin fotos: botones "Agregar fotos" y "Enviar igual". No bloquea.
7. Nivel de acceso queda visible en el paso 3, sin valor preseleccionado y no obligatorio. La etiqueta de 'Prohibido' se muestra como "No admite público". El valor guardado sigue siendo 'Prohibido' (restricción de la base).
8. Código de acceso (codigo_accesibilidad) queda ABIERTO en el reporte: el reporte no lo autocompleta ni lo calcula. Se envía null explícito. Es obligatorio solo para publicar, y lo completan los profesionales que revisan.
9. Declaratoria oficial: campo OPCIONAL dentro de "Agregar más información" del paso 2 ("¿Tiene declaratoria oficial?" Sí / No / No sé). Si el reportante no sabe, un revisor lo completa. Debe aparecer en la ficha del sitio para distinguir sitio ya conocido de sitio nuevo.
10. Contactos: columnas contacto_usuario y contacto_propietario, más autoriza_contacto (si autoriza).
11. Las RLS se corrigen aparte, en un sprint propio.

## 3. Especificación por paso
### Paso 1: Ubicación (sin cambios)
- Obligatorio: ubicación (GPS, mapa o coordenadas manuales).

### Paso 2: Caracterización
Subtítulo sin CMN (propuesta: "Cuéntanos qué encontraste").
- Obligatorio: Título o nombre de referencia; Descripción breve (basta 1 carácter distinto de espacio).
- Visible, opcional: buscador de tipología + "Ver todas las opciones".
- En "Agregar más información": Tipo de registro (por defecto Hallazgo aislado), Categoría (editable), Cultura asociada, Periodo cultural, ¿Tiene declaratoria oficial? (Sí / No / No sé).

### Paso 3: Condición y acceso
- Obligatorio (arriba, en este orden):
  1. Tipo de propiedad. Aclaración: "Si no tienes información, elige No sé" (se guarda 'No determinado').
  2. ¿Es posible contactar al propietario? Sí / No. Si Sí: campo de texto "¿Cómo lo contactamos?" (opcional).
  3. ¿Podemos contactarte a ti para saber más del hallazgo? Sí / No. Si Sí: campo de texto "¿Cómo te contactamos?" (opcional).
- Visible, opcional: Descripción del lugar y acceso; Nivel de acceso, sin preselección, con explicación de cada opción:
  - Espacio público: se puede entrar libremente.
  - Área protegida: lo administra una institución, con horarios o guardaparques.
  - Acceso restringido: hay que pedir permiso al dueño o administrador.
  - No admite público: el acceso no está permitido.
- En "Agregar más información": Estado de conservación, Condición de emplazamiento, Uso de suelo actual (más "Otro, especificar"), Amenazas o riesgos.

### Paso 4: Documentación (todo opcional, se mantiene completo)
- PDFs (título, autor, año, referencia; máx. 15 MB) y links 360, video y 3D. Rótulo de la barra: paso opcional.

### Paso 5: Fotos y envío
- Visible: fotos (máx. 5, 10 MB c/u).
- En "Agregar más información": videos (máx. 3, 50 MB c/u).
- Si hay 0 fotos al pulsar Enviar: aviso descrito arriba.

## 4. Mapa de campos y base de datos (tabla reportes_nuevos)
| Campo del formulario | Columna | Nota |
|---|---|---|
| Título | nombre_sitio y nombre_reporte | NOT NULL en nombre_reporte |
| Descripción breve | descripcion_breve | COLUMNA NUEVA (mismo nombre que sitios_master) |
| Descripción del lugar y acceso | descripcion_ubicacion | existente |
| Tipo de registro | categoria_sitio | por defecto 'Hallazgo Aislado' |
| Categoría | categoria_general | nullable |
| Tipología | tipologia_especifica | por defecto ['No determinado'] |
| Cultura / Periodo | cultura_asociada / periodo_cronologico | opcionales |
| Declaratoria oficial | declarado_cmn | COLUMNA NUEVA boolean nullable (mismo nombre y tipo que sitios_master); null = no sé |
| Tipo de propiedad | tipo_propiedad | 'No sé' se guarda como 'No determinado' |
| Contactar propietario (Sí/No) | contacto_propietario_posible | boolean |
| Cómo contactar propietario | contacto_propietario | RENOMBRAR desde contacto_propietario_info |
| Contactarte a ti (Sí/No) | autoriza_contacto | existente, hoy no se escribe |
| Cómo contactarte | contacto_usuario | RENOMBRAR desde telefono_usuario_contacto |
| Nivel de acceso | nivel_acceso | null si no se elige |
| Código de acceso | codigo_accesibilidad | null explícito; lo completa el revisor |
| Estado, emplazamiento, uso de suelo, amenazas | columnas actuales | opcionales |

Hallazgos del esquema que condicionan el código:
- nivel_acceso tiene valor por defecto 'resguardado', que su propia restricción rechaza. Siempre hay que enviar un valor válido o null explícito. El estado inicial de page.tsx ('Resguardado') también es inválido y se corrige.
- codigo_accesibilidad tiene por defecto 'C' en reportes_nuevos. Para dejarlo abierto hay que enviar null explícito (si se omite, la base escribe 'C'). Verificar en Sprint 0 que la columna acepte null y qué hace el flujo de revisión con ese valor.
- declarado_cmn no existía en reportes_nuevos, por eso nunca se guardó. Se agrega la columna. El paso de reporte a sitios_master debe copiar el valor.
- Los comentarios de columna sugieren valores en snake_case (sitio_arqueologico), pero el código guarda etiquetas ("Sitio Arqueológico"). Se mantiene la convención del código; verificar consumidores.

Migración prevista (no ejecutada):
```sql
ALTER TABLE reportes_nuevos ADD COLUMN descripcion_breve text;
ALTER TABLE reportes_nuevos ADD COLUMN declarado_cmn boolean;
ALTER TABLE reportes_nuevos RENAME COLUMN telefono_usuario_contacto TO contacto_usuario;
ALTER TABLE reportes_nuevos RENAME COLUMN contacto_propietario_info TO contacto_propietario;
```
Los renombres solo se aplican tras confirmar todos los lugares del código que leen esas columnas.

## 5. Hoja de ruta de sprints (máx. 3 a 5 archivos cada uno)
### Sprint 0: verificaciones previas (solo lectura)
- Leer StepWrapper (qué dibuja hoy) y components/ui.
- Buscar en el repo usos de telefono_usuario_contacto, contacto_propietario_info, nivel_acceso y codigo_accesibilidad (mis-reportes, panel, ficha, sitio, ingesta, mapa, flujo de revisión y publicación).
- Revisar si el flujo de revisión maneja codigo_accesibilidad null y copia declarado_cmn al aprobar.
- Revisar quién consume categoria_sitio y tipologia_especifica.

### Sprint 1: base y estructura
- SQL: columnas nuevas y renombres. Actualizar types/reporte.ts. Barra de progreso en StepWrapper (5 pasos). Corregir valor inicial de nivelacceso en page.tsx.

### Sprint 2: Paso 2
- Reescribir StepCaracterizacion (título, descripción breve, buscador, lista desplegable, panel con declaratoria oficial). Añadir helper de tipologías aplanadas en lib/constants/tipologias.ts. Quitar CMN de textos.

### Sprint 3: Paso 3
- Reescribir StepEstado: bloque obligatorio de propiedad y contactos, descripción del lugar y acceso, nivel de acceso con explicaciones, panel con el resto.

### Sprint 4: Paso 5 y envío
- StepFotos: aviso sin fotos, videos en el panel. Actualizar el insert (campos nuevos, autoriza_contacto, codigo_accesibilidad null). Marcar paso 4 como opcional.

### Sprint 5: Ficha del sitio
- Mostrar "declaratoria oficial: sí / no / sin información" y distinguir sitio conocido de sitio nuevo (evaluar usar sitios_master.declarado_cmn y coleccion). Definir el texto visible.

### Sprint 6: Seguridad
- Activar RLS y definir políticas en reportes_cmn, inv_cola, inv_fichas, inv_log, spatial_ref_sys. No activar sin políticas, porque bloquea el acceso.

### Validación al cierre de cada sprint
- Reporte completo con solo los obligatorios llega a reportes_nuevos con estado_validacion 'rojo'.
- Reporte sin fotos muestra el aviso. Sin nivel de acceso queda nivel_acceso y codigo_accesibilidad en null.
- Ninguna pantalla visible al reportar contiene "CMN".

## 6. Pendientes de v0.5 que siguen abiertos
- Sistema de iconos y jerarquía por zoom (diseño cerrado en el checkpoint del 3 de abril, código por confirmar contra el repo).
- Taxonomía dual: validar nombres públicos con arqueólogos.
- Decisiones abiertas de capas: cómo se ingresan las capas nuevas y si Rastros de Memoria es capa propia.
