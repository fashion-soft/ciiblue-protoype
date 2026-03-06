# Prototipo HTML – Sistema de seguimiento y análisis de proceso (Leonisa / Paquete Completo)

## Objetivo del proyecto

Construir un prototipo HTML visual e interactivo para gestionar y analizar el flujo de desarrollo de referencias de **Leonisa**, enfocado en el proceso de **paquete completo**.

El sistema debe servir para dos cosas al mismo tiempo:

1. **Seguimiento operativo**
   - Saber en qué estado va cada referencia.
   - Ver qué proveedor o área la tiene.
   - Identificar qué está quieto, atrasado o bloqueado.
   - Tener claridad de qué está en Proto 1, Proto 2, Muestra Fotos, Paquete Técnico o Set de tallas.

2. **Análisis del proceso**
   - Entender cómo está funcionando el flujo de paquete completo.
   - Identificar cuellos de botella.
   - Medir cuánto dura cada etapa.
   - Medir qué proveedor demora más.
   - Analizar en dónde se queda quieto el proceso.
   - Revisar causas frecuentes de bloqueo.

---

## Contexto del usuario

La usuaria es **Paola**, trabaja con desarrollo de colecciones y actualmente tiene a cargo procesos para marcas como **Leonisa** y **Maison**.  
Para este prototipo se decidió trabajar **primero Leonisa**, porque su flujo es más complejo y requiere más análisis.

El enfoque actual no es solo “tracking”, sino **análisis exhaustivo del proceso de paquete completo**.

---

## Alcance actual del prototipo

Este prototipo debe concentrarse en **Leonisa**.

No hace falta incluir Maison en esta primera versión.

Debe estar diseñado para:
- Cargar muchas referencias, no solo 16.
- Escalar si en el futuro se agregan más campañas o más estados.
- Servir como base para una herramienta tipo mini-PLM / dashboard de desarrollo.

---

## Flujo correcto del proceso (confirmado)

Estados principales del flujo:

1. **Proto 1**
2. **Proto 2**
3. **Muestra Fotos**
4. **Paquete Técnico**
5. **Set de tallas**

### Importante
- **No existe Proto 4** en este flujo.
- Antes se mencionó “Get detalles”, pero eso fue corregido.
- El nombre correcto es: **Set de tallas**.

---

## Qué se quiere analizar exactamente

La meta es revisar el funcionamiento del proceso de paquete completo con suficiente detalle para responder preguntas como:

- ¿Dónde se queda quieto el proceso?
- ¿Qué etapa toma más tiempo?
- ¿Qué proveedor o área está tardando más?
- ¿Cuánto dura una referencia en cada parte del flujo?
- ¿Cuáles referencias avanzan bien y cuáles se devuelven o requieren reproceso?
- ¿Qué motivos de bloqueo se repiten más?
- ¿Qué tan eficiente es el paso de Proto 1 a Proto 2 y al resto del flujo?

---

## Cómo debe modelarse la información

### Enfoque recomendado
No usar solo una tabla “estado actual”.

Lo correcto es manejar una **bitácora de eventos del proceso**.

### Modelo de datos sugerido
Cada fila representa **un evento / movimiento** de una referencia en el proceso.

Ejemplo de lógica:
- una referencia entra a Proto 1 con Corte
- luego pasa a Confección
- luego pasa a Bordado
- luego se detiene por aprobación
- luego continúa

Cada uno de esos pasos debe poder registrarse.

---

## Estructura de datos principal

### Entidad / tabla principal: `eventos_proceso`

Campos sugeridos:

- `campana`
- `referencia`
- `prenda`
- `estado`
- `proveedor`
- `fecha_inicio`
- `fecha_fin`
- `dias`
- `resultado`
- `motivo_bloqueo`
- `observaciones`

### Descripción de cada campo

#### `campana`
Texto corto.  
Ejemplo: `Campaña 18`

#### `referencia`
Identificador de la referencia.  
Debe permitir muchas referencias.

#### `prenda`
Nombre o tipo de prenda.

