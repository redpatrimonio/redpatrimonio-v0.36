# CP_015: Simplificación del flujo de reporte (v0.6)

Fecha: 12 de diciembre de 2026 | Repo: redpatrimonio/redpatrimonio-v0.36 | Estado: decisiones cerradas, Sprint 0 casi completo, código pendiente
Revisión 2: reemplaza la versión anterior de este mismo archivo.

## 1. Objetivo
Reducir al mínimo la fricción para quien reporta sin experiencia arqueológica. Lo esencial queda a la vista y todo lo demás va detrás del botón "Agregar más información". La app no debe mencionar al CMN en textos visibles del flujo de reporte. Principio de trabajo: no tocar lo que ya funciona.

## 2. Decisiones cerradas
1. Se mantienen 5 pasos y el envío sigue en el último (StepFotos). No se reordena el proceso interno.
2. Barra de progreso: StepWrapper ya dibuja 5 segmentos y "Paso X de N". Solo se agregan los nombres de los 5 pasos: 1 Ubicación | 2 Caracterización | 3 Condición y acceso | 4 Documentación | 5 Fotos.
3. Se elimina toda mención a "CMN" en textos visibles del flujo de reporte. Los nombres internos (variables, constantes, columnas) no se renombran.
4. Tipo de registro por defecto: "Hallazgo Aislado" (columna categoria_sitio). Un experto lo cambia después a "Sitio Arqueológico".
5. Tipología: opcional. Buscador más botón "Ver todas las opciones" (lista agrupada por categoría). Al elegir una tipología se asigna la categoría. Tambo, Pukará y Minas aparecen en dos categorías y se muestran como resultados separados con su categoría. Sin tipología se guarda ['No determinado'].
6. Aviso al enviar sin fotos: botones "Agregar fotos" y "Enviar igual". No bloquea.
7. Nivel de acceso queda visible en el paso 3, sin valor preseleccionado y no obligatorio. Si no se elige se envía null explícito. La etiqueta de 'Prohibido' se muestra como "No admite público"; el valor guardado sigue siendo 'Prohibido' (restricción de la base).
8. Código de acceso: el reporte normal guarda codigo_accesibilidad = 'B' como valor base (visible en el mapa, área difusa para público, ubicación exacta para expertos). Se envía explícito en el insert de StepFotos; NO se cambia el valor por defecto de la base ('C'), porque el formulario de riesgo y la ingesta dependen de él. El partner lo sobrescribe al publicar (aprobar/[id] lo calcula desde origen_acceso y nivel_accesibilidad).
9. Protección oficial: se unifica con la columna existente nivel_proteccion. No se crea declarado_cmn en reportes_nuevos. Campo OPCIONAL dentro de "Agregar más información" del paso 2: "¿Tiene protección oficial?" con opciones No sé (por defecto, null) / Sin Protección / Monumento Nacional / Zona Típica. Un revisor puede completarlo después.
10. Contactos: NO se renombra ninguna columna. Se mantienen telefono_usuario_contacto, contacto_propietario_info, contacto_propietario_posible y autoriza_contacto. Solo cambian las etiquetas visibles. La pregunta Sí/No es obligatoria para ambos (respaldo de la autorización); el texto es opcional.
11. Las RLS se corrigen aparte, en un sprint propio.
12. aprobar/[id] (partner/founder) NO se modifica. Origen de acceso y nivel de accesibilidad son NOT NULL con valores por defecto, así que no se puede distinguir un valor puesto a propósito de uno por defecto; vaciarlos borraría lo que definió un partner. El control sigue siendo la revisión de dos personas.
13. El formulario de riesgo (app/reportar/riesgo), la denuncia y la ficha interna de registro (app/ficha/[id]) no se tocan. Riesgo no tiene tabla propia: escribe en reportes_nuevos.
14. La revisión de mis-reportes (etiqueta "Clasificación CMN" y edición) queda para después de este flujo.

