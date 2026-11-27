<script module lang="ts">
	export const page = { title: 'Screen flows', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 14 };
</script>

<script lang="ts">
	import Article from '../../Article.svelte';
	import Device from '../../Device.svelte';
	import Modes from '../../Modes.svelte';

	// The screens are drawn by the fixture `ManualScreen`; the line of each is the one the canvas gives it
	const lines = [
		{ key: 'high', title: 'High line · 112', screen: 'flow-high', name: 'Línea alta' },
		{ key: 'mid', title: 'Middle line · 176', screen: 'flow-mid', name: 'Línea media' },
		{ key: 'low', title: 'Low line · 240', screen: 'flow-low', name: 'Línea baja' }
	];
</script>

<Article lede="Las pantallas de un mismo flujo (acceso, pasos, estados) no se centran según su contenido: comparten tres zonas fijas y tres líneas para el título. Así nada brinca de una variante a otra, y una pantalla corta no queda arriba con mucho aire.">
	<section data-section="zones">
		<h2>Three zones</h2>
		<ul class="rules">
			<li><b>Arriba</b>, a 8 de la orilla: regresar a la izquierda si hay a dónde y ayuda a la derecha.</li>
			<li><b>Contenido</b>, anclado arriba y alineado a la izquierda.</li>
			<li><b>Abajo</b>, fijo: la acción principal a todo el ancho, el lugar de la acción de texto (reservado aunque no haya) y el mini pie.</li>
		</ul>
	</section>

	<section data-section="lines">
		<h2>Three content lines</h2>
		<p>El título empieza en una de tres líneas, medidas desde arriba del teléfono: alta 112, media 176, baja 240. En la baja, un estado lleva el state head, con el título en la línea y el icono arriba.</p>
		{#each lines as line (line.key)}
			<h3>{line.title}</h3>
			<Modes>
				{#snippet children(mode)}<Device fixture="ManualScreen" screen={line.screen} {mode} title={line.name} />{/snippet}
			</Modes>
		{/each}
	</section>

	<section data-section="keyboard">
		<h2>Keyboard</h2>
		<p>Recupera tu acceso usa la línea baja, como el estado que le sigue. Al abrirse el teclado, el contenido sube a la línea alta y la zona de abajo sube con el teclado, sin el pie. El teclado se dibuja como un bloque: la página no tiene el de un teléfono.</p>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="flow-keyboard" {mode} title="Con teclado" />{/snippet}
		</Modes>
	</section>

	<section data-section="legal">
		<h2>Legal and what's new</h2>
		<p>Los términos son una pantalla de lectura. Los términos actualizados son un paso con las mismas zonas. Lo nuevo es una hoja que sale una vez y te deja donde estabas.</p>
		<h3>Terms · screen</h3>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="terms" {mode} title="Términos" />{/snippet}
		</Modes>
		<h3>What's new · sheet</h3>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="news" {mode} title="Lo nuevo" />{/snippet}
		</Modes>
	</section>

	<section data-section="rules">
		<h2>Rules</h2>
		<ul class="rules">
			<li>Las pantallas de un mismo flujo comparten tres zonas fijas: arriba (regresar y ayuda, a 8 de la orilla), contenido (anclado arriba, a la izquierda) y abajo (acción principal, acción de texto y mini pie).</li>
			<li>Tres líneas para el título: alta 112, media 176 y baja 240 desde arriba del teléfono. Cada pantalla toma la más baja en la que su variante más alta termine al menos 80 arriba de la acción principal.</li>
			<li>La línea es de la pantalla, no de la variante: el título y la acción principal no cambian de lugar entre variantes (error, bloqueo, estado). Si dos pantallas se siguen (enviar y enviado), comparten línea.</li>
			<li>Una acción principal por pantalla, primaria y a todo el ancho, siempre en el mismo lugar abajo.</li>
			<li>La acción de texto (salir, cerrar sesión) va bajo la principal como botón de texto de 56 (Buttons). Su lugar se reserva aunque no haya, para que la principal no suba.</li>
			<li>Un enlace a otra pantalla (olvidé mi contraseña) es enlace suelto, bajo el campo al que se refiere.</li>
			<li>Un aviso de la pantalla (bloqueado) va bajo el título, en lugar del subtítulo, para que el contenido no crezca hasta la zona de abajo.</li>
			<li>Un estado (enviado, vencido, desactivado, sin conexión) usa el state head (Feedback): el título en la línea y el icono arriba (línea − 64). La línea la pone el state head: si la pantalla empieza con él, va en la baja sola (icono de 176 a 224, título en 240), así la flecha de regresar y el icono nunca se encuentran. Con teclado abierto manda la alta. La acción va en la zona de abajo.</li>
			<li>Con el teclado abierto, el contenido sube a la línea alta y la zona de abajo sube con el teclado, sin el pie ni el lugar reservado. Al cerrarse, todo regresa.</li>
			<li>Sin sombra mientras nada pase por debajo. Si el contenido se desplaza bajo la zona de abajo, la principal toma la elevación, como en Sheets.</li>
			<li>Aceptar términos: check de 20 con su etiqueta en 16/24, la medida del enlace suelto, en un renglón; los enlaces van dentro del texto. No es una choice row.</li>
			<li>Términos y privacidad son pantalla, con regresar: títulos de apartado en serif 20/28 (como <code>t-section</code>) y el texto en la letra de interfaz, 15/24, con 24 entre apartados. Desde la casilla, al regresar, el formulario conserva lo escrito.</li>
			<li>Términos actualizados es un paso para entrar: pantalla con las tres zonas, sin ayuda ni regresar; cerrar sesión es su acción de texto. Lo nuevo es una hoja que sale una vez: cada novedad es una línea con su icono en un círculo de 40 con el tinte del acento (<code>t-icircle</code>), que dice qué se agregó. Entendido la cierra.</li>
		</ul>
	</section>
</Article>

<style>
	h3 {
		margin: 20px 0 8px;
		font: 500 15px/22px var(--font-text);
	}
</style>
