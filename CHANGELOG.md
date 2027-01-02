# Changelog

Cada versión de Telar tiene su sección `## vX.Y.Z`; la que está en desarrollo es `## Unreleased`. Cada una lleva las listas `### Added`, `### Changed`, `### Breaking` y `### Deprecated`, con lo que cambia para quien instala Telar. Cada elemento de Breaking o de Deprecated empieza con el nombre en comillas invertidas: una clase (`t-btn`), un token (`--surface`), un prop (`Sheet.onsubmit`), un export del paquete (`./hold.js`) o el id de un acento o de un par tipográfico (`accent:jade`, `pair:sobria`).

Cada elemento de Changed y de Breaking lleva debajo, en ese orden, `Antes:`, `Después:` y `Revisa:`: cómo era, cómo es ahora y qué revisar en el producto antes de subir.

Un elemento de Deprecated dice qué lo reemplaza y cuándo se quita: ``- `t-old`: usa `t-new`; se quita en v0.10.0.``. Un nombre público se depreca en una versión y se quita en la siguiente.

## Unreleased

### Added

- `ActionBar`: lo que se puede hacer con varias cosas elegidas, en una barra al pie. Aparece con lo primero que se elige y se va cuando no queda nada (`open`). Lleva cada acción con su ícono y su texto, y una que ahora no aplica se ve apagada en su lugar (`disabled`). Hasta tres están a la vista; con cuatro o más quedan dos y «Más» (`moreLabel`), que abre las demás en un menú. Mide 64 de alto y hasta 432 de ancho, al centro; al bajar por la página se queda solo con los nombres, en 52, y al subir regresa. En `TabScreen` y `AppShell` toma el lugar de la barra de pestañas; en una computadora va al centro de la lista y se mueve con el menú lateral. La última fila de la lista nunca queda tapada, tampoco en otra página o en lo que indiques con `scroller`. No mueve el foco al aparecer, y si se va con el foco en ella, lo regresa a donde estaba.
- `AppBar`: la parte de arriba de una pantalla, con su título (`title`), una frase debajo (`subtitle`) y la flecha para regresar (`back`), que es un enlace y dice a dónde lleva. Los botones van en una línea de 44 y el título debajo; sin regresar, el título sube a esa línea, y baja a la suya si una palabra no cabe. Uno largo baja de renglón. En un teléfono, hasta tres acciones (`actions`) están a la vista; de cuatro en adelante quedan las dos primeras y las demás van en un menú. Desde 1024, regresar va escrito arriba del título, que mide 24, las dos primeras acciones llevan su texto y las demás, o las que no caben, van en ⋮ al final. Puede decir el estado de lo que muestra (`status`). Con `sticky`, al desplazar los botones se quedan arriba con el fondo de la barra de pestañas y el título los acompaña al centro; en una computadora queda una línea con el lugar, el símbolo de su estado, el título y las acciones. Si no cabe, las acciones se juntan en el menú y luego el título se corta con «…». En un teléfono, el título de una `Table` que llega arriba toma su lugar, y lo regresa después.
- `Avatar`: la foto de una persona o, mientras no hay o si no carga, las iniciales de su nombre. Un nombre sin letras, como un teléfono, lleva el ícono de persona. Mide 32, 48 o 120 (`size`), y con `shape="square"` lleva esquinas en lugar de círculo, para un equipo o un proyecto. Un lector de pantalla dice el nombre; con `decorative`, cuando ya está escrito al lado, no lo repite.
- `AvatarGroup`: varias personas en poco espacio, las primeras y cuántas faltan. El producto elige cuántas se ven con `max`, y un lector de pantalla oye solo `label`.
- `Chip`: una palabra que filtra al tocarla (`pressed`), o que se quita con su X (`onremove`), nunca las dos. Un filtro encendido lleva una palomita en un círculo y no cambia de ancho, así nada se mueve alrededor. Puede llevar al inicio un símbolo o un `Avatar` (`start`), y la palomita toma su lugar, y al final cuántos hay (`count`). En el que se quita solo se toca la X, que dice qué quita (`removeLabel`). Mide 40 o 32 de alto (`size`) y siempre se toca en 44. Un texto largo se corta con «…».
- `ChipGroup`: varios `Chip` juntos, con su nombre para un lector de pantalla. Los que no caben bajan a otra línea o, con `scroll`, se desplazan de lado. Al quitar uno, los demás cierran el hueco y el foco pasa a la siguiente X.
- `CodeBlock` sin `copyLabel` va sin su botón de copiar, para una página que ya copia ese código desde otro lugar.
- `CopyButton` con `iconOnly` y `small`: el de solo ícono también puede ser chico.
- `Divider`: una línea que separa dos grupos, a todo lo ancho de donde está y sin margen propio. Es un `<hr>` con la clase `t-divider`, y un lector de pantalla la oye como separador. `Menu` separa sus opciones con ella y se ve igual.
- `Field`, `Select`, `Autocomplete`, `DatePicker`, `TimePicker`, `RangeField` y `Stepper` con `variant="field"`: `small` los deja en 32 en una computadora con ratón, para una barra de herramientas o los filtros de una tabla. En una pantalla que se toca miden lo de siempre. Con las clases es `t-field--small`, en `t-affix`, `t-select`, `t-range` o `t-stepper--field`.
- `FileUpload`: un campo para elegir documentos y fotos (`files`). Lo elegido va en renglones con su foto o su ícono, su tipo y lo que pesa; un nombre largo se corta en medio y su final queda a la vista. Uno que no es de `accept` o pesa más que `maxBytes` no entra, y el mensaje dice cuál fue. Con `max`, los que no caben tampoco, y ya no se ofrece agregar cuando están todos. Con `grid` van en cuadros, y con `dropzone` hay una zona punteada en vez del botón; con `photo` es una sola foto en grande, cuadrada o redonda, que al tocarla se cambia o se quita; con `crop`, una redonda se encuadra antes de entregarla. Con `compact` todo es un botón de 44, para una fila o un chat. En una computadora se pueden soltar archivos encima de cualquiera. Mientras uno sube lleva su barra, o un anillo en un cuadro, y la X lo cancela; si falla, dice qué pasó y se reintenta (`onretry`) sin detener a los demás. Con `name`, los archivos viajan con su formulario, también sin JavaScript. Telar no manda nada por su cuenta: el producto sube lo que recibe en `onselect`.
- `IconButton`: el botón que solo lleva un ícono, con su nombre en `label`, que se oye en un lector de pantalla y aparece al lado con el puntero, el teclado o al mantener el dedo. Lleva las formas de `t-iconbtn` en `variant`, `danger` y `large`, espera al servidor con `busy` como `Button` y con `href` es un enlace. Con `small` (`t-iconbtn--small`) mide 40, y 32 en una computadora con ratón.
- `Link`: un enlace de texto que lleva a otro lugar. Suelto va en el color de acento y se toca en 44; su línea sale al señalarlo, al presionarlo y con el foco. Con `inline` va dentro de un párrafo, con la letra y el color del texto y su línea siempre a la vista. Lleva `href` y los demás atributos de un `<a>`. Las clases `t-link` se ven igual que antes, salvo al presionarlas.
- `List` y `ListItem`: filas de lo mismo, una bajo otra, que abren algo, dicen un dato o se encienden. Con `href` u `onclick` toda la fila se toca y Telar pone su flecha; sin ellos solo informa y no cambia al señalarla. Una fila mide 48 de alto, o 68 con una segunda línea (`detail`), y puede llevar un valor al final (`value`), un símbolo o un `Avatar` al inicio (`start`) y un `Badge` o un `Select` suelto al final (`end`). Lo que no se pudo guardar sale debajo del nombre (`error`), y un lector de pantalla lo oye. `title` va arriba y nombra la lista para un lector de pantalla; sin él, `label`. Con `plain` va sin fondo, para dentro de una hoja o de una tarjeta. Un `Switch` va directo en la lista y mide lo mismo que las demás filas, y un `Popover` con `triggerClass="t-dl-row"` es una fila más. Las filas escritas a mano con `t-dl-row` se ven igual que antes.
- `Menu`: `checked` en sus opciones, para un menú que es una elección, como por qué ordenar. La elegida va en color de acento con una palomita al final, o con el trazo que le des en `mark`.
- `Notice` con `busyLabel`: qué espera su acción, como «Activando…», en lugar de su texto mientras dura. El aviso le guarda su lugar desde el reposo y no cambia de alto.
- `Popover`: una caja que sale de un botón, o de una fila completa, con lo que el producto quiera adentro: un detalle, unos ajustes, un desglose o un campo. Lleva una flecha que señala su botón y la superficie y el movimiento de `Menu`. Con `side` y `align` dices dónde sale; si no cabe de un lado, sale del otro. `header` y `footer` quedan siempre a la vista. Se cierra con Escape, con un toque afuera, al desplazar la página o al abrir otra. Con `keepOnScroll` sigue abierta al desplazar, y con `beforeclose` decides cuándo se queda.
- `Select`: un campo para elegir una opción de una lista cerrada, sobre la lista del navegador. Lleva nombre, ayuda, opcional y respuestas como `Field`, y una vez elegida una opción ya no se queda vacío, salvo que sea opcional. Su formulario lo envía también sin JavaScript. En una computadora y en un teléfono sale la lista de Telar, con ícono, segunda línea y grupo en cada opción. Donde el navegador no la permite sale siempre la suya, con los nombres. Una lista larga abre con la elegida a la vista, sin cortar lo primero que se ve, y se cierra al desplazar la página. Con `compact` es suelto: solo el valor y su flecha, para una fila, una barra o una cabecera.
- `Skeleton`: la forma de lo que está por llegar, con el tamaño que le des (`width`, `height`). Es la de `t-skel`, que se sigue viendo igual, y un lector de pantalla no la oye. Con `shape` es un rectángulo, una línea, una píldora o un círculo, con las clases nuevas `t-skel--pill` y `t-skel--circle`, y con `radius` un rectángulo toma las esquinas de una tarjeta, una foto, un interior o un bloque.
- `Slider`: un valor que se elige deslizando un círculo por una barra. Se lee siempre, junto al nombre, y se detiene en cada salto o, con `step="any"`, donde se suelte. Con `values` recorre solo los de una lista, como 5, 15 o 30, o con nombre. Con `range` lleva dos círculos que nunca se cruzan, para un inicio y un fin. Con `valuePlace="thumb"` el valor va sobre el círculo, y con `buttons` lleva un botón de menos y otro de más a los lados. Puede llevar marcas (`marks`), otro origen para el color (`origin`) y un texto en cada extremo (`startText`, `endText`). Mide 24 o 16 de círculo (`size`) y siempre se toca en 44. Viaja en un formulario, también sin JavaScript. El número se escribe como en `Field` o con tus palabras (`valueText`), y un lector de pantalla oye lo mismo.
- `TabScreen`, `AppShell` y `DesktopShell`: `subtitle`, una frase debajo del título; `status`, el estado de lo que muestra la pantalla; `moreLabel` y `actionsLabel`, los nombres del menú y de los botones cuando `actions` es una lista, y `sticky`, para que los botones de la cabecera se queden arriba al desplazar.
- `Table`: datos en filas y columnas. Con `kind="rows"` cada fila va en su superficie y arriba dice cuántas hay (`count`), para lo que existe por sí solo, como productos o personas; con `kind="group"` son registros de una misma cosa, como las ventas de un día, en una sola superficie y con su suma como última fila (`total`). La primera columna es el nombre, los números van a la derecha y un estado lleva su símbolo. Con `href` u `onopen` la fila entera se toca para abrir su detalle y lleva una flecha; `current` marca la que está abierta. Cada encabezado ordena por su columna y otro toque la invierte; `sort` dice cómo empieza. Con menos de 600 de ancho cada fila se acomoda en renglones y se ordena desde el título, que se queda a la mano mientras la lista se desplaza. Con `loading` muestra la forma de lo que va a llegar, y con `empty` dice por qué no tiene filas. Con `bind:selected` cada fila lleva su casilla, y `actions` es lo que se puede hacer con lo elegido: arriba cuando hay lugar y en un `ActionBar` en un teléfono. Con `fill` ocupa el alto de su lugar y solo se desplaza la lista, bajo un título y unos encabezados que se quedan quietos. Con `filters` y `bind:chosen`, los mismos de `Toolbar`, deja solo las filas que cumplen y dice cuántas quedan del total; en un teléfono se filtra desde un símbolo junto al título. Si no queda ninguna, lo dice y ofrece quitarlos. Con `rowActions`, cada fila lleva al final lo que se puede hacer con ella sin abrirla; con `quiet`, solo al señalarla, y en un teléfono, juntas en un menú. Con `menus="sheet"`, lo que en un teléfono abre un menú abre una hoja, y la de los filtros dice cuántas filas quedan antes de aplicarlos.
- `Toolbar`: filtros junto a la búsqueda (`filters`), cada uno un `Select` suelto y chico que dice lo que se ve: «Todas las categorías» o la elegida. Lo elegido en todos llega en `chosen` y en `onfilter`. Con alguno puesto sale «Quitar filtros» (`clearLabel`). Si no caben, bajan juntos a su propio renglón. Con las clases es `t-toolbar-filters`, dentro de `t-toolbar-tools` junto con las vistas.
- `Tooltip` con `text`: un texto emergente para cualquier control que pongas adentro, sin dibujar ningún botón. Un lector de pantalla lo oye como la descripción de ese control.
- Las variables `--state-*`: lo que suma cada estado de una pieza, para que lo que dibujes en tu producto responda igual. `--state-hover` y `--state-press`, al señalar y al presionar; `--state-strong-hover` y `--state-strong-press`, si va relleno de acento o de peligro; `--state-danger-hover` y `--state-danger-press`, en lo destructivo sin relleno; `--state-selected`, el azul de lo elegido; `--state-disabled`, lo apagado. `--state-rest` es el gris en reposo, y `--state-rest-hover` y `--state-rest-press`, ese gris ya señalado y presionado.
- Las variables `--size-control`, `--size-control-small` y `--size-control-bar`: el alto de un campo o un botón, del chico y del que va en una barra, para que lo que dibujes en tu producto mida lo mismo.
- `telar-check` encuentra un `Select` con forma de campo dentro de un grupo (`t-group`), como los demás campos. Uno suelto (`compact`) sí va ahí.
- `telar-check` también encuentra la ayuda `actionSheet` donde una prueba la importa de `@deducoder/telar/testing`, y en un `RangeField` un número escrito como texto en `start` o `end` y un `type` escrito que ya no existe. Lo que llega en una variable no lo ve.

### Changed

- El énfasis va en peso 500, y todo texto usa uno de nueve estilos.
  - Antes: algunos textos usaban otro tamaño o renglón, y `CommandPalette`, el peso 600.
  - Después: ningún texto usa el peso 600 ni un tamaño fuera de los nueve. Un texto de 15 lleva siempre 22 de renglón, también en `Choice`, `Steps`, `OnThisPage` y `SummaryBar`, donde llevaba 20.
  - Revisa: si pedías el peso 600 de IBM Plex Sans solo para Telar, ya no hace falta.
- Lo que un navegador dibuja en negritas por su cuenta va en peso 500 dentro de `.telar`.
  - Antes: un `b`, un `strong`, un título (`h1` a `h6`), un `th` o un `optgroup` sin estilo propio se dibujaba en 700.
  - Después: se dibuja en 500. Cualquier regla tuya que le dé otro peso gana.
  - Revisa: las negritas en los textos de tu producto, que se ven más ligeras. La letra ya no necesita un peso mayor que 500.
- Todo lo que se toca responde igual al señalarlo y al presionarlo.
  - Antes: cada pieza sumaba lo suyo. `Select`, los botones de `Slider` y `FileUpload` cambiaban menos que un botón, y no respondían el campo de `DatePicker`, el asa de `Sortable`, las pestañas de `CodeBlock`, la fila de `OnThisPage`, `t-search`, la acción de quitar de `SwipeRemove`, el botón flotante con texto, las horas de `TimePicker` ni una casilla, que solo oscurecía su orilla vacía.
  - Después: señalado suma 6 % de tinta sobre lo que tenga en reposo, y presionado, o mientras lo que abrió sigue abierto, 12 %. Lo que va relleno de acento o de peligro suma 25 y 45 %, también una casilla marcada. Dentro de un menú, un `Popover`, una cabecera flotante o la barra de pestañas suma lo mismo sobre el fondo que ahí tenga.
  - Revisa: si escribiste el señalado o el presionado de una de estas piezas, bórralo.
- Lo que está elegido también responde al señalarlo y al presionarlo.
  - Antes: un `Chip` encendido, la pestaña o el lugar actual y el día elegido no cambiaban, o solo al presionarlos. En `t-header`, el azul del lugar actual era más claro que en los demás.
  - Después: suman lo mismo que las demás piezas, sobre su azul, y se siguen viendo elegidos. Todos usan el mismo azul.
  - Revisa: si escribiste el señalado de algo elegido, bórralo.
- El anillo del teclado es azul en todas las piezas.
  - Antes: unas lo llevaban azul y otras gris, y las opciones de un `Menu`, `t-pill` y la fila de `OnThisPage`, el del navegador.
  - Después: es una línea de 1.5 en el color de acento, a 2 de la pieza, o por dentro en lo que va de orilla a orilla, como una fila.
  - Revisa: si pintaste el foco de una pieza tuya con `--line-strong`, cámbialo a `--accent`.
- El anillo del teclado es rojo en todo lo que destruye y en todo lo que tiene un error.
  - Antes: solo los botones de peligro lo llevaban rojo. Un campo con error se veía igual con el foco y sin él, y una casilla marcada con error seguía azul.
  - Después: la opción que elimina de un `Menu`, el campo, el grupo de opciones, el interruptor, el archivo y sus botones lo llevan rojo mientras dure el error, y la casilla marcada se pinta de rojo. El fondo y el texto de un campo no cambian.
  - Revisa: para cambiar el color del anillo de una pieza tuya, escribe `--t-ring` en ella.
- El anillo de un campo comprobado es verde.
  - Antes: un campo con `success` se veía igual con el foco y sin él, y sus botones y las casillas de `CodeInput` llevaban el anillo azul.
  - Después: `Field`, `TextArea`, `Select`, `Autocomplete`, `CodeInput` y `Stepper` llevan el anillo y la orilla en verde hasta que cambia lo escrito.
  - Revisa: nada, si no pintaste el foco de un campo tú.
- Los enlaces sueltos se señalan, se presionan y se enfocan igual, también los del pie, la ruta de páginas y el regreso de una pantalla.
  - Antes: con el teclado, `Link` llevaba un fondo azul, la ruta un anillo pegado al texto y el pie el del navegador. El pie no cambiaba al presionarlo, y la ruta presionada se veía igual que señalada.
  - Después: al señalarlos sale su línea, al presionarlos además se oscurece su texto y con el teclado llevan un anillo de 30 de alto en lugar de la línea. Con más de un renglón, el anillo los rodea todos.
  - Revisa: si usas `.t-link` con tu propio `::after`, el anillo ahora lo ocupa. `.t-link` y los enlaces de `t-minifoot` y del pie de `t-foot` ahora son `inline-grid`: si los acomodabas con `flex-direction` o `flex-wrap`, pon su contenido en un elemento propio y dale ahí ese `flex`. Si les pones `display: inline-flex`, el anillo rodea los 44 donde se tocan y no su texto.
- Dentro de un párrafo, un enlace con el teclado lleva el anillo en lugar de su línea.
  - Antes: llevaba un fondo azul con su línea encima, y en dos renglones el fondo salía cortado.
  - Después: el anillo rodea cada renglón, sin mover el texto ni tapar lo que tiene al lado, como un paréntesis. También en lo que vuelve a intentar un archivo de `FileUpload`, que al señalarlo toma el acento.
  - Revisa: nada.
- Lo que está apagado se ve como la misma pieza a la mitad y no responde al puntero ni al dedo.
  - Antes: `Chip`, la casilla, el interruptor y los botones de una cantidad cambiaban a otros grises, las horas y las acciones de `ActionBar` bajaban a 40 %, y las muestras y los cuadros de `OptionGroup` se veían igual que los encendidos.
  - Después: todos bajan al mismo valor, `--state-disabled`, y conservan su forma y su color, también lo que está elegido.
  - Revisa: si pusiste tu propia opacidad a una pieza apagada, quítala para que no baje dos veces.
- Lo que está apagado y hay que leer conserva su texto legible, con la razón de por qué no se puede.
  - Antes: la tarjeta de una opción de `Choice` bajaba entera a la mitad, y el ícono de una fila apagada casi no se veía.
  - Después: el texto de un campo, una fila, una opción de `Menu` y una tarjeta de opción pasa al gris de la ayuda, y solo la casilla baja a la mitad.
  - Revisa: nada, si usas los componentes; con las clases, `t-choice is-off` ya no baja la opacidad.
- La opción actual de una lista se marca en gris también en la paleta de comandos.
  - Antes: `CommandPalette` la pintaba de azul con el texto claro, como si ya estuviera elegida.
  - Después: lleva el mismo gris que la opción señalada de `Autocomplete` y de `Select`, y su texto se lee igual que el de las demás.
  - Revisa: nada, si usas el componente.
- Un botón que espera ya no se ve señalado, presionado ni abierto.
  - Antes: al esperar con el puntero encima, con la barra espaciadora o con su menú abierto, conservaba el fondo de ese estado.
  - Después: apagado gana a esperando, esperando a presionado y presionado a señalado.
  - Revisa: nada, si usas los componentes.
- El anillo del foco llega a todo lo que se toca y ya no se corta en una fila de pastillas.
  - Antes: los botones y los enlaces de un control segmentado, y los de tu producto sin clase de Telar, llevaban el anillo del navegador; en `t-pills--scroll` y `t-toolbar-pills` el anillo salía cortado arriba y abajo.
  - Después: todos llevan el anillo de Telar, sin peso, así que cualquier regla tuya gana, y esas filas le dejan lugar sin medir más.
  - Revisa: si tu producto dibuja su propio foco, nada; si contaba con el del navegador, ahora es azul.
- Un botón que se ve de menos de 44 se toca en 44, a lo alto y a lo ancho.
  - Antes: solo algunos, como `t-btn--small`, y solo a lo alto.
  - Después: todo `t-btn`, `t-iconbtn`, `t-search` y botón de un `Stepper`, en una pantalla que se puede tocar. Lo que le falta va a su alrededor, en su `::before`, y nunca llega a lo que se ve de otro botón a 8 de distancia.
  - Revisa: si dibujas algo en el `::before` de un botón de Telar, pásalo al `::after`, y deja 8 entre dos botones chicos.
- Un campo mide lo mismo que un botón.
  - Antes: 52 de alto, junto a un botón de 48. El botón que lleva adentro medía 44.
  - Después: 48, también `Select`, `Autocomplete`, `DatePicker`, `TimePicker`, `RangeField` y el `Stepper` con `variant="field"`. El botón de adentro mide 40 y se sigue tocando en 44.
  - Revisa: un formulario queda 4 más corto por campo. Si pusiste a mano un alto de 52 junto a un campo, cámbialo a `var(--size-control)`.
- En una computadora que se usa con ratón, los campos y los botones son más chicos.
  - Antes: medían lo mismo que en un teléfono en cualquier ancho.
  - Después: en una ventana de 1024 o más con ratón, un campo o un botón mide 40, con letra de 15, y un botón chico, también el del pie de una tarjeta y el de ícono de su cabeza, 32, con letra de 14. Un botón de ícono mide 40, también con `large`, igual que `t-seg`, `t-search` y el `Select` y el `Stepper` sueltos. Una pantalla ancha que se usa con el dedo conserva las medidas del teléfono.
  - Revisa: tus pantallas en una computadora, donde ahora cabe más. Si pusiste a mano el alto de algo que va junto a un campo o a un botón, usa `--size-control`, `--size-control-small` o `--size-control-bar`, que ya cambian solas.
- `Autocomplete`, `DatePicker`, `Menu` y `TimePicker`: se cierran cuando una persona desplaza la página.
  - Antes: lo que abren seguía ahí y podía pasar al otro lado de su campo o de su botón mientras la página se movía.
  - Después: se cierra con la rueda, el dedo o el teclado, al desplazar la página o la caja donde está, como una hoja. No elige nada, y la página sigue sin saltos. Al desplazarse por dentro, sigue abierto. Lo escrito se queda, y el teclado de un teléfono que sale o se va no cierra la lista. Lo que mueve tu código no lo cierra: va junto a su campo o su botón, como antes. Es igual en las cajas de fecha y de hora de `RangeField`.
  - Revisa: una prueba tuya que use la rueda o el dedo con uno de ellos abierto.
- `Avatar` con `size="small"`: las iniciales miden 13.
  - Antes: 12.
  - Después: 13, también dentro de un `Chip`. El círculo mide lo mismo.
  - Revisa: dos iniciales anchas, como «MM», en el círculo de 32.
- `Board`: el nombre de una columna mide 18/26, como todo título de sección.
  - Antes: 17/24.
  - Después: 18/26, con el mismo peso.
  - Revisa: que un nombre de columna largo se siga viendo bien junto a su cuenta.
- `Button` y `BottomAction` con `busy`: el botón no cambia de ancho al esperar.
  - Antes: el anillo y `busyLabel` lo hacían crecer y movían lo de al lado, y en un diálogo angosto sus dos botones se apilaban. Uno con `type="submit"` volvía a enviar su formulario si se tocaba mientras esperaba.
  - Después: desde el reposo mide lo que la más larga de sus dos palabras. Al esperar, sale su etiqueta y luego entra la espera; al terminar, al revés. Mientras espera no envía su formulario.
  - Revisa: que `busyLabel` vaya siempre y no solo mientras espera, para que el botón le guarde su lugar. En tus pruebas, las dos palabras están en el botón mientras espera: búscalo por su nombre (`getByRole`) y no por todo su texto. El CSS propio que apunte a un hijo directo del botón (`.t-btn > svg`) ya no lo encuentra en uno con `busyLabel` o que ya esperó.
- `Button` y `BottomAction` apagados que además esperan se ven solo apagados.
  - Antes: con `disabled` y `busy` a la vez, pasados 300 ms mostraba el anillo y `busyLabel`, y un lector de pantalla oía que estaba ocupado.
  - Después: se ven y se oyen igual que uno solo apagado, sin cambiar de ancho. Si deja de estar apagado y sigue esperando, muestra la espera a los 300 ms. Es igual cuando lo que se apaga es el grupo (`fieldset`) que los contiene.
  - Revisa: si apagabas un botón con `disabled` mientras esperaba y contabas con ver su anillo, deja solo `busy`, que ya ignora los toques.
- `t-card--photo`: la descripción mide 13/18.
  - Antes: 14/20.
  - Después: 13/18, como la segunda línea de una fila.
  - Revisa: una tarjeta que alineaste contando el alto de su descripción.
- `Chip` con `size="small"`: su palabra mide 15/22.
  - Antes: 14/20.
  - Después: 15/22. Sigue en 32 de alto y es un poco más ancho.
  - Revisa: una fila de varios `Chip` chicos, que puede bajar a otro renglón antes.
- `Choice` con más de seis opciones: desde 600 de ancho las abre en un diálogo.
  - Antes: las abría en una hoja en cualquier ancho, centrada desde 1024.
  - Después: en un teléfono abre una hoja, y en una tableta o una computadora, un `Dialog` con el nombre y la X arriba y un botón abajo, con el texto de `doneLabel`. La hoja que se abre desde una página lleva una X, que se llama `closeLabel`; la flecha «Regresar» queda solo dentro de otra `Sheet`.
  - Revisa: que `closeLabel` y `doneLabel` se lean bien, y las pruebas de tu producto que busquen «Regresar», o `t-sheet` a 600 de ancho o más, al abrir un `Choice`.
- `CodeBlock`: el dato junto al nombre del archivo mide 13/18.
  - Antes: 12/16.
  - Después: 13/18.
  - Revisa: un dato largo en un teléfono, que puede pasar a otro renglón.
- La casilla que sigue en un `CodeInput` pone su borde en azul, sin anillo.
  - Antes: llevaba un anillo por fuera, distinto de cómo se ve un `Field` con el foco.
  - Después: se ve como un `Field`. Con un error o ya comprobado, el borde es rojo o verde y el anillo sale por fuera, del mismo color.
  - Revisa: nada, si usas el componente o `t-code-input`.
- `CommandPalette`: lo que se escribe y el mejor resultado miden 16/24, y las teclas, 13/18.
  - Antes: el campo medía 18/24, el mejor resultado 17/22 y las teclas 12/16. Las letras que coinciden iban en peso 600.
  - Después: esos tamaños, y las letras que coinciden en peso 500 y en el color de acento.
  - Revisa: el CSS propio que cambie `t-palette-field`, `t-palette-item` o `t-palette-keys`.
- `Dialog` y la clase `t-dialog`: el texto bajo el título mide 15/22.
  - Antes: 16/24.
  - Después: 15/22 en el mensaje de una pregunta (`role="alertdialog"`, o una `t-dialog` escrita a mano) y en el `p` o el `span` que va justo después del título en `header`. El contenido de una tarea sigue en 16/24.
  - Revisa: una pregunta con más que un mensaje adentro, porque todo su texto toma ese tamaño. El estilo que tú le pongas sigue ganando.
- El anillo del teclado de `Disclosure` rodea solo el círculo de su flecha.
  - Antes: rodeaba toda la fila.
  - Después: rodea `t-disc-i`. La fila completa se sigue tocando igual.
  - Revisa: si escribes `t-disc` con las clases, que lleve su `t-disc-i`, o no se verá el foco.
- `Field` y la clase `t-label`: la etiqueta de un campo mide 15/22.
  - Antes: 14/20.
  - Después: 15/22, en todos los campos. Cada campo crece 2 de alto.
  - Revisa: una etiqueta larga en un teléfono angosto, que puede pasar a otro renglón, y lo que alineaste con un campo contando el alto de su etiqueta.
- Una ayuda (`t-help`) con un enlace adentro se lee como un solo texto.
  - Antes: el texto, el enlace y lo que seguía salían en columnas.
  - Después: corre y baja de renglón como cualquier texto. Con un ícono al inicio, el texto va a su lado en todos sus renglones, y sin enlace se ve igual que antes.
  - Revisa: una ayuda sin ícono ya no es `flex`. Si le ponías `gap` o `justify-content`, ponle también `display: flex`. Dentro de algo con el texto centrado, una ayuda corta ahora también se centra.
- `HeadPill` y `t-headpill`: sus botones son círculos, como cualquier `IconButton`.
  - Antes: cada botón medía 48 × 44, con su ícono corrido 2 hacia adentro.
  - Después: mide 44 × 44, con 8 entre los dos. La pastilla de dos botones sigue en 96 × 44 y sus íconos quedan a 52 uno del otro.
  - Revisa: tus estilos que cambien el ancho o el relleno de los botones de la pastilla.
- `Identity` y las clases `t-ident` y `t-statehead`: en una computadora, su título mide 32/40 dentro de `AppShell` o `DesktopShell`.
  - Antes: 28/36 en cualquier lugar.
  - Después: 32/40 desde 1024 de ancho dentro de `AppShell` y siempre dentro de `DesktopShell`, como el título de la pantalla. Fuera de ahí, y en una hoja, un diálogo, un panel, una tarjeta o un `Popover`, sigue en 28/36. El estilo que tú le pongas sigue ganando.
  - Revisa: un nombre o un título largo, que puede pasar a otro renglón.
- `Layer` con `motion="sheet"`: sube desde abajo en cualquier ancho.
  - Antes: desde 1024 de ancho aparecía mientras subía 8, como con `motion="panel"`.
  - Después: sube entera desde abajo y se va por ahí, como en un teléfono.
  - Revisa: cada `Layer` que lleve `motion="sheet"` y se abra en una ventana ancha; si es un diálogo, usa `motion="panel"`.
- Lo que se abre sobre la página sin oscurecerla (`Menu`, `Select`, `DatePicker`, `TimePicker`, `Autocomplete` y `Tooltip`): la página se sigue viendo bajo la barra de Safari en un iPhone.
  - Antes: al abrirse, la página se cortaba arriba de la barra de abajo de Safari y quedaba una franja sólida.
  - Después: se ve igual abierto que cerrado. Un `Dialog` sigue oscureciendo la página.
  - Revisa: el CSS propio que le ponga color a `::backdrop` en una de estas piezas, porque ya no se dibuja.
- `Menu` que no cabe ni debajo ni arriba de su botón, como en un teléfono de lado: la página sube sola hasta que se ve entero.
  - Antes: abría cortado por la orilla de la ventana, y había que desplazar la página para llegar a sus últimas opciones.
  - Después: la página sube lo justo, con el botón siempre a la vista, y al cerrar se queda donde está. Si ni así cabe, el menú se desplaza por dentro. Uno que sí cabe, o que está dentro de una hoja, un panel o un diálogo, abre como antes.
  - Revisa: las pruebas de tu producto que midan dónde queda la página al abrir un menú largo.
- La opción que borra de un `Menu` conserva su rojo cuando está apagada.
  - Antes: su nombre y su símbolo pasaban a gris, como los de cualquier otra.
  - Después: van en rojo a la mitad, y la razón sigue en gris.
  - Revisa: nada.
- `Meter` y `Progress`: su texto mide 15/22.
  - Antes: 14/20.
  - Después: 15/22, como ya iba dentro de `t-meters`. Crece 2 de alto.
  - Revisa: un nombre largo junto a su cuenta, que tiene un poco menos de espacio.
- `Notice` que espera (`busy`) conserva su color.
  - Antes: se veía a la mitad, como apagado, y nada decía que algo estaba pasando.
  - Después: su símbolo gira, su flecha se va y su texto cambia a `busyLabel`; sin él, solo gira el símbolo. Una espera de menos de 300 ms no se ve, y `aria-busy` llega con ella. Apagado sigue a la mitad y gana a esperando.
  - Revisa: que `busyLabel` vaya siempre y no solo mientras espera, y en tus pruebas, que esperen `aria-busy` en lugar de buscarlo al tocar. Con las clases, agrega `is-busy` al que espera, y usa `disabled` en el apagado: `aria-disabled` solo ya no lo baja a la mitad. El CSS propio que apunte a `.t-notice > .t-ico` ya no encuentra el símbolo de uno que puede esperar.
- `OnThisPage`: las secciones de la lista al lado miden 15/22.
  - Antes: 14/20.
  - Después: 15/22, como en su hoja. Cada una sigue en 32 de alto.
  - Revisa: un nombre de sección largo en la columna de la lista.
- `OnThisPage` con `compact`: desde 600 de ancho abre la lista en un diálogo.
  - Antes: la abría en una hoja en cualquier ancho, centrada desde 1024.
  - Después: en un teléfono abre la misma hoja, y en una tableta o una computadora, un `Dialog` con el título y la X arriba. Tocar una sección lo cierra.
  - Revisa: las pruebas de tu producto que busquen `t-sheet` al abrir la lista a 600 de ancho o más.
- `OnThisPage` con `progress`: la barra crece cuando el nombre de la sección pasa a dos renglones.
  - Antes: medía lo mismo con uno o con dos, y el texto quedaba pegado al borde de arriba y al avance.
  - Después: con un renglón mide lo mismo que antes, y con dos crece 14, con aire arriba y abajo.
  - Revisa: en un teléfono, un encabezado con `scroll-margin-top` justo a la medida de la barra, que puede quedar 14 más arriba de su borde con un nombre largo.
