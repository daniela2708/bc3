# Cambios al prototipo UC3 pedidos en la presentación del 30 nov

Plan de trabajo. **Nada de esto está implementado todavía**: se implementa solo después de aprobar el plan.

Reglas que aplican a todos los cambios:

- Los datos siguen siendo dummy.
- No se inventan reglas de negocio ni fórmulas.
  - Lo que está PENDIENTE DE DEFINICIÓN solo deja un placeholder visible ("Definición pendiente"), sin lógica nueva.
  - Lo de FASE 2 solo se lista.
- El texto de la interfaz, el README y los comentarios del código siguen en inglés.
  - El placeholder en pantalla diría "Definition pending", el chip que ya usa el prototipo.
  - Si prefieres que diga literalmente "Definición pendiente", avísame.
- Cada cambio corre `npm test`, `npm run lint`, `npm run build` y `npm run test:e2e`, y actualiza el README (la tabla de trazabilidad se genera desde `src/lib/definitions.ts`).

## Dónde vive cada cosa hoy

| Pestaña o pieza | Archivo principal |
|---|---|
| Lista de pestañas, filtros que usa cada una, estado y URL | `src/lib/filters.ts` (`TABS`, `VIEW_FILTERS`, `toQuery` / `fromQuery`) |
| Navegación entre pestañas | `src/App.tsx`, `src/components/Blocks.tsx` (`BottomBar`) |
| Filtros globales (barra superior) | `src/components/FilterCard.tsx`, `PriceGroupPicker.tsx` (pegar UPCs), `SkuSearch.tsx`, `EventPicker.tsx`, `StorePopover.tsx` |
| Qué eventos e items entran según los filtros | `src/lib/selectors.ts` (`itemMaskOf`, `candidateEvents`, `getScope`) |
| Hot Buy Performance y Other Promo Performance (comparten código) | `src/views/PerformanceView.tsx` |
| Post-Promo Trend | `src/views/PostPromoView.tsx`, `src/views/PromoWindowCard.tsx` |
| Promo History | `src/views/HistoryView.tsx`, `src/components/HeatMap.tsx`, `src/lib/heatmap.ts` |
| Promo Shopper Impact (subpestañas Current, A Category summary, B Event detail) | `src/views/ShopperView.tsx`, `src/lib/shopperProposals.ts`, `src/lib/shopper.ts` |
| Promo Run Trend (comparación entre corridas) | `src/views/RunTrendView.tsx`, `src/views/RunsCompare.tsx`, `src/lib/thresholds.ts` |
| Definiciones de KPIs y preguntas abiertas | `src/lib/definitions.ts`, mostradas en `src/components/DefinitionsDrawer.tsx` |
| Glosario (tooltips de términos) | `src/lib/glossary.ts`, `src/components/Term.tsx` |
| Textos de cada vista | `src/lib/viewInfo.ts` |
| Hot Buy Score | `src/lib/scoring.ts`, `src/lib/hotBuyScore.ts`, `src/components/Score.tsx` |
| Promo fatigue y "below floor" | `src/lib/fatigue.ts` |
| Tablas, gráficas y exportación a Excel | `src/components/HierTable.tsx`, `src/components/Charts.tsx` (`ChartCard`), `src/components/ExportButton.tsx`, `src/lib/xlsx.ts` |
| Datos dummy | `src/data/products.ts` (catálogo), `src/data/promos.ts` (eventos), `src/data/generate.ts` |

---

## Filtros globales

### F1 · Toggle "incluir price group / price association"

- **Pestaña o componente:** filtros globales, Product.
- **Descripción:** al escribir o pegar un UPC se agregan todos los items de su price group. Un toggle permite apagarlo para elegir items a mano.
- **Archivos:**
  - `src/components/PriceGroupPicker.tsx`: agregar el toggle junto a "Paste UPCs".
  - `src/components/SkuSearch.tsx`, si "escribir un UPC" incluye el buscador de SKU.
  - `src/lib/filterStore.tsx`: acción `codes`, que expande al price group cuando el toggle está encendido.
  - `src/lib/filters.ts`: nuevo campo de estado, validado en la URL.
  - `src/lib/selectors.ts` (`itemMaskOf`).
  - Pruebas en `src/lib/filters.test.ts`, más un e2e.
- **Comportamiento hoy:** la lista pegada deja solo esos items dentro de cada price group. Los eventos se eligen por su price group, pero las métricas solo suman los items pegados.
- **Prioridad:** AHORA
- **Esfuerzo:** medio
- **Dependencias o dudas:**
  - Falta definir si el toggle viene **encendido por default**.
  - Category Analyzer tiene **tres** opciones (sin links, todos los links, combinar items linkeados). ¿El prototipo replica las tres o solo un toggle de dos estados? Mientras se define, propongo el toggle de dos estados.
  - "Al escribir un UPC": ¿aplica solo a la lista pegada o también al buscador de SKU Number?
  - Depende de la pregunta #13: si la tabla de price association de Retalix HQ guarda historia. En los datos dummy, cada SKU tiene un price group fijo.

