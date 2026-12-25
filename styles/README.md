# styles

Las piezas que se usan solo con sus clases, y las reglas de `telar.css` que valen para todas.

## CSS-only pieces

Estas piezas son elementos nativos o contenedores. Se usan con sus clases `t-*` y el producto decide qué pasa al tocarlas. Algunas también tienen componente: Button (`Button`), Add button (`AddButton`), Bottom action (`BottomAction`), Lower zone of a sheet (`Sheet`), Field and input (`Field`), Public page header (`PubHead`), Badge (`Badge`), Meter (`Meter`), Card (`Card`), Card with actions (`Card`), Overview card (`OverviewCard`), Figures (`Figures`), Notice (`Notice`), Steps (`Steps`), Breadcrumbs (`Breadcrumbs`), Page head (`HeadPill`), Tab screen (`TabScreen`), Switch, check, radio (`Switch`), Check with its text (`Checkbox`) y Full-width row and its dots (`PageDots`). Las demás no tienen; de esas veinte, aquí van sus clases.

| Pieza | Clases |
| --- | --- |
| Icon | `t-ico`, `t-ico--20`, `t-ico--brand` |
| Button | `t-btn`, `t-btn--primary`, `t-btn--tonal`, `t-btn--secondary`, `t-btn--destructive`, `t-btn--text`, `t-btn--danger`, `t-btn--icon`, `t-btn--small`, `t-btn--block`, `t-btn--float`, `t-btn--flush`, `t-btn--center`, `t-btn-reason` |
| Add button | `t-add` |
| Bottom action | `t-actionbar` |
| Decision pair | `t-decide` |
| Lower zone of a sheet | `t-sheet-actions` |
| Place | `t-place`, `t-place-text` |
| Icon button | `t-iconbtn`, `t-iconbtn--primary`, `t-iconbtn--secondary`, `t-iconbtn--plain`, `t-iconbtn--danger`, `t-iconbtn--float`, `t-iconbtn--large` |
| Link | `t-link`, `t-link--inline` |
| Field and input | `t-field`, `t-input`, `t-label-row` |
| Public page header | `t-pubhead` |
| Docs top bar | `t-topbar`, `t-topbar-brand`, `t-topbar--compact`, `t-search` |
| Badge | `t-badge`, `t-badge--accent`, `t-badge--danger`, `t-badge--info`, `t-badge--success`, `t-badge--warning`, `t-badge--muted`, `t-badge--compact`, `t-badge--plain` |
| Skeleton | `t-skel`, `t-skel--line` |
| Meter | `t-meter`, `t-meters` |
| Card | `t-card`, `t-card-body`, `t-card--open`, `t-card--anil`, `t-card--teja`, `t-card--encino`, `t-card--photo` |
| Card with actions | `t-card--act`, `t-card-head`, `t-card-foot`, `t-card-sub-sep` |
| Overview card | `t-card--overview`, `t-figs` |
| Figures | `t-figs`, `t-figs-change` |
| Compact card | `t-card--compact` |
| Row | `t-row` |
| Row that opens its item | `t-row--open`, `t-row-open`, `t-row-cut` |
| Locked row | `t-row--locked`, `t-lock` |
| Group and line | `t-group`, `t-line`, `t-line-error`, `t-line-fields` |
| Description list | `t-dl`, `t-dl-2`, `t-dl-1`, `t-dl-row`, `t-dl-row--2` |
| Section and section head | `t-section`, `t-sechead` |
| Group of options | `t-fieldset` |
| Line items | `t-li`, `t-li-cards`, `t-li-t`, `t-li-b`, `t-li-p`, `t-li-r`, `t-li-total`, `t-total`, `t-item`, `t-items` |
| Empty state | `t-empty` |
| Notice | `t-notice`, `t-notice--info`, `t-notice--success`, `t-notice--warning`, `t-notice--danger`, `t-notice--action` |
| Steps | `t-steps`, `t-steps--compact` |
| Breadcrumbs | `t-crumbs`, `t-crumbs-sep` |
| Page head | `t-pagehead`, `t-pagehead--tab`, `t-headpill` |
| Tab screen | `t-screen`, `t-screen-body`, `t-tabbar-wrap` |
| Footer | `t-foot`, `t-foot--wide`, `t-minifoot` |
| Switch, check, radio | `t-switch`, `t-check`, `t-radio` |
| Check with its text | `t-checkline` |
| Choice row | `t-choice` |
| Card that opens fields | `t-opens`, `t-opens-fields` |
| Legal text | `t-legal`, `t-legal-date` |
| Page for reading | `t-read` |
| Pill | `t-pill`, `t-pills--scroll`, `t-pills--follow` |
| Row that sells | `t-row--sell`, `t-row-b`, `t-row-n`, `t-row-tags`, `t-row-price`, `t-thumb-empty`, `t-iconbtn--primary` |
| Photo card that sells | `t-card--sell`, `t-card-ph`, `t-card-tag`, `t-card-foot-sell`, `t-card-price`, `t-card-desc` |
| Price of a detail | `t-detail-price` |
| Grid of selling cards | `t-cardgrid` |
| Large photo card | `t-card--wide`, `t-card-plate` |
| Featured photo card | `t-card--feature` |
| Horizontal photo card | `t-card--side`, `t-card--side-sm`, `t-card-b` |
| Full-width row and its dots | `t-cardrow--full`, `t-dots` |