- `OptionGroup` con `tiles`: la muestra de cada mosaico se escribe como una cifra.
  - Antes: 28/36 en peso 400.
  - Después: 24/32 en peso 500, igual que en `Figures`. El mosaico mide lo mismo.
  - Revisa: si cargas tú la letra de una muestra (`font`), que traiga el peso 500.
- `Sheet`: desde 1024 de ancho ya no se centra.
  - Antes: en una ventana de 1024 o más, un panel de 560 al centro, sin media altura ni arrastre, deprecado desde v0.15.0.
  - Después: la hoja es la misma en cualquier ancho: anclada abajo, de lado a lado, con su media altura y su arrastre. Usa `Dialog` en tableta y computadora; el producto elige cuál monta.
  - Revisa: cada `Sheet` que también se abre en una ventana ancha; no se quita ningún nombre, así que `telar-check` no lo dice. Si dibujas tú una `t-sheet`, desde 1024 ya no lleva contorno en oscuro y su contenido llega hasta su borde de abajo. En tus pruebas a 1024 o más, cambian su lugar, su ancho y su entrada, que sube desde abajo.
- `Sheet`: con el ratón se arrastra solo desde el asa y la cabecera.
  - Antes: también la arrastraba el ratón sobre el contenido, así que seleccionar un texto podía cerrarla.
  - Después: sobre el contenido, el ratón selecciona el texto. Con el dedo o un lápiz se arrastra igual que antes.
  - Revisa: una prueba tuya que arrastre el contenido con el ratón; arrastra la cabecera.
- `Sheet` y las clases `t-sheet-head` y `t-sheet-header`: al arrastrar la hoja con el mouse desde su cabecera ya no se selecciona texto, y el segundo arrastre vuelve a moverla.
  - Antes: arrastrarla desde el título dejaba el texto seleccionado, y un arrastre desde ese texto ya no movía la hoja.
  - Después: el texto de la cabecera no se selecciona. Lo que se escribe en un campo de la cabecera del producto y el texto del contenido se seleccionan como siempre.
  - Revisa: un dato de la cabecera del producto que la persona tenga que copiar; pásalo al contenido o dale un botón para copiarlo.
- `Sheet` y las clases `t-sheet-head` y `t-sidepanel-head`: el texto bajo el título mide 15/22, como en `Dialog` y en una pantalla vacía.
  - Antes: 13/18.
  - Después: 15/22, también el estado sin relleno (`Badge` con `plain`) que va en esa línea o solo, igual en una hoja, un panel y un diálogo. En `header`, lo toma el `p` o el `span` que va justo después del título, o de la caja que lo lleva.
  - Revisa: un subtítulo largo, que puede pasar a otro renglón. El estilo que tú le pongas en `header` sigue ganando.
- El nombre de un grupo se ve igual en `SideNav`, `Contents`, `CommandPalette`, `OnThisPage` y `Select`.
  - Antes: en `Contents` iba en el color del texto y con 20 de renglón, en `CommandPalette` medía 12/16 en peso 600 y en `Select` iba en peso 400.
  - Después: en todos va en 13/18, peso 500, en gris.
  - Revisa: el CSS propio que cambie `t-contents-group`, `t-palette-group` o el `legend` de un `Select`.
- `SidePanel` y la clase `t-sidepanel`: su título mide lo mismo que el de `Sheet` y `Dialog`.
  - Antes: 24/32, o 20/28 en un panel angosto.
  - Después: 22/28 en cualquier ancho.
  - Revisa: un título largo en un panel angosto, que ahora mide 2 más. Si le pones tu propio tamaño, el tuyo sigue ganando.
- Un `Slider` con error lleva su barra y su círculo en rojo.
  - Antes: seguían en azul y solo el texto decía el error.
  - Después: se ponen en rojo mientras dure el error.
  - Revisa: nada.
- `Steps` en una fila: los nombres miden 13/18.
  - Antes: 12/16.
  - Después: 13/18, con 4 más de ancho para cada nombre.
  - Revisa: que ningún nombre se parta en un teléfono. Si escribes tú los pasos (`t-steps`), una palabra larga puede partirse desde cuatro pasos a 320 de ancho.
- `SummaryBar` y la clase `t-sumbar`: la barra crece cuando su título pasa a dos renglones.
  - Antes: medía 64 siempre, y dos renglones con su detalle llenaban todo el alto.
  - Después: mide 64 con un renglón, y con dos crece hacia arriba, con 8 de aire alrededor del texto.
  - Revisa: un título largo en un teléfono: la barra queda 14 más cerca del final del contenido.
- `TabBar` y `SideNav` plegada: los nombres de la barra y el número sobre un ícono miden 13.
  - Antes: los nombres y el número de `TabBar` medían 12, y el número de `SideNav` plegada, 11.
  - Después: miden 13. Con cinco lugares en una pantalla de menos de 360 de ancho, los nombres miden 12. El número sigue en 18 de alto.
  - Revisa: con cinco lugares, que el nombre más largo quepa en el suyo a 360 de ancho: tiene unos 63, y «Productos» mide 61 cuando es el lugar abierto.
- `TabScreen`, `AppShell` y `DesktopShell` dibujan su cabecera con `AppBar`.
  - Antes: en un teléfono, con `back`, las acciones iban a la derecha del título y un título largo se cortaba con «…». La cabecera llevaba `t-pagehead` o `t-desk-head`.
  - Después: en un teléfono, con `back`, las acciones van en la línea de la flecha y el título debajo; un título largo baja de renglón. `DesktopShell` en una ventana de menos de 1024 se ve igual. Desde 1024, regresar va escrito arriba del título, que pasa de 32 a 24, y los botones de la cabecera miden 32 de alto, o 44 en una pantalla que se toca. `actions` también puede ser una lista. La cabecera lleva `t-appbar`. Tu código no cambia, y las clases de antes siguen para quien las escribe a mano.
  - Revisa: una pantalla con `back` y acciones, en teléfono y en computadora, una de título largo, y las pruebas o estilos tuyos que buscan `t-pagehead` o `t-desk-head` dentro de esas tres.
- `Tooltip` e `IconButton`: el texto que aparece junto al control lleva una flecha que lo señala.
  - Antes: la caja iba sola, a 8 del control.
  - Después: lleva la flecha de `Popover`, más chica, que cambia de lado con la caja. Los tiempos y el tamaño de la caja no cambian. Si al desplazar la página el nombre de un `IconButton` deja de caber arriba, pasa abajo del botón; antes se quedaba en el lado en que apareció.
  - Revisa: los estilos propios que apunten a lo que hay dentro de `.t-tip`. Quien escribe `.t-tipwrap` con su `.t-tip` a mano no tiene flecha.
- `Upload` con `crop`: desde 600 de ancho la foto se encuadra en un diálogo.
  - Antes: se encuadraba en una hoja en cualquier ancho, centrada desde 1024.
  - Después: en un teléfono abre la misma hoja, y en una tableta o una computadora, un `Dialog` con el título y la X arriba y un botón abajo, con el texto de `doneLabel`.
  - Revisa: que `doneLabel` se lea bien como texto de un botón, porque en la hoja solo lo oía un lector de pantalla; y las pruebas que busquen `t-sheet` al encuadrar a 600 de ancho o más.
- `WeekView`: los textos de la semana miden 13/18, y el título y el día de hoy, 16/24.
  - Antes: los días y el nombre de cada evento medían 14/20, las horas y la hora de un evento 12, y el título y el día de hoy 17/24.
  - Después: 13/18 en los días, los eventos y las horas, y 16/24 en el título y en el día de hoy. Sin `views`, el título tiene 12 más de ancho.
  - Revisa: un evento corto con un nombre largo.
- `t-legal`: los párrafos y las listas miden 16/24.
  - Antes: 15/24.
  - Después: 16/24, como todo texto.
  - Revisa: nada, salvo que hayas contado sus renglones.
- Un enlace de texto (`t-link`) se oscurece al presionarlo, o se aclara en oscuro, como los botones.
  - Antes: presionado se veía igual que señalado.
  - Después: su texto y su línea van más lejos que al señalarlo, también con `t-link--inline`. En reposo, señalado y con el foco se ve igual.
  - Revisa: nada, salvo una captura tuya de un enlace presionado.
- `t-search`: la tecla del atajo mide 13/18.
  - Antes: 12/16.
  - Después: 13/18.
  - Revisa: nada, salvo que hayas fijado su ancho.
- `t-sechead`: el título de una parte de la página va en sans, sea cual sea su nivel.
  - Antes: con `h3` iba en serif 28/36 y con `h4`, en sans 18/26. Con otro nivel no tomaba ningún estilo.
  - Después: de `h1` a `h6` va en sans 18/26, peso 500, como el de `t-section`. La cabecera mide lo mismo de alto. La serif queda solo en el título de la pantalla.
  - Revisa: cada `t-sechead` con `h3` que usabas como título de la pantalla; usa `t-pagehead` con `h1`. Elige el nivel por el orden de la página, no por el tamaño.
- `t-spin`: la espera de un botón es el anillo de los símbolos de estado, también en la palomita de una hoja que guarda.
  - Antes: un círculo de 20 con un hueco y extremos en corte, del mismo tamaño en un botón chico.
  - Después: el camino completo tenue y un tramo que gira, con extremos redondos. Toma la caja del ícono de su botón: 24, y 20 en uno chico. Sigue siendo el mismo `span`, y con menos movimiento queda quieto.
  - Revisa: el CSS propio que le cambie el borde o el tamaño, porque ya no se dibuja con `border`: su color es el del texto de su botón.

### Breaking

- `ActionSheet`: se quitó.
  - Antes: una lista de acciones que era una hoja en el teléfono y un menú desde 1024, deprecada desde v0.15.0. En una prueba se usaba con la ayuda `actionSheet` de `@deducoder/telar/testing`.
  - Después: ya no existe, ni la pieza ni su ayuda `actionSheet`. Tú eliges cuál montas: una `Sheet` con tus botones o un `Menu`.
  - Revisa: cambia cada import de `ActionSheet`; `telar-check` los encuentra. En la `Sheet` pon las acciones como filas, con Eliminar al final y separada; una acción que no aplica y dice por qué (`off` y `reason`) va como `Button` con `block`, `disabled` y `disabledReason`. En tus pruebas cambia `actionSheet` por `sheet` o `menu`; `telar-check` encuentra dónde se importa.
- `Card.end`: se quitó.
  - Antes: lo que iba al final de la cabecera, deprecado desde v0.15.0.
  - Después: usa `options`, que se dibuja en el mismo lugar, o `status` si llevaba una insignia de estado.
  - Revisa: cambia cada `end`; `telar-check` los encuentra. Con `status` el estado va plano (`<Badge plain …>`), en la línea de detalle, y el título toma todo el ancho.
- `Card.fixed`: se quitó.
  - Antes: la tarjeta medía 252 de alto y cortaba lo que no cabía; sin decirlo, también la medía una con `summary`, `total` o `totalLabel` y sin contenido. Deprecado desde v0.15.0.
  - Después: la tarjeta mide lo que su contenido; nada lo reemplaza.
  - Revisa: quita cada `fixed`; `telar-check` los encuentra. Si quieres tarjetas del mismo alto, ponlo en tu código. `current` se queda y un lector de pantalla lo dice, pero ya no dibuja el contorno de acento, que solo salía con el alto fijo.
- `Card.summary`: se quitó.
  - Antes: una línea con lo que hay en la tarjeta, cortada con «…», deprecada desde v0.15.0.
  - Después: escríbela en el contenido (`children`), dentro de `Card`.
  - Revisa: cambia cada `summary` por tu propio texto; `telar-check` los encuentra. En el contenido el texto ya no se corta: usa todos los renglones que necesite.
- `Card.time`: se quitó.
  - Antes: el nombre de antes de `detail`, deprecado desde v0.15.0.
  - Después: usa `detail`, que se ve igual.
  - Revisa: cambia cada `time`; `telar-check` los encuentra.
- `Card.total`: se quitó.
  - Antes: una cifra con su nombre al final del contenido, deprecada desde v0.15.0.
  - Después: escríbela en el contenido (`children`), dentro de `Card`.
  - Revisa: cambia cada `total`; `telar-check` los encuentra. Para el mismo dibujo usa `<div class="t-total"><div><span>Total</span></div><span>$145</span></div>`.
- `Card.totalHelp`: se quitó.
  - Antes: la ayuda bajo el nombre del total, deprecada desde v0.15.0.
  - Después: escríbela en el contenido (`children`), junto con el total.
  - Revisa: cambia cada `totalHelp`; `telar-check` los encuentra. En `t-total` es un `small` después del nombre.
- `Card.totalLabel`: se quitó.
  - Antes: el nombre del total, deprecado desde v0.15.0.
  - Después: escríbelo en el contenido (`children`), junto con el total.
  - Revisa: cambia cada `totalLabel`; `telar-check` los encuentra. En `t-total` es el primer `span`.
- `t-card--anil`: se quitó.
  - Antes: una tarjeta con fondo del tinte añil.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card--anil` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código; el token `--tint-anil` se queda.
- `t-card--teja`: se quitó.
  - Antes: una tarjeta con fondo del tinte teja.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card--teja` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código; el token `--tint-teja` se queda.
- `t-card--encino`: se quitó.
  - Antes: una tarjeta con fondo del tinte encino.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card--encino` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código; el token `--tint-encino` se queda.
- `t-card--compact`: se quitó.
  - Antes: una tarjeta con campos que se repiten y su título dentro.
  - Después: la clase no existe; usa `Card`, con el título en `title` y los campos en su contenido.
  - Revisa: cambia `t-card--compact` en tu marcado, tu CSS y tus pruebas; `telar-check` la encuentra. A mano basta `t-card`, con el mismo margen interior.
- `t-card--fixed`: se quitó.
  - Antes: la tarjeta de 252 de alto, con el contorno de acento de la abierta (`aria-current`).
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card--fixed` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card-clip`: se quitó.
  - Antes: la parte de la tarjeta de alto fijo que cortaba lo que no cabía.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card-clip` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card--overview`: se quitó junto con `OverviewCard`.
  - Antes: la tarjeta de resumen.
  - Después: la clase no existe; usa `Card` y `Figures`.
  - Revisa: quita `t-card--overview` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `t-card--sell`: se quitó.
  - Antes: la tarjeta con foto de algo que se vende.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card--sell` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card--wide`: se quitó.
  - Antes: la tarjeta con foto a todo el ancho.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card--wide` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card--side`: se quitó.
  - Antes: la tarjeta con la foto a un lado.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card--side` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card--side-sm`: se quitó.
  - Antes: la tarjeta chica con la foto a un lado.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card--side-sm` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card--feature`: se quitó junto con `CardRow`.
  - Antes: la tarjeta destacada de una fila que se desliza.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card--feature` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card-ph`: se quitó.
  - Antes: el lugar de la foto de una tarjeta.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card-ph` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card-tag`: se quitó.
  - Antes: la marca sobre la foto de una tarjeta.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card-tag` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card-b`: se quitó.
  - Antes: el texto junto a la foto de una tarjeta.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card-b` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card-plate`: se quitó.
  - Antes: la placa con el texto sobre la foto de una tarjeta a todo el ancho.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card-plate` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card-desc`: se quitó.
  - Antes: la descripción de una tarjeta con foto.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card-desc` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card-price`: se quitó.
  - Antes: el precio de una tarjeta con foto.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card-price` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-card-foot-sell`: se quitó.
  - Antes: el pie de una tarjeta con foto, con su precio y su botón.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-card-foot-sell` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-cardgrid`: se quitó.
  - Antes: la cuadrícula de tarjetas con foto, de dos columnas en un teléfono.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-cardgrid` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `CardRow`: se quitó.
  - Antes: una fila de tarjetas que se desliza de lado, con sus puntos, deprecada desde v0.15.0.
  - Después: ya no existe y nada la reemplaza. `PageDots` se queda.
  - Revisa: cambia cada import; `telar-check` los encuentra. Si la usas, copia la fila de la v0.15.0 a tu código con las reglas de `t-cardrow`, y pon debajo `PageDots` si llevaba puntos.
- `CodeDisplay`: se quitó.
  - Antes: un código con su QR, su texto grande y su botón de copiar, y con `title` una tarjeta de recompensa; deprecado desde v0.15.0.
  - Después: ya no existe; usa `QrCode` para el QR y `CopyButton` para copiar, con el código escrito en tu marcado. Nada reemplaza la tarjeta de recompensa.
  - Revisa: cambia cada import; `telar-check` los encuentra. `qrValue` y `qrCorrection` son `value` y `correction` en `QrCode`, y `qrLabel` es su `label`. Escribe el código como texto, con un `aria-label` que lo diga letra por letra. Si usabas `title`, copia la tarjeta de la v0.15.0 a tu código.
- `t-code`: se quitó junto con `CodeDisplay`.
  - Antes: la columna centrada del QR, el código y su línea.
  - Después: la clase no existe; usa `QrCode` y `CopyButton`.
  - Revisa: quita `t-code` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `t-code--compact`: se quitó junto con `CodeDisplay`.
  - Antes: el código en una fila, con el QR de 64.
  - Después: la clase no existe; usa `QrCode` y `CopyButton`.
  - Revisa: quita `t-code--compact` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `t-code-t`: se quitó junto con `CodeDisplay`.
  - Antes: el código y su línea en la fila.
  - Después: la clase no existe; usa `QrCode` y `CopyButton`.
  - Revisa: quita `t-code-t` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `t-code-v`: se quitó junto con `CodeDisplay`.
  - Antes: la línea del código grande con su botón de copiar.
  - Después: la clase no existe; usa `QrCode` y `CopyButton`.
  - Revisa: quita `t-code-v` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `t-code-l`: se quitó junto con `CodeDisplay`.
  - Antes: la línea bajo el código.
  - Después: la clase no existe; usa `QrCode` y `CopyButton`.
  - Revisa: quita `t-code-l` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `t-code--card`: se quitó junto con `StampCard`.
  - Antes: la caja de la tarjeta de recompensa.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-code--card` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-code-head`: se quitó junto con `StampCard`.
  - Antes: el título y el avance de la tarjeta de recompensa.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-code-head` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-code-logo`: se quitó junto con `StampCard`.
  - Antes: el logotipo del negocio en la tarjeta de recompensa.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-code-logo` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `Dialog.message`: se quitó.
  - Antes: la forma de pregunta: Telar dibujaba el título, el texto y las dos respuestas; deprecado desde v0.15.0.
  - Después: usa `header`, `children` y `footer`, y arma la pregunta en las tres zonas, con `label` y `role="alertdialog"`. El contenido es obligatorio.
  - Revisa: `telar-check` encuentra cada uno. El margen de arriba y el de los lados son de 24, el texto toma el color y la alineación que le des, y las respuestas quedan a 16 del texto, no a 24. En tus pruebas, el título ya no es siempre un `h4` ni `aria-labelledby` lo nombra: búscalo por el nombre que pones en `label`.
- `Dialog.title`: se quitó.
  - Antes: lo que preguntaba, deprecado desde v0.15.0.
  - Después: usa `header` para el título que se ve y `label` para su nombre.
  - Revisa: `telar-check` encuentra cada uno.
- `Dialog.confirmLabel`: se quitó.
  - Antes: el botón que confirmaba, deprecado desde v0.15.0.
  - Después: usa `footer`, con tus botones en un `t-decide` y el que confirma al final.
  - Revisa: `telar-check` encuentra cada uno.
- `Dialog.cancelLabel`: se quitó.
  - Antes: el botón que no confirmaba, deprecado desde v0.15.0.
  - Después: usa `footer`, con ese botón primero en el `t-decide`.
  - Revisa: `telar-check` encuentra cada uno.
- `Dialog.destructive`: se quitó.
  - Antes: ponía en rojo el botón que confirmaba y empezaba el foco en el otro, deprecado desde v0.15.0.
  - Después: usa un `Button` con `variant="destructive"` en `footer`, y `role="alertdialog"`.
  - Revisa: `telar-check` encuentra cada uno. Pon `data-initial` en el otro botón, para que el foco no empiece en el que elimina.
- `Dialog.onconfirm`: se quitó.
  - Antes: lo que llamaba el botón que confirmaba, con el diálogo ya cerrado; deprecado desde v0.15.0.
  - Después: usa el `onclick` de tu botón.
  - Revisa: `telar-check` encuentra cada uno. Cierra tú el diálogo con `open`.
- `Dialog.oncancel`: se quitó.
  - Antes: lo que llamaban el otro botón, Escape y tocar fuera; deprecado desde v0.15.0.
  - Después: usa el `onclick` de tu botón, y `beforeclose` para Escape y tocar fuera.
  - Revisa: `telar-check` encuentra cada uno. `beforeclose` corre antes de que se cierre: si responde `false`, sigue abierto.
- `Dialog.id`: se quitó.
  - Antes: el nombre que abría la pregunta con `popovertarget`, también sin JavaScript; deprecado desde v0.15.0.
  - Después: con JavaScript, abre el diálogo con `open`; sin él, usa un `div` con `popover`, `role="alertdialog"` y la clase `t-dialog`.
  - Revisa: `telar-check` encuentra cada uno. Un botón con `popovertarget` hacia un `Dialog` ya no abre nada.
- `Dialog.formaction`: se quitó.
  - Antes: a dónde iban los campos al confirmar, también sin JavaScript; deprecado desde v0.15.0.
  - Después: usa un botón con `type="submit"`, `formaction` y, en `form`, el `id` de tu formulario; sin JavaScript, el mismo botón en un popover con la clase `t-dialog`.
  - Revisa: `telar-check` encuentra cada uno. Pon `formnovalidate` en el botón si no debe revisar los campos, como hacía Telar. Si no hay formulario, escribe uno en el diálogo: Telar ya no crea uno.
- `Dialog.formmethod`: se quitó.
  - Antes: cómo iban esos campos, `post` si no se decía; deprecado desde v0.15.0.
  - Después: usa el `formmethod` de tu botón.
  - Revisa: `telar-check` encuentra cada uno. Escribe `post` si no lo decías: sin él, el botón usa el `method` de tu formulario.
- `Dialog.internalQuestion`: se quitó. No era API pública.
  - Antes: lo usaba la pregunta que hacía `Sheet`, para no avisar de lo que se iba.
  - Después: no existe.
  - Revisa: nada, si no lo pasabas.
- `Dialog.label`: es obligatorio.
  - Antes: la forma de pregunta tomaba su nombre de `title`.
  - Después: todo `Dialog` lleva `label`, su nombre para un lector de pantalla.
  - Revisa: cada `Dialog` sin `label`; la revisión de tipos los encuentra, `telar-check` no.
- `Dialog.children`: es obligatorio.
  - Antes: sin contenido, era una pregunta.
  - Después: todo `Dialog` lleva contenido.
  - Revisa: cada `Dialog` sin contenido; la revisión de tipos los encuentra, `telar-check` no.
- `HeadPill.actions`: se quitó.
  - Antes: los botones de la pastilla como una lista de datos, deprecada desde v0.15.0.
  - Después: `HeadPill` solo lleva `label` y su contenido (`children`).
  - Revisa: escribe tus botones dentro de `HeadPill`, cada uno con `t-iconbtn t-iconbtn--plain` y su `aria-label`. Una acción con `href` es un `<a>`; una con `disabled`, un botón con `disabled`; una con `menu`, un `Menu` con esas clases en `triggerClass`, o un botón tuyo que abre una `Sheet`. `telar-check` encuentra cada `actions`.
- `HeadPill.children`: es obligatorio.
  - Antes: se podía dejar fuera si iba `actions`.
  - Después: una pastilla sin contenido no pasa la revisión de tipos.
  - Revisa: que cada `HeadPill` tenga tus botones dentro.
- `MultiChoice`: se quitó.
  - Antes: varias opciones de una lista, en filas de un grupo o, con más de seis, en una hoja; deprecado desde v0.15.0.
  - Después: ya no existe; usa `Choice` con `multiple`.
  - Revisa: cambia cada import; `telar-check` los encuentra. En `Choice` el nombre del grupo se ve encima, `summary`, `count`, `doneLabel` y `closeLabel` son opcionales, y `section` no existe: quítalo.
- `Notice.tone`: ya no acepta `ok` ni `error`.
  - Antes: `'info'`, `'success'`, `'warning'`, `'danger'`, `'ok'` o `'error'`.
  - Después: `'info'`, `'success'`, `'warning'` o `'danger'`.
  - Revisa: si guardas el `tone` en una variable tuya, que su tipo no incluya `ok` ni `error`.
- `Notice.tone.ok`: se quitó.
  - Antes: el nombre de antes de `success`, deprecado desde v0.15.0.
  - Después: usa `tone="success"`, que se ve igual.
  - Revisa: cambia cada `tone="ok"`; `telar-check` los encuentra, menos los que llegan de una variable.
- `Notice.tone.error`: se quitó.
  - Antes: el nombre de antes de `danger`, deprecado desde v0.15.0.
  - Después: usa `tone="danger"`, que se ve igual.
  - Revisa: cambia cada `tone="error"`; `telar-check` los encuentra, menos los que llegan de una variable.
- `t-notice--ok`: se quitó.
  - Antes: el nombre de antes de `t-notice--success`, deprecado desde v0.15.0.
  - Después: usa `t-notice--success`, que se ve igual.
  - Revisa: cambia `t-notice--ok` en tu marcado, tu CSS y tus pruebas; `telar-check` la encuentra.
- `t-notice--error`: se quitó.
  - Antes: el nombre de antes de `t-notice--danger`, deprecado desde v0.15.0.
  - Después: usa `t-notice--danger`, que se ve igual.
  - Revisa: cambia `t-notice--error` en tu marcado, tu CSS y tus pruebas; `telar-check` la encuentra.
- `OnThisPage.where`: se quitó.
  - Antes: la ruta de la página en un solo texto, deprecada desde v0.15.0.
  - Después: usa `breadcrumbs`, los niveles de la página con su nombre y su enlace, y `breadcrumbsLabel`. En un teléfono se lee igual; desde 1024 cada nivel de arriba es un enlace.
  - Revisa: cambia cada `where`; `telar-check` los encuentra.
- `OneChoice`: se quitó.
  - Antes: una opción de una lista, en filas de un grupo o, con más de seis, en una hoja; deprecado desde v0.15.0.
  - Después: ya no existe; usa `Choice`.
  - Revisa: cambia cada import; `telar-check` los encuentra. En `Choice` el nombre del grupo se ve encima, sin elegir el valor es `null` y no `undefined`, `placeholder`, `doneLabel` y `closeLabel` son opcionales, y `section` no existe: quítalo.
- `OptionGroup.kind`: ya no acepta `rows`.
  - Antes: `'segmented'`, `'swatches'`, `'tiles'` o `'rows'`.
  - Después: `'segmented'`, `'swatches'` o `'tiles'`.
  - Revisa: si guardas el `kind` en una variable tuya, que su tipo no incluya `rows`.
- `OptionGroup.kind.rows`: se quitó, con `trailing` y `reason` de cada opción.
  - Antes: `kind="rows"` dibujaba cada opción en un renglón con su `trailing` a la derecha o, si no se podía elegir, su `reason`; deprecado desde v0.15.0.
  - Después: usa `Choice`. Los otros `kind` se quedan.
  - Revisa: cambia cada `kind="rows"`; `telar-check` los encuentra. Lo que decían `trailing` y `reason` va en `detail`, la segunda línea de la opción en `Choice`.
- `OverviewCard`: se quitó.
  - Antes: el resumen de algo con sus cifras y sus ajustes, deprecado desde v0.15.0.
  - Después: ya no existe; usa `Card` con `Figures` en su contenido.
  - Revisa: cambia cada import; `telar-check` los encuentra. `rule` es el `detail` de `Card`, el estado va en `status`, las cifras en `Figures`, y el botón de ajustes es tuyo y va en `options`.
- `PasswordField`: se quitó.
  - Antes: el campo de una contraseña, dentro de un `t-field` tuyo; deprecado desde v0.15.0.
  - Después: ya no existe; usa `Field` con `type="password"` y su nombre en `label`.
  - Revisa: cambia cada import; `telar-check` los encuentra. Quita el `t-field` y el `t-label` que escribiste alrededor. En `Field` un valor vacío es `null`, y `showLabel` y `hideLabel` son opcionales.
- `PubHead`: se quitó.
  - Antes: la cabecera de una página pública, con el idioma a la izquierda y el historial a la derecha; deprecada desde v0.15.0.
  - Después: ya no existe y nada la reemplaza.
  - Revisa: cambia cada import; `telar-check` los encuentra. Si la usas, escribe tus dos botones con `t-iconbtn`, o copia el componente y su clase de la v0.15.0 a tu código.
- `t-qrgrid`: se quitó.
  - Antes: la rejilla de varios QR chicos, dos por renglón en un teléfono, cada uno con su nombre debajo; deprecada desde v0.15.0.
  - Después: la clase no existe y nada la reemplaza.
  - Revisa: si la usas, copia sus reglas de la v0.15.0 a tu código, con un `QrCode` de `size="small"` en cada lugar; `telar-check` la encuentra.
- `t-qrtile`: ya no se escribe a mano.
  - Antes: la placa blanca del QR, en tu marcado; deprecada así desde v0.15.0.
  - Después: es interna de `QrCode`, que la sigue dibujando igual.
  - Revisa: cambia cada placa tuya por un `QrCode`; `telar-check` la encuentra.
- `RangeField.end`: un número ya no puede llegar como texto.
  - Antes: con `type="number"` aceptaba `'10'` y al cambiarlo volvía como texto; deprecado desde v0.15.0.
  - Después: un número, o `null` si está vacío. En `date` y `time` sigue siendo un texto.
  - Revisa: cada `end` de un periodo de números. `telar-check` encuentra los escritos ahí mismo, como `end="10"`; el que llega en una variable, solo la revisión de tipos.
- `RangeField.icon`: se quitó.
  - Antes: el ícono de las cajas; deprecado desde v0.15.0.
  - Después: nada lo reemplaza, porque cada tipo trae el suyo.
  - Revisa: quita `icon` de cada `RangeField`; `telar-check` los encuentra.
- `RangeField.start`: un número ya no puede llegar como texto.
  - Antes: con `type="number"` aceptaba `'10'` y al cambiarlo volvía como texto; deprecado desde v0.15.0.
  - Después: un número, o `null` si está vacío. En `date` y `time` sigue siendo un texto.
  - Revisa: cada `start` de un periodo de números. `telar-check` encuentra los escritos ahí mismo, como `start="10"`; el que llega en una variable, solo la revisión de tipos.
- `RangeField.type`: es obligatorio y solo acepta `quantity`, `number`, `money`, `percent`, `date` y `time`.
  - Antes: sin `type` era un texto, y aceptaba cualquier tipo de un `input`; deprecado desde v0.15.0.
  - Después: sin uno de los seis no pasa la revisión de tipos y sus cajas salen vacías.
  - Revisa: que cada `RangeField` lleve uno de los seis; `telar-check` encuentra uno escrito que no lo es, como `type="email"`; el que falta o llega en una variable, solo la revisión de tipos.
- `RangeField.type.text`: se quitó.
  - Antes: dos cajas de texto libre; deprecado desde v0.15.0.
  - Después: usa el dato que pides: `quantity`, `number`, `money`, `percent`, `date` o `time`.
  - Revisa: cambia cada `type="text"`; `telar-check` los encuentra.
- `RemovedPlace.shape`: ya no acepta `card`.
  - Antes: `'row'`, `'card'` o `'line'`.
  - Después: `'row'` o `'line'`.
  - Revisa: si guardas `shape` en una variable tuya, que su tipo no incluya `card`.
- `RemovedPlace.shape.card`: se quitó.
  - Antes: el lugar que dejaba una tarjeta con foto de una cuadrícula, deprecado desde v0.15.0.
  - Después: nada lo reemplaza: `RemovedPlace` queda para una fila (`row`) o una línea de un pedido (`line`).
  - Revisa: cambia cada `shape="card"`; `telar-check` los encuentra, menos los que llegan de una variable. Si lo usas, copia el lugar de la v0.15.0 a tu código.
- `t-removed-over`: se quitó.
  - Antes: Deshacer centrado sobre la foto de una tarjeta quitada.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-removed-over` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `Scanner`: se quitó.
  - Antes: una pantalla completa que leía un QR con la cámara; deprecada desde v0.15.0.
  - Después: ya no existe y nada la reemplaza. Telar ya no instala `jsqr`.
  - Revisa: cambia cada import; `telar-check` los encuentra. Si lo usas, copia el componente, `scanner-detect` y sus clases de la v0.15.0 a tu código, e instala `jsqr` en tu producto.
- `SecondLanguageList`: se quitó.
  - Antes: un campo por fila de una lista, para su nombre en otro idioma; deprecado desde v0.15.0.
  - Después: ya no existe; usa un `Field` por fila.
  - Revisa: cambia cada import; `telar-check` los encuentra. Guarda lo escrito con el `id` de su fila, para que la siga al moverse, y da a cada campo el mismo `name`: viajan en el orden de la lista.
- `Sheet.internalHead`: se quitó. No era API pública.
  - Antes: lo usaban `OneChoice` y `MultiChoice` para que su hoja no avisara de lo que se iba.
  - Después: no existe.
  - Revisa: nada, si no lo pasabas.
- `Sheet.doneLabel`: se quitó.
  - Antes: el verbo del check que dibujaba Telar a la derecha de la cabecera y que terminaba la hoja, deprecado desde v0.15.0.
  - Después: usa `header`, `children` y `footer`: tu formulario va en el contenido, y el botón que lo envía, en la cabecera o en el pie, con `form` y el `id` del formulario. La cabecera que dibuja Telar con `title` y `closeLabel` sigue igual, sin nada a la derecha.
  - Revisa: cambia cada hoja con `doneLabel`; `telar-check` encuentra cada uno. Cierra tú la hoja con `open` al terminar; en una sección, también: el check la regresaba solo. Si el servidor rechaza lo enviado, pon tú el foco en el campo con el error. En tus pruebas, `done()` de la ayuda `sheet` sirve para la hoja que abren `Choice` y `Upload`; en una tuya, toca tu botón.
- `Sheet.doneName`: se quitó.
  - Antes: lo que oía un lector de pantalla en el check, deprecado desde v0.15.0.
  - Después: usa el `aria-label` de tu botón.
  - Revisa: `telar-check` encuentra cada uno.
- `Sheet.doneDisabled`: se quitó.
  - Antes: `true` dejaba el check sin responder, sin `disabled`, deprecado desde v0.15.0.
  - Después: usa el `disabled` de tu botón: así Enter tampoco envía el formulario.
  - Revisa: `telar-check` encuentra cada uno.
- `Sheet.onsubmit`: se quitó.
  - Antes: lo que llamaba el check, con el envío nativo ya detenido, deprecado desde v0.15.0.
  - Después: usa el `onsubmit` de tu formulario.
  - Revisa: `telar-check` encuentra cada uno. Llama tú a `event.preventDefault()`. Un botón con su propio `formaction`, como el de eliminar, también pasa por ahí: deja su envío seguir. Si un botón con `formaction` está escrito antes que el tuyo, como cuando el tuyo va en el pie, ponlo en otro formulario: Enter en un campo usa el primer botón que envía. Mientras guardas, deshabilita tu botón para no enviar dos veces, y pasa `busy` para que la hoja no se cierre.
