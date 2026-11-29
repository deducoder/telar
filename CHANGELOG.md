# Changelog

Cada versión de Telar tiene su sección `## vX.Y.Z`; la que está en desarrollo es `## Unreleased`. Cada una lleva las listas `### Added`, `### Changed`, `### Breaking` y `### Deprecated`. Cada elemento de Breaking o de Deprecated empieza con el nombre en comillas invertidas: una clase (`t-btn`), un token (`--surface`), un prop (`Sheet.onsubmit`), un export del paquete (`./hold.js`) o el id de un acento o de un par tipográfico (`accent:jade`, `pair:sobria`).

Un elemento de Deprecated dice qué lo reemplaza y cuándo se quita: ``- `t-old`: usa `t-new`; se quita en v0.10.0.``. Un nombre público se depreca en una versión y se quita en la siguiente.

`tests/repo/api.test.ts` compara lo público con el último tag y falla si algo se quitó o cambió de tipo sin estar en Breaking, o si se quitó sin haber estado antes en Deprecated.

## Unreleased

### Added

- Nada todavía.

### Changed

- Nada todavía.

### Breaking

- Nada.

### Deprecated

- Nada.

## v0.8.0

### Added

- `CommandPalette`: busca y ejecuta desde un panel con resultados agrupados, acciones, accesos y los últimos tres elegidos; con `shortcut` responde a `⌘K` o `Ctrl+K`.
- `OnThisPage`: las secciones de una página como riel, como fila que abre una hoja (`compact`) o como barra con avance (`progress`).
- `CodeBlock`: código con pestañas Svelte y HTML, colores de sintaxis, números de línea y botón de copiar.
- Los tokens `--code-keyword`, `--code-tag`, `--code-attr` y `--code-string` colorean código en claro y en oscuro.
- Las clases `t-topbar`, `t-topbar-brand`, `t-topbar--compact` y `t-search` arman la barra superior de un sitio de documentación.
- `Sheet.headAction` pone una acción a la derecha de la cabecera de una hoja sin check, y `Sheet.doneDisabled` deshabilita el check.
- `data-hold`, los props `hold`, `triggerHold`, `langHold`, `historyHold` y `closeHold`, y `telar/hold.js` deciden qué enlaces conservan el menú del navegador al mantenerlos presionados.
- El manual del playground documenta los fundamentos y los componentes, con ejemplos vivos, su código y sus reglas.

### Changed

- Un control que es un enlace ya no abre el menú del navegador al mantenerlo presionado.
- La fila de resumen de un `MultiChoice` con más de seis opciones es un botón.
- Al cerrar una capa, la página ya no se desplaza cuando regresa el foco.

### Breaking

- Nada.

### Deprecated

- Nada.

## v0.7.0

### Added

- `DesktopShell`, `SideNav`, `Board`, `Card`, `Toolbar` y `WideRows` arman una pantalla de escritorio.
- `SidePanel` abre el detalle de un elemento al lado del tablero, en un diálogo centrado o, por debajo de 1024 px, como hoja. En esa hoja no hay botón de opciones ni se llama a `onoptions`.
- `WeekView` muestra la semana en columnas de días, con sus horas, eventos y control de vistas.
- `Sheet.doneLabel` termina una hoja con un check en su cabecera, que muestra el indicador de ocupado si guardar tarda más de 300 ms.
- La clase `t-row--open` abre un elemento al tocar cualquier parte de su fila.
- Un toast se detiene al mantenerlo presionado y se quita al deslizarlo hacia arriba.
- Las clases `t-card--wide`, `t-card-desc` y `t-card--feature`, y `CardRow`, muestran tarjetas anchas y destacados.

### Changed

- La foto de la tarjeta con acción (`t-card--sell`) es cuadrada.
- `Disclosure` y una hoja que cambia de alto se mueven con un recorte, sin animar su tamaño.
- Con movimiento reducido, Telar ya no impone 120 ms a todas las transiciones dentro de `.telar`.
- Una capa abierta dentro de otra se dibuja al final de la raíz `.telar`.

### Breaking

- `Sheet.action`: la hoja ya no tiene una acción fija abajo.
- `Sheet.headerEnd`: la cabecera de la hoja ya no recibe contenido a la derecha.

### Deprecated

- Nada.