El marcado de cada pieza (qué elemento lleva cada clase y qué atributos de accesibilidad) está en el manual y en las galerías de su playground (ver `tests/playground/README.md`): los ejemplos y las pantallas del manual y `tests/playground/pieces/`.

### Icon

Las marcas de WhatsApp, Instagram y Facebook están en `icons.brand` de los tokens (simple-icons, CC0). Van en una sola tinta, la del contexto, con `t-ico t-ico--brand` (glifo de 20 en una caja de 24), nunca en los colores de la marca. Como botón de icono, el `aria-label` nombra la red y el negocio ("Instagram de la tienda"); al inicio de una línea van dentro de `t-icircle`.

### Button

Un botón de texto que actúa sobre el bloque de arriba (`t-btn--flush`, 01 Buttons, "Text button placement") se alinea con su texto: `t-btn t-btn--text t-btn--flush` empieza su caja, la que pinta al presionarlo, donde empieza el texto del bloque, con su letra o su ícono adentro, y mide lo que cualquier botón: 48 de alto, o, con `t-btn--small`, 40 a la vista y 44 al toque. Va así, por ejemplo, «Quitar» bajo el campo que quita o «Ver ubicación» bajo una dirección. Un botón de texto que va solo al final del contenido y actúa sobre toda la pantalla va centrado (`t-btn--center`), en un bloque o en una columna: por ejemplo, «Preguntar» al final del detalle de un elemento.

### Decision pair

El par de decisiones (`t-decide`, 01 Buttons, "Decision pair") cierra una hoja o una pantalla de flujo con dos respuestas que pesan lo mismo: un `div.t-decide` con sus botones `t-btn`, primero la otra respuesta, como secundaria (`t-btn--secondary`), y al final el siguiente paso, como primaria, o destructiva si quita algo. Posponer o saltar no es una respuesta del par: va como botón de texto centrado (`t-btn--center`) debajo de una sola primaria. Van lado a lado en columnas iguales, a 8, mientras cada etiqueta con 16 de cada lado cabe en media fila; si alguna no cabe, se apilan a todo el ancho con el siguiente paso arriba. Lo decide lo que dice cada botón, no el ancho de la pantalla. Una sola respuesta ocupa toda la fila. Las dos miden lo mismo sea cual sea su jerarquía, también su fondo al pasar o tocar: 48 de alto, o 40 si las dos son `t-btn--small`. Lleva 8 de aire arriba.

### Lower zone of a sheet

