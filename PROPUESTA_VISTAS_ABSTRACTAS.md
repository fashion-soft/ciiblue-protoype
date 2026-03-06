# Propuesta: vistas abstractas y modelo Marca → Campaña → Prenda

## 1. Flujo completo (actualizado)

Se agrega la última instancia del proceso:

- Proto 1  
- Proto 2  
- Muestra Fotos  
- Paquete Técnico  
- Set de tallas  
- **Liberación**

Cada **ticket en el Kanban = una prenda/referencia** que debe recorrer todo el flujo.

---

## 2. Jerarquía abstracta

```
Marca (Leonisa, Maison, …)
  └── Campaña (varias por marca en paralelo)
        └── Referencia / Prenda (varias por campaña)
              └── Eventos del proceso (bitácora por referencia)
```

- **Marca**: identidad del cliente (Leonisa, Maison). Define cómo se nombran las campañas.
- **Campaña**: contenedor de prendas con una fecha objetivo (o nombre/número según la marca). Una marca puede tener varias campañas activas a la vez.
- **Prenda/Referencia**: una prenda pertenece a una sola campaña y tiene su historial de eventos.

---

## 3. Cómo modelar la campaña (según la marca)

Cada marca puede identificar sus campañas de forma distinta. Propuesta de modelo unificado:

| Tipo        | Ejemplo        | Campos relevantes                    |
|------------|----------------|--------------------------------------|
| **Número**  | Campaña 18      | `numero` (18)                        |
| **Fecha**   | Marzo 2026      | `fecha_objetivo` (2026-03-31)        |
| **Nombre**  | Colección Verano| `nombre` (texto libre)               |

**Entidad sugerida: `campaña`**

- `id`
- `marca_id` o `marca` (ej. `"Leonisa"`)
- `tipo_identificador`: `"numero"` | `"fecha_objetivo"` | `"nombre"`
- `numero` (opcional): 18  
- `fecha_objetivo` (opcional): 2026-03-31  
- `nombre` (opcional): "Colección Verano"  
- `activa`: boolean (para filtrar “campañas en curso”)

**Texto para UI:** una función que, según `tipo_identificador`, arma el label:  
“Campaña 18”, “Objetivo Marzo 2026” o “Colección Verano”.

En los **eventos** (lo que ya tienes) se mantiene un **identificador de campaña** que puede ser:

- un `campana_id` que apunta a la entidad campaña, o  
- un texto derivado (ej. `"Campaña 18"`) para no romper el modelo actual.

Para el prototipo: se puede seguir usando `campana` como texto (ej. `"Campaña 18"`) y añadir opcionalmente `marca` en cada evento o en una tabla de campañas.

---

## 4. Vistas abstractas que se pueden desarrollar

### 4.0 Vista listado Marcas → Campañas con progreso (v1)

- **Primera vista** al entrar: listado de marcas; bajo cada marca, sus campañas.
- Junto a cada campaña, una **visualización de progreso** (ej. barra apilada por estado: cuántas prendas en Proto 1, …, Liberación). Progreso aproximado porque cada prenda avanza de forma independiente.
- Click en una campaña → se abre la vista detalle (Kanban + tabla de esa campaña).  
- Plan de implementación: ver `PLAN_V1_VISTA_MARCAS_CAMPANAS.md`.

### 4.1 Selector de contexto (arriba de todo)

- **Marca** → dropdown o tabs (Leonisa, Maison, …).  
- **Campaña** → dropdown de campañas de esa marca (usando número / fecha objetivo / nombre según corresponda).

Todo lo que está debajo (KPIs, Kanban, tabla) queda **scoped** a “esta marca” y “esta campaña” (o “todas las campañas de la marca”).

### 4.2 Vista por marca

- Resumen de la marca: total de campañas activas, total de referencias, estado global del flujo.
- Lista de campañas de la marca con una línea cada una: identificador, fecha objetivo, cantidad de referencias, avance (ej. X de Y en Liberación).

### 4.3 Vista por campaña

- Una vez elegida **Marca + Campaña**, el Kanban y la tabla muestran **solo las referencias de esa campaña**.
- KPIs y gráficos son solo de esa campaña (conteos por estado, tiempos, bloqueos).
- Permite comparar rendimiento entre campañas de la misma marca.

### 4.4 Vista “Campañas activas” (resumen multi-marca o por marca)

- Tabla o tarjetas: campaña (identificador + fecha objetivo si aplica), marca, # referencias, # por estado, fecha objetivo, “en riesgo” / “a tiempo”.
- Útil para Paola: ver todas las campañas en curso sin bajar al detalle de cada prenda.

### 4.5 Mantener la vista “todas las referencias”

- Sin filtro de campaña: ver todo (o todo de una marca). Útil para análisis global o cuando aún no se usa el selector de campaña.

---

## 5. Orden sugerido de implementación en el prototipo

1. **Incorporar “Liberación”** en el flujo (estados y Kanban).  
2. **Añadir `marca`** al modelo (en eventos o en una estructura de campañas).  
3. **Selector de contexto**: Marca (y opcionalmente Campaña) arriba; filtrar eventos/referencias por ese contexto.  
4. **Vista “por campaña”**: Kanban + tabla + KPIs filtrados por campaña.  
5. **Vista “resumen de campañas”**: lista de campañas con métricas por campaña (conteos, avance).  
6. **Modelo de campaña** con `tipo_identificador` (número / fecha / nombre) cuando se quiera soportar las tres formas de nombrar.

---

## 6. Resumen

- **Una prenda = un ticket** que recorre Proto 1 → … → Set de tallas → **Liberación**.  
- **Vistas abstractas** = organizar por **Marca** y **Campaña**, con campañas que pueden ser número, fecha objetivo o nombre.  
- **Selector de contexto** (Marca + Campaña) y **vista por campaña** son el siguiente paso natural; luego **resumen de campañas** para ver varias campañas a la vez sin bajar al detalle de cada prenda.

Si quieres, el siguiente paso en código puede ser: (1) agregar Liberación al flujo en `data.js` y `app.js`, y (2) añadir el selector Marca + Campaña y filtrar el Kanban/tabla por campaña.
