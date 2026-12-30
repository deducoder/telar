<script module lang="ts">
	export const page = { title: 'Screen flows', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 15 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
</script>

<FoundationPage lede="Las pantallas de un mismo flujo (acceso, pasos, estados) no se centran según su contenido: comparten tres zonas fijas y tres líneas para el título. Así nada brinca de una variante a otra, y una pantalla corta no queda arriba con mucho aire.">
	<section data-section="zones">
		<h2>Three zones</h2>
		<ul class="rules">
			<li><b>Arriba.</b> A 8 de la orilla: regresar a la izquierda si hay a dónde y ayuda a la derecha.</li>
			<li><b>Contenido.</b> Anclado arriba y alineado a la izquierda.</li>
			<li><b>Abajo.</b> Fijo: la acción principal a todo el ancho, el lugar de la acción de texto (reservado aunque no haya) y el mini pie.</li>
		</ul>
	</section>

	<section data-section="head">
		<h2>Title and subtitle</h2>
		<ul class="rules">
			<li><b>El título.</b> El título de la pantalla arranca en la línea, en la letra de títulos (28/36).</li>
			<li><b>La frase.</b> La frase, si la hay, va 8 debajo, en gris (16/24), y los campos siguen 20 debajo; sin frase, los campos siguen 20 debajo del título, sin hueco.</li>
			<li><b>El aviso.</b> Un aviso de la pantalla va en <code>notice</code>: 8 debajo del título, o 8 debajo de la frase si la hay, y los campos siguen 20 debajo del aviso; sin título no se dibuja.</li>
			<li><b>Con el componente.</b> En <code>FlowScreen</code> son <code>title</code> y <code>subtitle</code>; sin título no dibuja cabecera, y una pantalla de estado conserva el título de su state head.</li>
			<li><b>Con solo las clases.</b> La misma cabecera es un <code>div</code> con <code>t-flow-head</code>, su <code>h1</code>, su <code>p</code> y el aviso dentro de <code>t-flow-notice</code>.</li>
			<li><b>El texto es del producto.</b> El texto lo pone cada producto; Telar solo da su lugar y su letra.</li>
		</ul>
	</section>

	<section data-section="lines">
		<h2>Three content lines</h2>
		<ul class="rules">
			<li><b>Tres líneas.</b> El título empieza en una de tres líneas, medidas desde arriba del teléfono: alta 112, media 176, baja 240.</li>
			<li><b>Un estado, en la baja.</b> En la baja, un estado lleva el state head, con el título en la línea y el icono arriba.</li>
			<li><b>Cuál tomar.</b> Cada pantalla toma la más baja en la que su variante más alta termine al menos 80 arriba de la acción principal.</li>
		</ul>
	</section>

	<section data-section="tones">
		<h2>Status in its tone</h2>
		<ul class="rules">
			<li><b>Solo cambian el círculo y sus textos.</b> Las pantallas de estado son FlowScreen, en la línea baja: el contenido arranca en la misma línea y la acción principal se queda al pie, así que entre estados solo cambian el círculo y sus textos.</li>
			<li><b>El símbolo y el tono de su badge.</b> El círculo lleva el mismo símbolo y el mismo tono que su badge, para saber de un vistazo si espera, si algo falta, si salió bien o si falló.</li>
			<li><b>Un tono por estado.</b> En espera es tenue (<code>t-statehead--muted</code>), en curso va en información (<code>t-statehead--info</code>), requiere atención va en advertencia (<code>t-statehead--warning</code>), hecho en éxito (<code>t-statehead--success</code>) y falló en peligro (<code>t-statehead--danger</code>).</li>
		</ul>
	</section>

	<section data-section="keyboard">
		<h2>Keyboard</h2>
		<ul class="rules">
			<li><b>La misma línea que lo que sigue.</b> Recupera tu acceso usa la línea baja, como el estado que le sigue.</li>
			<li><b>El contenido sube, la acción no.</b> Al abrirse el teclado, el contenido sube a la línea alta y la zona de abajo se queda en su lugar, con su pie y su lugar reservado, aunque el teclado la tape: nunca sube sobre el contenido.</li>
			<li><b>Al cerrarse.</b> Al cerrarse el teclado, el contenido regresa a su línea.</li>
		</ul>
	</section>

	<section data-section="legal">
		<h2>Legal and what's new</h2>
		<ul class="rules">
			<li><b>Los términos se leen.</b> Los términos son una página para leer (<code>t-read</code>): una columna centrada que no pasa de 640 de ancho, con el margen de las demás páginas en el teléfono y su cabeza, sus secciones y su pie a 24. Sus listas (<code>t-legal</code>) llevan sangría, la letra de los párrafos y 8 entre puntos.</li>
			<li><b>Términos actualizados.</b> Términos actualizados es un paso para entrar: pantalla con las tres zonas, sin ayuda ni regresar; cerrar sesión es su acción de texto.</li>
			<li><b>Lo nuevo.</b> Lo nuevo es una hoja que sale una vez y te deja donde estabas: cada novedad es una línea con su icono en un círculo de 40 con el tinte del acento (<code>t-icircle</code>), que dice qué se agregó. Entendido la cierra.</li>
		</ul>
	</section>

	<section data-section="rules">
		<h2>Rules</h2>
		<ul class="rules">
			<li><b>La línea es de la pantalla.</b> La línea es de la pantalla, no de la variante: el título y la acción principal no cambian de lugar entre variantes (error, bloqueo, estado). Si dos pantallas se siguen (enviar y enviado), comparten línea.</li>
			<li><b>Una acción principal.</b> Una acción principal por pantalla, primaria y a todo el ancho, siempre en el mismo lugar abajo.</li>
			<li><b>La acción de texto.</b> La acción de texto (salir, cerrar sesión) va bajo la principal como botón de texto de 48 (Buttons). Su lugar se reserva aunque no haya, para que la principal no suba.</li>
			<li><b>El enlace, junto al campo.</b> Un enlace a otra pantalla (olvidé mi contraseña) es enlace suelto, bajo el campo al que se refiere.</li>
			<li><b>El aviso, bajo el título.</b> Un aviso de la pantalla (bloqueado) va bajo el título, o bajo la frase si la hay, y no entre los campos, para que el contenido no crezca hasta la zona de abajo.</li>
			<li><b>Estados con state head.</b> Un estado (enviado, vencido, desactivado, sin conexión) usa el state head (Feedback): el título en la línea y el icono arriba (línea − 64). La línea la pone el state head: si la pantalla empieza con él, va en la baja sola (icono de 176 a 224, título en 240), así la flecha de regresar y el icono nunca se encuentran. Con teclado abierto manda la alta. La acción va en la zona de abajo.</li>
			<li><b>Estados en su tono.</b> El círculo de un estado lleva el símbolo y el tono del badge de ese estado, nunca el acento. Una pantalla de estado es FlowScreen, nunca centrada.</li>
			<li><b>La acción, tras el contenido.</b> La acción va al pie, sobre el área segura de abajo, cuando el contenido cabe; si no cabe, va 20 debajo de él y se llega a ella desplazando. Nunca tapa el contenido, así que no lleva sombra.</li>
			<li><b>Aceptar términos.</b> Es un check de 20 con su etiqueta en 16/24, la medida del enlace suelto, en un renglón; los enlaces van dentro del texto. No es una choice row.</li>
			<li><b>Términos y privacidad.</b> Términos y privacidad son pantalla, con regresar: títulos de apartado en sans 18/26, peso 500 (como <code>t-section</code>) y el texto en la letra de interfaz, 16/24, con 24 entre apartados. Desde la casilla, al regresar, el formulario conserva lo escrito.</li>
		</ul>
	</section>
	<See items={[{ what: 'Cómo se ve cada estado de una pieza', path: 'foundations/states', where: 'States' }]} />
</FoundationPage>