Eliminar va al final del cuerpo de una hoja, en su zona baja (`t-sheet-actions`): un `div.t-sheet-actions` como lo último del cuerpo, con un `t-btn t-btn--text t-btn--danger t-btn--block` 24 debajo de lo de arriba, y que abre la confirmación. Si no se puede eliminar, el botón lleva `disabled`, queda a la mitad y va en un `div.t-btn-reason`, con su razón debajo en una `t-help` centrada, ligada con `aria-describedby`. `t-sheet-delete` hace lo mismo con los dos y está deprecada: se quita en v0.16.0.

### Place

El lugar a donde va algo (`t-place`, 09b Detail sheet, "Place") se lee como información: un `div.t-place` con un `div.t-place-text` que lleva la dirección en un `span` (15/22) y, en `small` (13/18, muted), su referencia y su número, sin enlaces. Debajo, a 12, «Llamar» y «Ver ubicación» van en un `t-decide` como `a.t-btn.t-btn--text.t-btn--small` con su ícono a 20: terciarias del mismo ancho y de 44 de alto, porque la hoja ya tiene su primaria y su secundaria en sus decisiones. Si falta el teléfono o la ubicación, el botón que queda va a todo el ancho; sin los dos, no se escribe el `t-decide`. Sin referencia no se escribe su línea: nunca «Sin referencia». Nunca la dirección como enlace a la ubicación, ni las dos acciones cargadas a la izquierda, ni llamar y ubicación como botones de ícono.

### Field and input

Una acción de un campo, o de un par de campos como un rango, va en la línea de su etiqueta (`t-label-row`, página RangeField): un `div.t-label-row` con la `t-label` a la izquierda y un `t-btn t-btn--text t-btn--small` a la derecha, como «Quitar». Es una terciaria de 36, centrada con la etiqueta, y su caja, la de su fondo al presionar, termina en el borde derecho del campo. La línea mide lo mismo que sin la acción; el campo baja 4 (`gap` de 12 en el `t-field`), así el fondo nunca lo toca, y conserva todo su ancho.

### Docs top bar

La barra superior de un sitio de documentación (`t-topbar`, 10 Docs), como la del playground: la marca con su versión a la izquierda (`t-topbar-brand`, con un `t-badge`), y a la derecha la búsqueda (`t-search`, un botón de 280 con su texto y, cuando el producto lo conecta, el atajo en un `kbd`) y botones de icono de 44 (`t-iconbtn`) para el tema y el repositorio. Mide 64 con 24 a los lados; `t-topbar--compact` mide 56 con 8 a los lados, la búsqueda pasa a un botón de icono y los botones van sin fondo (`t-iconbtn--plain`). El ancho en que se compacta (720 en el playground) lo decide quien la usa: no es un punto de corte del sistema. No es la cabecera de una app (esa es 06 Navigation y 09 Desktop).

### Overview card

La tarjeta de resumen (`t-card--overview`, 05 Surfaces, "Overview card") dice cómo va algo que la persona tiene funcionando: un `article.t-card.t-card--act.t-card--overview` con su cabeza (`t-card-head`: el nombre en `h4`, en sans 500 16/22, y debajo un `span` con el estado como `t-badge--plain` y un `span` con «· regla»; al final, los ajustes de la cosa como `t-iconbtn t-iconbtn--plain` de 40, el único botón de ícono de la tarjeta) y, 20 abajo, sus tres cifras en un `dl.t-figs`: un `div` por cifra con su etiqueta en `dt` (13/18, muted) arriba de la cifra en `dd` (500 24/32, cifras tabulares), separadas 16 y repartidas en columnas iguales mientras cada una cabe en la suya; un valor o un nombre más ancho agranda su columna, y la cifra que no cabe junto a las otras baja completa a la línea de abajo. Si está programada no lleva cifras: un `p.t-card-sum` (15/22) dice cuándo empieza. Los ajustes van en la tarjeta desde la primera, aunque haya una sola, para que nada cambie de lugar cuando llega la segunda; la cabecera de la página es para lo de la página.

### Compact card