### F2 · Filtro por category manager

- **Pestaña o componente:** filtros globales.
- **Descripción:** filtrar por category manager.
- **Archivos:**
  - `src/data/products.ts`: agregar un CM ficticio por categoría, compartido con SC1.
  - `src/lib/filters.ts`: estado, URL y `VIEW_FILTERS`.
  - `src/lib/selectors.ts` (`itemMaskOf`).
  - `src/components/FilterCard.tsx`.
  - Pruebas.
- **Prioridad:** NICE TO HAVE
- **Esfuerzo:** medio, o bajo si se hace después de SC1, que ya agrega el campo CM.
- **Dependencias o dudas:**
  - ¿El CM se asigna por categoría, por subcategoría o por price group?
  - Los nombres serían ficticios (dummy).

### F3 · No agregar filtro por fecha de inicio de la promo (verificar)

- **Pestaña o componente:** filtros globales, selector de eventos.
- **Descripción:** no se agrega filtro nuevo. Solo hay que verificar que el filtro de tiempo global siga acotando la lista de eventos.
- **Archivos:**
  - Solo lectura de `src/lib/selectors.ts` (`candidateEvents`: un evento entra si empieza dentro del rango) y `src/components/EventPicker.tsx`.
  - Agregar una prueba que lo fije y una comprobación e2e.
- **Prioridad:** NO HACER (solo verificación)
- **Esfuerzo:** bajo
- **Dependencias o dudas:** ninguna. Hoy funciona así en el código.

---

## Hot Buy Performance

### HB1 · Tarjeta "Sales / Unit Lift"

- **Pestaña o componente:** Hot Buy Performance, tarjetas. También aparece en Promo Run Trend.
- **Descripción:** quitar la "/" y usar un título claro, por ejemplo "Sales Lift and Unit Lift".
- **Archivos:**
  - `src/views/PerformanceView.tsx` (tile `Sales / Unit Lift %`).
  - Revisar el mismo patrón en `src/views/RunTrendView.tsx` y en `Promo GM $ / %`.
  - Actualizar los textos que buscan ese título en `scripts/e2e.mjs`.
- **Prioridad:** AHORA
- **Esfuerzo:** bajo
- **Dependencias o dudas:**
  - ¿Se aplica el mismo criterio a las otras tarjetas con dos KPIs ("Promo GM $ / %", "Promo Sales $" con Gross y Net) y a las demás pestañas? Propongo hacerlo igual en todas, por consistencia.

### HB2 · Quitar la tarjeta Incremental GM

- **Pestaña o componente:** Hot Buy Performance, tarjetas.
- **Descripción:** eliminar la tarjeta "Incremental GM $" (la que no trae vendor funding) y dejar solo "Net Incremental GM $", con todo el funding incluido.
- **Archivos:**
  - `src/views/PerformanceView.tsx`: lista de tiles.
  - Revisar si Other Promo Performance comparte la misma lista (usa el mismo componente).
  - `scripts/e2e.mjs`: el conteo de tiles cambia.
- **Prioridad:** AHORA
- **Esfuerzo:** bajo
- **Dependencias o dudas:**
  - **Duda abierta, no se implementa:** si además debe haber una versión con canibalización y otra sin canibalización.
  - ¿Se quita solo la tarjeta, o también la columna "Incremental GM $" de la tabla? Hoy la tabla la muestra; propongo quitar solo la tarjeta.
  - ¿Aplica también a Other Promo Performance?

### HB3 · Tooltip en la barra de canibalización del bridge

- **Pestaña o componente:** Hot Buy Performance, gráfica "Category / subcategory bridge" (también en Other Promo Performance).
- **Descripción:** tooltip en el paso "Cannibalization" que explique qué incluye y qué no. El texto queda como placeholder.
- **Archivos:**
  - `src/components/Charts.tsx` (`Bridge`, campo de tooltip opcional por paso).
  - `src/views/PerformanceView.tsx`: los pasos del bridge.
  - El texto, en `src/lib/glossary.ts` o `definitions.ts`.
- **Prioridad:** AHORA
- **Esfuerzo:** bajo
- **Dependencias o dudas:** el texto definitivo depende de HB6. Mientras tanto el tooltip diría "Definition pending (#3)" y que la definición no sale de los slides de Mike Green.

### HB4 · Descarga a Excel en todas las gráficas y tablas

- **Pestaña o componente:** todas las pestañas.
- **Descripción:** confirmar que todas las gráficas y tablas tienen descarga a Excel.
- **Revisión inicial del código:**
  - Las 13 gráficas `ChartCard` pasan su `table`, que trae los botones Excel y Table.
  - Todas las `HierTable` tienen `exportTitle`, y la tabla de corridas (`RunsCompare`) tiene su botón.
  - Faltan por revisar:
    - el heat map de Promo History (`HeatMap.tsx`);
    - el desglose del Hot Buy Score (`Score.tsx`, tabla dentro de un tooltip);
    - las tarjetas de KPIs, que hoy no exportan;
    - los paneles por evento de Shopper.