- `Sheet.formaction`: se quitó.
  - Antes: a dónde iba el formulario del check, deprecado desde v0.15.0.
  - Después: usa el `action` de tu formulario.
  - Revisa: `telar-check` encuentra cada uno.
- `Sheet.formmethod`: se quitó.
  - Antes: cómo iba el formulario del check; con `post`, como `multipart/form-data`, deprecado desde v0.15.0.
  - Después: usa el `method` de tu formulario.
  - Revisa: `telar-check` encuentra cada uno. Si lleva una foto, escribe también `enctype="multipart/form-data"`.
- `Sheet.headAction`: se quitó.
  - Antes: la única acción a la derecha de la cabecera de una hoja sin check, deprecado desde v0.15.0.
  - Después: usa `header`, con tu botón en ella.
  - Revisa: `telar-check` encuentra cada uno. Pon en esa cabecera también tu título y tu botón de cerrar.
- `Sheet.subtitle`: se quitó.
  - Antes: la línea bajo el título de la cabecera que dibujaba Telar, deprecado desde v0.15.0.
  - Después: usa `header`, con tu texto bajo el título.
  - Revisa: `telar-check` encuentra cada uno. Pon en esa cabecera también tu botón de cerrar.
- `Sheet.dirty`: se quitó.
  - Antes: `true` hacía que la hoja preguntara antes de cerrarse, deprecado desde v0.15.0.
  - Después: usa `beforeclose`, que con `false` deja la hoja abierta, y un `Dialog` con `role="alertdialog"` para preguntar.
  - Revisa: `telar-check` encuentra cada uno. Escribe el `Dialog` después de la `Sheet`. Tu propio botón de cerrar no pasa por `beforeclose`: pregunta también desde él. Al cerrar la pregunta, el foco regresa a donde estaba; ya no busca el último campo en el que se escribió ni regresa solo de una sección a la pantalla con cambios.
- `Sheet.discardTitle`: se quitó.
  - Antes: el título de esa pregunta, deprecado desde v0.15.0.
  - Después: usa `Dialog`, con tu título.
  - Revisa: `telar-check` encuentra cada uno.
- `Sheet.discardMessage`: se quitó.
  - Antes: el texto de esa pregunta, deprecado desde v0.15.0.
  - Después: usa `Dialog`, con tu texto.
  - Revisa: `telar-check` encuentra cada uno.
- `Sheet.discardLabel`: se quitó.
  - Antes: el botón que descartaba los cambios, deprecado desde v0.15.0.
  - Después: usa `Dialog`, con tu botón en `footer`.
  - Revisa: `telar-check` encuentra cada uno.
- `Sheet.keepLabel`: se quitó.
  - Antes: el botón que seguía editando, deprecado desde v0.15.0.
  - Después: usa `Dialog`, con tu botón en `footer`.
  - Revisa: `telar-check` encuentra cada uno.
- `t-sheet-delete`: se quitó junto con `SheetDelete`.
  - Antes: el lugar del botón de eliminar al final de una hoja, con su razón debajo.
  - Después: la clase no existe; el botón va directo en el contenido y, con su razón, en un `t-btn-reason`.
  - Revisa: quita `t-sheet-delete` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `SheetDelete`: se quitó.
  - Antes: el botón de eliminar al final de una hoja, con su confirmación; deprecado desde v0.15.0.
  - Después: usa `Sheet`, con un `Button` al final de su contenido con `block`, `variant="text"`, `danger` y, si no se puede usar, `disabledReason`; la confirmación es un `Dialog` con un botón `destructive`, que lleva `formaction` si envía el formulario; si tiene que abrir sin JavaScript, un popover con la clase `t-dialog`.
  - Revisa: cambia cada import; `telar-check` los encuentra. El botón queda a 16 de lo de arriba, la separación del contenido de la hoja; antes, a 24. Escribe el `Dialog` después de la `Sheet`: escrito antes, queda debajo.
- `SidePanel.title`: se quitó.
  - Antes: el título de la forma fija, con sus botones, sus acciones, su confirmación, su hoja y su diálogo; deprecado desde v0.15.0.
  - Después: usa `header`, `children` y `footer`, y arma el detalle en las tres zonas. El panel es de la computadora y ya no cambia de forma: por debajo de 1024, usa `Dialog` en una tableta y `Sheet` en un teléfono.
  - Revisa: cambia cada uno; `telar-check` los encuentra. Revisa tu detalle en un teléfono y en una tableta: sin otra pieza ahí, el panel se dibuja igual que en una computadora.
- `SidePanel.time`: se quitó.
  - Antes: el texto junto al título.
  - Después: usa `header`, con el texto bajo tu título.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.optionsLabel`: se quitó.
  - Antes: el nombre del botón de opciones.
  - Después: usa `header`, con tu botón y su `aria-label`.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.viewLabel`: se quitó.
  - Antes: el nombre del botón que pasaba el detalle a un diálogo.
  - Después: usa un `Dialog` con `width` para un detalle ancho.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.panelLabel`: se quitó.
  - Antes: el nombre del botón que regresaba el detalle al panel.
  - Después: usa un `Dialog` con `width` para un detalle ancho.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.closeLabel`: se quitó.
  - Antes: el nombre de la X.
  - Después: usa `header`, con tu botón de cerrar y su `aria-label`.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.status`: se quitó.
  - Antes: el estado, bajo el título.
  - Después: usa `header`, o escríbelo en `children`.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.actions`: se quitó.
  - Antes: los botones al final del panel.
  - Después: usa `footer`, con tus botones en un `t-decide`.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.busy`: se quitó.
  - Antes: apagaba la X y el Escape mientras una acción corría.
  - Después: nada lo reemplaza: al panel solo lo cierra el producto; no lo cierres mientras la acción corre. En la hoja del teléfono, `Sheet.busy` sigue igual.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.view`: se quitó.
  - Antes: elegía entre el panel y el diálogo.
  - Después: usa un `Dialog` con `width` para un detalle ancho.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.viewKey`: se quitó.
  - Antes: el nombre con que se guardaba esa elección.
  - Después: nada lo reemplaza; si ofreces la elección, guárdala en tu producto.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.confirmation`: se quitó.
  - Antes: una pregunta sobre el panel, que en la hoja y en el diálogo tomaba el lugar del detalle.
  - Después: usa un `Dialog` con `role="alertdialog"`, encima del detalle, que sigue abierto.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.onoptions`: se quitó.
  - Antes: lo llamaba el botón de opciones.
  - Después: usa el `onclick` de tu botón.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.onview`: se quitó.
  - Antes: lo llamaba el botón de modo de vista.
  - Después: usa el `onclick` de tu botón.
  - Revisa: cambia cada uno; `telar-check` los encuentra.
- `SidePanel.onclose`: se quitó.
  - Antes: lo llamaba el panel al cerrarse con la X o con Escape.
  - Después: usa el `onclick` de tu botón de cerrar.
  - Revisa: cambia cada uno; `telar-check` los encuentra. `SidePanel` ya no se cierra con Escape: si lo quieres, escúchalo en tu producto.
- `StampCard`: se quitó.
  - Antes: la tarjeta de recompensa sin código, con sus sellos; deprecada desde v0.15.0.
  - Después: ya no existe y nada la reemplaza.
  - Revisa: cambia cada import; `telar-check` los encuentra. Si la usas, copia el componente y sus clases de la v0.15.0 a tu código.
- `TextArea.invalid`: se quitó.
  - Antes: el error y su borde salían de inmediato; deprecado desde v0.15.0.
  - Después: usa `error`, que sale al salir del campo o al enviar su formulario; con `submitted`, de inmediato.
  - Revisa: cambia cada `invalid` de un `TextArea`; `telar-check` los encuentra. Con `error`, `TextArea` dibuja su mensaje; si además le das `label`, quita el `t-field` y el `t-label` de alrededor.
- `Toast.tone.ok`: se quitó del mensaje.
  - Antes: el nombre de antes de `success`, deprecado desde v0.15.0.
  - Después: usa `tone: 'success'`, que se ve igual.
  - Revisa: cambia cada `tone: 'ok'` y el tipo de tus mensajes; `telar-check` los encuentra, menos los que llegan de una variable.
- `Toast.tone.error`: se quitó del mensaje.
  - Antes: el nombre de antes de `danger`, deprecado desde v0.15.0.
  - Después: usa `tone: 'danger'`, que se ve igual.
  - Revisa: cambia cada `tone: 'error'` y el tipo de tus mensajes; `telar-check` los encuentra, menos los que llegan de una variable.
- `Tracker`: se quitó.
  - Antes: un enlace en forma de pastilla con el estado, el código y los pasos de un proceso en curso; deprecado desde v0.15.0.
  - Después: ya no existe; usa `Steps` para decir en qué paso va. Nada reemplaza la pastilla ni la cuenta de varios procesos de `many`.
  - Revisa: cambia cada import; `telar-check` los encuentra. Lo que iba arriba de una `SummaryBar` va en su `above`, que sigue igual, con tu propio marcado de 64 de alto. Si quieres la misma pastilla, copia el componente y sus clases de la v0.15.0 a tu código.
- `WalletButton`: se quitó.
  - Antes: el enlace con el botón oficial de Google Wallet; deprecado desde v0.15.0.
  - Después: ya no existe y nada lo reemplaza.
  - Revisa: cambia cada import; `telar-check` los encuentra. Si lo usas, copia el componente y su clase de la v0.15.0 a tu código.
- `t-actsheet`: se quitó junto con `ActionSheet`.
  - Antes: la superficie de la hoja de acciones.
  - Después: la clase no existe; usa `Sheet`.
  - Revisa: quita `t-actsheet` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `t-cardrow`: se quitó junto con `CardRow`.
  - Antes: la fila de tarjetas que se desliza.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-cardrow` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-cardrow--full`: se quitó junto con `CardRow`.
  - Antes: la fila con una tarjeta a la vez, a todo el ancho.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-cardrow--full` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-cardrow--small`: se quitó junto con `CardRow`.
  - Antes: la fila de tarjetas chicas.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-cardrow--small` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-detail-price`: se quitó.
  - Antes: el precio del detalle de algo que se vende.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-detail-price` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-pubhead`: se quitó junto con `PubHead`.
  - Antes: los dos lados de la cabecera de una página pública.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-pubhead` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia su regla de la v0.15.0 a tu código.
- `t-row--sell`: se quitó.
  - Antes: la fila de algo que se vende, con su foto y su precio.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-row--sell` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-row-b`: se quitó.
  - Antes: el texto de una fila que se vende.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-row-b` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-row-n`: se quitó.
  - Antes: el nombre de una fila que se vende.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-row-n` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-row-tags`: se quitó.
  - Antes: las etiquetas de una fila que se vende.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-row-tags` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-row-price`: se quitó.
  - Antes: el precio de una fila que se vende.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-row-price` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-scanner`: se quitó junto con `Scanner`.
  - Antes: la pantalla de la cámara.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-scanner` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-scanner-top`: se quitó junto con `Scanner`.
  - Antes: los botones de arriba, sobre la cámara.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-scanner-top` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-scanner-mid`: se quitó junto con `Scanner`.
  - Antes: el marco y la indicación, al centro.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-scanner-mid` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-scanner-vf`: se quitó junto con `Scanner`.
  - Antes: las esquinas del marco.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-scanner-vf` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-scanner-hint`: se quitó junto con `Scanner`.
  - Antes: la indicación bajo el marco.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-scanner-hint` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-scanner-bot`: se quitó junto con `Scanner`.
  - Antes: el botón de abajo, sobre la cámara.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-scanner-bot` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-stamp`: se quitó junto con `StampCard`.
  - Antes: un sello.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-stamp` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-stamp--gift`: se quitó junto con `StampCard`.
  - Antes: el último sello, el del regalo.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-stamp--gift` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-stamps`: se quitó junto con `StampCard`.
  - Antes: las cinco columnas de sellos.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-stamps` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-thumb-empty`: se quitó.
  - Antes: el lugar de la foto que falta en una fila que se vende.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-thumb-empty` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.
- `t-tracker`: se quitó junto con `Tracker`.
  - Antes: la pastilla del proceso.
  - Después: la clase no existe; usa `Steps`.
  - Revisa: quita `t-tracker` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `t-tracker-t`: se quitó junto con `Tracker`.
  - Antes: su texto y sus pasos.
  - Después: la clase no existe; usa `Steps`.
  - Revisa: quita `t-tracker-t` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `t-tracker-r`: se quitó junto con `Tracker`.
  - Antes: el renglón del estado y el código.
  - Después: la clase no existe; usa `Steps`.
  - Revisa: quita `t-tracker-r` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra.
- `t-wallet`: se quitó junto con `WalletButton`.
  - Antes: el lugar del botón de Google Wallet.
  - Después: la clase no existe; nada la reemplaza.
  - Revisa: quita `t-wallet` de tu marcado, de tu CSS y de tus pruebas; `telar-check` la encuentra. Si la usas, copia sus reglas de la v0.15.0 a tu código.

### Deprecated

- `Choice.many`: usa `Select` para elegir una entre más de seis opciones; se quita en v0.17.0. No es un prop: es la fila que abre las opciones en una hoja o en un diálogo cuando hay más de seis y solo se elige una. Con `multiple`, o con `fields` en alguna opción, `Choice` no cambia. Mientras tanto funciona igual y avisa una vez en desarrollo.
- `Tooltip.label`: usa `IconButton`; se quita en v0.17.0. `Tooltip` deja de dibujar su propio botón: queda solo como el texto (`text`) de cualquier control que lleve adentro. Mientras tanto funciona igual y avisa una vez en desarrollo.
- `Tooltip.buttonClass`: usa `IconButton`, con `variant`, `danger` y `large` en lugar de las clases; se quita en v0.17.0 junto con `Tooltip.label`. Para un botón con texto, pon tu `Button` dentro de un `Tooltip` con `text`.
- `Upload`: usa `FileUpload`, con `photo`; se quita en v0.17.0. `round` es `shape="round"` y `crop` solo se enciende: `label` ahora es obligatorio y los demás textos ya vienen puestos, o se cambian en `texts`. La imagen, su avance y su error van en `files`, y `onselect` recibe una lista. `href` no pasa a `FileUpload`: si la foto se cambia en otra página, pon tu enlace. Mientras tanto funciona igual y avisa una vez en desarrollo.
- `WideRows`: usa `Table`, que también ordena, elige filas y se acomoda en un teléfono; se quita en v0.17.0. `cols` ya no hace falta, los textos de `cells` van directo en cada fila con sus números como números, `note` va en su columna, `numeric` es `type: 'number'`, `href` y `onopen` reciben la fila. Lo que ibas a poner en `end` no pasa a `Table`. Mientras tanto funciona igual y avisa una vez en desarrollo.
- `--size-button-primary`: usa `--size-control`; se quita en v0.17.0.
- `--size-field`: usa `--size-control`; se quita en v0.17.0.

## v0.15.0

### Added

- El paquete instalado trae este `CHANGELOG.md` y los README de `check`, `styles`, `testing` y `tokens`, los que enlaza su README.
- Telar tiene licencia MIT: el paquete trae su archivo `LICENSE` y `package.json` la declara.
- `Autocomplete`: el campo para elegir una opción entre decenas o cientos. Sugiere las que tienen lo que se escribe, sin fijarse en acentos ni mayúsculas, y lo escrito que no es una opción no se queda. `value` se liga con `bind:value` y sin ninguna elegida es `null`. Con `onsearch`, las opciones llegan de un servidor.
- `t-badge--info` y `t-statehead--info`: el tono de información, en azul, para algo que está pasando ahora.
- `t-crumbs` y `t-crumbs-sep`: la ruta de una página, con sus niveles en una línea separados por «/». Si no cabe, solo se corta la página actual. Sale desde 1024: en un teléfono la cabecera ya trae su flecha para regresar.
- `Breadcrumbs`: en qué parte del producto está una página, con un enlace a cada nivel de arriba. Recibe todos los niveles (`items`) y muestra los últimos cuatro, contando la página actual. `label` es el nombre de la navegación para un lector de pantalla.
- `Button` con `disabled`, y con `disabledReason` si va a todo el ancho (`block`): la razón se lee debajo del botón y un lector de pantalla la oye junto con él.
- `Button` de texto con `danger`: en el color de peligro, como Eliminar al final de una hoja.
- `t-btn-reason`: un botón a todo el ancho con su razón debajo.
- `t-card-body`: el contenido de una tarjeta, entre su cabecera y sus acciones. Va en sans de 16, en el color del texto, con 16 entre un bloque y otro.
- `t-card--open`: una tarjeta que abre su detalle al tocarla en cualquier parte, sin flecha. El enlace va en su título (`t-card-head h4>a`) y cubre toda la tarjeta; el botón de opciones de su cabecera se toca aparte, en 44.
- `Card` con contenido libre (`children`), una línea de detalle bajo el título (`detail`) y un botón de opciones al final de su cabecera (`options`). Cada parte es opcional y siempre va en el mismo orden: cabecera, contenido y acciones.
- `Card` con `href`: toda la tarjeta se toca para abrir su detalle, sin flecha ni texto de acción. Es un solo enlace, con el título como nombre, y su botón de opciones se toca aparte. Con `href` no se dibujan sus `actions`.
- `t-card-sub-sep`: lo que separa el estado del resto en la línea de detalle de una tarjeta.
- `t-check` a medias (`indeterminate`): unas opciones de las que reúne están marcadas y otras no.
- `t-check` con `aria-invalid="true"` y sin marcar, y `t-group is-error`: el borde de una casilla que falta y el de un grupo de opciones con error.
- `t-checkline` con una segunda línea (`small`) y apagada (`is-off`).
- `Checkbox`: una casilla para aceptar una sola cosa, con su nombre (`label`), una segunda línea (`detail`), su ayuda (`help`) y su error (`error`, `submitted`), que se ven y funcionan como en `Field`. Un texto con enlaces va como contenido. `checked` se liga con `bind:checked` y, con `name`, viaja en un formulario, también sin JavaScript.
- `Choice`: elegir de una lista una opción o, con `multiple`, varias, con filas de un grupo que llevan su nombre a la izquierda y, a la derecha, su círculo o su cuadro. El valor es un texto o una lista. `all` agrega una primera fila que marca todas. Una opción con `fields` abre sus campos dentro del grupo, debajo de su línea. Con más de seis opciones, si ninguna lleva campos, es una fila que abre su hoja. Trae su nombre (`label`), su ayuda (`help`) y su error (`error`, `submitted`) como `Field`; cada opción lleva `value`, `label` y, si hace falta, `detail` y `disabled`. `value` se liga con `bind:value` y, con `name`, viaja en un formulario, también sin JavaScript.
- `CodeInput` con `help`, `optional`, `checking` y `success`, que se ven como en `Field`. Su respuesta sale de inmediato.
- `t-code-input is-ok`: las cajas de un código que ya se comprobó.
- `CopyButton`: un botón que copia un texto (`value`) con un toque, también donde el navegador no da el portapapeles. Dice «Copiado» (`copiedLabel`) o «No se copió» (`errorLabel`) durante 2 segundos, y un lector de pantalla lo oye. Con `value` vacío no copia nada. Con `iconOnly` lleva solo su ícono.
- `DatePicker`: el campo para elegir un solo día. En un teléfono abre el calendario del dispositivo; en una tableta o una computadora, el de Telar, encima del contenido y también de la hoja, el panel o el diálogo que lo contiene. Abre debajo de su campo, o arriba si abajo no cabe; si no cabe en ninguno de los dos, queda entero en la misma columna, pegado a la orilla de la ventana. `value` es texto `YYYY-MM-DD`, se liga con `bind:value` y vacío es `null`.
- `DatePicker` con `min`, `max` e `invalidText`: un día fuera de rango no se puede elegir, y si ya venía así se dice como error al salir del campo y detiene el envío de su formulario.
- El calendario de `DatePicker` llega a otro año desde el nombre del mes: 20 años a la vez y luego los 12 meses del que se toca.
- `Dialog` con `id`, `formaction` y `formmethod`: escrito dentro de una hoja, confirmar envía sus campos a esa dirección sin revisarlos, también en una página sin JavaScript. El botón que pregunta lleva `popovertarget` con el mismo `id`.
- `Dialog` con `header`, `children` y `footer`: una superficie con cabecera, contenido y pie libres, para armar una pregunta, una tarea o un detalle. En cada zona se ve solo lo que pone el producto, y la que no se escribe no deja su espacio. Solo se desplaza el contenido. `label` es su nombre para un lector de pantalla y `role="alertdialog"` lo anuncia como alerta.
- `Dialog` con `width`: su ancho en px, sin pasar de la ventana. Sin él mide 432, como siempre.
- `Dialog` con `beforeclose`: avisa antes de que Escape (`escape`) o tocar fuera (`veil`) lo cierre; `false` lo deja abierto.
- `t-help--info` y `t-help--success`: la ayuda de un campo que revisa y la de uno que ya se comprobó. `t-input is-ok` pinta su borde de éxito.
- `t-label-opt`: lo que dice que un campo es opcional, en gris junto a su nombre.
- `Field`: el campo para todo lo que se escribe en una línea, con su nombre (`label`), su ayuda (`help`), si se puede dejar vacío (`optional`) y cuántos caracteres van (`count`). `value` se liga con `bind:value` y vacío es `null`.
- `Field` con `type`: `text`, `email`, `url`, `tel`, `number`, `money`, `percent`, `password` o `search`. Cada uno trae su teclado y lo que va dentro, como el signo de la moneda (`currency`, `showCurrency`). Al inicio lleva un ícono (`icon`) o un prefijo (`prefix`), con el espacio que pide su ancho; al final, una unidad (`suffix`) o un solo botón (`action`).
- `Field` de un número, un monto o un porcentaje: su `value` es un número, no acepta letras ni cambia con la rueda del mouse, y se puede pegar «$1,250». Su formato se pone al salir del campo, nunca mientras se escribe. El formulario recibe el número sin formato.
- `Field` con `decimals`, `min`, `max` e `invalidText`: un número con decimales de más, fuera de rango o que no se puede leer sale como error al salir del campo, con el texto del producto. Nunca se redondea.
- `Field` de un número, un monto o un porcentaje detiene el envío de su formulario mientras no pueda tomar lo escrito: muestra su error, sin la burbuja del navegador, y el foco va al primer campo mal lleno. Con `novalidate` el formulario sale.
- `Field` con `error`, `checking`, `success` y `submitted`: su respuesta ocupa el lugar de la ayuda, con el símbolo y el tono de su estado, y un lector de pantalla la oye. Gana el error, luego lo que revisa y luego el éxito, que se quita al volver a escribir.
- `Field` de búsqueda con un botón que borra lo escrito, y de contraseña con un ojo que la muestra y la oculta. La contraseña vuelve a ocultarse al enviar. `clearLabel`, `showLabel` y `hideLabel` cambian sus nombres.
- `Figures`: unas cuantas cifras con su nombre (`items`), acomodadas por el ancho de su lugar. El valor sale como lo escribe el producto, y `change` dice con palabras cómo cambió; los nombres, los valores y los cambios de un renglón empiezan a la misma altura. `label` dice de qué son a un lector de pantalla.
- `t-figs-change`: cómo cambió una cifra de `t-figs`, con palabras y en gris, bajo su valor.
- `HeadPill` con `children`: tus botones de ícono en la pastilla, en el orden en que los escribes, también un `Menu` o un `Tooltip`, que miden lo mismo que los demás. Qué abre cada uno lo decides tú.
- `Meter`: cuánto hay (`value`) de un total (`max`), con su nombre (`label`) y su valor como se lee (`valueLabel`). Es el dibujo de `t-meter`, sin cambios, y un lector de pantalla lo oye como un medidor. Lleno es un límite: no cambia de color.
- `Notice` con `tone` `success` y `danger`, los mismos nombres de tono que un estado.
- `t-notice--success` y `t-notice--danger`: los tonos de un aviso y de un toast que salió bien o que falló.
- `t-notice--warning` en un toast (`t-toast`): pinta de aviso también su texto.
- `OnThisPage` con `breadcrumbs` y `breadcrumbsLabel`: la barra dice la ruta de la página con un enlace a cada nivel de arriba, desde 1024. En un teléfono la dice como texto, igual que antes.
- `Pagination`: recorre una lista larga por páginas. Recibe la que está abierta (`page`), cuántas hay (`pages`) y la dirección de cada una (`href`): cada número es un enlace, así que se puede compartir y funciona sin JavaScript. Con una sola página no se dibuja, y donde los números no caben, como en un teléfono, quedan las flechas y la cuenta. Todos sus textos los pone el producto.
- `Progress`: algo que avanza hacia un final (`value`, `max`), con su nombre (`label`) y su valor como se lee (`valueLabel`). El tono y el símbolo los pone Telar: azul mientras avanza, verde al terminar y rojo con `error`, que dice qué falló y deja la barra donde iba. Sin `value` no se sabe cuánto falta, y la barra pasa una y otra vez hasta que lo hay.
- `QrCode`: un texto o un enlace (`value`) como un QR que lee cualquier cámara, también con acentos, sobre una placa blanca en los dos modos. `label` es lo que oye un lector de pantalla, `correction` cuánto puede estar rayado sin dejar de leerse y `size` si mide 200 o 160 (`small`). Con un valor vacío, o que no cabe en un QR, no dibuja nada. Solo dibuja el QR: el código escrito y el botón de copiar van aparte.
- `RangeField` con `label`, `help` y `optional`: su nombre, su ayuda y su error salen una sola vez para las dos cajas, y un lector de pantalla oye el nombre de cada una. Si el nombre lo dibuja el producto, va su `id` en `labelledby`.
- `RangeField` con `type` `number`, `money` o `percent`: cada caja es un `Field`, con su signo y su formato, y acepta `min`, `max`, `invalidText`, `decimals`, `currency` y `showCurrency`. También acepta `form`, `required` y `disabled`.
- `RangeField` con `type="date"`: cada caja es un `DatePicker`, con su ícono. En una tableta o una computadora abre el calendario de Telar encima del contenido, bajo su caja; en un teléfono, el del dispositivo, y en uno de 320 va sin ícono para que la fecha quepa. Con `optional`, el botón que vacía una caja sale solo donde el calendario es el de Telar.
- `RangeField` con `type="time"`: cada caja es un `TimePicker`, con su ícono, y acepta `step` y `hourCycle`. En una tableta o una computadora abre el panel de Telar bajo su caja y con su mismo ancho; en un teléfono, el reloj del dispositivo. Un periodo de horas no cruza la medianoche.
- `RangeField` con `type="quantity"`: cada caja es un `Stepper` con forma de campo, con el menos y el más adentro (`decreaseLabel`, `increaseLabel`, `step`). Se apaga el botón que pasaría el inicio del final, o un número de `min` o `max`. También se escribe.
- `t-sheet-sub-sep`: lo que separa el estado del resto en el subtítulo de una hoja de detalle.
- `Sheet` con `header`, `children` y `footer`: una superficie con cabecera, contenido y pie libres, para armar una tarea, una lista de acciones o un detalle. En cada zona se ve solo lo que pone el producto, y la que no se escribe no deja su espacio. Solo se desplaza el contenido, la hoja se arrastra también desde su cabecera y el teclado del teléfono tapa el pie. En una ventana de 440 de alto o menos se abre completa, sin media altura. `label` es su nombre para un lector de pantalla. Sus secciones las aceptan igual.
- `Sheet` con `beforeclose`: avisa antes de que la persona la cierre con Escape (`escape`), tocando fuera (`veil`), arrastrándola (`drag`) o con la X o la flecha de Telar (`close`); `false` la deja abierta con lo escrito.
- `SidePanel` con `header`, `children` y `footer`: un panel con cabecera, contenido y pie libres, para armar un detalle en computadora. En cada zona se ve solo lo que pone el producto, y la que no se escribe no deja su espacio. Solo se desplaza el contenido. `open` lo abre y lo cierra, y es el mismo panel a cualquier ancho: en tableta y teléfono el producto usa `Dialog` o `Sheet`.
- `SidePanel` con `width`: su ancho en px. Sin él mide 400, y 360 en una ventana de menos de 1280, como siempre.
- `Stepper` con `help`, `optional`, `error`, `checking` y `success`, que se ven como en `Field`. Su respuesta sale de inmediato.
- `t-stepper is-error` y `t-stepper is-ok`: el borde de un `Stepper` con error y el de uno que ya se comprobó.
- `Steps`: en qué paso va un proceso, con el nombre, el detalle y el estado de cada paso (`steps`). El producto elige el estado; el símbolo y el color los pone Telar, y el verde solo sale cuando todos están en `done`. Si un paso falla, lleva un aviso o se detiene, solo él lo muestra; los demás conservan su símbolo, en gris. Con `layout` va en vertical, en horizontal o en compacto, que trae su propia línea de texto.
- `Switch`: una línea con su nombre (`label`), una segunda línea (`detail`) y un interruptor que aplica al tocarlo. Si algo salió mal, `error` lo dice de inmediato en esa misma línea. `checked` se liga con `bind:checked` y, con `name`, viaja en un formulario, también sin JavaScript.
- `TabScreen` sin pestañas: `tabs`, `current` y `label` son opcionales. Sin `tabs`, o con la lista vacía, es la misma pantalla sin la barra de abajo; con `tabs` se siguen pasando los tres. Quien lee su tipo con `ComponentProps<typeof TabScreen>` recibe ahora las tres como opcionales: `tabs` y `current` pueden venir `undefined`, y una interfaz ya no puede extender ese tipo.
- `Tabs`: pestañas que cambian el contenido dentro de la misma página, con el dibujo del control segmentado. Cada pestaña de `tabs` lleva su nombre (`label`) y su contenido (`content`), que un lector de pantalla encuentra conectados. `current` se liga con `bind:current` y `onchange` avisa cuando la persona pasa a otra. Con el teclado, las flechas pasan de una a otra. Lo anterior sale y lo nuevo llega desde el lado de su pestaña. Las que no caben se quedan en una línea que se desplaza de lado.
- `TextArea` con `label`, `help`, `optional`, `count`, `error`, `checking`, `success` y `submitted`, que se ven y funcionan como en `Field`.
- `TimePicker`: el campo para elegir una sola hora. En un teléfono abre el reloj del dispositivo; en una tableta o una computadora, dos columnas que se deslizan, encima del contenido, y también se escribe. `hourCycle` elige entre 24 y 12 horas. `value` es texto `HH:MM`, se liga con `bind:value` y vacío es `null`; `min` y `max` son la primera y la última hora, también de un horario que cruza la medianoche, como de `18:00` a `02:00`, y `step`, cada cuántos minutos se puede elegir. El campo dice cuáles van si se escribe otra, y `invalidText` cambia ese texto.
- `Toast` con `tone` `success`, `danger` y `warning`. El de aviso es nuevo: dice que algo salió, pero hay que ponerle cuidado.
- `t-ico--running` en el símbolo «En curso»: su arco gira mientras una pieza espera. Con menos movimiento se queda quieto.
- `t-line-error`: qué salió mal con un interruptor, en su línea (`t-line`), debajo de su descripción. Con `is-on` la línea se estira y el texto aparece; sin él, primero sale el texto y luego se cierra su lugar.
- `t-line-fields`: los campos que abre una opción dentro de su grupo, justo después de su línea (`t-line`) y en un `fieldset`. Se abren y se cierran con el mismo movimiento que los de `t-opens`, sin contorno.
- `telar-check` encuentra también los valores de un prop que se quitan, como `tone="ok"` en un `Notice` y `tone: 'ok'` en el mensaje de un `Toast`, con su archivo y su línea.
- `telar-check` encuentra también `Field`, `Choice`, `Checkbox`, `CodeInput` y `TextArea` con su nombre dentro de un grupo (`t-group`).
- `telar-check` encuentra también un componente que se quita, donde se importa.

### Changed

- Instalar Telar ya no pide una llave.
  - Antes: en CI se cargaba la deploy key de solo lectura, guardada en el secret `TELAR_DEPLOY_KEY`, antes de `npm ci`.
  - Después: `npm install` y `npm ci` lo bajan de npm, sin llave.
  - Revisa: quita de tu workflow el paso que carga la llave (`webfactory/ssh-agent` o `ssh-add`) y borra el secret.
- Todas las piezas con los colores forzados del sistema (`forced-colors`, el contraste alto de Windows).
  - Antes: lo que se dibujaba solo con un fondo o una sombra desaparecía: no se veían un `Switch`, el avance de `Meter`, `Progress` y `Steps`, los colores de `t-swatch` ni la hora elegida en `TimePicker`, ni el marco de `Scanner` antes de la imagen de la cámara; una casilla marcada se veía sin marcar, y no se notaban la opción elegida, el error, la respuesta correcta ni el foco de varios campos y filas.
  - Después: cada pieza conserva su forma con un borde, lo elegido y lo avanzado van con el color de selección del sistema, lo deshabilitado con su gris, un error con el borde más grueso, una respuesta correcta con el borde doble, y un ícono toma el color de su texto. Sin colores forzados nada cambia.
  - Revisa: si tu CSS cambia el fondo de lo elegido en una pieza, mírala con colores forzados: ahí mandan los del sistema.
- Lo que está abierto encima de un diálogo o de una hoja se cierra primero y solo.
  - Antes: con un `Menu` o el panel de un `DatePicker`, un `TimePicker` o un `Autocomplete` abierto, tocar el velo cerraba también la capa. Lo mismo Escape con un `Tooltip` a la vista.
  - Después: el primer toque o el primer Escape cierra solo lo de encima, sin llamar a `beforeclose`, y el siguiente cierra la capa.
  - Revisa: si una prueba tuya cierra la capa con un solo toque o un solo Escape mientras hay algo abierto encima, ahora son dos.
- `attention`: el símbolo de lo que requiere atención es un círculo con «!», en `Badge` y en `Notice` con `warning`.
  - Antes: era un triángulo con «!».
  - Después: es un círculo del tamaño de los demás estados, en el mismo tono de aviso; el error sigue siendo el tache en un círculo.
  - Revisa: si dibujas el triángulo a mano junto a una clase de Telar (`t-notice--warning`, `t-badge--warning`, `t-statehead--warning`), cámbialo por el círculo, que en Material Symbols se llama `error`.
- `running`, `waiting` y `paused`: su símbolo mide lo mismo que el de los demás estados.
  - Antes: su círculo medía 18 de 24, y el de los otros, 20.
  - Después: los ocho miden 20 y se distinguen por lo de adentro.
  - Revisa: nada, si usas `Badge`. Si copiaste el trazo de uno de los tres, cópialo de nuevo.
- `running`: su tono es información, en azul.
  - Antes: era aviso, en naranja, el mismo de `attention`.
  - Después: algo que va bien ya no se confunde con algo que alguien tiene que revisar.
  - Revisa: si pintas a mano algo en curso con `t-badge--warning` o `t-statehead--warning`, pásalo a `--info`.