#### `estado`
Uno de los estados del flujo:
- Proto 1
- Proto 2
- Muestra Fotos
- Paquete Técnico
- Set de tallas

#### `proveedor`
Proveedor o área responsable del evento actual.  
Valores base:
- Corte
- Confección
- Bordado
- Lavandería
- Estampación
- Otros

#### `fecha_inicio`
Fecha en la que inicia ese evento o paso.

#### `fecha_fin`
Fecha en la que termina ese evento o paso.

#### `dias`
Campo derivado:
- `fecha_fin - fecha_inicio`

La usuaria pidió medir en **días**, no en horas.

#### `resultado`
Valores sugeridos:
- Pendiente
- Aprobado
- Ajustes
- Rehacer

#### `motivo_bloqueo`
Valores sugeridos:
- Tela pendiente
- Insumos pendientes
- Aprobación cliente
- Reproceso
- Capacidad proveedor
- Logística
- Cambio diseño
- Otro

#### `observaciones`
Texto libre.

---

## Requerimientos funcionales del prototipo

### 1. Vista de captura / registro
Debe existir una vista o formulario para ingresar eventos del proceso.

Campos mínimos a capturar:
- Campaña
- Referencia
- Prenda
- Estado
- Proveedor
- Fecha inicio
- Fecha fin
- Resultado
- Motivo bloqueo
- Observaciones

### 2. Cálculo automático de días
El sistema debe calcular automáticamente:
- `dias = fecha_fin - fecha_inicio`

### 3. Vista de seguimiento
Debe existir una vista donde se vea:
- todas las referencias
- estado actual
- proveedor
- duración
- bloqueo
- observaciones

### 4. Tablero visual de flujo
Debe existir un tablero tipo Kanban o columnas por estado:

- Proto 1
- Proto 2
- Muestra Fotos
- Paquete Técnico
- Set de tallas

Cada tarjeta podría mostrar:
- Referencia
- Prenda
- Proveedor
- Fecha límite o días acumulados
- Indicador de bloqueo

### 5. Dashboard / análisis
Debe existir una vista analítica con métricas y gráficos.

---

## Métricas clave que el dashboard debe mostrar

### Conteos por estado
- cuántas referencias están en Proto 1
- cuántas en Proto 2
- cuántas en Muestra Fotos
- cuántas en Paquete Técnico
- cuántas en Set de tallas

### Conteos por resultado
- cuántas están Pendiente
- cuántas están Aprobadas
- cuántas están con Ajustes
- cuántas están en Rehacer

### Tiempo promedio
- tiempo promedio por estado
- tiempo promedio por proveedor
- tiempo promedio global del proceso

### Cuellos de botella
- proveedor con mayor tiempo promedio
- estado con mayor duración promedio
- motivos de bloqueo más frecuentes

### Referencias quietas
El sistema debe detectar referencias “quietas”.

Lógica sugerida:
- una referencia está quieta si no ha tenido movimiento en `X` días

Regla inicial sugerida:
- si han pasado más de 3 días desde la última actividad, marcarla como “quieta” o en alerta

---

## Análisis que la usuaria quiere específicamente

La usuaria quiere poder responder:

- en dónde se queda quieto el flujo de trabajo
- cuánto se demora una cosa y la otra
- cómo están respondiendo los proveedores
- qué parte del paquete completo está fallando
- cómo está funcionando el proceso completo, no solo una muestra o una referencia suelta

Esto significa que el dashboard debe priorizar:
- tiempos
- flujo
- bloqueos
- proveedor
- aging / quietud

---

## Tablas / vistas sugeridas para el prototipo HTML

### Vista 1 – Registro de eventos
Tabla editable o formulario.

### Vista 2 – Tabla general de eventos
Columnas recomendadas:
- Campaña
- Referencia
- Prenda
- Estado
- Proveedor
- Fecha inicio
- Fecha fin
- Días
- Resultado
- Motivo bloqueo
- Observaciones

