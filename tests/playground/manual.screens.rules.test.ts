import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { all, drawn, links, textOf } from './server-drawn';
import { movedPages, renamedSections } from './manual/routes';
import { sectionsOfManual } from './manual/sections';

/**
 * The rules of the pages that teach to build a screen, by section: the idea each one starts with and what only it says. A page keeps
 * every one of them, once, and says them in words: it draws no example.
 */
const rules: Record<string, Record<string, [idea: string, says: string][]>> = {
	'foundations/screens-and-order': {
		kinds: [
			['Página.', 'Un lugar principal de la app. Se llega a él desde la barra de pestañas en el teléfono o desde la navegación lateral en la computadora. A él se vuelve y lo que guarda sigue ahí.'],
			['Hoja.', 'Una tarea sobre el lugar donde estás: el lugar se sigue viendo detrás y, al cerrarla, sigues donde estabas. Una sola acción principal; nunca otra hoja encima. Es del teléfono: en tableta, el producto usa un diálogo, y en computadora, un diálogo o un panel lateral.'],
			['Sección.', 'Un paso dentro de la tarea de una hoja. Ocupa la misma hoja y su flecha regresa al paso anterior, sin cerrar la tarea.'],
			['Diálogo.', 'Una pregunta que detiene todo y hay que contestar antes de seguir, como confirmar algo que no se deshace. En tableta y computadora, también una tarea corta con campos.'],
			['¿Regresas o vuelves?', 'Si al terminar regresas a donde estabas, es hoja. Si es un lugar principal al que se vuelve, es página.'],
			['La dirección no decide.', 'Una hoja también puede tener su propia dirección, para el botón de atrás y para compartir, y abrirse desde varios lugares sin dejar de ser hoja.'],
			['Cambiar de pestaña.', 'Cambiar de pestaña es un paso corto de lado: vas a otro lugar del mismo nivel, y la barra se queda donde está.'],
			['Una tarea encima.', 'Una tarea encima sube desde abajo: la hoja llega sobre el lugar, que se sigue viendo detrás, y al cerrarla baja por donde llegó.'],
			['Un paso más adentro.', 'Un paso más adentro de la tarea pasa dentro de la misma hoja, que no se mueve: primero sale lo que había y después entra lo nuevo, con un tramo corto desde la derecha; al regresar, al revés.']
		],
		rows: [
			['Siempre una hoja.', 'En el teléfono, una fila siempre abre una hoja, nunca una página: la página es un lugar principal, y lo que se abre desde una fila es una tarea sobre ese lugar.'],
			['El detalle, según el tamaño.', 'El detalle de un elemento va en hoja en el teléfono, en diálogo en tableta y en panel lateral en computadora.'],
			['Hasta tres secciones.', 'Lo que sigue dentro de la hoja son secciones, hasta tres niveles debajo de la hoja, con una confirmación encima si hace falta. Una cuarta sección no se abre: las tres siguen como estaban.'],
			['Lo que abre su propia sección.', 'Lo que abre su propia sección, como recortar una foto o elegir de una lista de más de seis opciones, va en la hoja o, a lo más, en su segunda sección.'],
			['Cómo se sale de cada una.', 'La hoja lleva su X. Cada sección lleva su flecha, y su subtítulo dice de dónde viene. Todas tienen la altura de la hoja.']
		],
		options: [
			['Tocar la fila.', 'Tocar la fila abre la hoja para editar el elemento.'],
			['Lo demás, en su menú.', 'Lo demás que se puede hacer con el elemento está en el menú de su fila: en el teléfono es una Sheet con las acciones y en escritorio un Menu; el producto elige cuál monta.'],
			['Sin menú en la hoja.', 'La hoja de edición no lleva menú.']
		],
		places: [
			['En el pie.', 'Lo que decide el producto, siempre a la vista: la acción que termina la hoja u otra sobre todo el elemento, como Guardar o Eliminar.'],
			['Arriba a la izquierda.', 'Salir: cerrar con la X o regresar con la flecha.'],
			['En la cabecera.', 'Una sola acción sobre lo que la hoja muestra, en una hoja de consulta, como Compartir.'],
			['En el menú de la fila.', 'Acciones sobre todo el elemento que no son el fin de la hoja, como Duplicar, Compartir, Ocultar o Eliminar. La destructiva va al final, separada.'],
			['En el cuerpo, en su fila.', 'Acciones sobre una parte del elemento, como quitar una opción con un botón de ícono de peligro.'],
			['Al final del contenido.', 'Acciones sobre todo el elemento, en su hoja de edición, como Eliminar. Se desplazan con el contenido; la que debe verse siempre va en el pie.'],
			['Encima, un diálogo.', 'Confirmar lo que no se deshace, como «¿Eliminar este elemento?», después de elegirlo en el menú de la fila o al final de la hoja.']
		],
		buttons: [
			['Primaria.', 'Una, como máximo, por pantalla u hoja: el siguiente paso. Si no hay uno claro, no hay primaria.'],
			['Secundaria.', 'Una, como máximo, y solo junto a la primaria: la otra respuesta de la misma decisión. Forman el par.'],
			['Terciaria.', 'Las que hagan falta, de dos en dos como máximo por fila: acciones sobre un dato (llamar, ver ubicación) o la otra respuesta cuando ya hay una secundaria en pantalla. Con más de dos juntas, una lista de acciones o un menú.'],
			['De ícono, en la cabecera.', 'Una sola, o una pastilla de dos: a la izquierda, lo de más valor; a la derecha, la alternativa.'],
			['De ícono, en una tarjeta.', 'Una: los ajustes de la cosa misma.'],
			['En una hoja con decisiones.', 'Por ejemplo, una primaria y una secundaria en ellas, y un par de terciarias para actuar sobre el lugar.'],
			['Juntos, iguales.', 'Botones juntos siempre miden lo mismo.']
		],
		create: [
			['En la cabecera.', 'Crear va en la cabecera de la pestaña, a la izquierda de la pastilla (t-headpill), o solo si no hay alternativa: en TabScreen, con actions.'],
			['Con buscar.', 'Crear y buscar comparten la pastilla, con crear a la izquierda.']
		],
		notices: [
			['Según su alcance.', 'Lo que afecta a toda la pantalla va arriba del contenido; lo de una sección, al inicio de esa sección.'],
			['Los controles no se mueven.', 'Los controles fijos no se mueven. Lo que se usa a cada rato (el selector de estados, los filtros) va siempre bajo el título. Los avisos que aparecen y desaparecen van debajo de esos controles, nunca encima, para no empujarlos.'],
			['El aviso no repite.', 'El aviso no repite al control. Si un ajuste está en un estado que importa, por ejemplo algo en pausa, un aviso lo dice y lleva la acción que va al lugar donde se cambia (Notice con acción, 07 Feedback); el control vive en la hoja de ajustes, no al lado del aviso.'],
			['Un aviso nunca flota.', 'El toast, arriba, solo cuenta el resultado de algo que hiciste; lo que cambia lo que ves (un total, un precio) es aviso, porque hay que poder releerlo.'],
			['Un tema, un lugar.', 'Un mismo asunto (por ejemplo, los avisos en el teléfono) vive siempre en el mismo lugar y con la misma forma, sin importar su estado.']
		],
		order: [
			['Orden por trabajo.', 'Primero lo que espera una acción ahora, luego lo que se usa seguido, luego la configuración y, al final y plegado, lo que se consulta poco (04c Disclosure). Lo destructivo vive en el menú.'],
			['Agrupar por objeto.', 'Juntas las cosas que hablan del mismo objeto o cambian juntas. El título de la sección nombra el objeto. Más de siete, se parte o es su propia pantalla.'],
			['Un orden declarado.', 'Cada lista dice su orden: tiempo, alfabético o el que eligió quien la administra. Nunca como salga.'],
			['Las pestañas.', 'La tab bar lleva a los 3 a 5 lugares que se visitan cada semana (06 Navigation).'],
			['Lo que configura un lugar.', 'Lo que configura un lugar cuelga de él. Si una pestaña solo configura a otra, es una pantalla bajo esa otra, con su entrada donde se usa.']
		],
		empty: [
			['Centrado en lo libre.', 'En una pantalla de pestaña, el vacío de una lista se centra solo en el espacio entre los filtros y la barra de abajo: es el último bloque del contenido y toma el aire de arriba y de abajo por igual.'],
			['Una sola primaria.', 'Su botón es la única primaria de la pantalla: crear en la cabecera va como botón de ícono.'],
			['En un teléfono bajo.', 'Se compacta: sin ícono y con menos aire, con el mensaje y el botón a la vista. Donde no cabe centrado, se va el ícono antes que el botón: nunca el botón tapado por la barra.']
		],
		locked: [
			['En su pestaña.', 'La pestaña existe; arriba va la fila y abajo, el estado vacío de la pantalla.'],
			['En los ajustes.', 'La misma fila va debajo del grupo del plan, como la acción de esa sección.']
		],
		settings: [
			['Una hoja por lugar.', 'Los ajustes de un lugar viven en su hoja de ajustes, que se abre con un botón de icono (tune) a la derecha del título de la pantalla de pestaña, del mismo tipo que cerrar y regresar, siempre en ese lugar (Navigation, Header).'],
			['La hoja de siempre.', 'Es la hoja de Sheets sin cambios: expandida si no cabe, cerrar a la izquierda, "Ajustes de …" con el lugar como subtítulo, secciones con su nombre afuera y Guardar en la cabecera.'],
			['Donde cambia algo.', 'Cada ajuste vive donde cambia algo. Un ajuste que solo cambia cómo funciona un lugar vive en la hoja de ajustes de ese lugar, no en la pantalla ni en los ajustes generales. Los ajustes generales guardan solo lo que toca a todo el producto. Ningún ajuste está en dos lugares.'],
			['Un solo renglón.', 'Una sola medida de renglón dentro de un grupo, sea switch (Lists) o renglón que navega (Sheets): texto a 16 del borde, 12 arriba y abajo, 16 px. Así un ajuste con switch y uno que abre algo se leen con el mismo peso.'],
			['Listas como sección.', 'Lo que tiene su propia lista abre como sección de la hoja (Sheets, Section), nunca como otra hoja.'],
			['Solo switches, sin Guardar.', 'Excepción: una hoja de ajustes hecha solo de switches no lleva Guardar. Cada switch aplica al tocar (Selection), la hoja cierra con X y una línea de ayuda lo dice ("Los cambios se aplican al tocar."). Si la hoja mezcla switches y campos, los switches siguen aplicando al tocar y Guardar guarda solo los campos (Sheets).']
		]
	},
	'foundations/screen-flows': {
		zones: [
			['Arriba.', 'A 8 de la orilla: regresar a la izquierda si hay a dónde y ayuda a la derecha.'],
			['Contenido.', 'Anclado arriba y alineado a la izquierda.'],
			['Abajo.', 'Fijo: la acción principal a todo el ancho, el lugar de la acción de texto (reservado aunque no haya) y el mini pie.']
		],
		head: [
			['El título.', 'El título de la pantalla arranca en la línea, en la letra de títulos (28/36).'],
			['La frase.', 'La frase, si la hay, va 8 debajo, en gris (16/24), y los campos siguen 20 debajo; sin frase, los campos siguen 20 debajo del título, sin hueco.'],
			['El aviso.', 'Un aviso de la pantalla va en notice: 8 debajo del título, o 8 debajo de la frase si la hay, y los campos siguen 20 debajo del aviso; sin título no se dibuja.'],
			['Con el componente.', 'En FlowScreen son title y subtitle; sin título no dibuja cabecera, y una pantalla de estado conserva el título de su state head.'],
			['Con solo las clases.', 'La misma cabecera es un div con t-flow-head, su h1, su p y el aviso dentro de t-flow-notice.'],
			['El texto es del producto.', 'El texto lo pone cada producto; Telar solo da su lugar y su letra.']
		],
		lines: [
			['Tres líneas.', 'El título empieza en una de tres líneas, medidas desde arriba del teléfono: alta 112, media 176, baja 240.'],
			['Un estado, en la baja.', 'En la baja, un estado lleva el state head, con el título en la línea y el icono arriba.'],
			['Cuál tomar.', 'Cada pantalla toma la más baja en la que su variante más alta termine al menos 80 arriba de la acción principal.']
		],
		tones: [
			['Solo cambian el círculo y sus textos.', 'Las pantallas de estado son FlowScreen, en la línea baja: el contenido arranca en la misma línea y la acción principal se queda al pie, así que entre estados solo cambian el círculo y sus textos.'],
			['El símbolo y el tono de su badge.', 'El círculo lleva el mismo símbolo y el mismo tono que su badge, para saber de un vistazo si espera, si algo falta, si salió bien o si falló.'],
			['Un tono por estado.', 'En espera es tenue (t-statehead--muted), en curso va en información (t-statehead--info), requiere atención va en advertencia (t-statehead--warning), hecho en éxito (t-statehead--success) y falló en peligro (t-statehead--danger).']
		],
		keyboard: [
			['La misma línea que lo que sigue.', 'Recupera tu acceso usa la línea baja, como el estado que le sigue.'],
			['El contenido sube, la acción no.', 'Al abrirse el teclado, el contenido sube a la línea alta y la zona de abajo se queda en su lugar, con su pie y su lugar reservado, aunque el teclado la tape: nunca sube sobre el contenido.'],
			['Al cerrarse.', 'Al cerrarse el teclado, el contenido regresa a su línea.']
		],
		legal: [
			['Los términos se leen.', 'Los términos son una página para leer (t-read): una columna centrada que no pasa de 640 de ancho, con el margen de las demás páginas en el teléfono y su cabeza, sus secciones y su pie a 24. Sus listas (t-legal) llevan sangría, la letra de los párrafos y 8 entre puntos.'],
			['Términos actualizados.', 'Términos actualizados es un paso para entrar: pantalla con las tres zonas, sin ayuda ni regresar; cerrar sesión es su acción de texto.'],
			['Lo nuevo.', 'Lo nuevo es una hoja que sale una vez y te deja donde estabas: cada novedad es una línea con su icono en un círculo de 40 con el tinte del acento (t-icircle), que dice qué se agregó. Entendido la cierra.']
		],
		rules: [
			['La línea es de la pantalla.', 'La línea es de la pantalla, no de la variante: el título y la acción principal no cambian de lugar entre variantes (error, bloqueo, estado). Si dos pantallas se siguen (enviar y enviado), comparten línea.'],
			['Una acción principal.', 'Una acción principal por pantalla, primaria y a todo el ancho, siempre en el mismo lugar abajo.'],
			['La acción de texto.', 'La acción de texto (salir, cerrar sesión) va bajo la principal como botón de texto de 48 (Buttons). Su lugar se reserva aunque no haya, para que la principal no suba.'],
			['El enlace, junto al campo.', 'Un enlace a otra pantalla (olvidé mi contraseña) es enlace suelto, bajo el campo al que se refiere.'],
			['El aviso, bajo el título.', 'Un aviso de la pantalla (bloqueado) va bajo el título, o bajo la frase si la hay, y no entre los campos, para que el contenido no crezca hasta la zona de abajo.'],
			['Estados con state head.', 'Un estado (enviado, vencido, desactivado, sin conexión) usa el state head (Feedback): el título en la línea y el icono arriba (línea − 64). La línea la pone el state head: si la pantalla empieza con él, va en la baja sola (icono de 176 a 224, título en 240), así la flecha de regresar y el icono nunca se encuentran. Con teclado abierto manda la alta. La acción va en la zona de abajo.'],
			['Estados en su tono.', 'El círculo de un estado lleva el símbolo y el tono del badge de ese estado, nunca el acento. Una pantalla de estado es FlowScreen, nunca centrada.'],
			['La acción, tras el contenido.', 'La acción va al pie, sobre el área segura de abajo, cuando el contenido cabe; si no cabe, va 20 debajo de él y se llega a ella desplazando. Nunca tapa el contenido, así que no lleva sombra.'],
			['Aceptar términos.', 'Es un check de 20 con su etiqueta en 16/24, la medida del enlace suelto, en un renglón; los enlaces van dentro del texto. No es una choice row.'],
			['Términos y privacidad.', 'Términos y privacidad son pantalla, con regresar: títulos de apartado en sans 18/26, peso 500 (como t-section) y el texto en la letra de interfaz, 16/24, con 24 entre apartados. Desde la casilla, al regresar, el formulario conserva lo escrito.']
		]
	},
	'foundations/desktop-screens': {
		board: [
			['Zonas.', 'Navegación lateral (Desktop, Side navigation), contenido y panel de detalle. Los tres son bloques en la página con 16 de margen y 24 entre ellos; ninguno flota sobre otro.'],
			['Navegación.', 'Abierta (248) desde 1280; debajo empieza recogida (72). Se abre y se recoge con el botón de arriba, y se recuerda. Debajo de 1024 la reemplaza la barra de pestañas flotante; lo que en escritorio es una fila propia (Secciones) en el teléfono vive dentro de su lugar.'],
			['Sin nada abierto.', 'Con la navegación abierta caben las tres columnas de tarjetas.']
		],
		panel: [
			['El detalle, según el tamaño.', 'Tocar una tarjeta la marca con un contorno del acento y abre su detalle: en computadora, un panel a la derecha (400; 360 en una ventana de menos de 1280); en tableta, un Dialog, y en el teléfono, una Sheet.'],
			['El panel y la navegación.', 'Abrir el panel recoge la navegación; cerrarlo la regresa como estaba.'],
			['Las columnas.', 'Con el panel abierto, las columnas se angostan y siguen completas.']
		],
		narrow: [
			['Columnas completas.', 'Un tablero muestra sus tres columnas cuando caben de al menos 280; se angostan, nunca se cortan ni se recorren de lado. Si no caben, el tablero pasa al control segmentado del teléfono con una sola columna.'],
			['En una ventana de 1024.', 'Caben las tres columnas sin panel. Con el panel abierto solo cabe una: aparece el control segmentado.']
		],
		dialog: [
			['Modo de vista.', 'En computadora, el producto puede poner junto a cerrar un botón (open_in_full) que cambia el panel por un diálogo centrado de 560 con velo; close_fullscreen lo regresa. Se recuerda para el siguiente. La tableta solo tiene el diálogo y el teléfono, solo la hoja.'],
			['Una pregunta a la vez.', 'La confirmación es un Dialog. Aparece encima del panel, de la hoja o del diálogo del detalle, y Volver lo deja como estaba. Nunca dos preguntas a la vez.']
		],
		tablet: [
			['Una columna.', 'El tablero va en una columna con el control segmentado.'],
			['El detalle, en un diálogo.', 'El detalle se abre en un Dialog. Qué lleva su pie, y si las decisiones se quedan fijas ahí, lo decide cada producto.']
		]
	},
	'foundations/detail-sheet': {
		states: [
			['Al abrir.', 'Abre a dos tercios, con la tarjeta marcada detrás. Cabecera: X, título y hora; sin check y sin menú. Rechazar y Aceptar van en dos columnas; una solicitud corta las muestra sin desplazar.'],
			['Si es largo.', 'Si el contenido no cabe, se desplaza dentro de la hoja, y la persona puede subirla a altura completa, como cualquier hoja. Unas decisiones al final del contenido aparecen al terminar de leer.'],
			['Mientras espera.', 'Al tocar Aceptar la hoja deja de responder al instante; pasados 300 ms, Aceptar muestra el indicador y "Aceptando" (Buttons). Mientras tanto, Rechazar y la X no responden.'],
			['Al rechazar.', 'Rechazar pide confirmar con un Dialog encima de la hoja. Volver regresa a la hoja como estaba.'],
			['Al decidir.', 'La hoja se cierra, la tarjeta sale de su columna y un toast lo confirma (Toast).'],
			['Con una sola acción.', 'Un elemento con una sola acción la lleva al final a todo el ancho. Sin acciones, el contenido termina sin botones.'],
			['Las opciones, desde la tarjeta.', 'La hoja de detalle no tiene menú. Las opciones del elemento se abren desde el ⋮ de su tarjeta, en una Sheet con las acciones; lo destructivo va al final y pide confirmar. Una tarjeta sin opciones no lleva ⋮.']
		],
		rules: [
			['Una pieza por tamaño.', 'El detalle de un elemento va en una Sheet en el teléfono, en un Dialog en tableta y en un SidePanel en computadora, con el mismo contenido y las mismas acciones.'],
			['Solo se lee.', 'La hoja de detalle no edita nada, así que no lleva check: cierra con la X, deslizando hacia abajo o con Escape.'],
			['Un botón a la derecha, cuando mucho.', 'A la derecha de la cabecera va a lo más un botón; en el teléfono, ninguno además de la X. El modo de vista (open_in_full) es del panel, en computadora.'],
			['El estado, en la cabeza.', 'El estado va bajo el título: primero en la línea de detalle y centrado con ella, con su símbolo y su nombre, en su tono y sin relleno. Nunca suelto arriba del contenido ni encima de las decisiones: la cabeza dice qué es y en qué va. Si la línea no cabe, el estado queda solo y lo demás baja, sin el punto.'],
			['El mismo aire arriba y abajo.', '24 bajo la cabeza, 16 entre bloques y 24 antes de las decisiones (t-sheet--detail): nunca más aire abajo que arriba, o el contenido se ve apilado arriba.'],
			['Sin menú propio.', 'Las opciones del elemento viven en el ⋮ de su tarjeta o fila; en escritorio el panel conserva su botón de opciones.'],
			['Las decisiones, al final.', 'Dos van en dos columnas, la secundaria a la izquierda y la principal a la derecha; una sola, a todo el ancho. El producto elige si se desplazan con el contenido o se quedan fijas en el pie.'],
			['También en la tarjeta.', 'Las mismas decisiones siguen en la tarjeta, para decidir sin abrir el detalle.'],
			['El lugar se lee.', 'El lugar se lee como información, en pequeño y sin enlaces: dirección, referencia y número; la línea que falta no se escribe, nunca «Sin referencia». Llamar y Ver ubicación van debajo como un par de terciarias del mismo ancho, porque la hoja ya tiene su primaria y su secundaria en sus decisiones; si solo hay una, va a todo el ancho, y sin ninguna queda la información (t-place).'],
			['Una decisión a la vez.', 'Ocupada una decisión, la otra y la X no responden hasta que termina. Lo que no se deshace se confirma con un diálogo encima de la hoja, uno a la vez.']
		]
	}
};