- Un estado sin relleno (`t-badge--plain`) largo en una fila (`t-row`), una fila de datos (`t-dl-row`) o una línea (`t-line`), al final o en la segunda línea.
  - Antes: se salía de la fila; al final de ella dejaba al nombre sin ancho, y en la segunda línea lo que seguía bajaba empezando con «·».
  - Después: se parte dentro de la fila y el nombre conserva su palabra más larga. En la segunda línea, lo que sigue al estado se queda a un lado de él; en una fila de datos, cuando va en su propio `span`. En la fila fija (`t-row--fixed`), la segunda línea sigue siendo una: el estado largo termina en «…» y lo que sigue se queda a un lado. Un estado que cabía se ve como antes.
  - Revisa: en la segunda línea de una fila, si el estado y lo que sigue no cabían juntos, ahora van lado a lado en lugar de uno debajo del otro.
- `t-btn`: el botón normal es más bajo y angosto, también en el par de decisiones.
  - Antes: medía 56 de alto, con 32 de relleno a cada lado.
  - Después: mide 48 de alto, con 24 a cada lado. La acción al fondo de la pantalla y el hueco que `t-flow-bottom` reserva bajo la principal bajan igual.
  - Revisa: tus alturas propias que contaban con 56, como un margen o un relleno calculado a partir del botón.
- `t-btn--flush`: ya no fija su propia altura.
  - Antes: medía 44 de alto.
  - Después: mide lo que cualquier botón, 48, y con `t-btn--small` la altura del chico.
  - Revisa: los botones alineados con su texto que no llevan `t-btn--small`, que ahora son más altos.
- `t-btn--small`: el botón chico es más bajo y con letra más chica, y se toca en 44.
  - Antes: medía 44 de alto, con 20 de relleno a cada lado, letra de 16 e ícono de 24.
  - Después: mide 40 de alto, con 16 a cada lado, letra de 15 e ícono de 20. Su área de toque sigue en 44.
  - Revisa: tus alturas propias que contaban con 44, y un `::before` tuyo sobre el botón chico, que ahora usa Telar para su área de toque.
- El botón de ícono grande (`t-iconbtn--large`) mide lo mismo que el botón de al lado.
  - Antes: medía 56 por 56.
  - Después: mide 48 por 48.
  - Revisa: lo que hayas acomodado contando 56, como el espacio que reservas bajo un botón de ícono grande.
- `Card` con `fixed` (`t-card--fixed`) muestra completo el menú de sus opciones.
  - Antes: la tarjeta recortaba todo en su borde, así que un menú que no cabía dentro de ella se cortaba, y al llegar con el teclado a una opción cortada la tarjeta se desplazaba por dentro.
  - Después: el menú se ve encima de lo que sigue y el contenido que no cabe se corta donde mismo; en la cabecera, lo que no cabe en su columna se corta ahí, antes del botón de opciones, y no en el borde de la tarjeta. Para eso, todo lo que va bajo la cabecera va dentro de una parte nueva, `t-card-clip`, que `Card` escribe sola; la tarjeta ya no recorta cuando la tiene.
  - Revisa: si escribes la tarjeta de alto fijo a mano, agrega `t-card-clip` alrededor de todo lo que va bajo `t-card-head`; sin ella se ve como antes y su menú se sigue cortando. Si tu CSS o tus pruebas buscan las partes de una `Card` con `fixed` como hijas directas de la tarjeta (`.t-card--fixed>.t-card-foot`), ahora están dentro de `t-card-clip`. Decide `fixed` desde el inicio: si cambia con la tarjeta ya en pantalla (también porque le llega `summary` o `total`), lo que va bajo la cabecera se vuelve a montar y pierde lo escrito y el foco; la cabecera y su menú se quedan como están.
- Un estado con relleno largo al final de la cabecera de una tarjeta (`t-card-head` con `t-badge`).
  - Antes: quedaba encima del título y se salía de la tarjeta.
  - Después: un estado que no cabe se queda en una línea y se corta con «…», y el título conserva su palabra más larga, hasta 128 (en una tarjeta demasiado angosta para eso, lo que deje el estado en 44), así que un título corto puede pasar a dos líneas. Donde el estado y el título ya cabían, se ven como antes.
  - Revisa: que esos estados sean cortos; el texto largo va en la línea de detalle, sin relleno, donde se lee completo.
- La línea de detalle de una tarjeta con estado (`Card`, `t-card-head`) cuando no cabe en una línea.
  - Antes: un estado largo se salía de la tarjeta y lo que seguía bajaba empezando con «·», o quedaba aplastado a un lado, una palabra por renglón.
  - Después: el estado se parte dentro de la tarjeta y lo que sigue baja completo, sin punto. En una línea se ve como antes. El punto lo dibuja el `span.t-card-sub-sep`, que `Card` ya escribe. La tarjeta de resumen (`t-card--overview`, `OverviewCard`) no cambia.
  - Revisa: si escribes la tarjeta a mano, pon un `<span class="t-card-sub-sep"></span>` justo después del estado y quita el «· » del texto que sigue; sin ese cambio, una tarjeta cuyo texto cabía se ve como antes. Si una prueba tuya busca el texto con «·» entre el estado y el resto, ese punto ya no es texto.
- Una palabra más ancha que una tarjeta (`t-card`), en su título, su línea de detalle, su contenido, su ayuda, su resumen o su total.
  - Antes: se salía de la tarjeta, pasaba por debajo del botón de opciones y la página se desplazaba de lado.
  - Después: se parte dentro de la tarjeta, salvo en el título y el resumen de una tarjeta de alto fijo (`fixed`), que siguen en una línea y se cortan con «…». Con las clases a mano, lo que va suelto en la tarjeta fuera de `h4`, `p` y `t-card-body` no se parte. La tarjeta de resumen (`t-card--overview`, `OverviewCard`) no cambia.
  - Revisa: quita la excepción o el CSS propio que tenía el producto para esas palabras.
- `t-card-foot`: sus botones miden lo que el chico sin pedirlo, también los de `t-card-foot-sell`.
  - Antes: medían 56 de alto, con letra de 16.
  - Después: miden 40 de alto, con 16 a cada lado, letra de 15 y 44 de toque. Una etiqueta larga se corta solo a los lados.
  - Revisa: las tarjetas con acciones, que ahora son más bajas.
- La tarjeta sencilla (`t-card`) tiene el mismo margen interior que las demás.
  - Antes: su relleno era de 32.
  - Después: es de 20.
  - Revisa: tarjetas sencillas con algo acomodado contando 32, como un margen negativo que llegue al borde.
- `t-card`: el título de una tarjeta va en sans, también el de `t-card--act`, `t-code--card` y el de algo que se despliega (`t-disc-t`).
  - Antes: iba en serif a 20 con interlineado de 28; el de la tarjeta sencilla, a 24 con 34.
  - Después: va en sans, peso 500, a 16 con interlineado de 24. Las tarjetas y lo que se despliega con título de un renglón quedan más bajos o igual.
  - Revisa: alturas calculadas contando el título anterior, y los `h4` de tus tarjetas sencillas, que venían a 24.
- `t-card`: los párrafos van en sans, también los de `t-statehead`, `t-flow-head`, `t-ident` y el de `t-foot`.
  - Antes: iban en serif a 16; en la tarjeta, con interlineado de 26.
  - Después: van en sans a 16 con interlineado de 24 en todos.
  - Revisa: textos que ocupaban un número justo de renglones, porque en sans pueden partirse distinto, y alturas de tarjeta calculadas contando 26 por renglón.
- `Card`: sin `onopen` ya no recibe el foco del teclado.
  - Antes: se detenía en ella el teclado aunque tocarla no hiciera nada.
  - Después: recibe el foco solo si abre algo.
  - Revisa: nada, salvo una prueba tuya que cuente en cuántos lugares se detiene la tecla Tab.
- `Card`: el alto fijo ya no viene por omisión cuando la tarjeta lleva contenido propio.
  - Antes: `fixed` valía `true` en toda tarjeta, y todas medían 252 de alto.
  - Después: `fixed` vale `true` solo con `summary`, `total` o `totalLabel` y sin contenido; en las demás vale `false` y la tarjeta mide lo que ocupa.
  - Revisa: al pasar tus tarjetas de `summary` y `total` al contenido, escribe `fixed` en las que deban seguir midiendo lo mismo.
- `Card`: la clase `t-card--act` sale solo con las props que se quitan.
  - Antes: toda `Card` llevaba `t-card--act`.
  - Después: la lleva solo con `summary`, `total` o `totalLabel`; las demás llevan `t-card`.
  - Revisa: tus estilos y pruebas que buscan una `Card` por `.t-card--act`.
- El botón de ícono de la cabecera de una tarjeta (`t-card-head`) se toca en 44 y se ve de 40, también dentro de un `Tooltip` o de una caja tuya.
  - Antes: se tocaba en 40, y dentro de un `Tooltip` se veía de 44.
  - Después: se ve de 40 en todos los casos, y su área de toque pasa 2 px por cada lado.
  - Revisa: un `::before` tuyo sobre ese botón, que ahora usa Telar para su área de toque.
- `CodeDisplay`: su QR se lee bien cuando el texto lleva acentos, eñe o emoji.
  - Antes: al escanearlo salía un texto vacío u otro texto.
  - Después: sale el mismo texto que recibió, como en `QrCode`. Un texto solo con letras sin acento da el mismo QR de antes.
  - Revisa: si tu producto imprime por su cuenta el QR de un texto con acentos, ya no es igual al de la pantalla: pásale a tu librería el texto en UTF-8. Con acentos, además, el texto más largo que cabe en un QR es más corto.
- `CodeDisplay`: su botón copia también donde el navegador no da el portapapeles.
  - Antes: en una dirección que no es segura (sin https) o sin permiso, no copiaba y corría `oncopyerror`.
  - Después: copia con la orden antigua del navegador, como `CodeBlock`; `oncopyerror` corre solo si tampoco así se pudo.
  - Revisa: tus pruebas que hacen fallar `navigator.clipboard.writeText` para ver `oncopyerror`; ahora también tiene que fallar `document.execCommand`.
- `CodeInput`, `Stepper` en su variante `field` y `NumberPair`: siempre llevan un `role="status"`, donde sale su respuesta.
  - Antes: no llevaban ninguno.
  - Después: está desde el principio, vacío mientras no hay nada que decir, para que un lector de pantalla oiga la respuesta.
  - Revisa: tus pruebas con `getByRole('status')`, que ahora pueden hallar más de uno.
- `CodeInput` y `Stepper` en su variante `field`, con `name`: sin JavaScript, su formulario envía lo que la persona escribió.
  - Antes: enviaba el valor con el que cargó la página.
  - Después: viaja tal como se escribió, una sola vez. Con JavaScript todo sigue igual, en un campo oculto.
  - Revisa: que tu servidor revise las mayúsculas y los caracteres del código, y el rango del número. Si una prueba tuya lee el HTML del servidor, el nombre va en el campo que se ve.
- `Contents`: cada grupo con nombre se abre y se cierra, bajo el nombre fijo de su sección, y todos se ven de un vistazo.
  - Antes: se plegaba la sección completa; al abrirla se veían todas sus páginas, con el nombre de cada grupo como un título chico, el número de páginas junto al de la sección y los encabezados pegados a la vista al desplazar. Si la página abierta no estaba en ninguna, se abría la primera sección.
  - Después: el nombre de la sección (`t-contents-group`) queda fijo, separado por una línea, y cada grupo es una fila con flecha (`t-contents-head`), a la derecha cerrada y hacia abajo abierta. Solo está abierto el de la página abierta, o ninguno si no está en uno. Ya no hay número de páginas ni encabezados pegados, un nombre largo pasa a dos líneas y la página abierta va en un bloque de esquinas redondas en lugar de una píldora. Una sección cuyos grupos no tienen `label` se sigue plegando ella misma.
  - Revisa: nada, si usas `Contents`; recibe los mismos datos. Si escribes `t-contents` a mano, pon cada sección en un `div` con `role="group"`, su nombre en `t-contents-group` y cada grupo en su propio `t-contents-head` con su `t-contents-level`, y quita el número en `<i>` y las variables `--i` y `--n`.
- `Contents`: la flecha de una sección cuyo nombre es un enlace queda en línea con las demás (`t-contents-head`, `t-contents-fold`).
  - Antes: quedaba más adentro que las otras: 6 junto a la página y 10 en una hoja.
  - Después: su botón queda al borde de la lista y todas las flechas van en línea. En una hoja, las flechas de las secciones sin enlace se mueven 4 a la izquierda.
  - Revisa: nada, salvo que hayas acomodado algo a la altura de esas flechas.
- `Dialog` que pregunta y `t-dialog`, también como popover, en una ventana de 440 de alto o menos, como un teléfono acostado o un zoom de 400 %.
  - Antes: si no cabían, se salían por arriba y por abajo, y sus respuestas podían quedar fuera de la ventana.
  - Después: miden a lo más la ventana menos 24 arriba y abajo, y se desplazan por dentro. Los que caben, y toda ventana más alta, se ven igual.
  - Revisa: si pones algo en `t-dialog` que se dibuja fuera de su caja, en esas ventanas se corta en su borde.
- `t-fieldbtn`, `t-foot` y `t-tile`: llevan la letra de texto de Telar aunque la página no declare ninguna.
  - Antes: salían con la letra de la página o, sin ninguna, con la del navegador, como el nombre y la frase de un pie o la muestra de una ficha.
  - Después: salen en `--font-text`, sin cambiar de tamaño; la muestra de una ficha con `font` propia sigue en la suya.
  - Revisa: si dejabas que un pie o una ficha tomaran otra letra de tu página, declárala encima. Mira también las capturas de tus pruebas donde salían con la del navegador.
- `Field` llama el `oninputcapture` del producto.
  - Antes: la pieza ponía el suyo en lugar del del producto, que nunca se llamaba.
  - Después: corren los dos, primero el de la pieza y luego el del producto, y el campo sigue tomando lo escrito.
  - Revisa: un `oninputcapture` que ya le pasabas a `Field` y no hacía nada; ahora corre. Si llama `event.stopPropagation()`, el campo deja de tomar lo que se escribe.
- Una palabra más ancha que un campo (`t-field`), en su nombre (`t-label`), su ayuda o su error (`t-help`), o en el nombre de un grupo de campos (`t-fieldset`).
  - Antes: se salía del campo, empujaba el botón o el contador que tenía a un lado y la página se desplazaba de lado.
  - Después: se parte dentro del campo, y el botón y el contador se quedan en su lugar.
  - Revisa: quita la excepción o el CSS propio que tenía el producto para esas palabras.
- Las cifras con su nombre (`t-figs`, también en `OverviewCard`) se acomodan por el ancho de su lugar.
  - Antes: iban siempre en tres columnas, y un valor largo, como «$128,450.00», se encimaba con el de al lado.
  - Después: van en una línea mientras caben; la que no cabe baja completa a la línea de abajo. Cuatro van de dos en dos hasta que hay espacio para una línea.
  - Revisa: las tarjetas con valores largos, que ahora pueden tomar más de una línea, y las listas de cuatro o más cifras, que ya no van de tres en tres. Una o dos cifras se reparten todo el ancho, en lugar de dejar vacías las columnas que faltan: la segunda queda más a la derecha.
- `HoldMenu`: Copiar enlace funciona también donde el navegador no da el portapapeles.
  - Antes: en una dirección que no es segura (sin https) o sin permiso, no copiaba y salía `copyFailedLabel`.
  - Después: copia con la orden antigua del navegador, como `CodeBlock`; `copyFailedLabel` sale solo si tampoco así se pudo.
  - Revisa: tus pruebas que hacen fallar `navigator.clipboard.writeText` para ver `copyFailedLabel`; ahora también tiene que fallar `document.execCommand`.
- `Layer`: con el foco en su título, Mayús+Tab ya no se sale de la capa.
  - Antes: en un `Dialog` destructivo de una sola respuesta, que empieza en su título, Mayús+Tab llevaba el foco a la página de atrás.
  - Después: el foco va al último control de la capa.
  - Revisa: nada; el producto no cambia.
- `LazyImage` corre su `onload` y su `onerror` junto con los del producto.
  - Antes: un `onload` o un `onerror` del producto reemplazaba el de la pieza, y la imagen no salía de su estado de carga o no mostraba que falló.
  - Después: corren los dos, primero el de la pieza y luego el del producto.
  - Revisa: un `onerror` que cambiaba `event.currentTarget.src` por una foto de respaldo ya no la muestra, porque la pieza quita la imagen que falló; pon el respaldo cambiando la prop `src`.
- `Menu` y `Tooltip` se ven enteros dentro de algo que se desplaza o que los cortaba, como el contenido de un `SidePanel` o la cabecera de un `Dialog`.
  - Antes: se cortaban en la orilla de esa caja, y a veces la hacían crecer o desplazarse.
  - Después: se dibujan encima de ella, junto a su botón, con `popover="manual"`. Al desplazar siguen a su botón y se cierran cuando deja de verse. Donde ya se veían enteros quedan en el mismo lugar. Un menú más alto que la ventana deja 16 arriba y abajo y se desplaza por dentro, también al girar el teléfono con el menú abierto.
  - Revisa: un `overflow` o un `z-index` que hayas puesto para que un menú o una ayuda no se cortara; ya no hace falta. Una prueba tuya que los busque por su posición dentro de la caja puede cambiar.
- `OnThisPage`: en su lista (`t-toc`), solo la sección actual lleva línea.
  - Antes: cada sección llevaba su tramo de línea, que se veía también junto al fondo de la que se señalaba.
  - Después: las demás no llevan ninguna, y la de la actual se quita mientras se señala o se presiona. El fondo lleva las cuatro esquinas redondas y el texto no se mueve.
  - Revisa: nada, si usas `OnThisPage`. Si tus estilos pintan la línea de `t-toc a`, pinta solo la de `t-toc a[aria-current]`.
- `t-qrtile`: la placa de un QR sigue blanca cuando el teléfono o la computadora usan alto contraste.
  - Antes: con alto contraste oscuro, la placa salía negra bajo un QR también oscuro, y no se veía.
  - Después: se ve igual que sin alto contraste.
  - Revisa: nada.
- `t-qrtile`: la placa de un QR es siempre cuadrada, también junto a algo más alto que ella.
  - Antes: en una fila o una rejilla más alta se estiraba, con una franja blanca bajo el QR.
  - Después: mide 200 × 200, y la chica 160 × 160, en cualquier acomodo.
  - Revisa: si le diste a la placa un alto propio para que no se estirara, quítalo.
- `RangeField` con `type="time"`: la hora que se escribe en una tableta o una computadora llega al producto cuando está lista.
  - Antes: llegaba mientras se escribía, y una hora con segundos, como `09:00:00`, se enviaba con ellos.
  - Después: llega al salir de la caja o con Enter. El formulario envía lo que se está escribiendo, si ya es una hora, y siempre sin segundos: `09:00`.
  - Revisa: lo que en tu producto cambie mientras se escribe la hora, y lo que lea la hora enviada y espere segundos.
- `RangeField` con `type="date"`: una fecha con hora, como `2026-12-14T00:00:00`, se ve vacía y se envía vacía.
  - Antes: se le daba tal cual al `input` del navegador.
  - Después: solo toma `AAAA-MM-DD`; tu variable no cambia hasta que se elige un día.
  - Revisa: si tu fecha viene con hora, dale solo los primeros diez caracteres.
- `RangeField`: el error de un final antes del inicio sale en más momentos.
  - Antes: solo al salir de la segunda caja o con `submitted`, y desde ahí volvía con cada cambio.
  - Después: sale también al salir de la primera si se cambió, con Enter y al enviar el formulario. Una vez corregido, espera a que se salga otra vez.
  - Revisa: tus pruebas que cuentan con que el error no salga al salir del inicio.
- `RangeField`: una variable en `undefined` ligada a `start` o `end` se queda así hasta que se edita su caja.
  - Antes: pasaba a `''` al dibujarse.
  - Después: pasa a tener un valor solo cuando la persona cambia la caja. El formulario envía la caja vacía, como antes.
  - Revisa: si tu código compara con `''`, empieza la variable en `''`.
- `RangeField` sin `label` ni `labelledby` avisa una vez en desarrollo.
  - Antes: no tenía cómo recibir el nombre del periodo y no decía nada.
  - Después: se ve y funciona igual, y el aviso pide el nombre, para que lo oiga un lector de pantalla.
  - Revisa: dale `label` y quita la etiqueta que escribiste alrededor, o deja la tuya y pasa su `id` en `labelledby`.
- Las capas (`Sheet`, `Dialog`, `SidePanel`, `CommandPalette`, `ActionSheet`): la página de atrás ya no se recorre a los lados al abrirlas ni al cerrarlas.
  - Antes: en una computadora con la barra de desplazamiento a la vista, la barra desaparecía, la página se ensanchaba y todo se movía.
  - Después: la página, `t-tabbar-wrap`, `t-sumbar-wrap`, `t-actionbar` y `Toast` se quedan en su lugar. En un teléfono nada cambia.
  - Revisa: si tu producto fija algo a la derecha de la pantalla con `right`, súmale `var(--t-page-bar, 0px)`: mientras hay una capa abierta vale el ancho de la barra. Si ya corregías ese salto por tu cuenta, quítalo.
- `t-sheet-sub`: el subtítulo de una hoja de detalle que no cabe en una línea ya no empieza la segunda con un punto suelto.
  - Antes: el estado quedaba arriba y el resto abajo, empezando con «·».
  - Después: el estado queda solo en su línea y el resto baja completo, sin punto. En una línea se ve como antes. El punto lo dibuja el `span.t-sheet-sub-sep`, que `Sheet` y `SidePanel` ya escriben.
  - Revisa: si escribes la hoja a mano, pon un `<span class="t-sheet-sub-sep"></span>` justo después del estado y quita el «· » del texto que sigue; sin ese cambio se ve como antes. Si una prueba tuya busca el texto con «·» entre el estado y el resto, ese punto ya no es texto.
- `Sheet`: en una sección con check, un botón con su propio `formaction` envía a esa dirección.
  - Antes: la sección detenía ese envío y hacía lo que su check: llamaba a `onsubmit` y regresaba. Un `SheetDelete` con `formaction` guardaba en vez de eliminar.
  - Después: envía los campos de la sección a su dirección, como ya pasaba en la hoja.
  - Revisa: los botones con `formaction` dentro de una sección, que ahora sí salen de la página.
- `SidePanel` y `SideNav`, cuando un panel se cierra y otro se abre en el mismo cambio.
  - Antes: la navegación se abría con un panel a la vista, y después ya no se plegaba con ninguno.
  - Después: sigue plegada mientras haya un panel abierto y vuelve a como estaba al cerrar el último.
  - Revisa: nada.
- El `Stepper` con `variant="field"` (`t-stepper--field`), y las dos cajas de `NumberPair`, tienen forma de campo.
  - Antes: medían 44 de alto, en forma de píldora.
  - Después: miden 52, con las esquinas de un campo y el menos y el más adentro, de 44 cada uno. El stepper suelto y el chico siguen en píldora.
  - Revisa: formularios acomodados contando 44 de alto. `NumberPair` a 320 dentro de una tarjeta corta un número de tres cifras (la caja del número mide 24; medía 32), y en un `t-group` a 320 uno de cuatro.
- `Stepper`: el normal dibuja su nombre (`label`).
  - Antes: solo la variante `field` lo dibujaba; las otras recibían `label` y no lo usaban.
  - Después: el normal lo dibuja arriba, con su ayuda debajo, y con `rangeText` dice el rango en el máximo. En el chico, `label` solo lo oye un lector de pantalla.
  - Revisa: si escribiste la etiqueta alrededor de un `Stepper` normal que recibe `label`, quita la tuya, o el nombre sale dos veces.
- `Stepper`: su error de rango lleva símbolo.
  - Antes: con un número fuera del rango, `rangeText` salía en rojo sin símbolo.
  - Después: lleva el tache en un círculo, como el error de cualquier campo.
  - Revisa: las capturas de tus pruebas con un número fuera del rango.
- `t-sumbar-wrap` en una pantalla (`t-screen`) sin barra de pestañas: el contenido termina arriba de la barra de resumen.
  - Antes: la barra tapaba el final del contenido y lo que tomaba el foco al pie, sin desvanecido detrás.
  - Después: va en la línea de la barra de pestañas (a 24 del fondo, sin sumar la rayita de inicio del iPhone), el cuerpo y el foco dejan su lugar y lleva el desvanecido.
  - Revisa: las pantallas con barra de resumen y sin pestañas; quita el espacio de abajo o el desvanecido que hayas escrito a mano, y `withTabBar`, que ahí ya no la sube.
- `t-sumbar-wrap` con un seguimiento encima (`above` de `SummaryBar`) en una pantalla (`t-screen`), con pestañas y sin ellas: el contenido termina arriba del seguimiento.
  - Antes: la barra y el seguimiento tapaban el final del contenido y lo que tomaba el foco al pie, y el contenido se leía entre los dos.
  - Después: el último elemento se detiene 24 arriba del seguimiento, el foco queda a la vista y el desvanecido sube hasta cubrir los dos.
  - Revisa: quita el espacio de abajo que hayas escrito a mano para el seguimiento. Cualquier cosa que pongas en `above` cuenta como 64 más los 8 que la separan de la barra, mida lo que mida; con algo de otra altura, ajusta tu espacio contando que esos 72 ya están.
- `TextArea` llama el `oninput` del producto.
  - Antes: la pieza ponía el suyo, el que ajusta el alto, en lugar del del producto, que nunca se llamaba.
  - Después: al escribir se llama el del producto, y el alto se sigue ajustando.
  - Revisa: un `oninput` que ya le pasabas a `TextArea` y no hacía nada; ahora corre.
- `Tooltip` llama los manejadores de puntero y de foco del producto.
  - Antes: la pieza ponía los suyos en lugar de los del producto, que nunca se llamaban: `onpointerenter`, `onpointerleave`, `onpointerdown`, `onpointerup`, `onpointercancel`, `onfocus` y `onblur`.
  - Después: corren los dos, primero el de la pieza y luego el del producto, y la ayuda se muestra y se oculta como antes.
  - Revisa: un manejador de esos que ya le pasabas a `Tooltip` y no hacía nada; ahora corre.
- `Upload`: su error lleva el tache en un círculo, el mismo símbolo de lo que falló.
  - Antes: llevaba un triángulo con «!», que es de aviso.
  - Después: el cuadro y su ayuda llevan el tache, en el mismo rojo.
  - Revisa: nada.
- `t-week-head`: la fecha de cada día de `WeekView` va en sans.
  - Antes: iba en serif a 20 con interlineado de 28.
  - Después: va en sans, peso 500, a 18 con interlineado de 26. El día de hoy sigue igual de tamaño, en su círculo.
  - Revisa: nada, si usas `WeekView`.
- El par de decisiones (`t-decide`) con una respuesta más larga que toda la fila, como en un diálogo a 320.
  - Antes: el botón se salía de la fila y del diálogo.
  - Después: mide lo que la fila y su texto pasa a otra línea, centrado. Las respuestas que caben en una línea se ven igual.
  - Revisa: nada, salvo que hayas puesto tu propio `white-space` o `min-width` a esos botones para evitarlo.
- La línea entre dos datos de una lista (`t-dl`) empieza donde empieza el texto.
  - Antes: iba de borde a borde del renglón, 8 antes del texto; en una tarjeta, el texto quedaba 8 adentro del título.
  - Después: en un grupo se recorta 8 a cada lado, y en una tarjeta va de lado a lado del contenido, con los datos alineados al título. Las filas que se tocan no cambian.
  - Revisa: estilos propios que contaban con el `border-top` de esas filas o con los 8 de relleno a los lados dentro de una tarjeta.
- Las listas de datos (`t-dl`) usan la letra de las filas que se tocan.
  - Antes: el nombre y su valor iban a 15 con interlineado de 22.
  - Después: van a 16 con interlineado de 24.
  - Revisa: listas largas o angostas: un nombre o un valor que cabía en un renglón puede tomar dos.
- `t-line` y `t-checkline`: una palabra larga, como una dirección, se parte dentro de su línea.
  - Antes: ensanchaba la página y sacaba el control de la pantalla.
  - Después: sigue en el renglón de abajo, también en la segunda línea, y el control se queda en su lugar. Un texto normal se ve igual.
  - Revisa: si le pusiste `overflow-wrap` por tu cuenta a estas líneas, ya puedes quitarlo.
- La pastilla (`t-pill`) mide lo mismo que el botón chico.
  - Antes: medía 44 de alto, con 20 a cada lado.
  - Después: mide 40 de alto, con 16 a cada lado, y se sigue tocando en 44. La fila que sigue al contenido (`t-pills--follow`) baja de 60 a 56, y las secciones quedan a esa distancia al elegir una pastilla.
  - Revisa: lo que hayas acomodado contando 44 de la pastilla o 60 de la fila, como un `scroll-margin-top` propio; y que dos filas de pastillas pegadas, sin espacio entre ellas, no se encimen al tocarlas; un contenedor propio del producto con scroll horizontal y pastillas dentro (sin `t-pills--scroll`) ahora se mueve 2 px en vertical.
- La fila de una sola línea (`t-row`) mide 52, como un campo o una opción.
  - Antes: medía 72, también sin segunda línea ni foto.
  - Después: mide 52 cuando no tiene `small`, foto ni lugar de foto, precio tachado ni etiquetas, también con un control de hasta 52 de alto a un lado, directo o dentro de un contenedor (un botón, un botón de ícono, un switch, un stepper, una pastilla, un control segmentado o un menú), y en el lugar de lo quitado; uno más alto la hace crecer. El aire de arriba y de abajo lo pone ahora el nombre: el primer `span` de la fila, `t-row-open` o `t-row-b`. Las demás filas siguen igual.
  - Revisa: las listas y pantallas que contaban 72 por fila de una línea, como un alto fijo o un esqueleto de carga dibujado a ese alto; y filas cuyo nombre no va en un `span` (texto suelto o un `div`): si ocupa dos renglones, queda sin el aire de arriba y abajo.
- Una palabra más ancha que una fila (`t-row`) o que una fila de datos (`t-dl-row`), en su nombre o en su segunda línea.
  - Antes: se salía de la fila y la página se desplazaba de lado.
  - Después: se parte dentro de la fila. El nombre y la segunda línea son los `span` sin clase de la fila; el valor de una fila de datos (`.v`) conserva su palabra más larga, hasta 40 % de la fila, y es el nombre el que cede; una palabra del valor que no cabe en su parte se parte dentro de ella. Un nombre corto se queda entero junto a un valor largo.
  - Revisa: quita la excepción o el CSS propio que tenía el producto para esas palabras.
- Un estado con relleno largo en una fila (`t-row`), una fila de datos (`t-dl-row`) o una línea (`t-line`), al final o en la segunda línea.
  - Antes: se salía de la fila y, al final de ella, dejaba al nombre sin ancho y quedaba encima.
  - Después: se queda en una línea y se corta con «…», y el nombre conserva su palabra más larga. En la segunda línea, lo que sigue en su propio `span`, como una fecha, se queda a un lado; el texto escrito sin `span` baja al renglón siguiente. La fila fija (`t-row--fixed`) no cambia su segunda línea. Un estado que cabía se ve como antes.
  - Revisa: que esos estados sean cortos; el texto largo va sin relleno (`t-badge--plain`), donde se lee completo.
- `t-section`: los títulos de sección y de grupo de opciones van en sans, también los de `t-sechead` con `h4`, `t-fieldset` y `t-legal`.
  - Antes: iban en serif a 20 con interlineado de 28.
  - Después: van en sans, peso 500, a 18 con interlineado de 26.
  - Revisa: títulos propios que escribiste en serif junto a ellos, y alturas calculadas contando 28 por renglón.
- El control segmentado (`t-seg`) mide lo mismo que el botón principal.
  - Antes: medía 52 de alto, con segmentos de 44. Lo usan también `OptionGroup` con `kind="segmented"`, `LinkSelector` y las vistas de `WeekView` y `Toolbar`.
  - Después: mide 48 de alto, con segmentos de 40 que se siguen tocando en 44.
  - Revisa: lo que hayas acomodado contando 52 del control. Junto a un buscador, que sigue en 52, el control queda 4 más bajo.
- `--size-button-primary`: el alto del botón principal es 48.
  - Antes: valía 56px.
  - Después: vale 48px.
  - Revisa: lo que en tu producto use la variable para reservar el lugar del botón principal.

### Breaking

- `@deducoder/telar`: es el nombre de Telar, que ahora se instala desde npm.
  - Antes: se instalaba por tag de Git y se importaba como `telar/…`.
  - Después: `npm install @deducoder/telar`, y se importa como `@deducoder/telar/…`: componentes, `telar.css`, `tokens.css`, `testing` y los demás archivos.
  - Revisa: quita `telar` de tu `package.json`, instala `@deducoder/telar` y cambia `telar/` por `@deducoder/telar/` en tus imports. Si prefieres no tocarlos todavía, instala `telar@npm:@deducoder/telar`. `telar-check` lee los dos nombres.
- `Card.title` ya no es obligatoria.
  - Antes: toda tarjeta llevaba título.
  - Después: sin `title` no se dibuja, y una tarjeta puede llevar solo contenido.
  - Revisa: nada si ya la pasas. Si lees su tipo con `ComponentProps<typeof Card>`, ahora es `string | undefined`: donde esperes un `string`, revisa que haya valor.
- `Card.summary` ya no es obligatoria.
  - Antes: toda tarjeta llevaba su línea de resumen.
  - Después: sin `summary` no se dibuja esa línea; el contenido va dentro de `Card`.
  - Revisa: nada si ya la pasas. Si lees su tipo con `ComponentProps<typeof Card>`, ahora es `string | undefined`: donde esperes un `string`, revisa que haya valor.
- `Card.total` ya no es obligatoria.
  - Antes: toda tarjeta llevaba un total.
  - Después: sin `total` ni `totalLabel` no se dibuja el total.
  - Revisa: nada si ya la pasas. Si lees su tipo con `ComponentProps<typeof Card>`, ahora es `string | undefined`: donde esperes un `string`, revisa que haya valor.
- `Card.totalLabel` ya no es obligatoria.
  - Antes: toda tarjeta llevaba un total con su etiqueta.
  - Después: sin `total` ni `totalLabel` no se dibuja el total.
  - Revisa: nada si ya la pasas. Si lees su tipo con `ComponentProps<typeof Card>`, ahora es `string | undefined`: donde esperes un `string`, revisa que haya valor.
- `CodeInput`: su nombre (`label`) se dibuja sobre las cajas.
  - Antes: `label` solo lo oía un lector de pantalla, y el producto escribía la etiqueta en un `t-field`.
  - Después: `CodeInput` dibuja su `t-field` con la etiqueta, la ayuda y la respuesta.
  - Revisa: quita el `t-field`, el `t-label` y la ayuda que escribiste alrededor, o el nombre sale dos veces.
- `CodeInput.error`: acepta también el texto del error.
  - Antes: `boolean`, y el producto escribía el texto debajo.
  - Después: `string | boolean`; con `true` se ve como antes, solo en las cajas.
  - Revisa: pasa el texto en `error` y quita la ayuda que escribías debajo.
- `Fab`: se quitó.
  - Antes: un botón flotante para crear, deprecado desde v0.11.0, que en una prueba se usaba con la ayuda `fab` de `telar/testing`.
  - Después: ya no existe, ni la pieza ni su ayuda `fab`; crear vive en la cabecera de la pestaña, con `actions` de `TabScreen`.
  - Revisa: cambia cada import de `telar/components/Fab.svelte` por crear en la cabecera; `telar-check` los encuentra. En tus pruebas quita `fab` de `telar/testing` y busca el botón de crear por su rol y su nombre.