## 3. Especificación por paso
### Paso 1: Ubicación (sin cambios)
- Obligatorio: ubicación (GPS, mapa o coordenadas manuales).

### Paso 2: Caracterización
Subtítulo sin CMN (propuesta: "Cuéntanos qué encontraste").
- Obligatorio: Título o nombre de referencia; Descripción breve (basta 1 carácter distinto de espacio).
- Visible, opcional: buscador de tipología + "Ver todas las opciones".
- En "Agregar más información": Tipo de registro (por defecto Hallazgo aislado), Categoría (editable), Cultura asociada, Periodo cultural, ¿Tiene protección oficial? (No sé / Sin Protección / Monumento Nacional / Zona Típica).

### Paso 3: Condición y acceso
- Obligatorio (arriba, en este orden):
  1. Tipo de propiedad. Aclaración: "Si no tienes información, elige No sé" (se guarda 'No determinado').
  2. ¿Es posible contactar al propietario? Sí / No. Si Sí: texto "¿Cómo lo contactamos?" (opcional).
  3. ¿Podemos contactarte a ti para saber más del hallazgo? Sí / No. Si Sí: texto "¿Cómo te contactamos?" (opcional).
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
| Protección oficial | nivel_proteccion | existente; null = No sé; ya está en el insert (reporteData.nivelproteccion) |
| Tipo de propiedad | tipo_propiedad | 'No sé' se guarda como 'No determinado' |
| Contactar propietario (Sí/No) | contacto_propietario_posible | boolean |
| Cómo contactar propietario | contacto_propietario_info | existente, sin renombrar |
| Contactarte a ti (Sí/No) | autoriza_contacto | existente, hoy el reporte normal no lo escribe |
| Cómo contactarte | telefono_usuario_contacto | existente, sin renombrar |
| Nivel de acceso | nivel_acceso | null si no se elige |
| Código de acceso | codigo_accesibilidad | 'B' explícito en el insert del reporte normal |
| Estado, emplazamiento, uso de suelo, amenazas | columnas actuales | opcionales |

Hallazgos del esquema que condicionan el código:
- nivel_acceso tiene valor por defecto 'resguardado', que su propia restricción rechaza (solo acepta Espacio Publico, Area Protegida, Acceso Restringido, Prohibido). Hoy no falla porque StepEstado siempre preselecciona 'Espacio Publico'. Al quitar la preselección hay que enviar null explícito y corregir el estado inicial de page.tsx ('Resguardado'). El formulario de riesgo envía 'Espacio Publico' fijo: no se toca.
- codigo_accesibilidad es nullable, con valor por defecto 'C'. origen_acceso ('publico') y nivel_accesibilidad ('abierto') son NOT NULL con valores por defecto.
- declarado_cmn no existe en reportes_nuevos (existe en sitios_master). El formulario actual lo pide pero nunca se guardó. Se elimina del formulario y del tipo ReporteData.
- Los comentarios de columna sugieren valores en snake_case (sitio_arqueologico), pero el código guarda etiquetas ("Sitio Arqueológico"). Se mantiene la convención del código.

Migración prevista (no ejecutada):
```sql
ALTER TABLE reportes_nuevos ADD COLUMN descripcion_breve text;
```