La tarjeta compacta (`t-card t-card--compact`) agrupa un conjunto de campos que se repite: lleva su título dentro, en `t-card-head` y en la voz del texto (500 16/22, como una fila), y sus campos sueltos debajo, nunca dentro de un grupo. Cada conjunto va en su propia tarjeta, también cuando hay uno solo. `t-card--compact` se quita en v0.16.0: en su lugar va `Card`, con el título en su cabecera (`title`) y los campos en su contenido.

### Row that opens its item

La fila que abre su elemento (`t-row t-row--open`, 05b Sheets, "Options live in the row") es una pieza CSS: un `div.t-row` con, primero, el botón del nombre (`button.t-row-open`, con el nombre y su `small`, que es también su nombre accesible) y, al final, el botón de opciones (`t-iconbtn t-iconbtn--plain`, que en un producto abre una `Sheet` con las acciones del elemento o es el disparador de un `Menu`). Todo el alto y el ancho de la fila es área de toque del botón del nombre (un `::after` lo estira sobre la fila), y solo lo interactivo de la fila (el botón de opciones y cualquier otro botón, enlace o campo) queda por encima: tocarlo hace lo suyo y nunca abre el elemento, mientras que tocar una miniatura, un precio o una insignia sí lo abre. Se ve al pasar el puntero, al presionar y con foco como una fila que lleva a otra pantalla (`a.t-row`), con el contorno de 1.5 dentro de la fila entera.

### Line items

Una línea de un pedido que ya no se puede pedir (`t-li t-li--edit is-off`) se ve apagada: su foto, su nombre, su precio y su stepper con la cantidad que tenía a la mitad, sin etiqueta, porque su lugar ya dice que no está disponible. Los botones del stepper llevan `disabled`: nadie cambia la cantidad y, cuando vuelve a haber, la línea regresa con ella; guardarla es del producto. Se quita deslizando, como cualquier línea. Mide exactamente lo mismo que una línea que se puede pedir, con detalle o sin él.

### Page head

Las dos acciones de una página van en una sola pastilla a la derecha de su cabecera (`t-headpill`, 06 Navigation, "Header actions"): un `div.t-headpill` con `role="group"` y sus dos `button.t-iconbtn.t-iconbtn--plain`, sin línea en medio: la pastilla pone el fondo y cada mitad, sin fondo propio, mide 48 × 44. A la izquierda va lo de más valor de la página, lo que más se repite o lo que crea; a la derecha, la alternativa: ⋮ con las opciones de la página (en el teléfono abre desde abajo una `Sheet` con las acciones y en una pantalla ancha, un `Menu`: el producto elige cuál monta), buscar o los ajustes de la página. Cada mitad responde sola al pasar y al tocar, como un botón de ícono suelto. El componente `HeadPill` dibuja este marcado con el nombre del grupo y sus acciones. Con una sola acción, el botón va solo, sin pastilla. Dónde van los ajustes se decide al diseñar la página: si la cosa puede ser varias, sus ajustes van en cada una desde la primera, y la cabecera es para lo de la página. Un título largo se corta con «…» antes de que la pastilla se mueva o se encoja.

### Tab screen