- `t-fab`: se quitó junto con `Fab`.
  - Antes: el botón flotante.
  - Después: la clase no existe; crear vive en la cabecera de la pestaña, con `actions` de `TabScreen`.
  - Revisa: quita `t-fab` de tu marcado y de tu CSS; `telar-check` la encuentra.
- `t-fab-l`: se quitó junto con `Fab`.
  - Antes: el extremo izquierdo de la forma que se plegaba en el botón flotante.
  - Después: la clase no existe; crear vive en la cabecera de la pestaña, con `actions` de `TabScreen`.
  - Revisa: quita `t-fab-l` de tu marcado y de tu CSS; `telar-check` la encuentra.
- `t-fab-m`: se quitó junto con `Fab`.
  - Antes: la parte de en medio de esa forma.
  - Después: la clase no existe; crear vive en la cabecera de la pestaña, con `actions` de `TabScreen`.
  - Revisa: quita `t-fab-m` de tu marcado y de tu CSS; `telar-check` la encuentra.
- `t-fab-r`: se quitó junto con `Fab`.
  - Antes: el extremo derecho de esa forma.
  - Después: la clase no existe; crear vive en la cabecera de la pestaña, con `actions` de `TabScreen`.
  - Revisa: quita `t-fab-r` de tu marcado y de tu CSS; `telar-check` la encuentra.
- `t-fab-wrap`: se quitó junto con `Fab`.
  - Antes: el lugar fijo, abajo a la derecha, del botón flotante.
  - Después: la clase no existe; crear vive en la cabecera de la pestaña, con `actions` de `TabScreen`.
  - Revisa: quita `t-fab-wrap` de tu marcado y de tu CSS; `telar-check` la encuentra.
- `RangeField.type`: dice qué dato piden las dos cajas.
  - Antes: el `type` de un `input`, que el producto acompañaba con su ícono.
  - Después: `quantity`, `number`, `money`, `percent`, `date` o `time`, y cada caja trae su ícono o su signo, su formato y lo que abre. Los demás tipos siguen hasta la v0.16.0.
  - Revisa: tus pruebas que buscan un `input` por su `type`: en `number` ahora es de texto, y en `date` y `time` lo que se toca en una computadora es lo de Telar.
- `RangeField.start`: es un número en los tipos que piden un número.
  - Antes: siempre un texto.
  - Después: un número en `quantity`, `number`, `money` y `percent`, donde vacío es `null`; un texto en `date` y `time`, donde vacío es `''`.
  - Revisa: con `type="number"`, liga un número. Un texto sigue funcionando hasta la v0.16.0 y vuelve como texto.
- `RangeField.end`: es un número en los tipos que piden un número.
  - Antes: siempre un texto.
  - Después: igual que `start`.
  - Revisa: lo mismo que en `start`.

### Deprecated

- `ActionSheet`: usa `Sheet`; se quita en v0.16.0, con `t-actsheet`. Monta la `Sheet` con tu botón y pon las acciones como filas en su contenido, con Eliminar al final y separada; una acción que no aplica y dice por qué (`off` y `reason`) va como `Button` con `block`, `disabled` y `disabledReason`; donde quieras un menú, como en una ventana ancha, usa `Menu`: tú eliges cuál montas. `HeadPill` con `actions` se ve y funciona igual, y no avisa de `ActionSheet`. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Card.summary`: usa `children`, o sea escríbelo dentro de `Card`; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Card.total`: usa `children`, o sea escríbelo dentro de `Card`, con `t-total` si quieres el mismo dibujo; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Card.totalLabel`: usa `children`, junto con el total; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Card.totalHelp`: usa `children`, junto con el total; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Card.time`: usa `detail`; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Card.end`: usa `options`, o `status` si llevaba una insignia de estado; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `t-card--sell`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card-ph`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card-tag`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card-foot-sell`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card-desc`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card-price`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card--wide`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card-plate`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card--side`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card--side-sm`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card-b`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-cardgrid`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card--anil`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir; los tokens `--tint-*` se quedan. Mientras tanto se ve igual.
- `t-card--teja`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir; los tokens `--tint-*` se quedan. Mientras tanto se ve igual.
- `t-card--encino`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir; los tokens `--tint-*` se quedan. Mientras tanto se ve igual.
- `t-card--compact`: usa `Card`, con el título en su cabecera (`title`) y los campos en su contenido; se quita en v0.16.0. Mientras tanto se ve igual.
- `Card.fixed`: se quita en v0.16.0. Nada la reemplaza: si quieres tarjetas del mismo alto, ponlo en tu código. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `t-card--fixed`: se quita en v0.16.0, con el contorno de acento de la tarjeta abierta (`aria-current`), que solo ella dibuja. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-card-clip`: se quita en v0.16.0 con `t-card--fixed`; solo la usa la tarjeta de alto fijo. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `CardRow`: se quita en v0.16.0, con sus clases `t-cardrow`, `t-cardrow--full`, `t-cardrow--small` (la fila de tarjetas chicas, `small`) y `t-card--feature`. Nada la reemplaza: lleva la fila a tu código antes de subir. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `CodeDisplay`: usa `QrCode` y `CopyButton`; se quita en v0.16.0, con sus clases `t-code`, `t-code--compact`, `t-code-t`, `t-code-v` y `t-code-l`. Mientras tanto se ve igual y avisa una vez en desarrollo. La tarjeta de recompensa (`CodeDisplay` con `title`) no tiene reemplazo: cópiala a tu código antes de subir.
- `Dialog.message`: usa `header`, `children` y `footer`, y arma la pregunta en las tres zonas; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo. Con ella se va toda la forma de pregunta, los nombres que siguen; `telar-check` señala `message`.
- `Dialog.title`: usa `header` para el título que se ve y `label` para su nombre; se quita en v0.16.0.
- `Dialog.confirmLabel`: usa `footer`, con tus botones en un `t-decide`; se quita en v0.16.0.
- `Dialog.cancelLabel`: usa `footer`; se quita en v0.16.0.
- `Dialog.destructive`: usa `footer`, con un `Button` `variant="destructive"`, y `role="alertdialog"`; se quita en v0.16.0.
- `Dialog.onconfirm`: usa el `onclick` de tu botón; se quita en v0.16.0.
- `Dialog.oncancel`: usa el `onclick` de tu botón y `beforeclose` para Escape y tocar fuera; se quita en v0.16.0.
- `Dialog.id`: lo reemplaza un popover con la clase `t-dialog`, solo para una página sin JavaScript; se quita en v0.16.0.
- `Dialog.formaction`: usa un botón con `formaction` y el `form` de tu formulario; sin JavaScript, un popover con la clase `t-dialog`; se quita en v0.16.0.
- `Dialog.formmethod`: usa el `formmethod` de tu botón; se quita en v0.16.0.
- `Dialog.internalQuestion`: no es API pública; se va con la forma de pregunta; se quita en v0.16.0.
- `HeadPill.actions`: usa `children`, o sea escribe tus botones dentro de `HeadPill`, cada uno con `t-iconbtn t-iconbtn--plain` y su `aria-label`; se quita en v0.16.0. Una acción con `href` es un `<a>`; una con `disabled`, un botón con `disabled`; una con `menu`, un `Menu` con esas clases en `triggerClass`, o un botón tuyo que abre una `Sheet`. Antes la hoja del teléfono y el menú desde 1024 los elegía Telar: ahora eliges tú. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `MultiChoice`: usa `Choice` con `multiple`; se quita en v0.16.0. Mientras tanto funciona igual y avisa una vez en desarrollo. En `Choice` el nombre del grupo se ve encima, y `summary`, `count`, `doneLabel` y `closeLabel` son opcionales; `section` ya no existe, porque su hoja siempre es una sección.
- `Notice.tone.ok`: usa `tone.success`, o sea `tone="success"`; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Notice.tone.error`: usa `tone.danger`, o sea `tone="danger"`; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `t-notice--ok`: usa `t-notice--success`; se quita en v0.16.0. Mientras tanto se ve igual.
- `t-notice--error`: usa `t-notice--danger`; se quita en v0.16.0. Mientras tanto se ve igual.
- `OnThisPage.where`: usa `breadcrumbs`, los niveles de la página con su nombre y su enlace, y `breadcrumbsLabel`; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `OneChoice`: usa `Choice`; se quita en v0.16.0. Mientras tanto funciona igual y avisa una vez en desarrollo. En `Choice` el nombre del grupo se ve encima, sin elegir el valor es `null`, y `placeholder`, `doneLabel` y `closeLabel` son opcionales; `section` ya no existe, porque su hoja siempre es una sección.
- `OptionGroup.kind.rows`: usa `Choice` en lugar de `kind="rows"`; se quita en v0.16.0. Mientras tanto funciona igual y avisa una vez en desarrollo. Los otros `kind` se quedan. En `Choice` nada va a la derecha de una opción más que su círculo: lo que decía `trailing` va en `detail`, su segunda línea, y en una opción que no se puede elegir ahí va lo que decía `reason`.
- `OverviewCard`: usa `Card` y `Figures`; se quita en v0.16.0, con su clase `t-card--overview`. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `PasswordField`: usa `Field`, con `type="password"` y su nombre en `label`; se quita en v0.16.0. Quita el `t-field` y el `t-label` que escribiste alrededor. En `Field` un valor vacío es `null`, y `showLabel` y `hideLabel` son opcionales.
- `PubHead`: se quita en v0.16.0, con su clase `t-pubhead`. Nada la reemplaza: cópiala a tu código antes de subir. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `t-qrgrid`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-qrtile`: usa `QrCode` en lugar de escribirla a mano; se quita en v0.16.0. `QrCode` la sigue dibujando y su CSS no cambia.
- `RangeField.type.text`: usa `type.quantity`, `type.number`, `type.money`, `type.percent`, `type.date` o `type.time`, o sea el dato que pides en `type`; se quita en v0.16.0. También se quitan los demás tipos de un `input` y no dar `type`, que `telar-check` no ve. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `RangeField.icon`: se quita en v0.16.0. Cada tipo trae el suyo, así que ya no se dibuja en `number`, `date` ni `time`; quítalo. Avisa una vez en desarrollo.
- Un texto en `start` o `end` de un `RangeField` con `type="number"`: usa un número, o `null` si está vacío; se quita en v0.16.0. Mientras tanto vuelve como texto y avisa una vez en desarrollo.
- `RemovedPlace.shape.card`: se quita en v0.16.0. Nada la reemplaza: el lugar de una tarjeta con foto es de tu código; `row` y `line` se quedan. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `t-removed-over`: se quita en v0.16.0; solo la usa el lugar de una tarjeta. Nada la reemplaza: copia su regla a tu código antes de subir. Mientras tanto se ve igual.
- `Scanner`: se quita en v0.16.0, con sus clases `t-scanner`, `t-scanner-top`, `t-scanner-mid`, `t-scanner-vf`, `t-scanner-hint` y `t-scanner-bot`. Nada la reemplaza: cópiala a tu código antes de subir. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `SecondLanguageList`: usa `Field`; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Sheet.doneLabel`: usa `header`, `children` y `footer`, con tu formulario en el contenido y su botón en la cabecera o en el pie; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo. Con el check se van los seis nombres que siguen.
- `Sheet.doneName`: usa el `aria-label` de tu botón; se quita en v0.16.0.
- `Sheet.doneDisabled`: usa el `disabled` de tu botón; se quita en v0.16.0.
- `Sheet.onsubmit`: usa el `onsubmit` de tu formulario; se quita en v0.16.0.
- `Sheet.formaction`: usa el `action` de tu formulario; se quita en v0.16.0.
- `Sheet.formmethod`: usa el `method` de tu formulario, con `enctype="multipart/form-data"` si lleva una foto; se quita en v0.16.0.
- `Sheet.internalHead`: no es API pública; se va con el check; se quita en v0.16.0.
- `Sheet.headAction`: usa `header`, con tu botón en ella; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Sheet.subtitle`: usa `header`, con tu texto bajo el título; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Sheet.dirty`: usa `beforeclose`, que con `false` deja la hoja abierta, y `Dialog` para preguntar; se quita en v0.16.0. Mientras tanto pregunta igual y avisa una vez en desarrollo.
- `Sheet.discardTitle`: usa `Dialog`; se quita en v0.16.0.
- `Sheet.discardMessage`: usa `Dialog`; se quita en v0.16.0.
- `Sheet.discardLabel`: usa `Dialog`; se quita en v0.16.0.
- `Sheet.keepLabel`: usa `Dialog`; se quita en v0.16.0.
- `Sheet.centered`: usa `Dialog` en tableta y computadora; se quita en v0.16.0. No es un prop: es la forma centrada que toma la hoja desde 1024 de ancho. La hoja es del teléfono, y el producto elige cuál monta. Mientras tanto se ve igual y, en desarrollo, avisa una vez cuando se dibuja así; en producción no avisa. Las hojas que abren `Choice`, `OneChoice`, `MultiChoice`, `Upload` y `OnThisPage` se ven y funcionan igual y no avisan.
- `SheetDelete`: usa `Sheet`, con un `Button` al final de su contenido, y `Dialog`; se quita en v0.16.0, con su clase `t-sheet-delete`. El botón lleva `block`, `variant="text"`, `danger` y `disabledReason`; la confirmación, `destructive` y, si elimina sin JavaScript, `formaction`. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `SidePanel.title`: usa `header`, `children` y `footer`, y arma el detalle en las tres zonas; se quita en v0.16.0. Mientras tanto se ve igual. Con él se va toda la forma fija, los nombres que siguen, y también su hoja y su diálogo: el panel es de la computadora, y en tableta y teléfono el producto usa `Dialog` o `Sheet`. En desarrollo avisa una vez de cada forma que dibuja: el panel nombra las tres zonas; la hoja bajo 1024, `Sheet` para el teléfono y `Dialog` para la tableta; el diálogo centrado, `Dialog`. En producción no avisa. `telar-check` señala `title`.
- `SidePanel.time`: usa `header`; se quita en v0.16.0.
- `SidePanel.optionsLabel`: usa `header`, con tu botón de opciones; se quita en v0.16.0.
- `SidePanel.viewLabel`: usa un `Dialog` con `width` para un detalle ancho; se quita en v0.16.0.
- `SidePanel.panelLabel`: usa un `Dialog` con `width` para un detalle ancho; se quita en v0.16.0.
- `SidePanel.closeLabel`: usa `header`, con tu botón de cerrar; se quita en v0.16.0.
- `SidePanel.status`: usa `header`, o escríbelo en `children`; se quita en v0.16.0.
- `SidePanel.actions`: usa `footer`, con tus botones en un `t-decide`; se quita en v0.16.0.
- `SidePanel.busy`: no cierres el panel mientras tu acción corre: ya solo lo cierra el producto; se quita en v0.16.0.
- `SidePanel.view`: usa un `Dialog` con `width` para un detalle ancho; se quita en v0.16.0.
- `SidePanel.viewKey`: guarda la elección en el producto, si la ofreces; se quita en v0.16.0.
- `SidePanel.confirmation`: usa un `Dialog` con `role="alertdialog"`; se quita en v0.16.0.
- `SidePanel.onoptions`: usa el `onclick` de tu botón; se quita en v0.16.0.
- `SidePanel.onview`: usa el `onclick` de tu botón; se quita en v0.16.0.
- `SidePanel.onclose`: usa el `onclick` de tu botón; se quita en v0.16.0.
- `StampCard`: se quita en v0.16.0, con sus clases `t-code--card`, `t-code-head`, `t-code-logo`, `t-stamps`, `t-stamp` y `t-stamp--gift`. Nada la reemplaza: cópiala a tu código antes de subir. Mientras tanto se ve igual y avisa una vez en desarrollo. También usa `t-code`, que se quita con `CodeDisplay`.
- `TextArea.invalid`: usa `error`; se quita en v0.16.0. `error` sale al salir del campo, al enviar su formulario o con `submitted`; `invalid` sale de inmediato.
- `Toast.tone.ok`: usa `tone.success`, o sea `tone: 'success'` en el mensaje; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Toast.tone.error`: usa `tone.danger`, o sea `tone: 'danger'` en el mensaje; se quita en v0.16.0. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `Tracker`: usa `Steps`; se quita en v0.16.0, con sus clases `t-tracker`, `t-tracker-t` y `t-tracker-r`. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `WalletButton`: se quita en v0.16.0, con su clase `t-wallet`. Nada la reemplaza: cópiala a tu código antes de subir. Mientras tanto se ve igual y avisa una vez en desarrollo.
- `t-detail-price`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-row--sell`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-row-b`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-row-n`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-row-tags`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-row-price`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.
- `t-thumb-empty`: se quita en v0.16.0. Nada la reemplaza: copia sus reglas a tu código antes de subir. Mientras tanto se ve igual.

## v0.14.0

### Added

- `changeTheme`: cambia el modo de un producto dentro de una transición de vista, para que la página de antes se desvanezca sobre la nueva en 90 ms con `--ease-in`, como al cambiar de pestaña, en lugar de un salto, y el ícono del botón que cambia de modo se encoge y se desvanece al irse mientras el nuevo crece en su lugar. Se importa con `Theme`.
- `Sheet` con `doneName`: lo que oye el lector de pantalla en la palomita cuando el verbo de `doneLabel` no dice qué se guarda, como «Guardar platillo». No se ve; sin él la palomita sigue diciendo el verbo, y cada sección dice el suyo.
- `Notice` con `target`: con `_blank`, la acción que lleva a otra página se abre en otra pestaña, sin acceso a la del aviso ni a su dirección, y la del aviso queda como estaba.
- `Notice` con `href` y `onactivate`: el producto se entera de que se usó el enlace, que sigue su camino. Antes, con `href`, `onactivate` no se llamaba.
- `SearchShortcut`: dice las teclas que abren la búsqueda de la barra (`t-search`) con el nombre del sistema de quien la usa, `⌘K` en uno de Apple y `Ctrl K` en cualquier otro, y no dice nada en una pantalla táctil sin ratón ni trackpad, en lugar de un `<kbd>` escrito a mano.

### Changed

- `Sheet`: una hoja muestra hasta tres secciones, una después de otra, y una cuarta no se abre.
  - Antes: se mostraban dos, y una tercera cerraba la segunda y tomaba su lugar, salvo que estuviera escrita dentro de ella; escritas una dentro de otra no había límite.
  - Después: la tercera va después de la segunda, que queda debajo como estaba, y al regresar se vuelve a ella. Una cuarta no se abre, también si está escrita dentro de la tercera: las tres siguen como estaban, su `open` vuelve a `false` y se llama su `onclose`.
  - Revisa: una sección que abrías para que tomara el lugar de la segunda; ahora cierra la segunda en el mismo cambio. Y lo que abre su propia sección dentro de una tercera, como un `Upload` con `crop` o un `MultiChoice` u `OneChoice` con más de seis opciones: pásalo, a lo más, a la segunda.
- `Sheet`: una hoja que se abre a la vez que las secciones escritas dentro de ella, como al cargar la página en su dirección, las deja abiertas.
  - Antes: la página daba un error al cargar y, con el siguiente cambio, la hoja cerraba esas secciones.
  - Después: se ven encima de la hoja, cada una con su flecha, y regresan una por una hasta ella. Cualquier capa escrita dentro de otra y abierta a la vez queda arriba, con el foco.
  - Revisa: un rodeo que hayas puesto para abrir la sección después de la hoja; ya no hace falta.
- `changePage`: el paso de lado de una pestaña tocada que no llegó a cambiar la página se descarta cuando un enlace lleva al mismo destino.
  - Antes: si la navegación del toque no pasaba por `changePage` (cancelada, por ejemplo), un enlace posterior a ese destino entraba de lado.
  - Después: ese enlace funde la página; una pestaña tocada que tarda en cargar sigue entrando de lado.
  - Revisa: nada.

### Breaking

- `.t-opens>.t-line`: la tarjeta que abre campos con un interruptor arriba ya no existe; un interruptor aplica al tocarlo y esa tarjeta espera al check.
  - Antes: un interruptor (`t-line`) dentro de `t-opens` abría los campos de la tarjeta al encenderse y llevaba su propio relleno de 16 a los lados.
  - Después: dentro de `t-opens` el interruptor ya no abre los campos, que quedan cerrados y sin enviarse, ni lleva ese relleno. Va en un grupo (`t-group`) con su línea y, debajo, sus campos sueltos (`t-field`), que el producto muestra mientras está encendido. La tarjeta con una opción o una casilla (`.t-opens>.t-choice`) no cambia.
  - Revisa: cada tarjeta `t-opens` del producto que lleve un interruptor; pásala a un `t-group` con sus campos sueltos debajo.
- `--motion-carousel`: la variable ya no existe y no tiene reemplazo.
  - Antes: `telar/tokens.css` la definía con `800ms` y ninguna pieza de Telar la usaba.
  - Después: no está definida; lo que la lea con `var(--motion-carousel)` se queda sin valor.
  - Revisa: busca `--motion-carousel` en los estilos del producto y, si aparece, escribe ahí el valor `800ms` o usa otra variable.
- `--motion-menu-in`: la variable ya no existe y no tiene reemplazo.
  - Antes: `telar/tokens.css` la definía con `440ms` y ninguna pieza de Telar la usaba.
  - Después: no está definida; lo que la lea con `var(--motion-menu-in)` se queda sin valor.
  - Revisa: busca `--motion-menu-in` en los estilos del producto y, si aparece, escribe ahí el valor `440ms` o usa otra variable.
- `--motion-menu-out`: la variable ya no existe y no tiene reemplazo.
  - Antes: `telar/tokens.css` la definía con `280ms` y ninguna pieza de Telar la usaba.
  - Después: no está definida; lo que la lea con `var(--motion-menu-out)` se queda sin valor.
  - Revisa: busca `--motion-menu-out` en los estilos del producto y, si aparece, escribe ahí el valor `280ms` o usa otra variable.
- `--motion-reveal`: la variable ya no existe y no tiene reemplazo.
  - Antes: `telar/tokens.css` la definía con `480ms` y ninguna pieza de Telar la usaba.
  - Después: no está definida; lo que la lea con `var(--motion-reveal)` se queda sin valor.
  - Revisa: busca `--motion-reveal` en los estilos del producto y, si aparece, escribe ahí el valor `480ms` o usa otra variable.
- `--move-hero`: la variable ya no existe y no tiene reemplazo.
  - Antes: `telar/tokens.css` la definía con `24px` y ninguna pieza de Telar la usaba.
  - Después: no está definida; lo que la lea con `var(--move-hero)` se queda sin valor.
  - Revisa: busca `--move-hero` en los estilos del producto y, si aparece, escribe ahí el valor `24px` o usa otra variable.
- `--move-menu`: la variable ya no existe y no tiene reemplazo.
  - Antes: `telar/tokens.css` la definía con `16px` y ninguna pieza de Telar la usaba.
  - Después: no está definida; lo que la lea con `var(--move-menu)` se queda sin valor.
  - Revisa: busca `--move-menu` en los estilos del producto y, si aparece, escribe ahí el valor `16px` o usa otra variable.
- `OnThisPage.previousLabel`: la propiedad ya no existe y no tiene reemplazo.
  - Antes: se aceptaba y no hacía nada, porque la barra no lleva flechas desde v0.13.0.
  - Después: no está declarada, así que la comprobación de tipos marca el código que la pasa.
  - Revisa: busca `previousLabel` donde el producto usa `OnThisPage` y quítala. La de `WeekView` no cambia.
- `OnThisPage.nextLabel`: la propiedad ya no existe y no tiene reemplazo.
  - Antes: se aceptaba y no hacía nada, porque la barra no lleva flechas desde v0.13.0.
  - Después: no está declarada, así que la comprobación de tipos marca el código que la pasa.
  - Revisa: busca `nextLabel` donde el producto usa `OnThisPage` y quítala. La de `WeekView` no cambia.

### Deprecated

- Nada todavía.

## v0.13.0

### Added

- `OnThisPage` con `progress`, `where` y `title`: cuando el título de la página pasa bajo la barra de arriba, la barra dice las migas de la página antes de la posición («Foundations / Radius · 1 de 3»), con un fundido, y se van cuando el título regresa.
- `Contents`: dibuja la lista de contenido (`t-contents`) desde sus páginas sueltas y sus secciones, con cada página bajo la etiqueta de su familia. Marca la página abierta (`current`) y abre su sección, también cuando el producto cambia de página sin dibujarla de nuevo; hay a lo más una sección abierta. Una sección con `href` tiene su propia página: su nombre lleva a ella y su flecha (`t-contents-fold`, nombrada con `openLabel`) solo la pliega. Sus encabezados siguen a la vista mientras la lista se desplaza, arriba y abajo, y un enlace que toma el foco no queda detrás de ellos. Cada página es un enlace que lleva a su página también sin JavaScript.
- La lista de contenido (`t-contents`): el contenido de un sitio de documentación junto a la página, sin caja y sobre su fondo. Cada sección (`t-contents-head`) va en el sans del texto con su número de páginas y su flecha, y sus páginas cuelgan de una línea guía (`t-contents-level`), bajo la etiqueta de su familia (`t-contents-group`), más chica que una página y con más aire arriba, y entran un paso más que ella. Cada fila mide 36 junto a la página y 44 dentro de una hoja. La página abierta va en una píldora del acento, las demás toman el velo del texto al pasar y al presionar, y un nombre largo de página pasa a dos líneas; el de una sección se corta con «…» en una línea. Es aparte de `t-sidenav`, que sigue siendo la navegación de una app.
- `telar/page-change.js`: `changePage` cambia de pestaña con una transición de vista. La página que se va se desvanece hacia el lado contrario y la nueva llega 24 desde el lado de la pestaña tocada, sin verse nunca encimadas; la barra de abajo se queda quieta y su marca se desliza. Las acciones de la cabecera se quedan en su lugar y toman el ancho de las nuevas con el resorte de la marca: los íconos que se van se encogen, los nuevos crecen y el que está en las dos páginas se desliza a su lugar; si solo una página tiene acciones, se desvanecen o aparecen en su lugar con su tamaño. Con Atrás o un enlace la página solo se funde, y con movimiento reducido hace un fundido corto sin resorte. El producto la llama desde su navegación (`onNavigate` en SvelteKit). Sin transiciones de vista, la página cambia sin animación.
- `HoldMenu`: al mantener con el dedo un enlace que sale de la app (otro sitio, un teléfono o un correo), la pieza se queda presionada y junto a ella se abre el menú de Telar con Abrir, Copiar enlace y Compartir, cada una con su ícono, sin que el teléfono seleccione texto. Copiar enlace lo avisa con un `Toast`, y Compartir solo aparece si el teléfono tiene su hoja de compartir. Un toque fuera solo cierra el menú, sin llegar a lo de abajo, y desplazar la página también lo cierra; un dedo que arrastra sobre el menú no mueve la página de atrás. Un toque corto lleva al enlace y un dedo que se mueve desplaza la página. Los enlaces de la app, los que llevan `data-hold="menu"` y el clic derecho de una computadora no lo abren. Va una sola vez en la raíz de la app.
- `SwipeRemove` (`t-swipe`): una línea de un pedido que se ajusta se desliza a la izquierda y su acción de quitar crece a su lado, del alto de la tarjeta y con sus esquinas: solo el ícono del bote, sin texto, con su nombre para el lector de pantalla. Pasada la acción la tarjeta sigue al dedo con resistencia; al soltarla antes de la mitad de la acción regresa, pasada esa mitad se queda abierta y más allá de la mitad de la tarjeta se quita, con el resorte. Al quitarse, la tarjeta termina de irse y la acción llena la línea con el bote en medio; luego pierde su color y se queda su línea punteada, y solo entonces llama a `onremove`, para que el producto ponga ahí `RemovedPlace` con `shape="line"` y `swiped`. Si el producto no la quita, regresa; con menos movimiento, `onremove` llega al momento. Una sola queda abierta a la vez, un toque fuera la regresa, un dedo que va hacia abajo desplaza la página y el teclado la abre al llegar a la acción. También las líneas que ya no se pueden pedir.
- `RemovedPlace`: `shape="line"` deja el lugar de una línea de un pedido que se ajusta, con cada texto en los renglones que tenía; `swiped` dice que viene de una línea quitada deslizando, que ya dejó su línea punteada: no pierde un relleno ni se hunde, lo quitado entra atenuado y Deshacer con el resorte. Al deshacer, la tarjeta de la línea se enciende de nuevo.
- `t-removed` en una línea de un pedido (`t-li`): el hueco de una línea quitada mide lo mismo que su línea. Deshacer va a la derecha, centrado en su alto, como en una fila; el precio se va, la miniatura queda donde estaba y cada texto se corta a los renglones que tenía en la línea (`--t-lines`).
- `t-li-cards`: las líneas de un pedido que se ajusta van cada una en su propia tarjeta, con su fondo y sus esquinas, a 8 una de otra y sin línea entre ellas; también las que ya no se pueden pedir. Las líneas para leer siguen en un grupo.
- `t-dl-2` y `t-dl-1`: filas de una lista de datos que solo se leen. La de dos líneas lleva el detalle bajo el nombre y un dato breve al final, en el color de texto secundario y con números tabulares; la de una línea deja el nombre completo y corta su valor con puntos suspensivos sin partir la fila. No cambian al tocarlas ni al pasar el puntero.
- `t-fieldset`: un grupo de opciones de un formulario (`fieldset` con su `legend`) lleva su nombre en la letra de títulos, sin el borde ni el relleno del navegador, su ayuda debajo (`t-help`) y sus opciones después; dos grupos seguidos quedan separados como dos secciones.
- `t-read`: una página para leer, como un aviso de privacidad o unos términos, en una columna centrada que no pasa de 640 de ancho, con el margen de las demás páginas en el teléfono y su cabeza, sus secciones y su pie a 24. Las listas de `t-legal` llevan sangría, el tamaño y el alto de línea de sus párrafos y 8 entre puntos.
- La fila que abre su detalle (`t-row--open`) puede hacerlo con un enlace (`a.t-row-open`), que funciona sin scripts y se ve y responde igual que la que abre con un botón. `t-row-cut` marca la parte de la segunda línea que se corta con puntos suspensivos, para que lo que le sigue, como un precio, se vea completo en una sola línea.
- `OneChoice`: elegir una opción de una lista en un formulario que se guarda, la pareja de `MultiChoice` para una sola opción. Sus opciones son filas de un grupo con el nombre a la izquierda y el círculo a la derecha, y toda la fila responde al toque con la misma forma que una fila de varias opciones; con más de seis, una fila con la elegida abre su sección con las mismas filas. Las filas de un grupo (`t-line`) con un círculo (`t-radio`) se ven y responden como las que llevan cuadro.
- `Notice`: el aviso como componente, con su tono, su título y su texto. Su acción es un enlace (`href`) cuando lleva a otra página y un botón (`onactivate`) cuando hace algo ahí mismo, como pedir un permiso; los dos se ven igual (`button.t-notice--action`), y mientras el botón espera (`busy`) o no se puede usar (`disabled`) se ve a la mitad con el cursor de espera y un toque no hace nada.
- `t-btn--flush`: un botón de texto que actúa sobre el bloque de arriba alinea su caja, la que pinta al presionarlo, con su texto, con su área de toque de 44.
- `t-btn--center`: un botón de texto que va solo al final del contenido y actúa sobre toda la pantalla va centrado, en un bloque o en una columna.
- `t-detail-price`: el precio del detalle de un elemento se lee grande, a 24 y con números tabulares; con descuento, el precio anterior va tachado a su lado y la etiqueta del descuento al final.
- `t-li.is-off`: una línea de un pedido que ya no se puede pedir se ve apagada con su stepper deshabilitado y la cantidad que tenía, sin etiqueta, y mide lo mismo que una línea que se puede pedir.
- `t-label-row`: una acción de un campo o de un rango va en la línea de su etiqueta, a la derecha, como una terciaria de 36 cuya caja termina en el borde del campo.
- `RemovedPlace` (`t-removed`): lo que se quita de una lista o de una cuadrícula deja su lugar con su mismo tamaño, forma y estructura: solo cambian el relleno y la línea, que se vuelve punteada, con lo quitado atenuado y Deshacer como terciaria chica. Se vuelve lugar hundiéndose un poco y regresa con el resorte de Telar. Se cierra solo a los 8 s, con el tiempo detenido mientras se toca la lista; al cerrarse, lo que sigue se desliza a su lugar nuevo, también de una columna a otra; con menos movimiento, solo fundidos.

### Changed

- `OnThisPage` con `progress` (`t-tocbar`): la barra solo dice dónde va la página y no abre nada.
  - Antes: el nombre llevaba una flecha y desplegaba la lista bajo la barra (`t-tocbar-list`), y a la derecha iban las flechas de sección anterior y siguiente.
  - Después: dice la sección en pantalla, su posición, el avance y, con `where`, las migas; no es un botón, no abre lista ni hoja y no lleva flechas.
  - Revisa: para elegir una sección, el riel junto a la página o la fila (`compact`) en el teléfono; `previousLabel` y `nextLabel` ya no hacen nada.
- `.telar`: una caja que se desplaza dibuja una barra delgada en los tonos de su tema.
  - Antes: la barra de desplazamiento de un menú, un panel lateral o un bloque de código era la del navegador, gris y en Windows con flechas, igual en claro y en oscuro.
  - Después: toda caja dentro de `.telar` tiene `scrollbar-width: thin` y `scrollbar-color: var(--line-strong) transparent`, sin peso, así que una fila que esconde su barra (`t-pills--scroll`, `t-cardrow`, `t-seg-scroll`) la sigue escondiendo.
  - Revisa: una caja propia que deba conservar la barra del navegador, o una que la esconda sin `scrollbar-width: none`.
- `t-swatch`, `t-spin` y `t-skel`: el color de la marca se hunde como un botón y lo que espera no se repite con menos movimiento.
  - Antes: el color de la marca se hundía a 0.92 al presionarlo; con menos movimiento el `t-spin` seguía latiendo en opacidad, y el giro y el latido tenían sus tiempos escritos a mano (800 ms y 1.6 s).
  - Después: el color de la marca se hunde a `--press-scale` (0.97), como un botón, y con menos movimiento no se hunde; con menos movimiento el `t-spin` queda quieto; el giro toma `--motion-spin` (800 ms) y el latido del esqueleto `--motion-pulse` (1600 ms), tokens nuevos.
  - Revisa: el CSS propio que cuente con el latido del `t-spin` con movimiento reducido.
- `Sortable`: los demás elementos abren espacio al que se arrastra.
  - Antes: una línea de acento (`.drop`) marcaba dónde caería, y al soltar o al moverlo con las flechas todo cambiaba de lugar de golpe.
  - Después: mientras se arrastra, los demás se recorren para abrirle espacio donde caerá (`is-sorting`, `--motion-base`, `--ease-out`); al soltarlo llega a ese espacio con `--spring`, también si se suelta en su mismo lugar. Con el teclado las filas también se deslizan. Con movimiento reducido cambian de lugar sin deslizarse.
  - Revisa: el CSS propio sobre `.t-sort .drop`, que ya no se dibuja.