## 5. Resultados del Sprint 0 (lectura del repo)
- StepWrapper (components/ui) ya incluye la barra de progreso; solo faltan los nombres de los pasos.
- Código A/B/C: lib/utils/accesibilidad.ts. A = abierto o controlado, B = protegido, C = restringido. A: todos ven coordenadas exactas; B: expertos, partners y founders; C: partners y founders. Lo calcula aprobar/[id] (solo partner y founder) al publicar, desde origen_acceso y nivel_accesibilidad. El nivel_acceso del reportante aparece allí como "deprecado" y deshabilitado.
- Renombres: descartados. Los formularios de reporte y de riesgo, revisar/[id] y mis-reportes/[id] siguen usando los nombres actuales.
- Riesgo (app/reportar/riesgo) y la ficha interna (app/ficha/[id], partner/founder, formato de registro para imprimir) leen y escriben en reportes_nuevos. La ficha interna ya edita nivel_proteccion con las opciones Monumento Nacional, Zona Típica, Sin Protección y Sin información. Observación previa, fuera de alcance: su select "Categoría monumento (SA/HA)" se llena desde tipologia_especifica y no se guarda.
- La página pública del sitio (app/sitio/[id]) lee sitios_master y muestra "Monumento Nacional: Sí/No" a partir de declarado_cmn (booleano). No lee columnas de contacto.
- aprobar/[id] solo cambia estado_validacion a 'verde' dentro de reportes_nuevos; no copia a sitios_master. Falta confirmar cómo un reporte publicado llega a sitios_master.
- Sin leer todavía: cola dashboard/publicados, components/map, mis-reportes (lista), perfil, panel-usuarios, denuncia y api/generar-denuncia, y la parte final de revisar/[id] (se corta al leerlo; falta confirmar si el experto puede cambiar categoria_sitio).

## 6. Hoja de ruta de sprints (máx. 3 a 5 archivos cada uno)
### Sprint 0 (pendiente menor): completar lecturas listadas arriba. Solo lectura.

### Sprint 1: base y estructura
- SQL: columna descripcion_breve. Actualizar types/reporte.ts (quitar declarado_cmn; agregar descripcionBreve y autorizaContacto). Nombres de los 5 pasos en StepWrapper. Corregir valor inicial de nivelacceso en page.tsx.

### Sprint 2: Paso 2
- Reescribir StepCaracterizacion (título, descripción breve, buscador, lista desplegable, panel con protección oficial). Helper de tipologías aplanadas en lib/constants/tipologias.ts. Quitar CMN de textos.

### Sprint 3: Paso 3
- Reescribir StepEstado: bloque obligatorio de propiedad y contactos, descripción del lugar y acceso, nivel de acceso sin preselección con explicaciones, panel con el resto.

### Sprint 4: Paso 5 y envío
- StepFotos: aviso sin fotos, videos en el panel. Actualizar el insert: descripcion_breve, autoriza_contacto, nivel_proteccion, nivel_acceso null si no se eligió, codigo_accesibilidad 'B'. Marcar paso 4 como opcional.

### Sprint 5: Ficha del sitio
- Mostrar la protección oficial y distinguir sitio conocido de sitio nuevo. La página pública lee sitios_master.declarado_cmn (booleano); decidir si se muestra nivel_proteccion directamente (existe en sitios_master) o se deriva. Confirmar antes cómo llega un reporte publicado a sitios_master.

### Sprint 6: Seguridad
- Activar RLS y definir políticas en reportes_cmn, inv_cola, inv_fichas, inv_log, spatial_ref_sys. No activar sin políticas, porque bloquea el acceso.

### Validación al cierre de cada sprint
- Reporte completo con solo los obligatorios llega a reportes_nuevos con estado_validacion 'rojo'.
- Reporte sin fotos muestra el aviso. Sin nivel de acceso queda nivel_acceso en null y codigo_accesibilidad en 'B'.
- Ninguna pantalla visible al reportar contiene "CMN".
- El formulario de riesgo y las pantallas de revisión siguen funcionando igual.

## 7. Fuera de alcance (no tocar)
aprobar/[id], app/reportar/riesgo, denuncia, ficha interna, mis-reportes (revisión posterior), nombres de columnas existentes.

## 8. Pendientes de v0.5 que siguen abiertos
- Sistema de iconos y jerarquía por zoom (diseño cerrado en el checkpoint del 3 de abril, código por confirmar contra el repo).
- Taxonomía dual: validar nombres públicos con arqueólogos.
- Decisiones abiertas de capas: cómo se ingresan las capas nuevas y si Rastros de Memoria es capa propia.