- **Archivos:** según lo que salga de la revisión. Agregar una comprobación e2e que cuente un botón Excel por gráfica y por tabla.
- **Prioridad:** AHORA
- **Esfuerzo:** bajo
- **Dependencias o dudas:** ¿las tarjetas de KPIs también deben exportarse, o solo gráficas y tablas?

### HB5 · Botón global para descargar todo en un solo workbook

- **Pestaña o componente:** global (encabezado).
- **Descripción:** un botón que descargue un workbook con una pestaña por visual, para subirlo a Copilot.
- **Archivos:**
  - `src/lib/xlsx.ts`: hoy escribe **una sola hoja**; habría que extenderlo a varias.
  - Un registro de "hojas" que cada `ChartCard` y `HierTable` alimente.
  - `src/components/Header.tsx`.
  - Pruebas de `xlsx`.
- **Prioridad:** NICE TO HAVE
- **Esfuerzo:** alto
- **Dependencias o dudas:**
  - ¿Todas las pestañas o solo la pestaña activa?
  - ¿Con los filtros actuales?
  - Límite de 31 caracteres por nombre de hoja en Excel.

### HB6 · Definición de canibalización

- **Pestaña o componente:** definiciones (Hot Buy y Other Promo).
- **Descripción:** no usar la definición de los slides de Mike Green.
- **Archivos:** `src/lib/definitions.ts`. Hoy la fórmula de canibalización y otras dos citan "Michael Green's Hot Buy slides"; se reemplazan por "Definition pending (#3)". También `src/lib/glossary.ts` (`cannibalization`).
- **Prioridad:** PENDIENTE DE DEFINICIÓN
- **Esfuerzo:** bajo (solo texto y placeholder)
- **Dependencias o dudas:**
  - El cálculo actual del prototipo (grupo por brand / brand-category / category) ¿se queda como ilustrativo o se oculta?
  - Revisar si las otras referencias a los slides de Michael Green en `definitions.ts` (category incremental sales y spend change) también deben quitarse.

### HB7 · Definición del baseline