- `ActionSheet`, `Toast` y `CropFrame`: se sueltan como la hoja.
  - Antes: la hoja de acciones soltada sin cerrarse regresaba con `--ease-out`; el toast arrastrado hacia arriba se encogía con su texto hasta 60 %, al quitarse seguía encogiéndose hasta 40 % con `--ease-out`, y al regresar crecía con el resorte; la foto que se encuadra no pasaba del borde de su círculo.
  - Después: la hoja de acciones regresa con `--spring` en `--motion-slide`. El toast no se encoge, solo se aclara hasta 50 %; al quitarse se va acelerando, con `--ease-in`, y al regresar solo su lugar usa el resorte: su color vuelve con `--ease-out`. La foto que se encuadra se resiste a un cuarto más allá del borde y, al soltarla, se acomoda con `--spring` (`is-settling`). Con movimiento reducido ninguno rebota.
  - Revisa: una prueba propia que espere el encogido del toast (`scale`) o una foto que no pasa del borde mientras se arrastra.
- `Toast`, `RemovedPlace` y `Disclosure`: se transforman sin rebote y sin escalar ni cortar su texto.
  - Antes: el ícono del toast rebotaba con `--spring` y el toast crecía desde 80 %; el lugar de lo quitado se hundía a 0.96, Deshacer entraba con `--spring` (en una tarjeta crecía desde 0.92) y lo que regresaba subía con rebote; el borde de una sección que se pliega cortaba lo que guarda y se cerraba en el mismo tiempo y curva con que se abría. Varios de sus tiempos estaban escritos a mano.
  - Después: el ícono del toast crece a su tamaño sin rebote y nada del toast se escala; al irse solo se va por donde llegó, más rápido. El lugar de lo quitado ya no se hunde, Deshacer entra y se va deslizándose 8, también en una tarjeta, y lo que regresa solo se enciende. Lo que guarda una sección que se pliega llega entero cuando el borde ya pasó, bajando 8, y se cierra en 150 ms con `--ease-in`, desvaneciéndose primero. Todos sus tiempos son tokens de movimiento.
  - Revisa: una prueba propia que espere el rebote, el escalado o los tiempos de antes de estas piezas.
- `Dialog`, `CommandPalette` y `Layer` con `motion="panel"`: lo que llega subiendo se va por el mismo camino.
  - Antes: el diálogo, la paleta de comandos y la hoja de escritorio llegaban subiendo 8 px, pero se iban solo desvaneciéndose, en 200 ms, igual que su velo.
  - Después: se van bajando 8 px mientras se desvanecen, más rápido que al llegar, en 150 ms con `--ease-in`, y su velo sale en el mismo tiempo; con menos movimiento siguen siendo un fundido de 120 ms.
  - Revisa: una prueba propia que espere 200 ms al cerrar un diálogo o la paleta.
- `t-opens`: los campos que abre una opción o un interruptor crecen y se cierran con su espacio.
  - Antes: al abrirse, la tarjeta tomaba su tamaño de una vez y los campos entraban encima con su movimiento; al cerrarse desaparecían de golpe con `display:none`.
  - Después: al abrirse, primero crece su espacio en la tarjeta, empujando lo de abajo, y los campos llegan enteros cuando ya hay lugar; al cerrarse, primero se desvanecen subiendo 8 y después su espacio se cierra más rápido. Con menos movimiento el espacio cambia de una vez y los campos solo aparecen y desaparecen en 120 ms. Es el único tamaño que Telar anima.
  - Revisa: el CSS propio que cuente con el `display:none` de `t-opens-fields` cerrado: ahora queda en la página sin alto y oculto con `visibility:hidden`; y el espacio de abajo de su `fieldset` es el margen de su último hijo.

- `Menu` y `HoldMenu`: todo menú aparece como un diálogo, entero y junto a lo que lo abre.
  - Antes: el menú de un botón crecía desde la esquina de su botón con `clip-path`, y el borde cortaba sus opciones mientras crecía; se plegaba de vuelta en 200 ms con `--ease-fold`. Se pegaba al borde izquierdo de su botón solo si cruzaba el borde de la pantalla. El menú de una pieza que se mantiene aparecía y desaparecía de golpe, empezaba en el borde izquierdo de la pieza y no se recorría con las flechas.
  - Después: los dos llegan enteros desplazándose 8 px desde lo que los abre, en 200 ms con `--ease-out`, con su sombra desde el principio, y se van por el mismo camino en 150 ms con `--ease-in`; con menos movimiento solo aparecen y desaparecen en 120 ms. Los dos se pegan al borde derecho de lo que los abre, y al margen izquierdo de la pantalla (16) cuando desde ahí lo cruzarían; el de un botón solo en medio, con `center`, sigue centrado. El menú de una pieza que se mantiene se recorre con las flechas, Inicio, Fin y la primera letra, como el de un botón.
  - Revisa: el CSS propio sobre el `clip-path` o la transición de `t-menu`, `t-menu-fill` o `t-menu-shadow` ya no aplica; y un botón de menú a menos del ancho del menú más 16 del borde izquierdo ahora lo abre pegado al margen.

- `t-card--sell`: una tarjeta que vende, cuyo nombre es un enlace, se presiona completa.
  - Antes: solo su nombre y su foto llevaban a su elemento, cada uno con su propia área; el resto de la tarjeta no respondía.
  - Después: tocarla en cualquier parte menos en su botón lleva a su elemento, y toda la tarjeta muestra su presionado, como una fila; al mantenerla no selecciona su texto.
  - Revisa: que no haya otro enlace o control dentro de la tarjeta además de su foto y su botón; si lo hay, ponle `position:relative;z-index:1`.

- Mantener presionado un enlace: ningún enlace abre el menú ni la vista previa del navegador, de la app o uno que sale de ella, con forma o de texto.
  - Antes: los controles de la app no abrían el menú, pero sí la fila o tarjeta de un elemento, la fila ancha, los enlaces de texto, y un botón de texto a `tel:`, `mailto:` u otro sitio.
  - Después: todo enlace va sin menú, salvo el que lleva `data-hold="menu"`. En una pantalla táctil ninguno se arrastra, para que Safari no lo levante con su placa; con el ratón una fila, una tarjeta o un enlace de texto se sigue arrastrando a otra pestaña.
  - Revisa: lo que se querría copiar o compartir, ofrécelo con un botón; el enlace que de verdad necesite el menú del navegador lleva `data-hold="menu"`.
- `t-input` de contraseña: los caracteres ocultos se ven como puntos en un iPhone.
  - Antes: Safari del iPhone toma el punto que oculta cada carácter solo de la fuente del campo; con una que no lo trae, como IBM Plex Sans de Google Fonts, se veían cuadros vacíos.
  - Después: mientras el campo tiene texto oculto, se escribe en la fuente del sistema, que trae el punto; el placeholder y la contraseña visible siguen en la del texto.
  - Revisa: nada; si el producto escribe sus campos de contraseña sin `t-input`, dales la misma fuente mientras tienen texto oculto.
- Una sección abierta sin el teclado enfoca su primer control sin anillo, como una capa, y el anillo aparece con la primera tecla.
  - Antes: abierta desde código, por ejemplo desde la dirección de la página, su primera fila o botón mostraba el anillo de foco; y las filas (`t-dl-row`, `a.t-row`, `t-row--open`, `t-line` con casilla) lo mostraban aunque llevaran `data-quiet`, porque su anillo es una sombra y `data-quiet` solo quitaba el contorno.
  - Después: el primer control lleva `data-quiet` mientras no se presione una tecla, y las filas no dibujan su anillo con `data-quiet`.
  - Revisa: una fila o botón del producto con su propio anillo como sombra que deba callarse igual cuando lo enfoca una capa.
- En una pantalla con pestañas, lo que toma el foco al pie del contenido queda arriba de la barra.
  - Antes: con Tab, o cuando el formulario lleva el foco al campo que falló, el navegador lo traía hasta el borde de abajo de la ventana, debajo de la barra de pestañas o de la de resumen.
  - Después: la página deja abajo el lugar de las barras y 32 más para la línea de error (`scroll-padding-bottom` en `html`), con la barra en su altura más baja y en la más alta.
  - Revisa: un `scroll-padding` propio del producto en `html` en una pantalla con pestañas, que ahora pesa más.
- Una tarjeta con foto a la que le falta la foto muestra su nombre en el lugar de la foto, en vez del ícono de imagen.
  - Antes: el lugar de la foto (`t-img--empty`) llevaba el ícono de imagen.
  - Después: lleva el nombre (`t-img-name`, o `name` de `LazyImage`), centrado, en la letra de texto y el color de texto secundario, hasta tres líneas que terminan en puntos suspensivos, sobre el mismo fondo y con el tamaño y el radio de la foto. El resto de la tarjeta queda igual. Las filas con foto chica conservan el ícono.
  - Revisa: las tarjetas con foto (`t-card--photo`) sin foto del producto, que pasan su nombre a `LazyImage` o escriben `t-img-name` en lugar del ícono.
- Lo que se abre desde una sección que se abrió junto con su hoja se queda encima de esa sección.
  - Antes: una `Sheet` con `section` que se abre a la vez que la hoja de abajo, como cuando la página carga en su dirección, se dibuja como una capa propia; lo que se abría desde ella, como el marco de recorte de un `Upload` con `crop`, se mostraba en la hoja de abajo, que se corría fuera de la pantalla, a la izquierda, y su check no se podía tocar mientras la sección seguía a la vista.
  - Después: se abre encima de esa sección, a lo ancho de la pantalla, y al confirmar o cerrar vuelve a ella. Abierta desde una fila de la hoja, la sección sigue mostrándose dentro de ella, con lo que se abre después de ella.
  - Revisa: las páginas que abren una sección sobre una hoja desde su dirección, con una carga de foto que encuadra.
- Tocar el velo de una hoja cierra la hoja completa desde cualquier sección.
  - Antes: con una sección abierta, el velo regresaba un paso, como la flecha y Escape, y salir de una hoja con dos secciones pedía tocarlo tres veces.
  - Después: cierra la hoja con sus secciones, como jalarla hacia abajo: pregunta antes si ella o una sección tienen cambios sin guardar, y no cierra mientras guarda. La flecha y Escape siguen regresando un paso. `beforeclose` de `Layer` recibe de dónde viene el cierre (`veil` o `escape`).
  - Revisa: las hojas con secciones del producto, sobre todo lo que su `onclose` hace al cerrar desde una sección.
- La flecha al final de una fila suelta (`t-row`) mide 20, como la de una fila de un grupo.
  - Antes: medía 24, y sobre un grupo de filas las dos flechas se veían distintas.
  - Después: mide 20 × 20 y queda en la misma columna que las flechas de un grupo.
  - Revisa: un ícono al final de una fila suelta que no sea su flecha, que también pasa a 20.
- El enlace bajo el último campo de `FlowScreen` conserva su lugar cuando los campos van dentro de un `<form>`.
  - Antes: dentro de un formulario el enlace perdía su margen y quedaba pegado al campo, o a 20 de él y a todo el ancho.
  - Después: el formulario es la misma columna del contenido, con 20 entre bloques, y el enlace ocupa solo su texto a 8 del último campo, con o sin formulario.
  - Revisa: un `<form>` dentro del contenido de una pantalla de flujo que el producto haya acomodado con su propio CSS.
- `MultiChoice` muestra sus opciones como filas de un mismo grupo, con el cuadro a la derecha.
  - Antes: cada opción era una caja suelta (`t-choice`) con el cuadro a la izquierda, 52 de alto y 8 entre cajas; la elegida llevaba un anillo del acento.
  - Después: las opciones son filas (`t-line`) de un grupo (`t-group`), de 48 de alto y separadas por una línea, con el nombre a la izquierda y el cuadro a la derecha. La hoja que se abre con más de seis opciones las muestra igual. El `detail` de una opción va en una segunda línea, debajo de su nombre, y ya no a la derecha.
  - Revisa: lo que el producto busque en las opciones de `MultiChoice` por `t-choice` o por `.x`, el largo de cada `detail`, que ahora puede partirse en dos renglones, y el espacio de las pantallas que lo usan.
- El par de decisiones responde con una primaria, o destructiva, y una secundaria.
  - Antes: «Cancelar» de `Dialog`, de la confirmación de `SheetDelete` y de la de `SidePanel` era un botón de texto (`t-btn--text`), y la otra respuesta podía ser una terciaria.
  - Después: esa respuesta es una secundaria (`t-btn--secondary`), con su contorno, lado a lado y apilada. Posponer o saltar no es una respuesta del par: va como botón de texto centrado (`t-btn--center`) debajo de una sola primaria.
  - Revisa: lo que el producto busque en esas confirmaciones por `t-btn--text`, y sus propios pares de decisiones que respondan con un botón de texto.
- `Toast` (`t-toast`) es una píldora compacta del ancho de su texto.
  - Antes: medía 68 de alto y todo el ancho disponible (432 en escritorio), con el fondo tintado del tono y la letra en el color del texto.
  - Después: mide 48 de alto, es del ancho de su ícono y su texto y va centrado, hasta la pantalla menos 16 de cada lado (432 en escritorio). Va sobre la superficie elevada con su línea de 1, sin sombra; el ícono, de 20, y la letra van en el color del tono, con un contraste de 4.5:1 o más en claro y en oscuro.
  - Revisa: lo que el producto alinee con el toast o mida de él.
- Un `Toast` nace de su ícono, se cierra en él al irse solo y se encoge al deslizarlo.
  - Antes: entraba bajando 8 (150) y solo cuando reemplazaba a otro; se iba desvaneciéndose (200), y quitado con el dedo seguía subiendo hasta salir de su caja (260).
  - Después: llega como un círculo de 48 con su ícono, que rebota, y se abre a su ancho (380 en total); se va cerrándose en su ícono y desvaneciéndose (380). Al deslizarlo hacia arriba sube la mitad de lo que sube el dedo y se encoge completo, y al quitarse sigue encogiéndose y se desvanece 8 más arriba de donde se soltó (200). Con movimiento reducido solo aparece y se desvanece (120). Su caja mide lo mismo en todo el movimiento.
  - Revisa: las pruebas del producto que esperen la salida del toast con tiempos fijos.
- El botón de ícono de la cabecera de una tarjeta (`t-card-head`), como los ajustes de `OverviewCard` o el menú de una tarjeta con acciones, queda dentro de la tarjeta.
  - Antes: subía 6 y se corría 10 hacia fuera, y su fondo al presionarlo se salía del contenido de la tarjeta.
  - Después: su caja, la que pinta al presionarlo, empieza arriba y termina a la derecha del contenido; su ícono queda 10 más adentro y 6 más abajo.
  - Revisa: las cabeceras de tarjeta del producto que alineaban algo con ese ícono.
- El botón de ícono al final de una fila de datos (`t-dl-row`), como el que quita lo que se eligió, queda dentro de la fila.
  - Antes: se corría 12 hacia fuera para que su ícono quedara en la columna de las flechas de las filas de enlace, y su fondo al presionarlo se salía de la fila.
  - Después: su caja, la que pinta al presionarlo, termina en el borde del contenido de la fila; su ícono queda 12 más adentro que esas flechas.
  - Revisa: las filas del producto que alineaban algo con ese ícono.
- Los botones de ícono de `PubHead` (`t-pubhead`), el idioma y el historial, quedan dentro de la columna.
  - Antes: se corrían 8 hacia fuera a cada lado para que sus íconos quedaran en la columna, y su fondo al presionarlos se salía.
  - Después: su caja, la que pintan al presionarlos, empieza y termina en el borde de la columna; sus íconos quedan 8 más adentro.
  - Revisa: lo que el producto alinee con esos íconos.
- Las redes del pie de página (`.t-foot .social`) quedan dentro de su columna.
  - Antes: se corrían 10 hacia fuera para que el primer ícono quedara en la columna, y su fondo al presionarlo se salía.
  - Después: la caja del primero, la que pinta al presionarlo, empieza en el borde de la columna; los íconos quedan 10 más adentro.
  - Revisa: lo que el producto alinee con esos íconos.
- El pie ancho (`t-foot--wide`) en un teléfono.
  - Antes: a 390 repartía sus columnas como en escritorio, partía el nombre y la frase casi letra por letra, cortaba el horario y encogía las redes a 24.
  - Después: debajo de 1024 se apila como el pie de una columna; en escritorio no cambia.
  - Revisa: nada, si el pie ancho solo se usaba en escritorio.

### Breaking

- `Toast.undoLabel` y `Toast.onundo`: un toast ya no lleva acción; solo confirma lo que la persona acaba de hacer.
  - Antes: con `undoLabel` y `onundo` mostraba Deshacer como botón de texto y duraba 6 s.
  - Después: no tiene botón y dura 4 s siempre. Lo que se quita de una lista o de una cuadrícula se deshace en su lugar, con `RemovedPlace`; lo que solo cambia se regresa con su mismo control.
  - Revisa: cada toast del producto que pase `undoLabel` u `onundo`; pon `RemovedPlace` donde estaba lo quitado.
- `ToastHelper.action` de `telar/testing`: el toast ya no tiene botón que tocar.
  - Antes: `toast(page).action()` tocaba Deshacer.
  - Después: no existe; `toast(page).gone()` espera a que se vaya solo.
  - Revisa: las pruebas del producto que llamen `action()` de un toast; deshaz desde `RemovedPlace`.

### Deprecated

- `.t-opens>.t-line`: la tarjeta que abre campos con un interruptor arriba sigue funcionando; la reemplaza un grupo (`t-group`) con la línea del interruptor y, debajo, sus campos sueltos (`t-field`); se quita en v0.14.0.
- `--motion-menu-in`: ninguna pieza lo usa y no tiene reemplazo; se quita en v0.14.0.
- `--motion-menu-out`: ninguna pieza lo usa y no tiene reemplazo; se quita en v0.14.0.
- `--move-menu`: ninguna pieza lo usa y no tiene reemplazo; se quita en v0.14.0.
- `--motion-reveal`: ninguna pieza lo usa y no tiene reemplazo; se quita en v0.14.0.
- `--move-hero`: ninguna pieza lo usa y no tiene reemplazo; se quita en v0.14.0.
- `--motion-carousel`: ninguna pieza lo usa y no tiene reemplazo; se quita en v0.14.0.
- `OnThisPage.previousLabel`: la barra ya no lleva flechas y no tiene reemplazo; se quita en v0.14.0.
- `OnThisPage.nextLabel`: la barra ya no lleva flechas y no tiene reemplazo; se quita en v0.14.0.

## v0.12.2

### Added

- Nada todavía.

### Changed

- `Toast` en reposo, en una app instalada en la pantalla de inicio, queda a 40 del área segura y ya no a 16.
  - Antes: en un iPhone, instalado, quedaba a 16 bajo el área segura, dentro de la franja que iOS desenfoca arriba de la página bajo la barra de estado, y su borde de arriba se veía borroso.
  - Después: instalado (`display-mode: standalone`, o `navigator.standalone` en un iPhone, con o sin manifest) queda a 40 y su borde se ve nítido. En el navegador, donde Safari no dibuja esa franja sobre la página, sigue a 16, igual que en escritorio. Se arrastra igual.
  - Revisa: lo que el producto ponga arriba de la pantalla instalada y que contaba con el toast a 16 del área segura.

### Breaking

- Nada todavía.

### Deprecated

- Nada todavía.

## v0.12.1

### Added

- `OverviewCard` acepta `settingsHref`: los ajustes son un enlace a su página, con el mismo aspecto, lugar y nombre que el botón, y abren también sin JavaScript. Con `settingsHref` y `onsettings`, el clic llama a `onsettings` con su evento y el enlace sigue su dirección, salvo que el producto lo cancele (`event.preventDefault()`).
- `Badge` acepta `role` (`'status'` o `'timer'`): una insignia cuyo texto cambia mientras la persona está en la página se anuncia a un lector de pantalla, `status` para un estado que cambia solo y `timer` para una cuenta que corre. Se ve igual que sin él; la compacta sigue siendo una imagen con su nombre.
- `StampCard`: la tarjeta de recompensa donde no hay nada que escanear. Una caja con el título, la línea de avance (`progress`, `paused`) y los sellos (`stamps`), igual que la de `CodeDisplay` con `title`, sin QR, sin código y sin botón de copiar. Sirve para mostrar cómo va una tarjeta, o cómo será antes de tenerla. `CodeDisplay` no cambia: dibuja su tarjeta con la misma pieza.
- `CropFrame`: el marco donde la persona encuadra una imagen que se muestra en un círculo. La mueve arrastrando o con las flechas y la acerca con dos dedos o con sus botones, entre llenar el círculo y cuatro veces ese tamaño, sin dejar un hueco. `crop()` entrega lo de adentro como un archivo cuadrado de hasta 1024, PNG si algo es transparente y JPEG si no; `crop(maxBytes)` lo hace más ligero hasta caber en esos bytes.
- `Upload` acepta `crop` en una foto redonda (`round`): al elegir una imagen se abre una hoja donde la persona la encuadra dentro del círculo, y `onselect` recibe lo de adentro como un archivo cuadrado al confirmar. Cerrar la hoja conserva lo que había. En un formulario viaja el archivo encuadrado; sin JavaScript, la foto entera. `crop` lleva los textos de la hoja. El archivo es JPEG, o PNG si tiene algo transparente, y se hace más ligero hasta caber en `maxBytes`. Dentro de una `Sheet` el marco es una pantalla más de ella.
- `StampCard` acepta `logo` (`{ src, alt }`): el logotipo del negocio arriba del título, centrado, en un círculo de 48 que llena, a 12 del título. Donde es transparente se ve el fondo de la página, así el círculo se lee sobre la tarjeta. `alt` es el nombre del negocio para un lector de pantalla. Sin `logo`, la tarjeta va igual.
- `CodeDisplay` acepta `logo` (`{ src, alt }`) en la tarjeta de recompensa (`title`): el logotipo del negocio arriba del título, en el mismo lugar y tamaño que en `StampCard`.
- `AppShell`: el marco de una pantalla que va en teléfono y en escritorio, escrita una vez. Con menos de 1024 se dibuja como `TabScreen` y desde 1024 como `DesktopShell`, con las mismas medidas; lo elige el CSS, así que el servidor ya manda el marco del ancho y una pantalla ancha no muestra primero el de teléfono. Al cruzar 1024 cambia de marco sin recargar. Lleva los props de los dos: `title`, `back`, `actions`, `children`, `summary`, los de la barra de pestañas, `nav` (la `SideNav`) y `panel`, que solo se dibujan desde 1024.

### Changed

- `Upload` con una foto guardada fuera de un formulario, la que abre su menú o su página (`href`), muestra la cámara en su esquina.
  - Antes: la única señal de que la foto se puede cambiar era el aviso sobre ella, que solo aparece bajo un cursor o con el foco del teclado; en un teléfono se veía como una imagen cualquiera. La cámara solo se dibujaba con `name`.
  - Después: la cámara del formulario va también en esos dos modos, en el cuadro cuadrado, el redondo y el grande: es solo una señal, y tocarla es tocar la foto. El aviso bajo el cursor sigue igual. Mientras sube no hay cámara. Dentro de `Identity` el nombre sigue a 16 de la foto.
  - Revisa: la cámara sobresale de la esquina del cuadro, así que la ayuda de debajo baja lo mismo que en un formulario; quita la señal propia (un lápiz, un texto «Cambiar») que el producto haya puesto junto a la foto.
- Los días de `Days` (`t-days`) van centrados en un contenedor más ancho que la fila.
  - Antes: la fila mide 328 como máximo y, en un contenedor más ancho, lo que sobraba quedaba todo a la derecha: los días se veían pegados a la izquierda.
  - Después: lo que sobra se reparte igual a los dos lados. Cada día conserva su tamaño y su separación; el título y la ayuda siguen a la izquierda. En 328 o menos no cambia nada.
  - Revisa: quita el `justify-content` o el ancho fijo que el producto le haya puesto a `t-days` para centrarla.
- Las cifras de una tarjeta de resumen (`t-figs`, `OverviewCard`) quedan a la misma altura cuando una etiqueta ocupa dos líneas.
  - Antes: cada cifra apilaba su etiqueta y su valor desde arriba, así que el valor de una etiqueta de dos líneas quedaba una línea más abajo que los otros.
  - Después: el valor va al fondo de su columna y los tres quedan sobre la misma línea; las etiquetas siguen empezando arriba. Con etiquetas de una línea no cambia nada.
  - Revisa: quita el alto fijo o el `align-self` que el producto le haya puesto a las cifras, y no acortes una etiqueta solo para que quepa en una línea.
- Lo que sigue al estado en la cabeza de una tarjeta (`t-card-head`, como la regla de `OverviewCard`) se queda en la línea del estado.
  - Antes: el estado y la regla eran dos cajas en una fila que envuelve; una regla que no cabía junto al estado bajaba entera a su propia línea, y esa línea empezaba con el separador «·».
  - Después: la regla empieza siempre junto al estado, a 6, y ocupa ahí las líneas que necesite, alineadas con su primera línea. Con una regla corta no cambia nada.
  - Revisa: quita el `flex` o el `white-space` que el producto le haya puesto a esa línea, y no acortes la regla solo para que quepa.
- `Identity` con `logo` llena su círculo con el logotipo, y una carga redonda (`Upload` con `round`) lo muestra igual dentro o fuera de `Identity`.
  - Antes: con `logo` la imagen cabía completa dentro del círculo, a 16 del borde, y eso solo valía dentro de `Identity`. En una carga redonda suelta la misma imagen llenaba el círculo y, donde era transparente, dejaba ver el degradado de relleno de las imágenes.
  - Después: el logotipo llena el círculo de borde a borde, centrado; una imagen que no es cuadrada se recorta por sus lados. Donde es transparente se ve el fondo de las tarjetas, en `Identity` con `logo` y en toda carga redonda. Una foto sin `logo` no cambia.
  - Revisa: que los logotipos que el producto muestra con `logo` sean cuadrados o aguanten el recorte; uno apaisado ya solo muestra su centro. Quita la regla propia que hacía llenar el círculo o que ponía un fondo detrás de una carga redonda.
- `Sheet` no sigue un arrastre que empieza sobre algo que se mueve por su cuenta.
  - Antes: en un teléfono, un dedo que bajaba sobre cualquier parte del cuerpo de la hoja la arrastraba, también sobre una pieza con `touch-action: none`.
  - Después: si el dedo empieza sobre un elemento con `touch-action: none` dentro del cuerpo, el arrastre es de ese elemento y la hoja se queda donde está. La cabeza y el asa de la hoja siguen arrastrándola.
  - Revisa: una pieza propia que se arrastra dentro de una hoja y que detenía el `touchstart` para que la hoja no se moviera ya no lo necesita si lleva `touch-action: none`.
- `Sheet`: una hoja escrita dentro del contenido de otra es una sección aunque no se pase `section`, y una abierta desde la segunda sección va después de ella.
  - Antes: sin `section` se abría como hoja aparte y cerraba la hoja donde estaba escrita, y con ella a sí misma; con `section`, abierta desde la segunda sección, cerraba la sección que la contenía.
  - Después: se muestra dentro de la hoja abierta, con su flecha de regresar, y esa hoja conserva lo escrito; desde la segunda sección va un paso más adentro y regresa a ella. `section={false}` la abre aparte.
  - Revisa: una `Sheet` escrita dentro de otra `Sheet` sin `section`.
- El cuerpo de una hoja (`t-sheet`, `Sheet`) deja ver completo el contorno de foco de su primera pieza.
  - Antes: el cuerpo empezaba justo donde empieza su primera pieza y recorta lo que sale de él, así que el contorno de foco de esa pieza (un botón, una carga, el marco de `CropFrame`) se cortaba arriba.
  - Después: el cuerpo deja un espacio de 4 antes de su primera pieza y sube 4 con su margen. El contorno se ve entero y nada se mueve: la primera pieza sigue a 16 de la cabeza. Es un espacio y no un relleno, como el de su final: lo que el producto pega arriba del cuerpo (`position: sticky; top: 0`) se queda en su mismo borde.
  - Revisa: quita el margen o el `padding` de arriba que el producto le haya puesto a la primera pieza de una hoja para que su contorno no se cortara.
- `Scanner` muestra la cámara solo cuando ya llena la pantalla.
  - Antes: en un iPhone, la imagen de la cámara se veía unos 0.3 segundos entera, con barras oscuras arriba y abajo, y luego saltaba a llenar la pantalla.
  - Después: mientras la cámara no manda su primer cuadro se ve el fondo del escáner con el marco y los botones; la imagen aparece ya llenando la pantalla, con un fundido corto (sin él con movimiento reducido), en una caja de la forma de la cámara que cubre el escáner, centrada.
  - Revisa: si el producto pone algo propio sobre el video del escáner o le cambia el tamaño, que siga en su lugar con la caja nueva, que puede ser más grande que la pantalla.
- `Toast` se dibuja con una línea de 1 px y ya no con sombra.
  - Antes: en reposo llevaba `--shadow-float` (`0 8px 24px`), que subía 16 px sobre su borde de arriba y llegaba a la barra de estado; en un iPhone, Safari tomaba de ahí su color y lo pintaba como una mancha difusa sobre el toast, con el borde de arriba borroso.
  - Después: lleva una línea de 1 px del color `--line`, en sus tres tonos y en claro y oscuro, y nada sube de su borde. Queda en el mismo lugar y se arrastra igual. `--shadow-float` sigue para la etiqueta de un botón de icono.
  - Revisa: si el producto le puso al toast una sombra propia que sube, quítala; si le puso un borde, que no se sume a la línea.
- `telar/testing`: `opened()`, `shown()` y `open()` esperan a ver la pieza en el mismo lugar en seis cuadros seguidos que dibuja la página.
  - Antes: bastaban dos lecturas seguidas iguales, con 50 ms entre ellas. En una máquina lenta, como un CI, las dos podían caer dentro de un mismo cuadro y la ayuda regresaba antes de que la pieza se asentara: una hoja que crece quedaba a 24.0012 en vez de 24.
  - Después: cuenta solo las lecturas de cuadros distintos, también con el reloj de la página detenido (`page.clock`), y pide seis: así espera también un cambio que la página empieza hasta cinco cuadros después, como el de una hoja que crece cuando llegan sus datos. Cada espera dura unos 250 ms más en una máquina rápida; en una lenta, lo que tarden seis cuadros.
  - Revisa: quita la pausa (`waitForTimeout`) que una prueba del producto haya puesto después de una de estas esperas para que la pieza terminara de asentarse.

### Breaking

- `OverviewCard.onsettings` recibe el evento del clic: su tipo pasa de `() => void` a `(event: MouseEvent) => void`.
  - Antes: `onsettings` no recibía nada.
  - Después: recibe el clic, para que el producto pueda cancelar el enlace de `settingsHref` (`event.preventDefault()`). En el botón recibe el mismo evento.
  - Revisa: nada que cambiar. Una función sin parámetros sigue sirviendo y compila igual; se lista aquí porque el tipo de la prop cambió.

### Deprecated

- Nada todavía.

## v0.12.0

### Added

- La rejilla de QR (`t-qrgrid`): las placas chicas (`t-qrtile--small`) van dos por renglón en un teléfono, a 16 entre ellas y centradas, cada una en un `figure` con su nombre debajo en un `figcaption` (15/22, a 8 de la placa). La que queda sola en el último renglón va al centro. Quita tu rejilla propia de códigos QR.
- La fila fija (`t-row--fixed`): la segunda línea de la fila (`small`) se queda en una sola línea y termina en puntos suspensivos, así todas las filas de una lista miden lo mismo. Vale también en la fila que abre (`t-row--open`). Quita tu regla propia que cortaba el detalle de una fila.
- `HeadPill`: agrupa dos o más acciones de ícono de la cabecera de una página en la pastilla (`t-headpill`), con el nombre accesible del grupo (`label`). Cada acción lleva su nombre (`label`) y su ícono (`icon`); una con `href` es un enlace de verdad, que lleva a su página también sin JavaScript, y una con `onclick` es un botón; una con `menu` abre sus opciones (`ActionSheet`), como el ⋮ de la página, y `onselect` dice cuál se eligió. Quita el marcado a mano de la pastilla.
- `LinkSelector` acepta `replace`: elegir otra página reemplaza el paso del historial en lugar de sumar uno, para las vistas de una misma página, y regresar sale de ella. Cada enlace lleva `data-sveltekit-replacestate` para el router del producto; sin router, el selector usa `location.replace`, y sin JavaScript cada enlace sigue llevando a su página. Quita el selector escrito a mano para no ensuciar el historial.
- La pila (`t-stack`): las filas (`t-row`) y tarjetas (`t-card`) seguidas van dentro de ella una debajo de otra, a 8 entre ellas y al ancho de la columna. No trae margen propio: el cuerpo de la pantalla o la sección la separa como a cualquier bloque. Quita tu clase propia que apilaba filas a 8.
- Una cabecera de sección (`t-sechead`) con `h4` titula al tamaño de una sección (20/28, como `t-section>h4`), con lo de su derecha centrado con el título. Con `h3` sigue en 28/36. Quita tu regla para `.t-sechead h4`.
- `Upload` acepta `emptyAriaLabel`: vacía, la caja se nombra para el lector de pantalla con lo que agrega (Agregar logotipo), con o sin `name`, mientras en pantalla sigue diciendo `emptyLabel` (Agregar).
- Una fila de datos (`t-dl-row`) que no es enlace acepta un botón de ícono (`t-iconbtn`) al final, como el de quitar lo elegido: su ícono va donde la flecha de una fila enlace, la fila no crece ni se marca al pasar sobre ella y un nombre largo pasa a otra línea. Quita el CSS propio que acomodaba ese botón.
- `CodeDisplay` acepta `qrCorrection` (`'L'`, `'M'`, `'Q'` o `'H'`, por omisión `'M'`): el QR de la pantalla es el mismo, módulo por módulo, que el que el producto imprime con esa corrección.
- `TextArea` acepta `invalid`, el error que da el producto: lleva el borde de error de los campos, el mensaje debajo y `aria-invalid`, y un lector de pantalla lee el mensaje como su descripción.
- `Upload` con `href`: con foto, el cuadro es un enlace a la página del producto donde se cambia, como cuando confirma antes de reemplazarla, también sin JavaScript. Se ve igual que el cuadro con menú y dice Editar. Vacío, sigue abriendo el selector de archivos.
- La tarjeta que vende sin foto (`t-card--sell`): su hueco lleva `<span class="ph t-img t-img--empty">` con el ícono de imagen, centrado, del tamaño y el radio de la foto, así la tarjeta no cambia de alto junto a las que sí tienen foto. Vale en la rejilla y en las horizontales.
- El nombre o la foto que llevan a su elemento en lo que vende (`a.t-row-b` en `t-row--sell`; `a.t-card-ph` y `h4>a` en `t-card--sell`): se ven como el texto y la foto de siempre, sin el color ni el subrayado del navegador, y con el anillo de Telar al llegar con el teclado.
- `CodeDisplay` con `qrValue`: el QR lleva ese valor y el código que se ve y se copia sigue siendo `value`, como un código corto cuyo QR también dice de qué negocio es. Sin `qrValue`, el QR lleva `value`, como hasta ahora.
- La placa chica de QR (`t-qrtile--small`): 160 por fuera con 12 adentro, el mismo radio y contorno que la de 200, para una rejilla de varios QR con dos por renglón en un teléfono.
- `TabScreen` con `back` (`{ href, label }`): una página abierta desde otra, como las secciones de un negocio, lleva la flecha atrás sobre su título y conserva la barra de pestañas con su pestaña marcada. Es un enlace: regresa también sin JavaScript.
- `DesktopShell` con `back` (`{ href, label }`): la flecha atrás de una página abierta desde otra, a 12 a la izquierda del título.
- `Upload` con `large` (`t-upload--large`): la foto principal de algo que se vende, como un producto, se carga en un cuadro de 160, en 1:1 como la muestran sus tarjetas, centrado y con su ayuda debajo. Lleva el mismo menú, la misma barra de avance y los mismos errores; la carga redonda se queda en 120.
- `CardRow` con `small` (`t-cardrow--small`): una fila de tarjetas chicas que venden, de 144, de borde a borde de la pantalla y asomando la siguiente, como otros de su sección bajo el detalle de un producto. Cada tarjeta lleva su foto o el ícono de imagen, su nombre y su precio, sin botón de agregar, y lleva a su producto.