### Vista 3 – Resumen
Tarjetas KPI:
- Total referencias
- Total eventos
- Promedio días del proceso
- # en Proto 1
- # en Proto 2
- # en Muestra Fotos
- # en Paquete Técnico
- # en Set de tallas

### Vista 4 – Análisis por proveedor
Tabla o gráfico de barras:
- Corte
- Confección
- Bordado
- Lavandería
- Estampación
- Otros

Métrica principal:
- promedio de días

### Vista 5 – Análisis por estado
Gráfico de barras o columnas:
- Proto 1
- Proto 2
- Muestra Fotos
- Paquete Técnico
- Set de tallas

Métrica:
- promedio de días por estado

### Vista 6 – Motivos de bloqueo
Gráfico tipo Pareto o barras:
- Tela pendiente
- Insumos pendientes
- Aprobación cliente
- Reproceso
- Capacidad proveedor
- Logística
- Cambio diseño
- Otro

### Vista 7 – Tablero visual del flujo
Columnas por estado con tarjetas de referencia.

---

## UX / diseño esperado

La usuaria es muy visual.  
El prototipo debe ser claro, limpio y útil para operación diaria.

### Recomendaciones visuales
- interfaz tipo dashboard profesional
- colores corporativos / sobrios
- buena jerarquía visual
- tarjetas KPI
- tablas limpias
- tablero visual fácil de leer
- gráficos sencillos pero útiles

### Sugerencia de colores
Se usaron tonos como azul oscuro corporativo en las plantillas previas, por ejemplo:
- azul oscuro para encabezados
- fondos claros en tablas
- semaforización para alertas

### Semáforos sugeridos
- Verde: aprobado / normal
- Amarillo: ajustes / atención
- Rojo: rehacer / bloqueo / quieto
- Gris: pendiente

---

## Lógica sugerida para el frontend HTML

### Estado actual de una referencia
Hay dos formas posibles:

#### Opción simple
Tomar el último evento registrado por referencia como estado actual.

#### Opción más completa
Agrupar eventos por referencia y mostrar:
- último estado
- último proveedor
- última fecha de movimiento
- días desde último movimiento
- si está quieta o no

La opción recomendada para dashboard es la segunda.

---

## Cálculos recomendados

### Días por evento
`dias = fecha_fin - fecha_inicio`

### Última actividad por referencia
`max(fecha_fin o fecha_inicio)` según disponibilidad

### Días quieto
`hoy - ultima_actividad`

### Promedio días por proveedor
`avg(dias)` agrupado por proveedor

### Promedio días por estado
`avg(dias)` agrupado por estado

### Frecuencia de bloqueos
`count(motivo_bloqueo)` agrupado por motivo

---

## Datos iniciales / seed data sugerida

Crear algunos registros ficticios para probar el prototipo.

Ejemplo:

```json
[
  {
    "campana": "Campaña 18",
    "referencia": "LEO-001",
    "prenda": "Brasier",
    "estado": "Proto 1",
    "proveedor": "Corte",
    "fecha_inicio": "2026-03-01",
    "fecha_fin": "2026-03-02",
    "dias": 1,
    "resultado": "Pendiente",
    "motivo_bloqueo": "",
    "observaciones": "Inicio de proceso"
  },
  {
    "campana": "Campaña 18",
    "referencia": "LEO-001",
    "prenda": "Brasier",
    "estado": "Proto 1",
    "proveedor": "Confección",
    "fecha_inicio": "2026-03-02",
    "fecha_fin": "2026-03-05",
    "dias": 3,
    "resultado": "Ajustes",
    "motivo_bloqueo": "Reproceso",
    "observaciones": "Requiere corrección después de revisión"
  },
  {
    "campana": "Campaña 18",
    "referencia": "LEO-002",
    "prenda": "Body",
    "estado": "Proto 2",
    "proveedor": "Bordado",
    "fecha_inicio": "2026-03-03",
    "fecha_fin": "2026-03-06",
    "dias": 3,
    "resultado": "Pendiente",
    "motivo_bloqueo": "",
    "observaciones": ""
  }
]
```

---

## Estructura técnica sugerida para el prototipo