- **Pestaña o componente:** definiciones y control "Baseline window".
- **Descripción:** queda pendiente; probablemente será el de Cognira.
- **Archivos:** `src/lib/definitions.ts` (#4: agregar "probablemente Cognira"), `src/lib/glossary.ts` (`baseline`).
- **Prioridad:** PENDIENTE DE DEFINICIÓN
- **Esfuerzo:** bajo
- **Dependencias o dudas:** el control de ventana (2 / 4 / 8 / 13 / 52 semanas) ¿se mantiene mientras tanto?

---

## Other Promo Performance

### OP1 · Placeholder de score para promos que no son Hot Buy

- **Pestaña o componente:** Other Promo Performance, tabla, y posiblemente una tarjeta.
- **Descripción:** columna y nota "Promo Score" con "Definition pending", sin cálculo.
- **Archivos:**
  - `src/views/PerformanceView.tsx`: hoy `SCORE_COL` solo existe en la variante Hot Buy.
  - `src/components/Score.tsx`: un estado "pendiente".
  - `src/lib/definitions.ts`: un KPI nuevo marcado como pendiente, que el README toma.
- **Prioridad:** AHORA
- **Esfuerzo:** bajo
- **Dependencias o dudas:**
  - Los criterios los define el negocio y deben considerar el Post-Promo Trend.
  - ¿Se muestra como columna, como tarjeta o como ambas?
  - ¿Lleva número de pregunta abierta?

### OP2 · Todas las columnas de la tabla ordenables

- **Pestaña o componente:** Other Promo Performance, tabla "Promotions by price group".
- **Descripción:** que todas las columnas se puedan ordenar.
- **Archivos:**
  - `src/components/HierTable.tsx`. En el código, todas las columnas se ordenan con clic en el encabezado, salvo las que tengan `sortable: false`, y ninguna lo tiene. El orden por default es Net Incremental GM.
  - `src/views/PerformanceView.tsx`: la columna del score devuelve `sort: () => null`.
- **Prioridad:** AHORA
- **Esfuerzo:** bajo
- **Dependencias o dudas:** **hay que reproducirlo primero en el navegador.** Puede ser que el encabezado no se vea clicable, que las filas de SKU no se reordenen o que el problema esté en otra tabla. Se corrige lo que aparezca y se agrega un e2e que ordene por varias columnas.

---

## Post-Promo Trend

### PP1 · Bulk buying y Hot Buys que no llegaron al baseline

- **Pestaña o componente:** Post-Promo Trend.
- **Descripción:**
  - Detectar bulk buying: clientes que compraron en promo y no volvieron a comprar en X semanas.
  - Una lista de Hot Buys que no llegaron al baseline.
- **Archivos:** `src/views/PostPromoView.tsx`, `src/lib/shopper.ts` (agregados de Club Card), `src/lib/definitions.ts`.
- **Prioridad:** NICE TO HAVE (posible alcance)
- **Esfuerzo:** medio
- **Dependencias o dudas:**
  - Falta definir **X semanas**.
  - "Clientes" tendría que ser un agregado por evento, nunca a nivel cliente (regla de la vista Shopper).
  - "No llegaron al baseline": ¿Sales Lift o Unit Lift menor que cero, durante la promo o después?
  - Se parece a Repeat Purchase Rate % (level 2).

### PP2 · Hot Buys de una sola tienda vs. de compañía

- **Pestaña o componente:** Post-Promo Trend.
- **Descripción:** separar Hot Buys de una sola tienda contra Hot Buys de compañía.
- **Archivos:** no se toca nada. Haría falta un atributo de alcance por evento en `src/data/promos.ts`.
- **Prioridad:** FASE 2
- **Esfuerzo:** medio
- **Dependencias o dudas:** solo se lista.

---

## Promo History

### PH1 · Average retail y % de descuento en el heat map

- **Pestaña o componente:** Promo History, heat map.
- **Descripción:** mostrar el average retail y el % de descuento de cada bloque, superpuesto o en el hover. Si solo cabe uno, va el precio.
- **Archivos:** `src/lib/heatmap.ts` (agregar avg retail y depth a cada celda, con datos que ya existen en las métricas) y `src/components/HeatMap.tsx` (hover).
- **Prioridad:** NICE TO HAVE
- **Esfuerzo:** medio
- **Dependencias o dudas:** si una celda agrupa varios eventos o mezcla ea y lb, el average retail no se puede sumar entre unidades distintas. Habría que mostrar "—" o el valor por unidad de medida.

### PH2 · ¿Las rewards cuentan como promoción?

- **Pestaña o componente:** Promo History (y definiciones).
- **Descripción:** queda pendiente.
- **Archivos:** `src/lib/definitions.ts` (pregunta abierta nueva o nota) y un placeholder en `HistoryView`.
- **Prioridad:** PENDIENTE DE DEFINICIÓN
- **Esfuerzo:** bajo
- **Dependencias o dudas:** hoy el README dice que rewards y lealtad están fuera de alcance. ¿Lleva número en el tracker?

### PH3 · "Discount below floor"

- **Pestaña o componente:** Promo History.
- **Descripción:** los floors van a vivir en Cognira, no en el dashboard.
- **Archivos:** ninguno.
- **Prioridad:** FASE 2
- **Esfuerzo:** bajo
- **Dependencias o dudas:** **hoy el prototipo ya muestra "Below floor"** (`src/lib/fatigue.ts`, `DEPTH_FLOOR`, umbrales del Promo Hygiene Review). ¿Se oculta ahora o se deja hasta Fase 2? El plan no lo toca sin tu confirmación.

### PH4 · Promo fatigue viene de Cognira

- **Pestaña o componente:** Promo History (bandera de fatigue).
- **Descripción:** hay que revisar el cálculo de Cognira.
- **Archivos:** `src/lib/fatigue.ts` y `src/lib/definitions.ts` (marca "Definition pending"), y el chip de la bandera en `HistoryView`.
- **Prioridad:** PENDIENTE DE DEFINICIÓN
- **Esfuerzo:** bajo
- **Dependencias o dudas:** hoy la bandera tiene lógica propia: frecuencia más eficiencia, con umbrales del Promo Hygiene Review. Según la regla, lo pendiente no lleva lógica nueva. ¿Se deja la actual con el chip "Definition pending", o se reemplaza por un placeholder sin cálculo?

---

## Promo Shopper Impact

La pestaña completa tiene menor prioridad que lo financiero.

### SI1 · Rehacer la gráfica de Event Detail en dos gráficas

- **Pestaña o componente:** Promo Shopper Impact, subpestaña B "Event detail", gráfica "Buyers and baskets before, during and after".
- **Descripción:** dos gráficas de 3 barras (antes, durante, después), cada una con el cambio neto arriba:
  - promo buyers;
  - baskets con el item.
- **Archivos:** `src/views/ShopperView.tsx` (`EventPanel`). Los datos ya existen: buyers y baskets antes, durante y después (4 semanas). Posiblemente una variante de barras en `src/components/Charts.tsx`.
- **Prioridad:** AHORA
- **Esfuerzo:** medio
- **Dependencias o dudas:**
  - "Cambio neto": ¿es durante vs. antes, después vs. antes, o los dos?
  - "Después" no existe hasta que pasan las 4 semanas. Mientras tanto, la tercera barra va vacía con "—".

### SI2 · Panel de eventos: quitar tiles y el link "Show in"

- **Pestaña o componente:** Promo Shopper Impact, subpestaña "Current · Event panels".
- **Descripción:** quitar las tarjetas por evento y dejar la tabla con columnas ordenables. Quitar el link "Show in … Performance".
- **Archivos:** `src/views/ShopperView.tsx` (`CurrentPanel`, `EventCard`); `src/lib/shopperProposals.ts` (descripción de la subpestaña); `scripts/e2e.mjs`.
- **Prioridad:** AHORA
- **Esfuerzo:** bajo
- **Dependencias o dudas:** ¿"quitar las tiles" son solo las tarjetas por evento, o también las 8 tarjetas de KPIs del periodo arriba del panel?

### SI3 · Tooltips con la definición de cada KPI

- **Pestaña o componente:** Promo Shopper Impact, encabezados de la tabla y tarjetas.
- **Descripción:** tooltip con la definición de cada KPI, por ejemplo basket lift y new to category.
- **Archivos:**
  - `src/lib/glossary.ts`: agregar términos; hoy no hay entradas de shopper salvo `event`.
  - `src/views/ShopperView.tsx`: `<Term>` en encabezados y tarjetas, o `title` en `EVENT_COLS`.
  - Los textos se toman tal cual de `src/lib/definitions.ts`, sin redactar definiciones nuevas.
- **Prioridad:** AHORA
- **Esfuerzo:** bajo a medio
- **Dependencias o dudas:** los KPIs de Shopper siguen con definición pendiente (#16 y #11), así que los tooltips dirían la definición del workbook más el chip.

### SI4 · Category Summary se queda

- **Pestaña o componente:** Promo Shopper Impact, subpestaña A.
- **Descripción:** sin cambio, con prioridad baja.
- **Prioridad:** SIN CAMBIO
- **Esfuerzo:** —
- **Dependencias o dudas:** ninguna.

---

## Nueva pestaña

### SC1 · Pestaña "Scorecard"

- **Pestaña o componente:** pestaña nueva, a pantalla completa.
- **Descripción:**
  - Una tabla por promoción a nivel price group, con Category Incremental Sales, Cannibalized Sales, Net Incremental Sales y Net Incremental GM.
  - Todas las columnas ordenables, por ejemplo para ver las 5 peores promos de un CM.
- **Archivos:**
  - `src/data/products.ts`: CM ficticio, compartido con F2.
  - `src/lib/filters.ts`: `TabId`, `TABS`, `VIEW_FILTERS` y tiempo por default.
  - `src/App.tsx`.
  - Vista nueva `src/views/ScorecardView.tsx`, que reutiliza `HierTable` y `METRIC_COLS` de `src/views/common.tsx`.
  - `src/lib/viewInfo.ts` y `src/lib/definitions.ts` (las métricas ya están definidas).
  - README, `scripts/e2e.mjs` y pruebas.
- **Prioridad:** AHORA
- **Esfuerzo:** alto
- **Dependencias o dudas:**
  - ¿Incluye todos los tipos de promo o solo Hot Buys?
  - ¿Lleva columna CM visible? Para "las 5 peores de un CM" hace falta la columna o el filtro F2.
  - ¿Respeta los filtros globales y los controles de baseline y canibalización?
  - ¿En qué posición va la pestaña?
  - "Pantalla completa": ¿sin la barra de filtros, o la tabla a todo el ancho con la barra visible?

---

## Pestaña de comparación entre corridas (Promo Run Trend)

### CR1 · Umbrales verde, amarillo y rojo configurables en un solo lugar

- **Pestaña o componente:** Promo Run Trend, colores de lift.
- **Descripción:** los umbrales son de ejemplo y deben quedar configurables en un solo lugar.
- **Archivos:**
  - `src/lib/thresholds.ts`: **ya concentra** `LIFT_THRESHOLDS` (alto ≥ 30 %, medio ≥ 10 %) con el chip "Illustrative thresholds".
  - Verificar que `RunTrendView.tsx` y `RunsCompare.tsx` no tengan valores escritos a mano, y cambiar el chip a "Definition pending".
- **Prioridad:** PENDIENTE DE DEFINICIÓN
- **Esfuerzo:** bajo
- **Dependencias o dudas:** los valores reales los define el negocio.

---

## Hallazgo de seguridad (no estaba en la lista)

Hay una **URL interna de SharePoint de Weis** escrita en el código:

- `src/lib/definitions.ts` (`WORKBOOK_URL`, enlace al workbook de requerimientos);
- el dialog de definiciones la usa, y `scripts/e2e.mjs` comprueba ese link.

No es una credencial, pero expone el nombre del sitio y del equipo de SharePoint en un repo que puede ser público. Propuesta: quitar el link y dejar solo el nombre del archivo, o leer la URL de una variable de entorno. No lo toco hasta que lo confirmes.

No encontré contraseñas, tokens ni llaves en el código. La contraseña de acceso vive solo como hash en `.env.local`, que git ignora.

---

## Orden de implementación sugerido

**1. AHORA, esfuerzo bajo**

1. F3: prueba que fija que el filtro de tiempo acota los eventos (no se agrega filtro).
2. HB1: títulos de las tarjetas con dos KPIs.
3. HB2: quitar la tarjeta Incremental GM.
4. HB3: tooltip placeholder en la barra de canibalización.
5. HB4: revisar la descarga a Excel y cubrir lo que falte.
6. OP2: reproducir y corregir el orden de columnas.
7. OP1: placeholder de score para promos que no son Hot Buy.
8. SI2: quitar las tarjetas por evento y el link "Show in".

**2. AHORA, esfuerzo medio o alto**

9. SI3: tooltips de los KPIs de Shopper.
10. F1: toggle de price group (después de que se defina el default).
11. SI1: Event Detail en dos gráficas.
12. SC1: pestaña Scorecard, con el campo CM en los datos dummy.

**3. PENDIENTE DE DEFINICIÓN (solo placeholders visibles, sin lógica nueva)**

13. HB6 y HB7: textos de canibalización (sin Michael Green) y baseline (probablemente Cognira).
14. CR1: chip "Definition pending" en los umbrales, ya centralizados.
15. PH4: promo fatigue marcada como pendiente (según la respuesta a la duda).
16. PH2: rewards como pregunta abierta.

**4. NICE TO HAVE (si hay tiempo y se aprueban)**

17. F2: filtro por category manager (reutiliza el campo CM de SC1).
18. PH1: average retail en el hover del heat map.
19. PP1: bulk buying y Hot Buys bajo el baseline (después de definir X semanas).
20. HB5: workbook global con una hoja por visual.

**5. FASE 2 (no se implementa)**

- PP2: Hot Buys de una sola tienda vs. de compañía.
- PH3: discount below floor (pendiente decidir si se oculta el actual).

**Sin cambio:** SI4. **No hacer:** F3 (solo la verificación del paso 1).

---

## Estado (implementación aprobada)

| ID | Estado | Commit |
|---|---|---|
| F3 | Hecho: prueba que fija que el filtro de tiempo acota los eventos | bloque 1 |
| HB1 | Hecho: "Sales Lift and Unit Lift", "Promo GM $ and GM %" (también en Promo Run Trend) | bloque 1 |
| HB2 | Hecho: Incremental GM $ quitado de todo el prototipo (tarjetas, columnas y filas de corridas); solo queda Net Incremental GM $. Category Incremental GM $ se queda (KPI Must Have del workbook), con tooltip "Category level, before vendor funding. Whether to include funding is pending (#7)." | bloques 1, 4 y 5 |
| HB3 | Hecho: tooltip placeholder en la barra Cannibalization del bridge | bloque 1 |
| HB4 | Hecho: todas las gráficas y tablas ya exportaban; el e2e lo comprueba en cada vista | bloque 1 |
| OP1 | Hecho: columna "Promo Score · Definition pending" y nota en las tarjetas, sin cálculo | bloque 1 |
| OP2 | Hecho: el orden ya funcionaba; ahora todos los encabezados muestran ↕ y el e2e ordena varias columnas | bloque 1 |
| SI2 | Hecho: sin paneles por evento ni links "Show in"; quedan las 8 tarjetas y la tabla | bloque 1 |
| Seguridad | Hecho: sin link a SharePoint, solo el nombre del archivo | bloque 1 |
| SI3 | Hecho: (i) con la definición del workbook en cada columna de KPI de Shopper | bloque 2 |
| F1 | Hecho: toggle "Include price group" junto a SKU Number, encendido por default; aplica al buscador de SKU Number y a la lista pegada. Prueba e2e con SKU Number: encendido trae todo el price group, `pl=0` solo ese SKU. "Combinar items linkeados" queda como duda abierta | bloques 2, 4 y 5 |
| SI1 | Hecho: dos gráficas con el valor en cada barra y el % vs. antes en durante y después | bloque 2 |
| SC1 | Hecho: pestaña Scorecard, todos los tipos de promo, columna de CM ficticio, filas agrupables por CM | bloque 2 |
| HB6 | Hecho: canibalización "Definition pending (#3)", sin el método de los slides de Michael Green; Category Incremental Sales también "Definition pending (#3)" porque depende de la canibalización. Promo Buyer Spend Change ya no cita los slides: "Promo buyers' spend during the event vs. their usual spend. Confirm." (cálculo sin cambios) | bloques 3, 4 y 5 |
| HB7 | Hecho: "Definition pending · likely Cognira" en #4 y en el glosario | bloques 3 y 4 |
| CR1 | Hecho: umbrales en `src/lib/thresholds.ts`, chip "Definition pending · example thresholds" | bloque 3 |
| PH4 | Hecho: chip "Definition pending · from Cognira"; la lógica actual se queda | bloque 3 |
| PH2 | Hecho: nota abierta y línea "Definition pending" en Promo History | bloque 3 |
| PH3 | Hecho: Below floor oculto (Fase 2); su lógica sigue en `fatigue.ts` | bloque 3 |
| Detalle #7 | Hecho: el tooltip de Category Incremental GM $ nombra el pendiente #7 una sola vez | revisión final, commit 1 |
| F2 | Hecho: filtro "Category manager" en la fila Product, en todas las vistas (incluida la Scorecard), guardado en la URL (`cm`); las listas de Category y Price Group se acotan al CM | revisión final, commit 2 |
| PH1 | Hecho: el heat map muestra el average retail dentro de cada bloque (cuando cabe) y en el tooltip el average retail y el % de descuento promedio de las promos del mes; nota "A month can look better because of a better price, not the date. Compare months with a similar price." | revisión final, commit 3 |
| PP1 | Hecho: en Post-Promo Trend, tabla "Hot Buys below baseline" (Sales Lift % < 0; evento, fechas, Sales Lift %, Unit Lift %, Net Incremental GM $; ordenable y exportable) e indicador "Possible bulk buying" (unidades después de la promo vs. baseline, ventana de 4, 6 u 8 semanas, default 4, chip "Definition pending", sin umbral). Se sembró un Hot Buy de ejemplo bajo baseline (Ruffles, enero 2026) porque los datos dummy no tenían ninguno. Sales basis pasó a la barra de Calculation settings en esta vista. También se corrigió que la Scorecard no mostraba sus controles de cálculo | revisión final, commit 4 |
| HB5 | Hecho: botón "Download all (Excel)" arriba a la derecha de cada vista. Baja un solo .xlsx: primero la pestaña "Filters" (vista, periodo, cada filtro, los que la vista no usa como "Not a filter of this view", y los calculation settings que la vista muestra), luego una pestaña por cada gráfica y tabla de la vista en el orden de la página, con los filtros actuales. Usa el mismo contenido que el botón Excel de cada bloque (encabezados claros, números como números). `xlsx.ts` se extendió a varias hojas, sin librerías nuevas | revisión final, commit 5 |
| Datos dummy sin bloques vacíos (ajuste del 7 dic.) | Hecho: "Hot Buys below baseline" salía vacía con el filtro default (Rolling, últimas 13 semanas) porque Ruffles es de enero de 2026. Se sembraron dos Hot Buys más bajo baseline dentro de esa ventana, igual que Ruffles (aislados, después del calendario aleatorio, sin otra promo del mismo price group a menos de 2 semanas): Utz Potato Chips 9 oz (09/03/26; al principio era Weis Quality, ver la fila de la segunda ronda) y Tombstone Original Pizza (10/22/26). Ruffles se queda. Se revisaron todas las vistas y las subpestañas A y B de Shopper con los filtros default: no había otro bloque vacío ni casi vacío. Sin cambios de cálculo; los mensajes de "sin datos" se quedan. Nuevo e2e: falla si una tabla o gráfica de cualquier vista queda vacía o con menos de 2 filas | ajustes del 7 dic., commit 2 |
| Detalle #15 y #19 (ajuste del 7 dic.) | Hecho: cada tooltip nombra su pendiente una sola vez. Promo GM $ y Promo GM % ya no repiten #15 (la nota de peso variable omite su "(#15)" cuando el texto ya lo cita; también en las tarjetas de margen, Net Incremental GM $ y las notas del diccionario de KPIs). El Hot Buy Score juntaba #19 hasta tres veces; ahora dice una vez "Open (#19): the weights, whether the score applies to price locks and whether to add margin." Prueba unitaria y e2e que revisan todos los tooltips de cada vista | ajustes del 7 dic., commit 1 |
| Download all: pestaña Key figures (ajuste del 7 dic.) | Hecho: va justo después de "Filters" y antes de las gráficas y tablas, en todas las vistas con tarjetas (la Scorecard no tiene, así que no la lleva). Una fila por tarjeta: KPI, Value, Secondary value (Gross bajo Net Customer, o el valor en lb), Unit, Detail (la línea bajo el valor) y Note ("Definition pending (#N)" si aplica). Los valores son números exactos, no el texto compacto de la tarjeta; los porcentajes van en por ciento (29.8 = 29.8 %). Pruebas unitarias y e2e en cada vista | ajustes del 7 dic., commit 3 |
| Scorecard: controles de cálculo en la barra (7 dic., segunda ronda) | Hecho: Baseline window, Sales basis y Cannibalization level salen del encabezado de la tabla (ahí aplastaban el título y la descripción) y van a la barra "Calculation settings" bajo el título, con el mismo componente, estilo y orden que en Hot Buy Performance. Regla: las vistas que son una sola tabla dejan todos sus controles en la barra (`BAR_ONLY` en `src/lib/settings.ts`) | 7 dic. (2), commit 1 |
| Scorecard: encabezado de la tabla como en las demás vistas (7 dic., segunda ronda) | Hecho: a la izquierda el título "Every promotion by price group", el chip "Definition pending #3" y la descripción a todo lo ancho (una línea a 1440 px); a la derecha Rows, Columns y Export to Excel; los tags de baseline, sales basis y canibalización bajo el título, igual que en las otras tablas. Se arregló al sacar los controles del encabezado (commit 1); un e2e fija la estructura | 7 dic. (2), commit 2 |
| Scorecard: CM sin repetir al agrupar (7 dic., segunda ronda) | Hecho: con Rows = Category manager, la fila de grupo deja vacía la columna "Category manager" (el nombre ya está en la etiqueta del grupo); las filas de promoción sí la muestran. El orden por esa columna no cambia. Prueba e2e | 7 dic. (2), commit 3 |
| Datos dummy: Utz en vez de Weis Quality (7 dic., segunda ronda) | Hecho: el Hot Buy sembrado bajo baseline de septiembre ya no es de la marca propia de Weis. El price group "Weis Quality Potato Chips 9 oz" pasa a ser "Utz Potato Chips 9 oz" (marca Utz, vendor Utz Brands; items Utz Original y Utz Ripples), mismo mes (09/03/26) y mismos parámetros. Al ser el mismo price group no se mueve ningún otro evento; cambian solo los valores que salen del nombre dentro de ese price group (costo y SKU de sus dos items, atributos de sus otras promos). Se eligió renombrar porque no había Lay's ni Utz en los datos y agregar un price group nuevo habría movido todo el calendario aleatorio. Prueba unitaria: los tres ejemplos son marcas de proveedor | 7 dic. (2), commit 4 |
| E2E de layout en 1440 y 1280 px (7 dic., segunda ronda) | Hecho: recorre todas las vistas (y las subpestañas de Shopper) en 1440 y 1280 px y falla si el título de una tabla o gráfica ocupa más de 2 líneas o si algo se encima en el encabezado de la vista, la barra Calculation settings o el encabezado de cada bloque (texto medido por sus líneas, controles por su caja). Encontró el mismo problema en Post-Promo Trend: el control Cannibalization level de "Hot Buys below baseline" se encimaba con Export to Excel; ahora va en su propia línea bajo la descripción. Además, cada llamada del e2e al navegador tiene un límite de 60 s, para que una corrida no se cuelgue sin decir dónde | 7 dic. (2), commit 5 |
| Promo Shopper Impact en una sola vista (7 dic., segunda ronda) | Hecho: se quitaron las subpestañas Current / A / B, el chip "A–B · Proposals for review" y los textos "Proposal for review" y "What to look at". De arriba a abajo: encabezado con "Definition pending #16" y el chip nuevo "Phase 2 · not MVP" (mismo estilo que "Level 2 · not MVP"; Harrison pidió lo financiero primero); barra Calculation settings con Baseline window; las 8 tarjetas del periodo sin cambios; los avisos "Aggregates only" y #16 una sola vez; el detalle del evento (selector, 4 tarjetas y las dos gráficas lado a lado de promo buyers y baskets antes, durante y después, con el valor y el % contra antes); la tabla All events (un clic en una fila muestra el evento arriba); y al final "Category summary", plegada al inicio, con la nota para directores, las dos gráficas por categoría y la tabla. El parámetro `sp` ya no existe: una URL vieja con sp=A abre la vista con el Category summary abierto y baja hasta él; cualquier otro sp abre la vista sin error. Download all: Key figures con las 8 tarjetas, una pestaña "Event key figures" con las 4 del evento, y una por gráfica y tabla, incluido el Category summary aunque esté plegado. **Orden default de All events: Promo Buyer Spend Change % ascendente.** Ningún KPI de shopper está definido como la medida de bajo desempeño, así que se usó el que indicó el negocio como respaldo; queda como duda abierta 9 | 7 dic. (2), commit 6 |
| PP2 | Fase 2, solo listado | — |
| SI4 | Sin cambio | — |

## Dudas abiertas para el negocio

1. **Category Incremental GM $:** ¿debe incluir vendor funding, como Net Incremental GM $? Hoy se calcula sin funding. (Se queda en el prototipo porque es un KPI Must Have del workbook; su tooltip lo aclara, pendiente #7.)
2. **Net Incremental GM $:** ¿hace falta una versión con canibalización y otra sin canibalización? (HB2, no implementado.)
3. **Price group links:** ¿se necesita la tercera opción de Category Analyzer, "combinar items linkeados"? (F1, no implementado.)
4. **Category Incremental Sales $ y canibalización:** definición pendiente (#3); no se usa el método de los slides de Michael Green.
5. **Baseline:** "Definition pending · likely Cognira" (#4).
6. **Rewards:** ¿cuentan como promoción? (PH2.)
7. **Promo fatigue:** vendrá de Cognira; falta revisar su cálculo (PH4).
8. **Bulk buying:** ¿con qué criterio se marca un evento como bulk buying (umbral y ventana)? Hoy solo se muestra el valor, con ventana de 4, 6 u 8 semanas.
9. **Promo Shopper Impact, orden de All events:** ¿qué KPI identifica mejor una promo que no funcionó para los shoppers? Hoy la tabla abre con Promo Buyer Spend Change % de menor a mayor.

## Fuera de alcance de esta revisión (no se implementa)

- **Fase 2:** PP2 (Hot Buys de una sola tienda vs. de compañía) y PH3 (discount below floor).
- **Pendientes del negocio:** baseline, canibalización, Hot Buy Score y Promo Score, rewards, promo fatigue de Cognira, umbrales de colores, funding en Category Incremental GM $, y la opción "combinar items linkeados". En pantalla siguen como "Definition pending" donde aplica.
- **Copilot dentro de Power BI:** lo revisa el equipo técnico. El prototipo solo deja el workbook de "Download all (Excel)" listo para subirlo.