const plain = (markup: string) => markup.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

describe('the pages that teach to build a screen', () => {
	for (const [path, sections] of Object.entries(rules)) {
		const source = readFileSync(fileURLToPath(new URL(`./manual/pages/${path}.svelte`, import.meta.url)), 'utf8');
		const page = source.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');

		it(`${path} says each of its rules once, in its section, as a point that starts with its idea`, () => {
			const written = Object.fromEntries(
				[...page.matchAll(/<section data-section="([^"]+)">([\s\S]*?)<\/section>/g)].map(([, name, inside]) => [name, [...inside.matchAll(/<li><b>([^<]+)<\/b>([\s\S]*?)<\/li>/g)].map(([, idea, says]) => [idea, plain(says)])])
			);
			expect(Object.fromEntries(Object.entries(written).map(([name, points]) => [name, points.map(([idea]) => idea)]))).toEqual(Object.fromEntries(Object.entries(sections).map(([name, points]) => [name, points.map(([idea]) => idea)])));
			const whole = plain(page);
			for (const [name, points] of Object.entries(sections)) {
				for (const [index, [idea, says]] of points.entries()) {
					expect(written[name][index][1], idea).toBe(says);
					expect(whole.split(says), idea).toHaveLength(2);
				}
			}
		});

		it(`${path} draws no example, only its words`, () => {
			expect(source).not.toMatch(/<(Modes|Sample|svg|iframe|img|table)\b/);
		});
	}

	/** What a section of a page says as it is drawn. */
	const section = (page: Element, name: string) => textOf(page.querySelector(`section[data-section="${name}"]`)!);

	it('Screens and order defines each piece for the person who uses the app and what each of the three movements means (TELAR-459)', () => {
		const page = drawn('screens-and-order');
		const kinds = Object.fromEntries(all(page, 'section[data-section="kinds"] ul.rules > li').map((node) => [node.querySelector('b')!.textContent!, textOf(node)]));
		expect(kinds['Página.']).toContain('Un lugar principal de la app');
		expect(kinds['Página.']).toContain('desde la barra de pestañas en el teléfono o desde la navegación lateral en la computadora');
		expect(kinds['Hoja.']).toContain('Una tarea sobre el lugar donde estás');
		expect(kinds['Hoja.']).toContain('el lugar se sigue viendo detrás y, al cerrarla, sigues donde estabas');
		expect(kinds['Sección.']).toContain('Un paso dentro de la tarea de una hoja');
		expect(kinds['Diálogo.']).toContain('Una pregunta que detiene todo');
		// What a row opens has its own section
		expect(section(page, 'rows')).toContain('En el teléfono, una fila siempre abre una hoja, nunca una página');
		expect(kinds['Cambiar de pestaña.']).toContain('un paso corto de lado');
		expect(kinds['Una tarea encima.']).toContain('sube desde abajo');
		expect(kinds['Un paso más adentro.']).toContain('pasa dentro de la misma hoja, que no se mueve');
		// The rule of three levels that made a page of a deep sheet no longer stands
		expect(section(page, 'kinds')).not.toContain('ya es pantalla');
		expect(page.querySelector('section[data-section="kinds"] > h2')!.textContent).toBe('Page, sheet, section or dialog');
	});

	it('Screens and order tells once what the rules said twice, and links to Screen flows', () => {
		const page = drawn('screens-and-order');
		const text = textOf(page);
		expect(text).not.toContain('tres líneas para el título');
		expect(text).not.toContain('El aviso va debajo de los controles, encima del contenido');
		expect(section(page, 'notices')).toContain('un aviso lo dice y lleva la acción que va al lugar donde se cambia');
		expect(section(page, 'notices')).toContain('Los avisos que aparecen y desaparecen van debajo de esos controles, nunca encima');
		expect(textOf(page.querySelector('section[data-section="settings"] > h2 + ul > li:first-child')!)).toContain('se abre con un botón de icono (tune) a la derecha del título de la pantalla de pestaña, del mismo tipo que cerrar y regresar, siempre en ese lugar (Navigation, Header).');
		expect(text.match(/\(tune\)/g)).toHaveLength(1);
		expect(links(page)).toEqual(['foundations/screen-flows']);
	});

	it('Desktop screens keeps each rule in the section of the screen it tells about, with its values', () => {
		const page = drawn('desktop-screens');
		expect(all(page, 'section > h2').map((node) => node.textContent!.trim())).toEqual(['Board', 'Detail in the side panel', 'Fewer than three columns', 'View mode and confirmation', 'Tablet']);
		for (const [name, fact] of [
			['board', 'con 16 de margen y 24 entre ellos'],
			['board', 'Abierta (248) desde 1280; debajo empieza recogida (72).'],
			['panel', 'en computadora, un panel a la derecha (400; 360 en una ventana de menos de 1280); en tableta, un Dialog, y en el teléfono, una Sheet.'],
			['narrow', 'caben de al menos 280'],
			['dialog', 'un diálogo centrado de 560 con velo'],
			['dialog', 'Nunca dos preguntas a la vez.']
		]) expect(section(page, name), fact).toContain(fact);
	});
});