El marco de una pantalla de pestaña (`t-screen`, 06 Navigation, "Tab screen") es una columna de hasta 480, centrada, que se desplaza con la página: un `div.t-screen` con su cuerpo (`div.t-screen-body`: la cabecera `t-pagehead t-pagehead--tab` y el contenido, a 16 de los lados y 24 entre bloques) y, como hijos directos, la barra de pestañas en `div.t-tabbar-wrap` (fija a 24 del fondo, o justo arriba de la rayita de inicio en un iPhone que la tiene, y en Safari del iPhone unos 24 arriba de la barra de Safari, a 16 de los lados de la columna) y, si la hay, la barra de resumen (`t-sumbar-wrap`, 16 arriba de las pestañas). El cuerpo deja libre lo que está fijo: el último elemento se detiene 24 arriba de la barra de abajo. Telar lo calcula por lo que la pantalla contiene; ningún producto escribe ese espacio. Lo que pasa bajo las barras de abajo (las pestañas, la de resumen sobre ellas o la acción al pie) se difumina y se desvanece hacia el fondo de la página (`--surface`) mientras se desplaza: el desvanecido sube 56 arriba de la barra más alta y llega al borde en el color de la página, el que toma la barra de Safari. Al final de la lista, o si el contenido no llega a la barra, se apaga y el último elemento se ve completo y nítido. Es solo CSS (`::after` del cuerpo con una línea de tiempo de vista); un navegador sin líneas de tiempo no lo dibuja. Una pantalla sin pestañas es la misma sin `t-tabbar-wrap`: la barra de resumen va entonces en la línea de las pestañas, y el cuerpo, el foco y el desvanecido cuentan con ella. Si la barra de resumen lleva un seguimiento encima (`t-tracker` antes de `t-sumbar`, en el mismo `t-sumbar-wrap`), los tres cuentan también sus 64 y los 8 que los separan; cualquier otra cosa puesta ahí cuenta lo mismo, mida lo que mida. `TabScreen` arma el mismo marcado. Un vacío de lista (`t-empty`) como último bloque del cuerpo se centra solo en el espacio libre entre lo de arriba (los filtros) y la barra de abajo, y su botón es la única primaria de la pantalla. En un teléfono bajo (menos de 552 de alto), donde no cabe centrado, se compacta: sin ícono y con 16 de aire en lugar de 40, así el mensaje y el botón quedan a la vista sin desplazar; se va el ícono antes que el botón.

### Pill

La fila de pastillas que se desliza (`t-pills--scroll`, 02 Selection, "Scrolling pills") lleva secciones o filtros que pueden no caber: un `div.t-pills--scroll` con `role="group"` y sus `button.t-pill` con `aria-pressed`, puesto dentro del margen de 16 de la página. Llega a los dos bordes de la pantalla y se corta en el derecho, sin flechas ni sombras: el corte dice que hay más. La primera y la última pastilla respetan el margen al deslizar. Si caben, quedan juntas desde el margen, a 8, cada una de su ancho; nunca se estiran para llenar el ancho, porque la fila cambiaría de forma al agregar o quitar una sección. Para 2 a 4 opciones cortas y fijas que se reparten el ancho va `t-pills--fill`. Bajo un segmentado (`t-seg`), la misma fila filtra lo que el segmentado muestra.

La fila que sigue al contenido (`t-pills--follow`, sobre `t-pills--scroll`) es la forma de «En esta página» para el teléfono: se queda pegada arriba de una página larga, con la superficie detrás para que nada se vea debajo, y lleva 8 arriba y abajo. Va en un `nav`, y sus pastillas son enlaces `a.t-pill` a cada sección; la de la sección a la vista lleva `is-on` y `aria-current="true"`. `OnThisPage` con `pills` la dibuja y la mantiene. El producto ajusta `top` si tiene una barra superior y da a cada sección un `scroll-margin-top` que sume lo que queda encima.

### Row and photo card that sell

La fila y la tarjeta con foto que venden (04 Lists y 05 Surfaces, v140) son piezas CSS: miniatura de 48 o `t-thumb-empty` si la lista tiene fotos y ese elemento no, nombre en una línea (con puntos suspensivos, la excepción de la regla de no cortar texto), insignias bajo el nombre, precio a la derecha antes de agregar (17/24, 500, cifras tabulares; el anterior tachado debajo con `s`) y agregar como `t-iconbtn t-iconbtn--primary` de 44. La tarjeta reserva dos renglones para el nombre, pone el precio a la izquierda y agregar a la derecha, y las insignias en `t-card-tag` sobre la foto a 8. No disponible: insignia `t-badge--muted`, `is-off` en el precio y un chevron en lugar de agregar. Agregar es la excepción con nombre a un solo destino por tarjeta: sin opciones obligatorias agrega uno con lo predeterminado y el producto lo confirma con un Toast; con opciones obligatorias abre la hoja del elemento, y tocar fuera de agregar la abre también. Qué elementos muestran agregar es del producto. Sobre la foto va una sola marca, y solo del tiempo que le queda (`Badge` programado con su hora de inicio, `TimeLeft` en curso, en aviso o terminado) o de su descuento (`Badge` de acento con su valor); con los dos, el tiempo. Lo que puede ser una sección (destacados, favoritos, temporada, nuevos) no se marca.

