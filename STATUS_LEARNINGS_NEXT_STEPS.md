# Estado actual, aprendizajes y próximos pasos

**Proyecto:** Prototipo HTML – Sistema de seguimiento Paquete Completo (Ciiblu / sector textil)  
**Última actualización:** Marzo 2026

---

## 1. Estado actual

### Qué está construido

| Área | Detalle |
|------|--------|
| **Vista Overview** | Listado de marcas (Leonisa, Maison) agrupando campañas. Barra apilada de progreso por campaña (distribución por estado). Click en campaña → vista detalle. |
| **Vista Campaña** | KPIs (referencias, eventos, promedio días, conteo por estado). Tablero Kanban de 6 columnas (Proto 1 → Liberación). Tabla de eventos del proceso. Filtrado por marca + campaña. Botón "Volver" al listado. |
| **Kanban** | Tarjetas por referencia con estado actual. Drag and drop entre columnas (crea nuevo evento). Indicadores: "Bloqueado" (badge + fondo) cuando hay motivo de bloqueo; días en etapa con color (≥3 días warning, ≥5 días rojo). Click en tarjeta abre panel de detalle. |
| **Panel de detalle** | Deslizable desde la derecha. Secciones: Identificación (referencia, campaña, owner); Producción (tallas, tipo tela, insumos); Equipo (patronista, cortador, confeccionista); Revisión (reviewers + comentarios, añadir revisión); Comentarios marca; Imágenes (subida + previsualización). Editable, guardar en memoria. |
| **Datos** | Eventos en memoria (array). Campo `marca` en cada evento. Seed con Leonisa (Campaña 18, 19) y Maison (Marzo 2026). Cálculo de días y estado actual por referencia (último evento). Export/import JSON (eventos). Detalles de referencia (`referenciaDetails`) solo en memoria, no incluidos en JSON. |
| **Skin / marca** | Paleta Ciiblu (azules corporativos). Logo Ciiblu en header con fondo gris oval. Título "Paquete Completo", subtítulo y enlace a ciiblu.com. |

### Stack técnico

- **Front:** HTML5, CSS3, JavaScript (vanilla).
- **Sin backend:** Todo en memoria; export/import JSON manual.
- **Archivos:** `index.html`, `styles.css`, `app.js`, `data.js`, `assets/ciiblu-logo.png`.

### Documentación existente

- `prototipo_paquete_completo_leonisa.md` – Especificación funcional y modelo de datos.
- `PROPUESTA_VISTAS_ABSTRACTAS.md` – Jerarquía Marca → Campaña → Prenda y vistas propuestas.
- `PLAN_V1_VISTA_MARCAS_CAMPANAS.md` – Plan de la vista Overview (v1) ya implementada.

---

## 2. Aprendizajes

- **Modelo por eventos, no solo estado actual.** La bitácora de eventos permite análisis (tiempos por etapa/proveedor, bloqueos, referencias quietas). El “estado actual” se deriva del último evento por referencia.
- **Drag and drop en navegador:** Guardar el payload en una variable en memoria en `dragstart` y leerla en `drop` evita fallos con `dataTransfer.getData()` en algunos navegadores. Usar `dragleave` solo cuando `!col.contains(relatedTarget)` evita parpadeos al pasar por hijos.
- **Vista “anterior” al detalle.** La usuaria necesita primero ver marcas y campañas con progreso (Overview) y luego entrar a una campaña. El flujo Overview → Campaña → (panel detalle) funciona bien.
- **Indicadores de problema en producción.** Mostrar “Bloqueado” y colorear los días (warning/rojo) en las tarjetas hace visible qué referencias requieren atención sin abrir el detalle.
- **Skin corporativo.** Ajustar paleta y añadir logo (con fondo oval) da identidad de cliente (Ciiblu) sin cambiar la lógica; el logo se obtuvo del sitio (ciiblu.com) y se guardó en `assets/`.

---

## 3. Próximos pasos sugeridos

### Corto plazo (refinar prototipo)

1. **Filtros** en vista Campaña: por estado, proveedor, resultado, motivo de bloqueo (según spec).
2. **Formulario de alta de eventos:** pantalla o modal para cargar nuevos eventos (campaña, referencia, prenda, estado, proveedor, fechas, resultado, motivo bloqueo, observaciones).
3. **Persistencia del panel de detalle:** incluir `referenciaDetails` en el JSON de export/import (o guardar en `localStorage`) para no perder tallas, equipo, reviews, comentarios marca e imágenes al recargar.
4. **Referencias quietas:** marcar referencias sin movimiento en X días (ej. 3) en el Kanban o en una lista dedicada (spec: “referencias quietas”).

### Medio plazo (análisis y UX)

5. **Dashboard / gráficos:** tiempos promedio por proveedor y por estado, frecuencia de motivos de bloqueo (Chart.js o similar), como en la Fase 2 del spec.
6. **Selector de contexto en cabecera:** cuando se esté en Vista Campaña, dropdown Marca + Campaña para cambiar de campaña sin volver al Overview.
7. **Modelo de campaña explícito:** entidad campaña con `tipo_identificador` (número / fecha objetivo / nombre) y fecha objetivo para etiquetado y posibles alertas “en riesgo”.

### Largo plazo (producto)

8. **Backend y persistencia real:** API para eventos y detalles de referencia; autenticación si aplica.
9. **Vista “Resumen de campañas”:** tabla o tarjetas con todas las campañas activas, métricas y estado (a tiempo / en riesgo), como en la propuesta de vistas abstractas.
10. **Edición de eventos:** editar o anular eventos ya cargados (hoy solo se agregan al mover en Kanban o vía import).

---

## 4. Cómo usar este documento

- **Estado actual:** referencia rápida de qué hace el prototipo hoy y con qué archivos.
- **Aprendizajes:** criterios para seguir diseñando (modelo, UX, técnico).
- **Próximos pasos:** priorizar según feedback de Paola/equipo; los de corto plazo refinan el prototipo sin backend; medio/largo llevan a herramienta tipo mini-PLM.