// What was in a page of components is no longer there, and the address it had leads to where its rules are now
describe('the sections that taught to build a screen in a page of components', () => {
	const sections = sectionsOfManual();
	const idsOf = (page: string) => sections[page]?.map(({ id }) => id) ?? [];

	it.each(Object.entries(renamedSections).filter(([page]) => page.startsWith('components/')))('%s keeps none of them, and each one is in a page of Foundations, or in the page of its own component', (page, moved) => {
		// What only changed its name, or is now a state of another example, stays in its page
		for (const [old, now] of Object.entries(moved).filter(([, now]) => !now.startsWith('#'))) {
			expect(idsOf(page), old).not.toContain(old.slice(1));
			const [path, id] = now.split('#');
			expect(path, old).toMatch(page === 'components/buttons' && old.includes('link') ? /^components\/link$/ : /^#(demo-)?header-/.test(old) ? /^components\/app-bar$/ : /upload|crop/.test(old) ? /^components\/file-upload$/ : /wide-rows/.test(old) ? /^components\/table$/ : /^foundations\//);
			expect(idsOf(path), old).toContain(id.replace('demo-', ''));
		}
	});

	// The one of Feedback had no address of its own
	it('components/feedback keeps none of the empty tab screen, which is in Screens and order', () => {
		expect(idsOf('foundations/screens-and-order')).toContain('empty-tab-screen');
		const feedback = readFileSync(fileURLToPath(new URL('./manual/docs/feedback.ts', import.meta.url)), 'utf8');
		expect(feedback).not.toMatch(/empty-tab-screen|tab screen/i);
		for (const [, says] of rules['foundations/screens-and-order'].empty) expect(feedback).not.toContain(says);
	});

	it('are none in Detail sheet, whose page is one of Foundations', () => {
		expect(movedPages).toEqual({ 'components/detail-sheet': 'foundations/detail-sheet' });
		expect(sections['components/detail-sheet']).toBeUndefined();
	});
});