### Price of a detail

El precio del detalle de un elemento (`t-detail-price`) se lee grande: un `p.t-detail-price` con el precio en un `b`, en la letra del texto a 24 y con números tabulares. Sin descuento va solo. Con descuento, a su lado va el precio anterior en un `s`, tachado, a 15 y en el color secundario, y al final la etiqueta del descuento (`Badge` de acento), los tres centrados en una fila a 8. Si no caben, la etiqueta baja a la línea siguiente, a 4, y ningún precio se corta.

### Grid of selling cards

La rejilla de tarjetas que venden (`t-cardgrid`, 05d Photo cards) pone las tarjetas de cuadrícula en dos columnas iguales que pueden encoger, con 16 entre ellas en los dos sentidos, también a 320; con un número impar, la última queda sola en su columna, del ancho de una. Las tarjetas de una fila miden lo mismo: la descripción va bajo el nombre y lo que sobra queda sobre el precio. Toda tarjeta que vende tiene 8 de margen interno, la foto concéntrica (radio 20) y el texto a 20 del borde, con el nombre en la letra del texto (500 16/24) hasta en dos renglones. Una tarjeta cuyo nombre es un enlace (`h4 > a`) se presiona completa: tocarla en cualquier parte, menos en su botón, lleva a su elemento, y toda la tarjeta muestra su presionado, también desde la foto (`a.t-card-ph`), que lleva al mismo elemento. Como una fila, no selecciona su texto al mantenerla.

### Large photo card

La descripción de la tarjeta con foto y acción (`p.t-card-desc`, 14/20 en el color tenue) se corta en un renglón; en la rejilla y en la fila de destacados, en dos. La tarjeta grande (`t-card t-card--photo t-card--sell t-card--wide`, 05d Photo cards) es para un elemento que vale por sí solo y va arriba, una por pantalla: ocupa toda la columna con foto 1:1, y su texto va en una placa de la superficie dentro de la foto (`t-card-plate`, a 16 de los bordes, con 8 dentro): el nombre hasta en dos renglones, una descripción hasta en dos que termina antes de la columna del botón, y el pie con el dato y el botón de icono de su acción, como en la cuadrícula. Con dos o más elementos que destacar, el producto usa la fila de destacados en lugar de la tarjeta ancha. El encabezado de la sección que lleva la tarjeta ancha puede decir hasta cuándo vale: un `span` en `t-sechead`, a la derecha del título, en 13/18 y el color tenue, con el texto que da el producto ("Hasta las 17:00").

### Featured photo card

La tarjeta de destacados (`t-card t-card--photo t-card--sell t-card--feature`, 05d Photo cards, "Featured row") mide una vez y media la de la rejilla y no se encoge: foto 1:1, nombre hasta en dos renglones y descripción hasta en dos (con puntos suspensivos si no caben) y el pie de la cuadrícula, el dato y el botón de icono primario de 44 de su acción. Va dentro de la fila de destacados, donde asoma la siguiente.

### Horizontal photo card

Las tarjetas horizontales que venden ponen la foto a la izquierda y el texto en `t-card-b` a su derecha: el nombre, la descripción y el pie con el dato y el botón de icono. La horizontal chica (`t-card t-card--photo t-card--sell t-card--side t-card--side-sm`) es la de cuadrícula en una lista: foto 1:1 de 88 y 104 de alto, con el nombre y la descripción en un renglón cada uno y el pie alineados con la foto. La horizontal destacada (`t-card t-card--photo t-card--sell t-card--side`) lleva foto 1:1 de 136 y mide 152: el nombre hasta en dos renglones y la descripción en uno. En las dos, el texto termina antes de la columna del botón. Varias destacadas van a todo el ancho en `CardRow` con `full`, de una en una, con `PageDots` debajo.

