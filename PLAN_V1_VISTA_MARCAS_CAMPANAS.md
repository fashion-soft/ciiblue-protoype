# Plan v1: Vista listado Marcas → Campañas con progreso

## Objetivo

Una **vista anterior** al detalle por campaña: listado de **marcas** que agrupan **campañas**, con una **visualización de progreso** por campaña (aproximado; cada prenda avanza de forma independiente). Desde ahí se puede entrar a una campaña y ver el Kanban/tabla que ya tenemos.

---

## Flujo de navegación v1

```
[Vista Overview]  Listado Marcas → Campañas + barra de progreso por campaña
        │
        │  click en campaña
        ▼
[Vista Campaña]   Kanban + tabla + KPIs filtrados por esa campaña (vista actual)
        │
        │  "Volver al listado" / logo
        ▼
[Vista Overview]
```

---

## Tareas

### 1. Modelo de datos para marcas y campañas

- **En eventos:** Añadir campo `marca` a cada evento (ej. `"Leonisa"`, `"Maison"`). Mantener `campana` como identificador de campaña (texto o id).
- **Seed:** Incluir al menos 2 marcas y 2+ campañas para probar:
  - Leonisa: Campaña 18, Campaña 19 (o otra).
  - Maison: una campaña con nombre o fecha (ej. "Marzo 2026").
- **Opcional:** Lista explícita `MARCAS` y/o `CAMPANAS` en `data.js` (id, marca, label, fecha_objetivo) para mostrar nombres consistentes y fecha objetivo; si no, derivar de eventos (unique marca + campana).

### 2. Vista Overview (listado Marcas → Campañas)

- **Estructura:** Por cada **marca**, un bloque (card o sección) con título de la marca. Dentro, una **lista de campañas** de esa marca.
- **Por campaña se muestra:**
  - Identificador de la campaña (ej. "Campaña 18", "Marzo 2026").
  - Fecha objetivo si existe (opcional en v1).
  - **Visualización de progreso** (ver punto 3).
  - Acción: enlace o botón "Ver detalle" / click en la fila que lleve a la vista campaña.

### 3. Visualización de progreso por campaña

- **Métrica base:** Por campaña, a partir de los eventos se obtiene:
  - Total de **referencias (prendas)** únicas.
  - Conteo por **estado actual** (último evento por referencia): cuántas en Proto 1, Proto 2, …, Liberación.
- **Opciones de visualización (elegir una para v1):**
  - **A) Barra apilada (stacked bar):** Una barra horizontal por campaña; cada segmento = cantidad de prendas en ese estado; colores distintos por estado (ej. 6 colores para los 6 estados). Permite ver distribución de un vistazo.
  - **B) Barra de avance + leyenda:** Una barra de progreso “completado” (ej. % de prendas que ya están en Liberación) + texto “X de Y liberadas” o “X de Y prendas”.
  - **C) Mini pipeline:** Icono de pipeline con 6 tramos; en cada tramo un número o barra proporcional al conteo en ese estado.

**Recomendación para v1:** **Barra apilada (A)** por campaña + texto “N prendas” y opcionalmente “X en Liberación”. Simple y muy visual.

### 4. Navegación y estado de la app

- **Estado global (en memoria):** `vistaActual: 'overview' | 'campana'` y `campanaSeleccionada: { marca, campana } | null`.
- **Overview:** Se renderiza la lista marcas → campañas con barras de progreso. No se usa `campanaSeleccionada`.
- **Al hacer click en una campaña:** Guardar `campanaSeleccionada`, poner `vistaActual = 'campana'`, renderizar la vista campaña (Kanban + tabla filtrados por esa marca+campaña).
- **Botón "Volver" o "Ver todas las marcas":** Limpiar `campanaSeleccionada`, `vistaActual = 'overview'`, renderizar overview.

### 5. Ajustes en la vista existente (Kanban + tabla)

- Cuando `vistaActual === 'campana'`: filtrar `eventos` por `marca` y `campana` antes de calcular `getCurrentByReference()`, KPIs y tabla. El Kanban y la tabla muestran solo referencias de esa campaña.
- Header: Mostrar contexto “Marca X / Campaña Y” y botón “← Volver al listado”.

### 6. Archivos a tocar

| Archivo      | Cambios |
|-------------|---------|
| `data.js`   | Añadir `marca` a cada seed evento. Añadir eventos de otra marca/campaña (Maison + 1 campaña). Opcional: array `CAMPANAS` o `MARCAS`. |
| `index.html`| Área para vista Overview (listado marcas/campañas) y área para vista Campaña (actual). O una sola `main` y se reemplaza contenido según vista. Nav/header con “Volver”. |
| `styles.css`| Estilos para bloques marca, fila campaña, barra apilada de progreso, botón volver. |
| `app.js`    | Estado `vistaActual`, `campanaSeleccionada`. Función que agrupa eventos por (marca, campana) y calcula conteos por estado. Render overview (marcas → campañas + barras). Render vista campaña (existente pero filtrada). Navegación: click campaña → vista campaña; volver → overview. |

### 7. Orden de implementación sugerido

1. **data.js:** Añadir `marca` a todos los eventos; añadir 2–3 eventos de otra marca/campaña (Maison).
2. **app.js:** Función `getAgrupacionMarcasCampanas(eventos)` que devuelve `{ [marca]: { [campana]: { totalRefs, porEstado: { [estado]: count } } } }`.
3. **app.js + index.html:** Estado de vista y lugar en el DOM para overview vs detalle. Render condicional: si overview → listado; si campana → Kanban+tabla filtrados.
4. **Vista Overview:** Por cada marca, título; por cada campaña, fila con nombre campaña + barra apilada (conteos por estado) + “Ver detalle”. Click → set campanaSeleccionada, vista = campana, render.
5. **Vista Campaña:** Filtrar por campanaSeleccionada; header “Marca / Campaña” + “Volver al listado”. Volver → limpiar, vista = overview, render.
6. **styles.css:** Ajustar estilos de la barra apilada y del listado.

---

## Resumen

- **v1 = Vista anterior:** listado de marcas, cada una con sus campañas y una **barra apilada de progreso** por campaña (cada segmento = prendas en ese estado).
- **Click en campaña** → vista actual (Kanban + tabla) filtrada por esa campaña.
- **Volver** → se vuelve al listado marcas/campañas.
- Datos: añadir `marca` y más seed con otra marca/campaña; progreso derivado de eventos (conteo por estado actual por referencia).

Cuando quieras, siguiente paso es implementar en `data.js` + `app.js` + `index.html` + `styles.css` siguiendo este plan.