### Changed

- `OptionGroup` de muestras (`kind="swatches"`) o de mosaicos (`kind="tiles"`) con `name` se elige también sin JavaScript.
  - Antes: cada opción era un botón y el valor viajaba en un input oculto; sin JavaScript no se podía elegir otra.
  - Después: con `name`, cada muestra o mosaico es un `<label>` con un radio real, como ya hacían las filas y el segmentado: se marca y se envía sin JavaScript, y con JavaScript se ve y se anuncia igual. Sin `name` siguen siendo botones.
  - Revisa: si tu CSS o tus pruebas buscaban `button.t-swatch`, `button.t-tile` o el `input[type="hidden"]` del grupo, ahora son `label.t-swatch`, `label.t-tile` y sus radios.
- `Stepper` de campo (`variant="field"`) con `name` envía el número escrito cuando Enter envía su formulario.
  - Antes: lo escrito se tomaba solo al salir del campo; con Enter el formulario enviaba el valor anterior.
  - Después: Enter toma primero lo escrito y el formulario lo envía. Si el número está fuera de su rango, el formulario no se envía y el campo queda marcado con su error.
  - Revisa: quita el parche propio que leía el campo del stepper antes de enviar.
- El contenido de una hoja (`t-sheet`, `Sheet`) en teléfono se ve hasta el borde de abajo.
  - Antes: lo que se desplaza terminaba 20 antes del borde, sobre una franja vacía del color de la hoja, y el contenido se cortaba ahí.
  - Después: el cuerpo (`.body`) llega al borde y deja un espacio después de su último elemento: 20, o el área del indicador de inicio (`env(safe-area-inset-bottom)`) si es mayor. En escritorio no cambia.
  - Revisa: quita el relleno propio que el producto haya puesto al final del cuerpo de una hoja para librar el indicador de inicio. Lo que el producto pega abajo del cuerpo (`position: sticky; bottom: 0`) ahora llega al borde de la pantalla, 20 más abajo: si lleva botones o texto, dale su propio relleno de abajo.
- `LinkSelector` mide lo mismo con cualquiera de sus páginas elegida.
  - Antes: el nombre de la página elegida va en peso 500 y mide más; con el nombre más largo elegido, un selector que cabía justo se ensanchaba, se deslizaba y cortaba su borde izquierdo, y al elegir otra página volvía a su tamaño.
  - Después: cada enlace lleva su nombre en `data-label` y guarda siempre el lugar de ese nombre en peso 500, así que la barra y sus nombres no se mueven al cambiar de página. El relleno de cada enlace baja de 12 a 8 por lado: tres páginas cuyo nombre más largo mide hasta unos 100 en peso 500 llenan un teléfono de 390 sin deslizarse.
  - Revisa: quien escriba el marcado a mano (`t-seg-scroll > t-seg > a`) pone `data-label` con el mismo texto del enlace; sin él se ve como antes.
- Regresar de una sección de `Sheet` que el producto desmonta al cerrarla se anima como la ida.
  - Antes: con `{#if abierta}<Sheet section … onclose={() => (abierta = false)} />{/if}`, la sección se quedaba quieta lo que dura su salida y la hoja de abajo aparecía de un cuadro al siguiente. Solo se animaba el regreso de una sección que seguía montada y se cerraba con `open`.
  - Después: la sección avisa a la hoja de abajo antes de llamar `onclose`, así que su contenido y su título salen y los de abajo entran, con la flecha, la palomita, Escape o el velo.
  - Revisa: nada que cambiar; quita el retraso propio que el producto haya puesto antes de desmontar la sección para dejar ver la animación.
- Un botón de ícono (`a.t-iconbtn`) o una pastilla (`a.t-pill`) escritos como enlace.
  - Antes: salían subrayados; solo la pastilla que sigue la página (`t-pills--follow`) no lo estaba.
  - Después: no llevan subrayado en reposo, al pasar encima ni con el foco, igual que los escritos con `button`.
  - Revisa: quita tu `a.t-pill{text-decoration:none}` o el de `a.t-iconbtn`.
- El margen del `body` de un documento con `telar` en su `html` o en su `body`.
  - Antes: quedaba el del navegador (8) y cada producto lo quitaba a mano.
  - Después: es 0. La regla no tiene peso, así que el margen que el producto le ponga a su `body` gana.
  - Revisa: quita tu `body{margin:0}`.
- Un salto a una sección que va después de las pastillas que siguen la página (`t-pills--follow`, `OnThisPage` con `pills`).
  - Antes: el título de la sección quedaba tapado por la fila, y cada producto le ponía su `scroll-margin-top`.
  - Después: lo que sigue a la fila, y lo que lleva `id` dentro, tiene `scroll-margin-top` de 60, el alto de la fila; el título queda justo debajo. La regla no tiene peso: el margen que el producto ponga gana.
  - Revisa: quita el `scroll-margin-top` que ponías en tus secciones, salvo que la fila vaya bajo una barra tuya.
- El texto al final de una opción (`t-choice .x`), como la nota de una forma de pago.
  - Antes: no se encogía; si el nombre y ese texto no cabían juntos, el nombre se apretaba y el texto le quedaba encima.
  - Después: el nombre se ve entero y el texto del final se parte en líneas a su derecha, alineado a la derecha. Si caben, se ve como antes.
  - Revisa: quita el CSS propio que acortaba o movía esa nota.
- La línea de derechos del pie (`t-foot .strip>span`).
  - Antes: con un nombre largo de una sola palabra se salía del pie y la página se desplazaba de lado.
  - Después: se parte donde haga falta, como el nombre de la marca, y se queda dentro del pie.
  - Revisa: quita la excepción o el CSS propio que tenía el producto para esa línea.
- Una fila de datos (`t-dl-row`) escrita como `div`, la que no es enlace.
  - Antes: tomaba también la regla de las filas de término y valor, y llevaba dos líneas arriba, la de arriba doblada en sus esquinas.
  - Después: lleva una sola línea recta, como las filas enlace. Las filas de término y valor y las que se reordenan no cambian.
  - Revisa: quita el CSS propio que borraba esa segunda línea.
- La ayuda y el error de un `Upload` centrado (grande, redondo o con `centered`).
  - Antes: en dos o más líneas medía lo que la columna y su texto empezaba en el borde de la columna, no bajo la foto.
  - Después: es un bloque centrado bajo la foto, de 280 como máximo, con su texto alineado a la izquierda y el ícono del error al inicio de la primera línea. En una línea queda centrada como antes.
  - Revisa: si el producto acomodaba la ayuda bajo la foto con CSS propio, quítalo.
- `LinkSelector` (`.t-seg-scroll`) no se encoge en una columna flex, como el cuerpo de una hoja.
  - Antes: directo en el cuerpo de una `Sheet` cuyo contenido no cabía, medía 0 de alto, lo de arriba lo tapaba y sus enlaces no se podían tocar.
  - Después: conserva su alto completo y lo que no cabe se desplaza en la hoja.
  - Revisa: si el producto envolvía el selector en un elemento propio para que no se encogiera, quita la envoltura.
- `Upload` con foto sin `onremove`: su menú solo ofrece elegir otra.
  - Antes: el menú siempre ofrecía Quitar, y sin `onremove` no hacía nada.
  - Después: Quitar sale solo con `onremove`.
  - Revisa: que el producto que deja quitar la foto pase `onremove`; si ocultaba Quitar con un parche, quítalo.
- `Stepper` chico (`variant="small"`) en su mínimo sin `onremove`.
  - Antes: cambiaba el menos por el bote de basura aunque no hubiera nada que quitar, y el bote no hacía nada.
  - Después: el menos se queda con su ícono y se apaga, como en el stepper normal. Con `onremove`, el bote sale como siempre.
  - Revisa: que el producto que quiere el bote pase `onremove`; si lo parchaba ocultando el bote, quita el parche.
- `LinkSelector` (`.t-seg-scroll`): cada enlace lleva 12 de cada lado, no 16.
  - Antes: tres páginas de nombre corto, como Productos, Combos y Promociones, se salían 10 de una columna de 358 y el selector se deslizaba.
  - Después: mientras el nombre más largo quepa en un tercio con 12 de cada lado, las tres partes llenan el ancho, iguales, sin deslizarse. Con nombres que no caben, se sigue deslizando.
  - Revisa: quita el CSS propio que achicaba la letra o el espacio del selector para que cupiera.

### Breaking

- Nada todavía.

### Deprecated

- `.t-opens>.t-line`, la tarjeta que abre campos con un interruptor arriba: un interruptor aplica al tocarlo y esa tarjeta espera al check. La reemplaza un grupo (`t-group`) con la línea del interruptor y, debajo, sus campos sueltos (`t-field`), que el producto muestra mientras está encendido. Sigue funcionando en v0.12.0 y se quita en v0.13.0. La tarjeta con una opción o una casilla (`.t-opens>.t-choice`) no cambia.

## v0.11.0

### Added

- Un guardado de `Sheet` que el servidor rechaza: cuando `busy` vuelve a `false` y, un cuadro después, un campo lleva `aria-invalid="true"` o `t-input is-error`, la hoja o la sección se queda abierta, ese campo toma el foco y el check responde otra vez. Al abrir con un campo así, como la página que devuelve un envío sin JavaScript, la hoja le da el foco. `Upload` en un formulario marca su campo con `aria-invalid` cuando el producto le pasa `error`; un archivo que rechaza él mismo no viaja y no lo marca.
- El desvanecido bajo las barras de abajo (`t-screen-body`): lo que pasa bajo la barra de pestañas, la de resumen sobre ellas o la acción al pie se difumina y se desvanece hacia el fondo de la página mientras se desplaza, desde 56 arriba de la barra más alta hasta el borde, en el color de la página. Al final de la lista, o si el contenido no llega a la barra, se apaga. Solo CSS; un navegador sin líneas de tiempo de vista no lo dibuja.
- La acción al pie (`t-actionbar`): la única primaria de una pantalla, fija al pie como primaria de bloque centrada hasta 432 con su sombra, a 24 del fondo o del área segura, en la línea de la barra de pestañas; la pantalla (`t-screen`) deja el último elemento 24 arriba de ella. Quieta (`is-quiet`) se ve a la mitad y sin sombra, pero responde.
- `BottomAction`: la acción al pie como componente. Recibe `label` e `icon`, actúa con `onclick` o lleva a su destino con `href`, también sin JavaScript, y tiene `quiet`, `busy` con `busyLabel` (el indicador aparece pasados 300 ms) y `disabled`.
- `Upload` con `name` como campo de un formulario: la foto elegida viaja con él, también sin JavaScript; con JavaScript, un archivo rechazado no viaja y la foto que se ve se queda. Sin JavaScript solo filtra `accept`. Va centrado con su `label` arriba y su ayuda abajo. Con foto no hay menú: tocar el cuadro elige otra y una cámara sobre el contorno de su esquina, a 45°, lo dice (`t-upload-cam`), en el cuadro cuadrado y en el redondo. Con `disabled` va a la mitad, no abre el selector y `disabledReason` dice por qué. En un formulario la foto se reemplaza, no se quita.
- `SecondLanguageList`: los nombres de una `EditableList` en un segundo idioma. Un campo por fila de la lista principal, en su orden, con el nombre principal de ejemplo; sigue a la principal cuando agrega, quita o mueve una fila y lo escrito se queda con su fila (`values`, por `id`). Sin agregar, quitar ni mover. Con `errors` y `errorLine`, una fila con error dice cuál y por qué; con `name`, los nombres viajan con su formulario, también sin JavaScript.
- `RangeField` con `invalid`: el producto marca el rango como inválido por una razón que solo él sabe, como dos turnos que se enciman; los dos campos quedan en rojo y su mensaje va en una línea debajo, también sobre el de un rango invertido. Al quitarlo, los campos vuelven a la normalidad.
- `RangeField` con `startName` y `endName`: el inicio y el final viajan con sus nombres en el formulario que lo contiene, también sin JavaScript.
- `EditableList` con `errorLine`: la línea bajo una fila con error dice cuál fila y por qué, a partir de su posición y del texto de su error («Fila 2: el monto no es un número»).
- `EditableList` con `headers`: encabezados de columna sobre las filas, con `nameLabel` y `amountLabel`; cada uno empieza donde empieza su campo y el del monto termina donde termina el suyo (`t-rep-head`).
- `EditableList` con `names`: el nombre y el monto de cada fila viajan con su formulario, también sin JavaScript, una vez por fila y en el orden de las filas.
- `OptionGroup` segmentado con `name` como campo de un formulario: cada segmento es un `label` con un radio real, así el formulario manda la opción elegida también sin JavaScript. La marca se desliza hasta la elegida y, sin JavaScript, cambia sin deslizarse; las flechas cambian la elegida con el anillo de foco de Telar.
- `OptionGroup` con `reason` en cada opción de `rows`: una opción con `disabled` dice por qué no se puede elegir, a la derecha, en lugar de su `trailing`.
- La tarjeta que abre campos (`t-opens`, `t-opens-fields`): una opción (`t-choice`) o un interruptor (`t-line`) en su propia tarjeta, con los campos que abre dentro, debajo de su línea, en un `fieldset`. La opción elegida crece con un solo borde del acento, el de la tarjeta; la tarjeta toma su tamaño de una vez y los campos entran con el movimiento de Telar (opacidad y desplazamiento), sin animación con movimiento reducido; al cerrarse se van de inmediato. Con `hold.js`, los campos cerrados no se envían.
- El botón de agregar (`t-add`): «Agregar…» como terciaria chica con el «+», centrada debajo de una lista o de un grupo que crece; una etiqueta larga baja de línea y sigue centrada.
- `AddButton`: el botón de agregar como componente. Recibe `label`, agrega con `onclick` o lleva a agregar con `href`, también sin JavaScript, y no agrega con `disabled`.
- `FlowScreen` con `notice`: el aviso del producto va en la cabecera, 8 debajo del título, o 8 debajo de la frase si la hay, y los campos siguen 20 debajo del aviso; sin `title` no se dibuja. Su lugar (`t-flow-notice`) es público: un producto que usa solo las clases lo escribe dentro de `div.t-flow-head`, después del `h1` y de la `p`.
- `OptionGroup` con `font` en cada opción de `tiles`: la muestra de cada mosaico se escribe en la familia de su opción y el nombre sigue en la letra de Telar, para elegir una tipografía viéndola. Una opción sin `font` se ve como antes.
- `FlowScreen` con `title` y `subtitle`: el título del producto arranca en la línea de la pantalla, en la letra de títulos, y la frase va 8 debajo, en gris; los campos siguen 20 debajo. Sin `title` no dibuja cabecera. La cabecera de flujo (`t-flow-head`) es pública: un producto que usa solo las clases obtiene el mismo aspecto con un `div.t-flow-head` con su `h1` y su `p`.
- El par de decisiones (`t-decide`): dos respuestas que pesan lo mismo, lado a lado en columnas iguales o apiladas con el siguiente paso arriba cuando una etiqueta no cabe en media fila; las dos miden lo mismo, sea cual sea su jerarquía.
- `FlowScreen` lleva dos respuestas en su zona de abajo con el par de decisiones: `action` recibe un `t-decide` con las dos, arriba de la zona sin aire extra, y su primaria toma la elevación como la acción sola.
- El marco de una pantalla de pestaña (`t-screen`, `t-screen-body`, `t-tabbar-wrap`): una columna de hasta 480, centrada, con la barra de pestañas fija a 24 del fondo, o justo arriba de la rayita de inicio en un iPhone que la tiene (en Safari del iPhone, unos 24 arriba de la barra de Safari), y el contenido que se detiene 24 arriba de la barra, o de la barra de resumen cuando está sobre las pestañas. Telar calcula ese espacio por lo que la pantalla contiene.
- `TabScreen`: el marco de una pantalla de pestaña como componente. Lleva el título y crear en la cabecera, el contenido, la barra de resumen opcional y `TabBar` fija abajo, con el mismo marcado y el mismo espacio de abajo que `t-screen`.
- La tarjeta de resumen (`t-card--overview`, `t-figs`): cómo va algo que la persona tiene funcionando. En la cabeza, su nombre en sans, su estado (símbolo y nombre, sin relleno) y su regla en la línea de detalle y, al final, sus ajustes como terciaria de solo ícono; abajo, tres cifras con su etiqueta, o una línea que dice cuándo empieza si está programada.
- La fila de pastillas que se desliza (`t-pills--scroll`): para secciones o filtros que pueden no caber. Llega a los dos bordes de la pantalla y se corta en el derecho, sin flechas ni sombras; la primera y la última respetan el margen de 16 de la página. Si caben, quedan juntas desde el margen, de su ancho, y la fila no se desliza. Va también debajo de un segmentado, como filtro.
- `OverviewCard`: la tarjeta de resumen como componente. Recibe el nombre, el estado (`status`, un `Badge plain`), la regla, las tres cifras (`figures`) o la línea de cuándo empieza (`note`), y abre los ajustes de la cosa con `onsettings` desde su único botón de ícono.
- La fila de pastillas que sigue al contenido (`t-pills--follow`, sobre `t-pills--scroll`): se queda pegada arriba de una página larga con la superficie detrás, y sus pastillas son enlaces a cada sección.
- `OnThisPage` con `pills`: la forma de «En esta página» para el teléfono. Marca sola la pastilla de la sección en pantalla y desliza la fila hasta verla; tocar una lleva a su sección. Sin JavaScript no marca ninguna.
- La pastilla de la cabecera (`t-headpill`): las dos acciones de una página en una sola pastilla a la derecha de su título, sin línea en medio, con lo de más valor a la izquierda y la alternativa a la derecha; cada mitad responde sola. El título de la cabecera de pestaña (`t-pagehead--tab`) se corta con «…» antes de mover sus acciones.
- Eliminar al final de una hoja (`t-sheet-delete`): lo último del cuerpo, una acción de texto de peligro a todo el ancho, 24 debajo de lo de arriba; deshabilitada, a la mitad con su razón centrada debajo.
- Un diálogo de confirmación que abre sin JavaScript (`t-dialog` con `popover`): con la caja del diálogo, sobre el velo, y Escape o tocar fuera lo cierran.
- `SheetDelete`: eliminar desde el final de una hoja con su confirmación. Recibe `label`, `confirm` (`title`, `message`, `confirmLabel`, `cancelLabel`), `disabled` con `disabledReason`, y elimina con `onconfirm` o enviando la hoja a `formaction`, también sin JavaScript.
- El lugar (`t-place`, `t-place-text`): la dirección, su referencia y su número en pequeño, como información y sin enlaces, y debajo «Llamar» y «Ver ubicación» como un par de terciarias chicas del mismo ancho; con una sola acción, a todo el ancho, y sin ninguna, solo la información.
- La hoja de detalle (`t-sheet--detail`, `t-sheet-sub`): su estado va en la cabeza, bajo el título y centrado con la línea de detalle, en su tono y sin relleno, y su contenido lleva 24 bajo la cabeza, 16 entre bloques y 24 antes de las decisiones.
- El tono de una pantalla de estado (`t-statehead--muted`, `--warning`, `--success`, `--danger`): el círculo lleva el símbolo y el tono del badge de su estado, con contraste AA en claro y oscuro.
- La fila completa (`t-cardrow--full`), que se desliza de una en una, y sus puntos de posición (`t-dots`): uno por tarjeta, y el de la tarjeta en pantalla más largo y del color del texto.
- `PageDots`: los puntos de posición bajo una `CardRow` con `full`, que siguen solos a la tarjeta en pantalla. Recibe `count` y `position`, el texto de la posición de cada tarjeta para un lector de pantalla.
- `CardRow` con `full`: la fila que se desliza de una en una, cada tarjeta a todo el ancho.
- La rejilla de tarjetas que venden (`t-cardgrid`): dos columnas iguales que pueden encoger, con 16 entre tarjetas en los dos sentidos; las tarjetas de una fila miden lo mismo y la última de un número impar queda sola en su columna.
- Las tarjetas horizontales que venden (`t-card--side` con su texto en `t-card-b`): la destacada, con foto 1:1 de 136 y 152 de alto, y la chica (`t-card--side-sm`), con foto de 88 y 104 de alto. Varias destacadas van en `CardRow` con `full` y `PageDots`.
- `Identity` con `logo`: el logotipo cabe completo dentro del círculo, a 16 del borde y sobre el fondo de las tarjetas (`t-ident--logo`), y se ve igual en la carga redonda del dueño. Sin `logo`, la foto sigue llenando el círculo.

### Changed

- Mientras hay una capa abierta (`Sheet`, `ActionSheet`, `Dialog`, `CommandPalette` o cualquier `Layer`), la página de atrás queda fija donde estaba.
  - Antes: la capa solo ponía `overflow: hidden` en el `body`. En el iPhone, la página de atrás se movía al arrastrar sobre el velo o la cabeza, y con el teclado abierto.
  - Después: el `body` se fija donde estaba la página (`position: fixed` con `top` y `left` en menos lo desplazado) y, al cerrar la última capa, la página vuelve al mismo lugar. Mientras tanto `scrollY` y `scrollX` valen 0. Un arrastre de un dedo solo desplaza lo que puede moverse dentro de la capa en esa dirección; en el velo, en la cabeza o al final de una lista se cancela.
  - Revisa: que el producto no lea `scrollY` ni escuche `scroll` mientras hay una capa abierta; para saber dónde está la página, que lea el `body` (`-document.body.getBoundingClientRect().top`). Quita el parche propio que fijaba la página o cancelaba el `touchmove`.
- `Sheet` con `formmethod="post"` envía su formulario como `multipart/form-data`.
  - Antes: sin JavaScript iba como `application/x-www-form-urlencoded`, y una foto del cuerpo (`Upload` con `name`) viajaba solo como su nombre de archivo.
  - Después: la foto viaja con los demás campos en un solo envío, también sin JavaScript. Con `onsubmit`, `new FormData(event.currentTarget, event.submitter)` lee el mismo formulario, con la foto. Un GET no cambia.
  - Revisa: que la acción del servidor que recibe la hoja lea `multipart/form-data` (por ejemplo, `request.formData()`).
- `EditableList` sin filas muestra una fila en blanco.
  - Antes: sin filas dibujaba solo el botón de agregar.
  - Después: muestra una fila en blanco lista para escribir, con su botón de quitar, y debajo el botón de agregar; con `headers`, los encabezados arriba. Al quitar la última fila aparece otra en blanco. La fila en blanco está en `rows`, como la que agrega el botón, y se dibuja también en el servidor.
  - Revisa: que el producto ignore o valide al guardar una fila sin nombre.
- El botón de agregar de `EditableList` va centrado bajo la lista.
  - Antes: era un botón secundario chico con «+» a todo el ancho de la lista.
  - Después: es el botón de agregar de Telar (`AddButton`, `t-add`): terciario chico con «+», centrado debajo de la última fila; al llegar a `max` sigue deshabilitado.
  - Revisa: nada, si el producto no buscaba el botón como `.t-rep > .t-btn`; ahora está en `.t-rep > .t-add`.
- `OptionGroup` segmentado no dibuja lo que no se puede elegir.
  - Antes: una opción con `disabled` se dibujaba como un segmento a la mitad que no respondía.
  - Después: el segmentado deja fuera esa opción y reparte el ancho entre las demás; con menos de dos opciones disponibles no se dibuja.
  - Revisa: que el producto elija otra opción antes de dibujar si la elegida deja de estar disponible, y que una opción que necesita decir por qué no se puede vaya en `rows`.
- Una opción que no está disponible en una elección en filas (`t-choice.is-off`) va a la mitad.
  - Antes: su texto pasaba a gris (`--text-muted`) y la fila conservaba su fondo.
  - Después: toda la fila, con su radio y su detalle, va a media intensidad, como los demás controles deshabilitados.
  - Revisa: nada, si el producto no pinta su propia fila apagada encima de `is-off`.
- `Identity` sin foto muestra solo el nombre y la línea.
  - Antes: sin `image` ni `upload` dibujaba una imagen vacía de 120 arriba del nombre.
  - Después: no dibuja círculo ni imagen; el nombre queda arriba y la línea 8 debajo. Con foto, o con `upload` donde el dueño la cambia, se ve igual.
  - Revisa: nada, si el producto siempre pasa `image`.
- La flecha de una fila de datos que abre otra hoja (`t-dl-row`) mide siempre 20.
  - Antes: la flecha medía 24, salvo que cada lugar le pusiera `t-ico--20`.
  - Después: mide 20 con valor y sin él, en una fila con estado (`t-badge--plain` antes de la flecha) y en una de dos renglones (`t-dl-row--2`).
  - Revisa: nada; quitar `t-ico--20` de esas flechas ya no cambia su tamaño.
- Una fecha en `RangeField` (`type="date"`) se ve como la hora.
  - Antes: en Safari del iPhone, un campo de fecha dentro de un rango podía ensancharse más que su columna.
  - Después: la fecha en un rango (`t-range`) se dibuja como la hora, a lo ancho de su columna, con la fecha a la izquierda, en el iPhone y en el escritorio.
  - Revisa: nada, si el producto no dibuja su propio campo de fecha.
- Las acciones de `SidePanel` (`t-sidepanel-acts`) son el par de decisiones.
  - Antes: dos acciones iban siempre en dos columnas iguales, y una etiqueta larga se cortaba.
  - Después: llevan también `t-decide`: dos columnas iguales mientras cada etiqueta cabe en media fila, y si alguna no cabe se apilan a todo el ancho con la principal arriba. El panel de escritorio y el diálogo de vista conservan su aire y su lugar.
  - Revisa: una prueba o un estilo propio que espera que `t-sidepanel-acts` sea una rejilla de dos columnas.
- Las respuestas de `Dialog` son el par de decisiones.
  - Antes: la que confirma iba arriba a todo el ancho y Cancelar debajo, del ancho de su texto.
  - Después: van en `t-decide`, del mismo ancho, la otra a la izquierda y la que confirma a la derecha, y si sus etiquetas no caben se apilan a todo el ancho con la que confirma arriba. Si es destructivo, la que confirma va en el color de peligro y la otra es de texto. Todo diálogo de Telar cambia así, también la confirmación de `Sheet` y la de `SidePanel`.
  - Revisa: una prueba propia que lea las respuestas del diálogo por su orden: ahora la que confirma es la última.
- Un botón del cuerpo de `Sheet` con su propio `formaction` se envía a donde dice.
  - Antes: en una hoja que guarda con `onsubmit`, ese botón también llamaba a `onsubmit` y guardaba.
  - Después: la hoja deja salir su envío nativo a su `formaction`; `onsubmit` sigue siendo solo del check y de Enter.
  - Revisa: un botón del cuerpo con `formaction` que contaba con llamar a `onsubmit`.
- El estado de `SidePanel` en el teléfono y la tablet va en la cabeza de su hoja.
  - Antes: la insignia de `status` iba suelta, como el primer bloque del cuerpo de la hoja, y la cabeza quedaba a 16 del contenido.
  - Después: va primero en la línea de detalle de la cabeza, antes de la hora y centrada con ella (`t-sheet-sub`), y la hoja es de detalle (`t-sheet--detail`): 24 bajo la cabeza y 24 antes de las decisiones.
  - Revisa: nada, si el producto pasa en `status` un `Badge` con `plain`.
- Un `.telar` sin `data-theme` toma el `color-scheme` de su modo.
  - Antes: tomaba los colores del ancestro con modo o del sistema, pero su `color-scheme` quedaba en `light`; dentro de una página oscura, `light-dark()` daba el valor claro y los controles nativos se dibujaban en claro.
  - Después: su `color-scheme` sigue los mismos casos que sus colores: el ancestro más cercano con `data-theme`, y sin ninguno, `prefers-color-scheme`; un `data-theme` propio siempre gana.
  - Revisa: nada, salvo un estilo propio que fijaba `color-scheme` en un `.telar` para corregir esto.
- Un `.telar` que toma el oscuro de un ancestro o del sistema recibe lo que el oscuro dibuja aparte de sus tokens.
  - Antes: solo un `.telar` con `data-theme="dark"` propio quitaba el contorno del `t-qrtile`, ponía el contorno de `t-dialog` y, en escritorio, de `t-sheet` y `t-actsheet`, y cambiaba la sombra del primario de abajo de un flujo desplazado por una línea; uno que heredaba el oscuro se veía como en claro en esos puntos.
  - Después: esos valores siguen los mismos casos que los colores y el `color-scheme`: el ancestro más cercano con `data-theme` y, sin ninguno, el sistema; un `data-theme` propio siempre gana.
  - Revisa: nada, salvo un estilo propio que repetía esas reglas para un `.telar` que hereda el oscuro.
- Las tarjetas con foto llevan el nombre en la letra del texto y las que venden, 8 de margen interno.
  - Antes: el nombre iba en la letra de títulos (400 20/28); la tarjeta que vende tenía 6 de margen, la foto con radio 22 y el texto a 20 del borde.
  - Después: el nombre va en 500 16/24 de la letra del texto, en la retícula de 4; la tarjeta que vende tiene 8 de margen, la foto concéntrica con radio 20 y el texto sigue a 20 del borde.
  - Revisa: un estilo propio que dependía del alto del nombre o del margen de la tarjeta.
- La tarjeta de destacados (`t-card--feature`) mide una vez y media la de la rejilla, con foto 1:1.
  - Antes: medía 272 de ancho, con foto 4:3 y el nombre en un renglón.
  - Después: mide `(100% - 16) / 2 × 1.5` de la fila, con foto 1:1, y el nombre y la descripción llegan hasta dos renglones.
  - Revisa: una fila de destacados con un ancho propio en sus tarjetas.
- La tarjeta ancha (`t-card--wide`) pasa a ser la grande: foto 1:1 con su texto en una placa dentro de la foto.
  - Antes: foto 3:2 con el nombre, la descripción y un botón de texto debajo de la foto.
  - Después: ocupa toda la columna con foto 1:1; el nombre, la descripción y el pie van en `t-card-plate`, una placa de la superficie a 16 de los bordes, y la acción es un botón de icono.
  - Revisa: el marcado de la tarjeta ancha, que ahora envuelve su texto en `div.t-card-plate`, y su acción, que pasa de `t-btn t-btn--primary t-btn--small` a `t-iconbtn t-iconbtn--primary`.

### Breaking

- `t-iconbtn--solid`: se quita, como anunció v0.10.0.
  - Antes: deprecado, se veía como `t-iconbtn--primary t-iconbtn--large`.
  - Después: ya no existe; un botón que la lleve queda como el botón de ícono base, de 44 y sin relleno.
  - Revisa: cambia cada uso por `t-iconbtn--primary t-iconbtn--large`; `telar-check` dice el archivo y la línea de cada uno.
- `t-group > t-field`, un campo dentro de un grupo: se quita su estilo, como anunció v0.10.0.
  - Antes: deprecado, un campo hijo de `t-group` llevaba 16 arriba y abajo y una línea entre uno y el siguiente.
  - Después: un campo dentro de un grupo no tiene estilo propio; un grupo es para líneas (`t-line`).
  - Revisa: pon cada campo suelto o en una tarjeta (`t-card`, `t-card--compact` si el conjunto se repite); `telar-check` dice el archivo y la línea de cada uno.
- `RangeField`: un final igual al inicio ya no es un error.
  - Antes: el error salía cuando el final no iba después del inicio, también cuando eran iguales.
  - Después: el error sale solo cuando el final va antes del inicio; un rango de un solo día, o con el mismo mínimo y máximo, es válido.
  - Revisa: si el producto necesita que el final vaya estrictamente después del inicio, como un horario de 9:00 a 9:00, que lo valide él; y que su texto de `error` no diga «después» si ya no aplica.
- `Dialog.cancelLabel` ya no es obligatoria.
  - Antes: todo diálogo llevaba dos respuestas.
  - Después: sin `cancelLabel` lleva una sola, a todo el ancho; Escape y el velo siguen cancelando.
  - Revisa: nada si el producto ya la pasa; solo un tipo propio que lea `cancelLabel` de las props de `Dialog` como `string` ahora recibe `string | undefined`.
- `FlowScreen` (`t-flowscreen`): la acción va debajo del contenido, ya no fija al pie.
  - Antes: la zona de abajo (`t-flow-bottom`) iba con `position: fixed` al pie y el contenido con `position: absolute` en la línea; un contenido más alto que el espacio libre quedaba bajo la acción, y la principal tomaba la elevación (`is-scrolled`, `--t-flow-lift`) al pasar contenido por debajo.
  - Después: la pantalla es una columna; el contenido arranca en la línea y la acción queda al pie, 28 sobre el área segura de abajo, cuando cabe, o 20 debajo del contenido, al que se llega desplazando, cuando no. Nada pasa bajo la acción, así que ya no hay elevación: se quitan `is-scrolled` y `--t-flow-lift`.
  - Revisa: una pantalla escrita a mano con `t-flowscreen` dentro de un marco más bajo que la pantalla le da `min-height: 100%`; quita el estilo propio que leía `is-scrolled` o `--t-flow-lift`.

### Deprecated

- `Fab`: usa crear en la cabecera de la pestaña (`TabScreen` con `actions`, solo o en `t-headpill`); se quita en v0.12.0.

## v0.10.0

### Added

- `LinkSelector`: un selector de enlaces con su indicador incluido, para cambiar entre páginas sin escribir CSS.
- El botón tonal de texto (`t-btn t-btn--tonal`): el velo del texto, como el botón de ícono tonal, igual en la página y dentro de una caja.
- El botón de ícono secundario (`t-iconbtn t-iconbtn--secondary`): sin relleno, con el contorno `--line-strong` y el contenido en `--text`, como el botón secundario de texto.
- El botón de ícono grande (`t-iconbtn--large`), de 56, en cualquier jerarquía: el de ícono parte de 44 y sube a 56, como el de texto parte de 56 y baja a 44 con `t-btn--small`.
- La tarjeta compacta (`t-card t-card--compact`): un conjunto de campos que se repite, con su título dentro y sus campos sueltos.

### Changed