### Detail sheet

Una hoja de detalle (`t-sheet--detail`, 09b Detail sheet) enmarca su contenido con el mismo aire arriba y abajo: 24 bajo la cabeza, 16 entre bloques y 24 antes de sus decisiones; nunca más aire abajo que arriba. Su estado va en la cabeza, bajo el título: la línea de detalle es un `span.t-sheet-sub` con tres partes: el estado como `t-badge--plain` (símbolo y nombre en su tono, sin relleno), un `span.t-sheet-sub-sep` vacío y un `span` con el resto del detalle, sin el «·», centrada con el título. El punto lo dibuja Telar. Si la línea no cabe, el estado queda solo en la suya y el resto baja completo, sin punto; el resto se parte solo si tampoco cabe solo, y para que ahí ninguna línea empiece con un «·» propio del resto, escribe `&nbsp;` antes de él. El `span.t-sheet-sub-sep` va justo después del estado. Nunca el estado suelto arriba del contenido ni encima de las decisiones.

### Dialog without JavaScript

Una confirmación que tiene que abrir sin JavaScript es un popover con la caja del diálogo: un `div` con `popover`, `class="t-dialog"` y `role="alertdialog"`, abierto por un botón con `popovertarget` y con sus respuestas en `t-decide` (Cancelar como secundaria, con `popovertargetaction="hide"`). Mide y se coloca como el diálogo, sobre el velo (`::backdrop`), y Escape o tocar fuera lo cierran. Con JavaScript, el producto usa `Dialog`.

### Removed in v0.16.0

Se quitan en v0.16.0 los estilos de venta: la fila que vende (`t-row--sell`, `t-row-b`, `t-row-n`, `t-row-tags`, `t-row-price`, `t-thumb-empty`), la tarjeta que vende y sus tamaños grande y horizontales (`t-card--sell`, `t-card-ph`, `t-card-tag`, `t-card-foot-sell`, `t-card-desc`, `t-card-price`, `t-card--wide`, `t-card-plate`, `t-card--side`, `t-card--side-sm`, `t-card-b`), su rejilla (`t-cardgrid`), el precio del detalle (`t-detail-price`) y la rejilla de QR (`t-qrgrid`). Mientras tanto se ven igual; nada los reemplaza, así que copia sus reglas a tu código antes de subir. `t-qrtile` tampoco se escribe a mano: usa `QrCode`, que la sigue dibujando.

También se quitan en v0.16.0 los tintes de marca de la tarjeta (`t-card--anil`, `t-card--teja`, `t-card--encino`; los tokens `--tint-*` se quedan), sin reemplazo, y la tarjeta compacta (`t-card--compact`): usa `Card`, con el título en su cabecera y los campos en su contenido. Mientras tanto se ven igual.

## Held links

Al mantener presionado un enlace, el navegador abre su menú y, en el iPhone, una vista previa. La regla:

1. **Si no lleva a otra dirección, es un botón**, no un enlace.
2. **Ningún enlace abre ese menú:** ni uno que lleve a otra pantalla de la misma app, sea un control (botones, pestañas, navegación, opciones de menú, avisos con acción), una fila o tarjeta de un elemento (`a.t-row`, `a.t-card--photo`), una fila ancha de escritorio (`a.t-wrow`), un enlace de texto o uno dentro de un párrafo, ni uno que sale de la app, a otro sitio, a un chat, a `tel:` o a `mailto:`, tenga forma o sea de texto. Sigue siendo un enlace y al tocarlo lleva a su destino. Lo que Safari marca al mantener un enlace son los renglones de su texto con sus propias esquinas, nunca la forma de la pieza, y su vista previa no es de Telar; ningún estilo lo cambia.
3. **Lo que se tenga que copiar o compartir se ofrece con un botón.**

