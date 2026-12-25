import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * The rules of the pages that teach to build a screen, by section: the idea each one starts with and what only it says. A page keeps
 * every one of them, once, and says them in words: it draws no example.
 */
const rules: Record<string, Record<string, [idea: string, says: string][]>> = {
	'foundations/screen-flows': {
		zones: [
			['Arriba.', 'A 8 de la orilla: regresar a la izquierda si hay a dónde y ayuda a la derecha.'],
			['Contenido.', 'Anclado arriba y alineado a la izquierda.'],
			['Abajo.', 'la acción principal a todo el ancho, el lugar de la acción de texto (reservado aunque no haya) y el mini pie.']
		],
		head: [
			['El título.', 'arranca en la línea, en la letra de títulos (28/36).'],
			['La frase.', 'va 8 debajo, en gris (16/24), y los campos siguen 20 debajo; sin frase, los campos siguen 20 debajo del título, sin hueco.'],
			['El aviso.', '8 debajo del título, o 8 debajo de la frase si la hay, y los campos siguen 20 debajo del aviso; sin título no se dibuja.'],
			['Con el componente.', 'sin título no dibuja cabecera, y una pantalla de estado conserva el título de su state head.'],
			['Con solo las clases.', 'es un div con t-flow-head, su h1, su p y el aviso dentro de t-flow-notice.'],
			['El texto es del producto.', 'El texto lo pone cada producto; Telar solo da su lugar y su letra.']
		],
		lines: [
			['Tres líneas.', 'alta 112, media 176, baja 240.'],
			['Un estado, en la baja.', 'con el título en la línea y el icono arriba.'],
			['Cuál tomar.', 'la más baja en la que su variante más alta termine al menos 80 arriba de la acción principal.']
		],
		tones: [
			['Solo cambian el círculo y sus textos.', 'el contenido arranca en la misma línea y la acción principal se queda al pie'],
			['El símbolo y el tono de su badge.', 'El círculo lleva el mismo símbolo y el mismo tono que su badge'],
			['Un tono por estado.', 'En espera es tenue (t-statehead--muted), en curso va en información (t-statehead--info), requiere atención va en advertencia (t-statehead--warning), hecho en éxito (t-statehead--success) y falló en peligro (t-statehead--danger).']
		],
		keyboard: [
			['La misma línea que lo que sigue.', 'usa la línea baja, como el estado que le sigue.'],
			['El contenido sube, la acción no.', 'la zona de abajo se queda en su lugar, con su pie y su lugar reservado, aunque el teclado la tape: nunca sube sobre el contenido.'],
			['Al cerrarse.', 'el contenido regresa a su línea.']
		],
		legal: [
			['Los términos se leen.', 'una columna centrada que no pasa de 640 de ancho, con el margen de las demás páginas en el teléfono y su cabeza, sus secciones y su pie a 24. Sus listas (t-legal) llevan sangría, la letra de los párrafos y 8 entre puntos.'],
			['Términos actualizados.', 'pantalla con las tres zonas, sin ayuda ni regresar; cerrar sesión es su acción de texto.'],
			['Lo nuevo.', 'cada novedad es una línea con su icono en un círculo de 40 con el tinte del acento (t-icircle), que dice qué se agregó. Entendido la cierra.']
		],
		rules: [
			['La línea es de la pantalla.', 'el título y la acción principal no cambian de lugar entre variantes (error, bloqueo, estado). Si dos pantallas se siguen (enviar y enviado), comparten línea.'],
			['Una acción principal.', 'primaria y a todo el ancho, siempre en el mismo lugar abajo.'],
			['La acción de texto.', 'va bajo la principal como botón de texto de 48 (Buttons). Su lugar se reserva aunque no haya, para que la principal no suba.'],
			['El enlace, junto al campo.', 'es enlace suelto, bajo el campo al que se refiere.'],
			['El aviso, bajo el título.', 'y no entre los campos, para que el contenido no crezca hasta la zona de abajo.'],
			['Estados con state head.', 'va en la baja sola (icono de 176 a 224, título en 240), así la flecha de regresar y el icono nunca se encuentran. Con teclado abierto manda la alta. La acción va en la zona de abajo.'],
			['Estados en su tono.', 'nunca el acento. Una pantalla de estado es FlowScreen, nunca centrada.'],
			['La acción, tras el contenido.', 'si no cabe, va 20 debajo de él y se llega a ella desplazando. Nunca tapa el contenido, así que no lleva sombra.'],
			['Aceptar términos.', 'check de 20 con su etiqueta en 16/24, la medida del enlace suelto, en un renglón; los enlaces van dentro del texto. No es una choice row.'],
			['Términos y privacidad.', 'títulos de apartado en sans 18/26, peso 500 (como t-section) y el texto en la letra de interfaz, 15/24, con 24 entre apartados. Desde la casilla, al regresar, el formulario conserva lo escrito.']
		]
	},
	'foundations/desktop-screens': {
		board: [
			['Zonas.', 'Los tres son bloques en la página con 16 de margen y 24 entre ellos; ninguno flota sobre otro.'],
			['Navegación.', 'Abierta (248) desde 1280; debajo empieza recogida (72). Se abre y se recoge con el botón de arriba, y se recuerda. Debajo de 1024 la reemplaza la barra de pestañas flotante; lo que en escritorio es una fila propia (Secciones) en el teléfono vive dentro de su lugar.'],
			['Sin nada abierto.', 'caben las tres columnas de tarjetas.']
		],
		panel: [
			['El detalle, según el tamaño.', 'en computadora, un panel a la derecha (400; 360 en una ventana de menos de 1280); en tableta, un Dialog, y en el teléfono, una Sheet.'],
			['El panel y la navegación.', 'Abrir el panel recoge la navegación; cerrarlo la regresa como estaba.'],
			['Las columnas.', 'se angostan y siguen completas.']
		],
		narrow: [
			['Columnas completas.', 'cuando caben de al menos 280; se angostan, nunca se cortan ni se recorren de lado. Si no caben, el tablero pasa al control segmentado del teléfono con una sola columna.'],
			['En una ventana de 1024.', 'Con el panel abierto solo cabe una: aparece el control segmentado.']
		],
		dialog: [
			['Modo de vista.', 'cambia el panel por un diálogo centrado de 560 con velo; close_fullscreen lo regresa. Se recuerda para el siguiente.'],
			['Un diálogo a la vez.', 'Sobre un panel o una hoja aparece encima. Si el detalle está en diálogo, la confirmación lo reemplaza bajo el mismo velo y Volver lo regresa como estaba. Nunca un diálogo sobre otro.']
		],
		tablet: [
			['Una columna.', 'con el control segmentado.'],
			['El detalle, en un diálogo.', 'Qué lleva su pie, y si las decisiones se quedan fijas ahí, lo decide cada producto.']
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
					expect(written[name][index][1], idea).toContain(says);
					expect(whole.split(says), idea).toHaveLength(2);
				}
			}
		});

		it(`${path} draws no example, only its words`, () => {
			expect(source).not.toMatch(/<(Device|Modes|Sample|svg|iframe|img|table)\b/);
		});
	}
});