- Un botón deshabilitado, de texto o de ícono y de cualquier jerarquía, es el mismo botón a la mitad.
  - Antes: la primaria y la destructiva se pintaban en `--line` con el contenido en `--text-muted`, la secundaria y la terciaria en `--text-muted`, y el botón de ícono perdía su relleno y tomaba `--line`.
  - Después: conserva su relleno, su contorno y su color con `opacity:.5`, también el destructivo y el de peligro; ni el cursor encima ni `is-hover` o `is-active` lo cambian. Los flotantes (`t-btn--float`, `t-iconbtn--float`) se ven como antes.
  - Revisa: una prueba o un estilo propio que esperaba el gris de antes en un botón deshabilitado.
- El botón de ícono terciario (`t-iconbtn--plain`) dibuja su ícono en el color del texto.
  - Antes: el ícono iba en `--text-muted` y solo tomaba `--text` con el cursor encima, mientras el botón terciario de texto (`t-btn--text`) iba en `--text`.
  - Después: va en `--text`, como el de texto. Lo usan también SideNav, OnThisPage, CodeBlock, CodeDisplay, EditableList, CommandPalette y SidePanel.
  - Revisa: un ícono terciario que el producto quería tenue; para un ícono de apoyo que no es botón, usa un `t-ico` en `--text-muted`.
- Un control encima de una superficie (campo, pastilla, segmentado, stepper, días, insignia, botón tonal, esqueleto, imagen y miniatura vacías, carga, campo de código, búsqueda, evento de la semana y la pista de un medidor) es un velo del texto: el mismo en la página y dentro de una caja.
  - Antes: se rellenaba con `--surface-alt` y, dentro de una tarjeta, un grupo, una fila, el panel o la navegación lateral, se invertía a `--surface`; el botón tonal no se invertía y desaparecía. Con el cursor encima y presionado se mezclaba hacia `--state-to`, y lo elegido era `--accent-tint` opaco.
  - Después: es `--text` al 5 % con transparencia, al 11 % con el cursor encima y al 17 % presionado; lo elegido es `--accent` al 12 % con transparencia; la pista del medidor es `--text` al 15 %. Se ve un paso por encima de cualquier fondo, también de una tarjeta de color, y no se invierte. Las superficies, el menú, la cabecera flotante, la barra de pestañas y las insignias sobre una foto no cambian.
  - Revisa: un control propio que copiaba `--surface-alt` o la inversión a `--surface` dentro de una caja, y una prueba que comparaba esos colores.
- Una sección de `Sheet` (`<Sheet section>`) que se abre con una hoja abierta usa la misma hoja.
  - Antes: la sección era otra hoja con su velo que entraba deslizando desde la derecha mientras la hoja salía a la izquierda, y tomaba la altura de su `size`.
  - Después: en el teléfono la hoja no se mueve ni cambia de altura: solo cambian la cabecera y el contenido. La sección toma la altura de la hoja y el `size` de la sección se ignora; en escritorio el panel sigue a su contenido como antes. La hoja conserva su contenido, lo escrito y su desplazamiento mientras la sección se muestra.
  - Revisa: tus pruebas que cuentan dos `.t-sheet` o buscan la sección como la segunda hoja (con `telar/testing`, `sheet(page, 'Título de la sección')` encuentra la hoja que la muestra), y el `size` que pasabas a una sección.

### Breaking

- Nada todavía.

### Deprecated

- `t-iconbtn--solid`: usa `t-iconbtn--primary t-iconbtn--large`; se quita en v0.11.0. Mientras tanto se ve como antes, y `telar-check` dice el archivo y la línea de cada uso.
- `t-group > t-field`, un campo dentro de un grupo: usa los campos sueltos o en una tarjeta (`t-card`, `t-card--compact` si el conjunto se repite); se quita en v0.11.0. Mientras tanto se ven como antes, y `telar-check` dice el archivo y la línea de cada uno.

## v0.9.0

### Added

- `styles/pieces.json` dice de cada clase `t-*` si es pública o interna.
- Un nombre público que se deprecie sigue funcionando una versión más: un prop avisa una vez en la consola, solo en desarrollo, con su reemplazo, y una clase o un token se ven igual que el suyo.
- `npx telar-check src tests` lista con archivo, línea y reemplazo lo que un producto usa y Telar quitó o deprecó, y las piezas internas que usa; termina con error cuando hay algo que cambiar y no cambia ningún archivo.
- `telar/testing` trae ayudas de Playwright para la hoja, el botón flotante, el toast, el menú, la hoja de acciones y la barra de pestañas, que esperan a que cada pieza deje de moverse.

### Changed

- Telar solo promete mantener lo público.
  - Antes: no se decía qué clases de `telar.css` podía usar un producto y cuáles eran de los componentes.
  - Después: cada clase es pública o interna, y una interna puede cambiar o desaparecer sin migración.
  - Revisa: tu marcado, tu CSS y tus pruebas que usan una clase marcada como interna en la página Public API.
- `hold.js` y `theme-boot.js` se publican en `dist/svelte/shared/`.
  - Antes: estaban en `node_modules/telar/dist/svelte/`.
  - Después: están en `node_modules/telar/dist/svelte/shared/`; `telar/hold.js`, `telar/theme-boot.js` y los imports de componentes no cambian.
  - Revisa: los scripts o la configuración que copian esos dos archivos por su ruta en `node_modules`.
- El menú abierto de una fila `t-row--open` queda encima de las filas siguientes.
  - Antes: en escritorio, el botón de opciones de la fila siguiente tapaba parte del menú, y un clic ahí caía en esa fila.
  - Después: solo sube el disparador del menú, no el elemento que lo envuelve.
  - Revisa: tu CSS que subía con `z-index` el elemento que envuelve el disparador; ya se puede borrar.
- Los botones del stepper y los enlaces sociales del pie muestran sus estados como las demás piezas transparentes.
  - Antes: un botón del stepper presionado se veía igual que con el cursor encima, y los enlaces sociales no cambiaban.
  - Después: al presionar se pinta el texto al 12 %, y un enlace social pinta el 6 % con el cursor encima.
  - Revisa: tu CSS que daba esos estados a esas piezas; ya se puede borrar.
- El stepper, el botón dentro de un campo, la carga de imagen, el aviso con acción y los enlaces sociales del pie muestran el anillo de foco de Telar.
  - Antes: con el teclado mostraban el anillo del navegador.
  - Después: muestran un contorno de 1.5 en `line-strong`, a 2 de la pieza.
  - Revisa: tu CSS que daba un anillo de foco a esas piezas; ya se puede borrar.

### Breaking

- Nada.

### Deprecated

- Nada.

## v0.8.0

### Added

- `CommandPalette`: busca y ejecuta desde un panel con resultados agrupados, acciones, accesos y los últimos tres elegidos; guarda esos recientes en el dispositivo bajo `storageKey`, y responde a `⌘K` y `Ctrl+K` salvo con `shortcut={false}`, que llevan las demás paletas cuando hay más de una en la pantalla.
- `OnThisPage`: las secciones de una página como riel, como fila que abre una hoja (`compact`) o como barra con avance (`progress`).
- `CodeBlock`: código con pestañas Svelte y HTML, colores de sintaxis, números de línea y botón de copiar.
- Los tokens `--code-keyword`, `--code-tag`, `--code-attr` y `--code-string` colorean código en claro y en oscuro.
- Las clases `t-topbar`, `t-topbar-brand`, `t-topbar--compact` y `t-search` arman la barra superior de un sitio de documentación.
- `Sheet.headAction` pone una acción a la derecha de la cabecera de una hoja sin check, y `Sheet.doneDisabled` deshabilita el check.
- `data-hold`, los props `hold`, `triggerHold`, `langHold`, `historyHold` y `closeHold`, y `telar/hold.js` deciden qué enlaces conservan el menú del navegador al mantenerlos presionados.

### Changed

- Un control que es un enlace ya no abre el menú del navegador al mantenerlo presionado.
  - Antes: mantener presionado un botón o una pestaña con `href` abría el menú del navegador y, en el iPhone, una vista previa.
  - Después: los controles de la app que son enlaces no lo abren al tacto, y en Chrome y Safari tampoco se arrastran con el ratón. Los enlaces de texto, las filas y tarjetas de un elemento y las filas anchas lo conservan, y el clic derecho de una computadora sigue funcionando. La lista completa está en «Held links» de `styles/README.md`.
  - Revisa: si en alguno de esos controles se debe poder copiar o abrir aparte el enlace, ponle `data-hold="menu"` o el prop `hold`. Si usas solo las clases, carga `telar/hold.js` para Chrome en Android.
- La fila de resumen de un `MultiChoice` con más de seis opciones es un botón.
  - Antes: era un enlace `a.t-dl-row` con `href="#"` y `role="button"`.
  - Después: es un `button.t-dl-row` con `type="button"`.
  - Revisa: los estilos y las pruebas que la buscan como `a`, por su `href` o por el atributo `role="button"`.
- Al cerrar una capa, la página ya no se desplaza cuando regresa el foco.
  - Antes: el foco volvía a lo que abrió la capa y el navegador podía desplazar la página hasta ahí, aun si otra capa se abría en ese momento.
  - Después: el foco vuelve sin desplazar la página y, si al cerrar se abre otra capa, esa lo conserva.
  - Revisa: el código o las pruebas que contaban con que cerrar una capa llevara la página de regreso a lo que la abrió.
- Cambian los estados de los botones de ícono.
  - Antes: no se encogían al presionarlos, uno bloqueado respondía al cursor y al presionado, uno `t-iconbtn--solid` o `t-iconbtn--primary` deshabilitado no tenía relleno, uno plano de peligro perdía su rojo con el cursor encima y el anillo de foco del primario no era del color de acento.
  - Después: se encogen al presionarlos (no si están bloqueados, ocupados o con movimiento reducido), uno bloqueado no cambia, los sólidos y primarios deshabilitados son un círculo gris, el de peligro conserva su rojo y el anillo del primario es de acento.
  - Revisa: las capturas y las pruebas de estilos de pantallas con botones de ícono.
- Un grupo con filas de enlace deja 8 de espacio por todos los lados.
  - Antes: el grupo dejaba 4 arriba y abajo, y 8 a los lados; una fila ordenable no tenía espacio a la izquierda del texto.
  - Después: son 8 por todos los lados, la fila ordenable deja espacio alrededor del texto y las líneas junto a la fila tocada se ocultan.
  - Revisa: las capturas y el acomodo que dependa del alto de esos grupos o de la posición de su texto.
- Cambian los estados de cursor, presionado y foco de menús, hojas de acciones, `Tracker`, filas anchas y `SideNav`.
  - Antes: varios de esos controles no mostraban uno o más de esos estados.
  - Después: los muestran, con rojo en las opciones de peligro, y `ActionSheet` deja marcada la opción elegida mientras se va.
  - Revisa: los estilos propios que hayas puesto encima para cubrir esos estados y las capturas de esas piezas.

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
  - Antes: la foto era 4:3.
  - Después: es 1:1, así que la tarjeta es más alta.
  - Revisa: el recorte de las fotos de esas tarjetas y las pantallas cuyo acomodo dependa de su alto.
- `Disclosure` y una hoja que cambia de alto se mueven con un recorte, sin animar su tamaño.
  - Antes: `Disclosure` animaba su alto con `grid-template-rows`, y una hoja que cambiaba de alto animaba `height`.
  - Después: un recorte muestra el cambio y lo que sigue a un `Disclosure` se desliza con `transform`. Al abrir o crecer, el tamaño final está desde el primer cuadro; al cerrar o encoger, se aplica cuando termina el movimiento.
  - Revisa: las pruebas o el código que miden el alto a la mitad del movimiento o esperan esas transiciones.
- Con movimiento reducido, Telar ya no impone 120 ms a todas las transiciones dentro de `.telar`.
  - Antes: una regla ponía `transition-duration:120ms !important` a todo lo que estuviera dentro de `.telar`, también a lo del producto.
  - Después: los tokens `--motion-fast`, `--motion-base`, `--motion-slide` y `--motion-exit` valen 120 ms; las animaciones se siguen apagando.
  - Revisa: tus transiciones dentro de `.telar` que usan una duración fija en lugar de esos tokens: ahora la conservan con movimiento reducido.
- Una capa abierta dentro de otra se dibuja al final de la raíz `.telar`.
  - Antes: se quedaba donde estaba escrita, dentro de la capa que la contenía, y esa capa podía moverla o recortarla.
  - Después: se mueve al final de la raíz `.telar` más externa. Conserva el tema, el acento, `dir`, `lang` y las propiedades personalizadas puestas en el `style` de sus ancestros, no las que les daba una hoja de estilos. Sus campos con `name` ya no son parte del `<form>` que rodea a la capa de abajo, y sus eventos ya no suben por esos ancestros.
  - Revisa: los formularios y manejadores de eventos que esperan recibir lo de una capa anidada, las propiedades personalizadas definidas con una clase o un selector, y el CSS y las pruebas que buscan esa capa dentro de la que la abrió.
- La sección de un `MultiChoice` termina con el check de su cabecera.
  - Antes: terminaba con un botón principal abajo, con el texto de `doneLabel`.
  - Después: termina con un check en la cabecera, y `doneLabel` es su nombre accesible, sin texto visible.
  - Revisa: las pruebas y los estilos que buscan ese botón o su texto.
- En el teléfono, una sección toma el alto y el lugar de la hoja de abajo.
  - Antes: el alto de la sección no seguía al de la hoja que tenía debajo.
  - Después: ocupa el mismo alto y lugar; una abierta desde la página mide su contenido.
  - Revisa: las capturas y las pruebas que miden una sección abierta sobre una hoja.
- El primer control de una capa muestra su anillo de foco solo si se usa el teclado.
  - Antes: al abrir una capa con el dedo o el mouse, el navegador podía dibujar el anillo en el control que recibía el foco.
  - Después: recibe el foco sin anillo hasta la primera tecla; abierta con el teclado, lo muestra desde que abre.
  - Revisa: las capturas y los estilos propios que esperan ese anillo al abrir.
- Una fila arrastrada no sale de su lista.
  - Antes: en `Sortable`, `SortableLinks` y `EditableList` se podía arrastrar fuera de la lista.
  - Después: se queda dentro de ella, junto con su error.
  - Revisa: las pruebas que arrastran una fila más allá de los extremos.
- `Fab` se pliega moviendo solo `transform`.
  - Antes: plegarse animaba su `padding` y el ancho máximo de su texto.
  - Después: tres piezas dibujan su forma; plegado se ve como un círculo de 56, pero el botón conserva su ancho en el layout.
  - Revisa: las pruebas que usan su ancho para saber si está plegado y el CSS que cambia su borde, fondo o sombra.

### Breaking

- `Sheet.action`: la hoja ya no tiene una acción fija abajo.
  - Antes: el snippet `action` dibujaba un botón principal de ancho completo, fijo al final de la hoja y dentro de su formulario.
  - Después: la hoja termina con un check en su cabecera, que aparece con `doneLabel` y envía con `onsubmit` o `formaction`.
  - Revisa: cada `Sheet` que pasa `action`: usa `doneLabel`. Si usas solo las clases, `telar.css` ya no deja fijo un `t-btn--primary` al final de `t-sheet`.
- `Sheet.headerEnd`: la cabecera de la hoja ya no recibe contenido a la derecha.
  - Antes: el snippet `headerEnd` ponía contenido a la derecha de la cabecera.
  - Después: ese lugar es del check de `doneLabel`.
  - Revisa: cada `Sheet` que pasa `headerEnd`: lleva sus acciones al cuerpo de la hoja o al menú de la fila del elemento.

### Deprecated

- Nada.

## v0.6.1

### Added

- `Menu` se abre hacia arriba cuando no cabe debajo de su botón, y marca su botón mientras está abierto.
- `Sheet` se mueve en un teléfono entre una altura media de dos tercios de la pantalla y extendida, con el dedo o con el mouse.
- `--motion-exit` y `--ease-exit`: la salida de una hoja en un teléfono.
- `--z-bar`, `--z-sheet`, `--z-dialog` y `--z-toast`: el nivel de una barra fija, una hoja, un diálogo y un toast, que se cambia sin `!important`.

### Changed

- El botón de ícono primario (`t-iconbtn--primary`) cambia al pasar el puntero y al presionarlo.
  - Antes: se quedaba igual.
  - Después: toma los mismos tonos que el botón primario.
  - Revisa: si le pusiste un tono propio para esos estados, quítalo.
- `Layer`: la hoja, el velo, la hoja de acciones y el diálogo se mueven también cuando su página los monta o los quita.
  - Antes: en ese caso aparecían y desaparecían sin su movimiento.
  - Después: entran y salen igual que al cambiar `open`.
  - Revisa: una prueba que cuente con que desaparecen al instante tiene que esperar su salida.
- `Sheet` y su velo siguen el borde de abajo de la pantalla visible, hacia arriba y hacia abajo.
  - Antes: la hoja solo subía con el teclado abierto.
  - Después: también baja cuando la barra del navegador se esconde.
  - Revisa: nada que cambiar.
- `t-sheet` y `t-actsheet`: en un teléfono en oscuro ya no llevan contorno.
  - Antes: un contorno de 1 px, como el del diálogo.
  - Después: sin contorno bajo 1024; desde ahí lo conservan.
  - Revisa: nada que cambiar.
- `Toast` se ve encima de una hoja abierta.
  - Antes: quedaba debajo de ella.
  - Después: su nivel es `--z-toast`, el más alto.
  - Revisa: si le subiste el nivel por tu cuenta, quita esa regla.
- `t-foot`: sus enlaces saltan de línea.
  - Antes: una fila larga de enlaces ensanchaba la página.
  - Después: pasan a otra línea.
  - Revisa: nada que cambiar.

### Breaking

- Nada.

### Deprecated

- Nada.

## v0.6.0

### Added

- `CodeInput`, `OptionGroup` y `Stepper` con `name`: envían su valor en un formulario, también sin JavaScript.
- `Dialog.message` acepta también contenido propio, no solo texto.
- `Menu` se abre desde su botón y regresa a él, y con `triggerHref` su botón es un enlace.
- `OptionGroup` muestra sus opciones como filas con un radio.
- `PubHead`: la cabecera de una página pública.
- `Scanner` con `closeHref`, que lo cierra sin JavaScript, y con `label`, el nombre de su diálogo.
- `Sheet` sigue la mano al arrastrarla.
- `Sheet` con `onsubmit`, `formaction` y `formmethod`: su cuerpo y su acción son un formulario, y Enter en un campo de una línea lo envía.
- `Stepper` con `step` o con `values`: se mueve de paso en paso o por una lista de valores.
- `t-switch`: el pulgar del interruptor se estira bajo el dedo, y el indicador de `OptionGroup` entre una opción y otra.
- `--ease-in`, `--spring` y `--elevation-filter`: la curva de lo que se va, la de lo que mueve la mano y la sombra de lo que cambia de forma.

### Changed

- `t-card-head`: un menú dentro de la cabecera de una tarjeta conserva su ancho.
  - Antes: se estiraba y le quitaba lugar al título.
  - Después: mide lo que su botón.
  - Revisa: nada que cambiar.
- `Fab` se pliega sin parpadear.
  - Antes: al plegarse cambiaba de ancho.
  - Después: conserva su ancho y mueve sus partes.
  - Revisa: nada que cambiar.
- `Layer`: lo que sale acelera, en 200 ms.
  - Antes: unas piezas frenaban al salir y otras se iban en 150 ms.
  - Después: todas usan `--motion-base` con `--ease-in`.
  - Revisa: una prueba que mida esa salida.
- `Menu`: Escape dentro de una hoja cierra solo el menú.
  - Antes: cerraba también la hoja.
  - Después: la hoja sigue abierta.
  - Revisa: nada que cambiar.
- `PasswordField` se ve con error cuando lo tiene.
  - Antes: su borde no cambiaba.
  - Después: lleva `is-error`, como los demás campos.
  - Revisa: nada que cambiar.
- `Scanner`: con la cámara negada sigue ofreciendo escribir el código.
  - Antes: tu contenido no se dibujaba en esa pantalla.
  - Después: se dibuja igual que con la cámara.
  - Revisa: nada que cambiar.
- `Scanner`: su diálogo se llama como dice `label`.
  - Antes: tomaba el texto de `typeLabel`.
  - Después: es «Escanear código» si no le das otro.
  - Revisa: una prueba que lo busque por su nombre.
- `Scanner` toma su nivel de `--z-sheet`.
  - Antes: llevaba un `z-index` de 3 escrito en su elemento.
  - Después: cambia con el token.
  - Revisa: si lo cambiabas con `!important`, usa el token.
- `t-sheet` y `t-actsheet`: jalarlas hacia arriba no deja ver un corte recto.
  - Antes: se veía la página debajo de su borde.
  - Después: su superficie sigue más abajo.
  - Revisa: nada que cambiar.
- `t-sheet`: su botón primario conserva su sombra en claro.
  - Antes: dentro de un formulario tomaba el contorno del modo oscuro.
  - Después: ese contorno sale solo en oscuro.
  - Revisa: nada que cambiar.
- `t-ident`: un nombre largo se queda dentro de la página.
  - Antes: la ensanchaba.
  - Después: se parte en otra línea.
  - Revisa: nada que cambiar.

### Breaking

- Nada.

### Deprecated

- Nada.

## v0.5.1

### Added

- `Fab` con `href` y `target`: el botón de crear es un enlace.
- `Menu`: una opción con `href` y `target` es un enlace.
- `Sheet.backLabel`: el nombre de la flecha que regresa de una sección.
- `t-pubhead`: las acciones de arriba de una página pública sin cabecera propia.

### Changed

- `t-input`: los campos de fecha y los de hora de `t-range` miden lo mismo que los demás en el Safari del iPhone.
  - Antes: Safari les daba su propio tamaño y alineación.
  - Después: se dibujan como cualquier campo.
  - Revisa: si los corregiste por tu cuenta, quita esas reglas.
- `Sheet`, en computadora, cabe siempre en la ventana.
  - Antes: una hoja alta se salía por arriba y por abajo.
  - Después: deja 24 de cada lado.
  - Revisa: nada que cambiar.
- `Sheet`: una sección regresa con una flecha.
  - Antes: llevaba la X de cerrar.
  - Después: lleva una flecha que se llama «Regresar», o lo que diga `backLabel`.
  - Revisa: una prueba que busque ese botón por `closeLabel`.
- `Sheet` sube con el teclado del teléfono.
  - Antes: el teclado tapaba el campo y la acción.
  - Después: los dos quedan a la vista.
  - Revisa: nada que cambiar.
- `Sheet` y `Stepper` traen sus textos por omisión en español.
  - Antes: la pregunta al descartar y el botón de quitar salían vacíos si no los dabas.
  - Después: dicen «¿Descartar los cambios?», «Descartar», «Seguir editando» y «Quitar».
  - Revisa: si tu producto está en otro idioma, pasa tus textos.
- `t-sheet`, `t-dialog` y `t-veil` se anclan a la ventana.
  - Antes: usaban `position: absolute` y dependían de dónde estuvieran escritos.
  - Después: usan `position: fixed`.
  - Revisa: si los pusiste dentro de una caja para limitarlos, ya no se quedan en ella.
- `TabBar`: sus elementos son enlaces.
  - Antes: tocar la pestaña abierta desde una página de adentro no regresaba a ella.
  - Después: el enlace lleva a la pestaña.
  - Revisa: nada que cambiar.
- `Toast`: el ícono de éxito va en un círculo, y el toast queda debajo de la barra de estado del teléfono.
  - Antes: era una palomita suelta, y el toast podía quedar tapado arriba.
  - Después: respeta el área segura.
  - Revisa: nada que cambiar.
- `t-dl-row--2` y `t-foot`: una palabra larga se parte.
  - Antes: se salía de su lugar.
  - Después: pasa a otra línea.
  - Revisa: nada que cambiar.
- El tono al pasar el puntero, en todas las piezas y en `t-days`, sale solo donde hay puntero.
  - Antes: en un teléfono se quedaba pintado después de tocar.
  - Después: depende de `hover: hover`.
  - Revisa: nada que cambiar.

### Breaking

- `--surface-float`: se quitó; ninguna pieza lo usaba.
  - Antes: era un token de color.
  - Después: no existe.
  - Revisa: si lo leías, escribe su valor en tu código.

### Deprecated

- Nada.

## v0.5.0

### Added

- `Button`: el botón como componente. Con `busy` y `busyLabel` dice que su acción espera al servidor e ignora los toques.
- `Identity`: la identidad de un negocio, centrada y con su foto redonda.
- `Menu` y `ActionSheet`: una opción con `off` y `reason` se ve apagada y dice por qué no aplica.
- `Sheet.busy`: la hoja sigue abierta mientras su acción guarda.
- `Upload` con `round`, para una foto de perfil redonda, y con `retryLabel`, para reintentar una subida que falló.
- `WalletButton`: «Agregar a Google Wallet», con el botón oficial de Google.

### Changed

- `Toast`: caben unas veinte letras junto a «Deshacer».
  - Antes: el botón ocupaba más y el texto se cortaba antes.
  - Después: el botón es más angosto y usa la clase `t-btn--text`, subrayado.
  - Revisa: una prueba que lo busque por `t-link`.
- `Upload` redondo sin `hint` no dibuja ayuda.
  - Antes: `hint` era obligatorio y la ayuda salía siempre.
  - Después: es opcional; sin él solo sale el error.
  - Revisa: nada que cambiar.
- `t-statehead` deja libre el botón de regreso en una pantalla de un flujo (`t-flowscreen`).
  - Antes: podían encimarse.
  - Después: empieza más abajo.
  - Revisa: nada que cambiar.

### Breaking

- Nada.

### Deprecated

- Nada.

## v0.4.0

### Added

- `t-iconbtn--primary`: el botón de ícono primario.
- `t-card--sell`: el precio de un artículo y su botón para agregarlo, en una tarjeta con foto.
- `t-checkline`: una casilla con su línea, para aceptar algo.
- `CodeDisplay` con `title`, `progress` y `stamps`: una tarjeta de recompensa con sus sellos. Con `qrOnly`, un QR sin código corto, y con `paused`, uno en pausa.
- `Days`: los días de la semana en que algo se repite.
- `Disclosure.summary`: lo que se lee mientras está plegado.
- `FlowScreen`: una pantalla de un flujo, con el título y la acción principal siempre en el mismo lugar.
- `NumberPair`: dos números que forman un solo valor, lado a lado.
- `OptionalList`: una lista opcional que se pliega dentro de una hoja.
- `SummaryBar.above`: lo que va encima de la barra de resumen.
- `TimeLeft`: el tiempo que queda para responder una solicitud, en una tarjeta.
- `Tracker`: un proceso en curso, visto desde otra pantalla.
- `t-affix`: una unidad después del número de un campo.
- `t-choice--2`: una segunda línea en cada opción de una fila de elección.
- `t-ico--brand`: las marcas de WhatsApp, Instagram y Facebook, para enlazar a ellas.
- `t-legal` y `t-icircle`: unos términos, y líneas que empiezan con un ícono.
- `t-meters`: varios medidores de uso juntos en un grupo.
- `t-pills--fill`: de dos a cuatro opciones que se reparten el ancho.
- `t-row--sell`: el precio de un artículo y su botón para agregarlo, en una fila.
- `t-statehead`: la cabecera de una pantalla cuyo contenido es un estado.

### Changed

- `t-badge` neutra y `t-badge--muted` se distinguen dentro de una fila, un grupo, una tarjeta o una opción.
  - Antes: su fondo era igual al de la pieza.
  - Después: usan `--surface`.
  - Revisa: nada que cambiar.
- `EditableList` acepta filas con solo un nombre.
  - Antes: cada fila llevaba varios campos.
  - Después: puede llevar uno.
  - Revisa: nada que cambiar.
- Toda pieza que se toca muestra su propio presionado, como `t-iconbtn`, `t-choice` y `t-pill`.
  - Antes: algunas no cambiaban, el navegador pintaba el suyo encima y un enlace con forma de pieza conservaba su estilo de enlace.
  - Después: cada una pinta su forma, y los tonos al pasar el puntero y al presionar son más suaves.
  - Revisa: si quitabas a mano el estilo de enlace o el tono del navegador, ya no hace falta.

### Breaking

- Nada.

### Deprecated

- Nada.

## v0.3.0

### Added

- `EditableList`: agrega, edita, ordena y quita filas de campos. Quitar no pregunta: avisa con `onremove`, para que ofrezcas deshacer.
- `Grip`: el asa para ordenar, también con el teclado. Espacio levanta, las flechas mueven, Espacio o Enter sueltan y Escape regresa la fila a su lugar.
- `MultiChoice`: elige varias opciones. Con más de seis, una fila muestra las elegidas y abre una hoja con todas.
- `SortableLinks`: filas que abren su detalle al tocarlas y se ordenan con el asa.
- `Stepper` chico con `min={0}`: empieza en 0 sin quitar la línea, y con `maxText` anuncia el máximo.

### Changed

- `Sortable` usa la misma asa que las demás listas (`Grip`).
  - Antes: tenía la suya.
  - Después: se levanta con Espacio, se mueve con las flechas y regresa con Escape.
  - Revisa: una prueba que ordene con el teclado.

### Breaking

- Nada.

### Deprecated

- Nada.

## v0.2.2

### Added

- `./theme-boot.js`: un script para el `<head>` que pone el modo elegido antes del primer pintado, sin esperar a Svelte. Lee la misma `storageKey` que `Theme`.

### Changed

- Una raíz `.telar` sin `data-theme` hereda el modo.
  - Antes: era clara, también dentro de un ancestro oscuro.
  - Después: toma el modo del ancestro más cercano que lo tenga o, si no hay, el del sistema.
  - Revisa: si quieres una parte siempre clara, ponle `data-theme="light"`.
- `Theme` sin elección guardada no pone `data-theme`.
  - Antes: ponía `light` o `dark` según el sistema, y podía verse un destello claro al cargar.
  - Después: manda lo que hereda o el sistema. Un valor guardado que no es claro ni oscuro cuenta como sin elección.
  - Revisa: si lees `data-theme` para saber el modo, considera que puede faltar.

### Breaking

- Nada.

### Deprecated

- Nada.

## v0.2.1

### Added

- `Menu`: una opción acepta un ícono (`icon`). Con `center`, el menú se abre centrado bajo su botón.
- `Sheet.subtitle`: una segunda línea bajo el título.
- `Upload.centered`: una foto de perfil centrada, con su menú debajo.

### Changed

- El botón de copiar de `CodeDisplay` se toca en 44.
  - Antes: 40.
  - Después: se ve igual y su área es más grande.
  - Revisa: nada que cambiar.
- `Layer`: las capas se colocan contra la pantalla, igual que `Toast`.
  - Antes: en una página desplazada quedaban fuera de lugar, y abrir una hoja movía la página.
  - Después: usan `position: fixed`.
  - Revisa: nada que cambiar.
- `Layer`: `Sheet`, `ActionSheet` y `Dialog` entran y salen con movimiento.
  - Antes: aparecían de golpe.
  - Después: la hoja sube desde abajo y el diálogo aparece subiendo 8. Con menos movimiento, se desvanecen en 120 ms.
  - Revisa: una prueba que cuente con que se cierran al instante.
- `Menu` se alinea al borde derecho de su botón.
  - Antes: se alineaba al izquierdo.
  - Después: usa el izquierdo solo si no cabe.
  - Revisa: dónde se abre cada menú de tu producto.
- `Sheet`, `ActionSheet`, `Sortable` y `Scanner` se arrastran con el dedo.
  - Antes: el navegador tomaba el gesto para desplazar la página.
  - Después: el gesto es de la pieza.
  - Revisa: nada que cambiar.
- `Toast`: «Deshacer» es texto subrayado, y un botón con `t-link` se ve como enlace.
  - Antes: el navegador les ponía su fondo y su borde de botón.
  - Después: solo se ve el texto.
  - Revisa: nada que cambiar.
- `Tooltip` sale a los 500 ms.
  - Antes: al segundo.
  - Después: a la mitad del tiempo.
  - Revisa: nada que cambiar.
- Las cajas dentro de `.telar` cuentan su borde y su relleno en su ancho.
  - Antes: se sumaban al ancho.
  - Después: todo usa `box-sizing: border-box`.
  - Revisa: un ancho fijo tuyo con relleno dentro de `.telar`: ahora mide menos.

### Breaking

- Nada.

### Deprecated

- Nada.

## v0.2.0

### Added

- Telar trae componentes de Svelte, ya construidos, que se importan de `telar/components/`. Hasta aquí solo tenía clases y tokens.
- `ActionSheet`: una lista de acciones en una hoja. Desde 1024 es un menú.
- `CodeDisplay`: un código con su QR, dibujado sin conexión.
- `CodeInput`: un código que se escribe casilla por casilla.
- `Dialog`: una pregunta que hay que contestar.
- `Disclosure`: una sección que se pliega y recuerda cómo quedó.
- `Fab`: el botón de crear, que se pliega al desplazar.
- `Layer`: la base de lo que se abre encima, con su velo, Escape y el foco dentro.
- `LazyImage`: una imagen que carga al verse, con su lugar mientras llega y su aviso si falla.
- `Menu`: un menú de opciones que se recorre con el teclado.
- `OptionGroup`: elige una opción en un control segmentado, en muestras de color o en mosaicos.
- `PasswordField`: una contraseña que se muestra y se oculta.
- `RangeField`: dos campos que forman un rango, con un solo error.
- `Scanner`: lee un QR con la cámara. Usa `jsqr` donde el navegador no sabe leerlo.
- `ScrollBack`: el botón de regreso que aparece cuando la cabecera se va al desplazar.
- `Sheet`: una hoja que se arrastra, se extiende, abre secciones y pregunta antes de descartar.
- `Sortable`: una lista que se ordena con su asa o con el teclado.
- `Stepper`: una cantidad con menos y más. Mantenerlo presionado repite, y en el mínimo quita la línea.
- `SummaryBar`: la barra de resumen, que anuncia sus cambios.
- `TabBar`: la barra de pestañas, con su indicador y su conteo.
- `TextArea`: un campo que crece con su texto, de 104 a 240.
- `Theme`: el modo claro u oscuro. Sigue al sistema y guarda la elección en el dispositivo.
- `Toast`: un aviso que se va solo, con «Deshacer».
- `Tooltip`: el nombre de un botón de ícono.
- `Upload`: sube, cambia o quita una imagen, con su progreso y sus errores.

### Changed

- Nada.

### Breaking

- Las clases empiezan con `t-` y la raíz es `.telar`.
  - Antes: empezaban con `d-` (`d-btn`) y la raíz era `.dd`.
  - Después: `t-btn` y `.telar`, con los mismos nombres después del prefijo.
  - Revisa: cambia el prefijo de cada clase y el de la raíz en tu código. `d-frame` ya no existe.

### Deprecated

- Nada.

## v0.1.0

### Added

- `telar.css`: las piezas de Telar como clases `d-*`, sin nada que instalar aparte.
- `tokens.css`: los colores, la letra y las medidas como variables, en claro y en oscuro.
- `data-accent`: uno de nueve acentos (`anil`, `encino`, `teja`, `jade`, `cacao`, `grana`, `ciruela`, `ambar` y `lana`), donde lo pongas y en los dos modos.
- `data-type`: uno de seis pares de letra (`sobria`, `calida`, `elegante`, `firme`, `moderna` y `amigable`).
- `data-theme`: el modo claro u oscuro de una raíz `.dd`.

### Changed

- Nada.

### Breaking

- Nada.

### Deprecated

- Nada.