Un control con forma de botón, de pestaña o de opción tampoco se arrastra con el ratón en Chrome y Safari; una fila, una tarjeta o un enlace de texto sí, a otra pestaña. En una pantalla táctil, ningún enlace que se mantiene sin menú se arrastra: Safari lo levantaría con una placa propia.

En una computadora el clic derecho abre el menú de cualquier enlace, y el menú pedido con el teclado también.

Ningún control que se toca selecciona su texto al mantenerlo presionado: un botón, una fila, una pestaña, un elemento de navegación, una opción, un `summary`, la etiqueta de una casilla y los enlaces con forma de control. Lo que se tiene que copiar se ofrece con un botón. Una píldora (`t-pill`) y una opción de un control segmentado (`t-seg`) tampoco abren el menú de texto. El texto fuera de los controles (párrafos, títulos, valores, código, enlaces de texto) se selecciona como siempre, y lo que se escribe en un campo también, aunque el campo esté dentro de un control o de una etiqueta.

Para cambiar un enlace, sin tocar los demás: `data-hold="menu"` conserva el menú y `data-hold="none"` lo quita, como ya lo hacen todos. En los componentes es `hold` (`'menu'` o `'none'`) en cada elemento de `TabBar`, `SideNav` (la cuenta también), `SortableLinks`, `WideRows`, `CommandPalette` y `Menu`; `hold` en `Tracker` y `WalletButton`; `triggerHold` en `Menu`; `langHold` y `historyHold` en `PubHead`, y `closeHold` en `Scanner`. Los enlaces de `OnThisPage` no se cambian.

En Safari del iPhone basta con `telar.css` para el menú. Chrome en Android necesita además `telar/hold.js`, un script sin dependencias que cancela ese menú solo cuando se pide con el dedo sobre un enlace de la app. `hold.js` también hace que el iPhone muestre el estado presionado de cada control: Safari solo pinta `:active` bajo un elemento que escucha `touchstart`, y el script lo escucha en todo el documento, sin frenar el desplazamiento. Cada componente ya lo trae. Un producto que usa solo las clases lo carga una vez, como `theme-boot.js`:

```html
<script src="/hold.js" defer></script>
```

Cópialo desde `node_modules/telar/dist/svelte/shared/hold.js`, o impórtalo con `telar/hold.js` desde tu empaquetador. Firefox para Android no está cubierto.

`hold.js` también deja fuera del formulario los campos cerrados de una tarjeta que abre campos (`t-opens`): deshabilita su `fieldset` mientras su opción o su casilla está sin elegir. Sin JavaScript los campos se ocultan igual, pero el navegador los envía.

## Scrollbars

Una caja dentro de `.telar` que se desplaza dibuja una barra delgada con la parte que se mueve en `--line-strong` y el carril transparente, así que sigue al tema; una fila que esconde su barra la sigue escondiendo.

## Public and internal pieces

`styles/pieces.json` dice de cada clase `t-*` de `telar.css` si es `public` o `internal`. Pública es la que un producto escribe en su marcado, tal como la muestran los ejemplos del manual y este README; interna es la que solo dibujan los componentes o sus propias piezas, y no se usa en el marcado ni en las pruebas del producto. Telar solo promete mantener lo público: lo interno puede cambiar o desaparecer sin migración. Una clase de `telar.css` que falte en `pieces.json` o no diga cuál es hace fallar `npm test` y la nombra. Un producto puede personalizar los tokens (las variables de `tokens.css`) y los niveles de las capas (`--z-bar`, `--z-sheet`, `--z-dialog` y `--z-toast`; subir solo `--z-sheet` basta, porque el diálogo y la paleta quedan un nivel arriba de la hoja y el Toast, otro más arriba, y `--z-dialog` o `--z-toast` solo se definen para fijar un nivel propio); todo lo demás puede cambiar sin migración. El manual lo muestra en Foundations, Public API, que lee `pieces.json` y los tokens al construirse.