### Opción simple
Un solo archivo HTML con:
- CSS embebido o Tailwind CDN
- JS vanilla
- datos mock en un array JS

### Opción recomendable
Separar en:
- `index.html`
- `styles.css`
- `app.js`
- `data.js`

### Librerías que pueden servir
- **Chart.js** para gráficos
- **Day.js** o utilidades nativas de fecha para días
- Tailwind opcional si se quiere una UI rápida

---

## Componentes sugeridos

- Header con nombre del sistema
- KPIs en tarjetas
- Tabla principal de eventos
- Filtros por:
  - campaña
  - referencia
  - estado
  - proveedor
  - resultado
- Gráfico de tiempos por proveedor
- Gráfico de tiempos por estado
- Gráfico de bloqueos
- Tablero visual por estado
- Lista de referencias quietas

---

## Filtros recomendados

El prototipo debe poder filtrar por:
- Campaña
- Referencia
- Estado
- Proveedor
- Resultado
- Motivo de bloqueo

---

## Orden de prioridad para desarrollo

### Fase 1 – Base funcional
1. tabla de eventos
2. cálculos de días
3. KPIs básicos
4. tablero visual por estado

### Fase 2 – Análisis
5. promedio por proveedor
6. promedio por estado
7. motivos de bloqueo
8. referencias quietas

### Fase 3 – Refinamiento
9. filtros
10. mejor UI
11. exportación o persistencia
12. edición de registros

---

## Decisiones ya tomadas en la conversación

- Se trabajará **por archivos separados**, no mezclando Maison y Leonisa.
- Se empieza por **Leonisa**.
- El flujo correcto incluye:
  - Proto 1
  - Proto 2
  - Muestra Fotos
  - Paquete Técnico
  - Set de tallas
- Se medirá en **días**, no en horas.
- Proveedores / áreas definidos:
  - Corte
  - Confección
  - Procesos externos:
    - Bordado
    - Lavandería
    - Estampación
    - Otros
- El sistema debe ayudar a analizar **paquete completo**.
- Se quiere detectar:
  - dónde se queda quieto
  - cuánto se demora cada cosa
  - qué proveedor tarda más
  - qué parte del flujo está fallando
- La usuaria quiere un enfoque **muy visual**.
- Se intentó una versión en Excel, luego se decidió orientar el sistema a Google Sheets y ahora a un prototipo HTML.

---

## Qué NO asumir

- No asumir límite fijo de 16 referencias.
- No asumir existencia de Proto 3 o Proto 4.
- No usar “Get detalles”.
- No centrarse solo en estado actual sin historial.
- No construir algo únicamente tipo checklist: la meta es análisis del flujo.

---

## Prompt sugerido para iniciar una nueva sesión

Puedes pegar algo como esto al iniciar una nueva sesión:

> Necesito que me ayudes a construir un prototipo HTML para analizar el proceso de paquete completo de Leonisa.  
> El sistema debe manejar una bitácora de eventos por referencia con estos campos: campaña, referencia, prenda, estado, proveedor, fecha inicio, fecha fin, días, resultado, motivo bloqueo y observaciones.  
> Los estados del flujo son: Proto 1, Proto 2, Muestra Fotos, Paquete Técnico y Set de tallas.  
> Los proveedores son: Corte, Confección, Bordado, Lavandería, Estampación y Otros.  
> Se debe medir en días.  
> El objetivo es hacer seguimiento y análisis del flujo para detectar cuellos de botella, referencias quietas, tiempos promedio por proveedor, tiempos promedio por estado y motivos de bloqueo.  
> Quiero una interfaz visual con KPIs, tabla de eventos, tablero visual por estado y gráficos.  
> Ayúdame a crear una primera versión funcional en HTML/CSS/JS con datos mock.

---

## Entregable ideal de la nueva sesión

En una nueva sesión, el siguiente paso ideal sería pedir:
- un `index.html`
- con datos mock
- panel KPI
- tabla
- tablero visual
- gráficos con Chart.js
- filtros básicos

