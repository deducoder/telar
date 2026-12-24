<script module lang="ts">
	export const page = { title: 'Screen flows', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 14 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Device from '../../Device.svelte';
	import Modes from '../../Modes.svelte';

	// The screens are drawn by the fixture `ManualScreen`; the line of each is the one the canvas gives it
	const lines = [
		{ key: 'high', title: 'High line · 112', screen: 'flow-high', name: 'Línea alta' },
		{ key: 'mid', title: 'Middle line · 176', screen: 'flow-mid', name: 'Línea media' },
		{ key: 'low', title: 'Low line · 240', screen: 'flow-low', name: 'Línea baja' }
	];
	// The four tones of a status screen: one screen per status, with the same line and the same foot
	const tones = [
		{ title: 'Waiting', screen: 'status-waiting', name: 'En espera' },
		{ title: 'Needs attention', screen: 'status-attention', name: 'Requiere atención' },
		{ title: 'Done', screen: 'status-done', name: 'Hecho' },
		{ title: 'Failed', screen: 'status-failed', name: 'Falló' }
	];
</script>

<FoundationPage lede="Las pantallas de un mismo flujo (acceso, pasos, estados) no se centran según su contenido: comparten tres zonas fijas y tres líneas para el título. Así nada brinca de una variante a otra, y una pantalla corta no queda arriba con mucho aire.">
	<section data-section="zones">
		<h2>Three zones</h2>
		<div class="zones">
			<!-- A phone with its three zones: the one in the middle takes what the others leave -->
			<div class="phone" data-zones aria-hidden="true"><span>Arriba</span><span class="grow">Contenido</span><span>Abajo</span></div>
			<ol class="rules">
				<li><b>Arriba</b><span>A 8 de la orilla: regresar a la izquierda si hay a dónde y ayuda a la derecha.</span></li>
				<li><b>Contenido</b><span>Anclado arriba y alineado a la izquierda.</span></li>
				<li><b>Abajo</b><span>Fijo: la acción principal a todo el ancho, el lugar de la acción de texto (reservado aunque no haya) y el mini pie.</span></li>
			</ol>
		</div>
	</section>

	<section data-section="head">
		<h2>Title and subtitle</h2>
		<p>El título de la pantalla arranca en la línea, en la letra de títulos (28/36). La frase, si la hay, va 8 debajo, en gris (16/24), y los campos siguen 20 debajo; sin frase, los campos siguen 20 debajo del título, sin hueco. En <code>FlowScreen</code> son <code>title</code> y <code>subtitle</code>; sin título no dibuja cabecera, y una pantalla de estado conserva el título de su state head. Un aviso de la pantalla va en <code>notice</code>: 8 debajo del título, o 8 debajo de la frase si la hay, y los campos siguen 20 debajo del aviso; sin título no se dibuja. Con solo las clases, la misma cabecera es un <code>div</code> con <code>t-flow-head</code>, su <code>h1</code>, su <code>p</code> y el aviso dentro de <code>t-flow-notice</code>. El texto lo pone cada producto; Telar solo da su lugar y su letra.</p>
		<h3>With subtitle</h3>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="flow-head" {mode} title="Con título y frase" />{/snippet}
		</Modes>
		<h3>Title only</h3>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="flow-title" {mode} title="Solo con título" />{/snippet}
		</Modes>
		<h3>With notice</h3>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="flow-notice" {mode} title="Con título y aviso" />{/snippet}
		</Modes>
	</section>

	<section data-section="lines">
		<h2>Three content lines</h2>
		<p>El título empieza en una de tres líneas, medidas desde arriba del teléfono: alta 112, media 176, baja 240. En la baja, un estado lleva el state head, con el título en la línea y el icono arriba. Cada pantalla toma la más baja en la que su variante más alta termine al menos 80 arriba de la acción principal.</p>
		{#each lines as line (line.key)}
			<h3>{line.title}</h3>
			<Modes>
				{#snippet children(mode)}<Device fixture="ManualScreen" screen={line.screen} {mode} title={line.name} />{/snippet}
			</Modes>
		{/each}
	</section>

	<section data-section="tones">
		<h2>Status in its tone</h2>
		<p>Las pantallas de estado son FlowScreen, en la línea baja: el contenido arranca en la misma línea y la acción principal se queda al pie, así que entre estados solo cambian el círculo y sus textos. El círculo lleva el mismo símbolo y el mismo tono que su badge, para saber de un vistazo si espera, si algo falta, si salió bien o si falló: en espera es tenue (<code>t-statehead--muted</code>), en curso va en información (<code>t-statehead--info</code>), requiere atención va en advertencia (<code>t-statehead--warning</code>), hecho en éxito (<code>t-statehead--success</code>) y falló en peligro (<code>t-statehead--danger</code>).</p>
		{#each tones as tone (tone.screen)}
			<h3>{tone.title}</h3>
			<Modes>
				{#snippet children(mode)}<Device fixture="ManualScreen" screen={tone.screen} {mode} title={tone.name} />{/snippet}
			</Modes>
		{/each}
	</section>

	<section data-section="keyboard">
		<h2>Keyboard</h2>
		<p>Recupera tu acceso usa la línea baja, como el estado que le sigue. Al abrirse el teclado, el contenido sube a la línea alta y la zona de abajo se queda en su lugar, con su pie y su lugar reservado, aunque el teclado la tape: nunca sube sobre el contenido. Al cerrarse, el contenido regresa a su línea. El teclado se dibuja como un bloque: la página no tiene el de un teléfono.</p>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="flow-keyboard" {mode} title="Con teclado" />{/snippet}
		</Modes>
	</section>

	<section data-section="legal">
		<h2>Legal and what's new</h2>
		<p>Los términos son una página para leer (<code>t-read</code>): una columna centrada que no pasa de 640 de ancho, con el margen de las demás páginas en el teléfono y su cabeza, sus secciones y su pie a 24. Sus listas (<code>t-legal</code>) llevan sangría, la letra de los párrafos y 8 entre puntos. Términos actualizados es un paso para entrar: pantalla con las tres zonas, sin ayuda ni regresar; cerrar sesión es su acción de texto. Lo nuevo es una hoja que sale una vez y te deja donde estabas: cada novedad es una línea con su icono en un círculo de 40 con el tinte del acento (<code>t-icircle</code>), que dice qué se agregó. Entendido la cierra.</p>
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
		<ol class="rules">
			<li><b>La línea es de la pantalla</b><span>La línea es de la pantalla, no de la variante: el título y la acción principal no cambian de lugar entre variantes (error, bloqueo, estado). Si dos pantallas se siguen (enviar y enviado), comparten línea.</span></li>
			<li><b>Una acción principal</b><span>Una acción principal por pantalla, primaria y a todo el ancho, siempre en el mismo lugar abajo.</span></li>
			<li><b>La acción de texto</b><span>La acción de texto (salir, cerrar sesión) va bajo la principal como botón de texto de 48 (Buttons). Su lugar se reserva aunque no haya, para que la principal no suba.</span></li>
			<li><b>El enlace, junto al campo</b><span>Un enlace a otra pantalla (olvidé mi contraseña) es enlace suelto, bajo el campo al que se refiere.</span></li>
			<li><b>El aviso, bajo el título</b><span>Un aviso de la pantalla (bloqueado) va bajo el título, o bajo la frase si la hay, y no entre los campos, para que el contenido no crezca hasta la zona de abajo.</span></li>
			<li><b>Estados con state head</b><span>Un estado (enviado, vencido, desactivado, sin conexión) usa el state head (Feedback): el título en la línea y el icono arriba (línea − 64). La línea la pone el state head: si la pantalla empieza con él, va en la baja sola (icono de 176 a 224, título en 240), así la flecha de regresar y el icono nunca se encuentran. Con teclado abierto manda la alta. La acción va en la zona de abajo.</span></li>
			<li><b>Estados en su tono</b><span>El círculo de un estado lleva el símbolo y el tono del badge de ese estado, nunca el acento. Una pantalla de estado es FlowScreen, nunca centrada.</span></li>
			<li><b>La acción, tras el contenido</b><span>La acción va al pie, sobre el área segura de abajo, cuando el contenido cabe; si no cabe, va 20 debajo de él y se llega a ella desplazando. Nunca tapa el contenido, así que no lleva sombra.</span></li>
			<li><b>Aceptar términos</b><span>Aceptar términos: check de 20 con su etiqueta en 16/24, la medida del enlace suelto, en un renglón; los enlaces van dentro del texto. No es una choice row.</span></li>
			<li><b>Términos y privacidad</b><span>Términos y privacidad son pantalla, con regresar: títulos de apartado en sans 18/26, peso 500 (como <code>t-section</code>) y el texto en la letra de interfaz, 15/24, con 24 entre apartados. Desde la casilla, al regresar, el formulario conserva lo escrito.</span></li>
		</ol>
	</section>
</FoundationPage>

<style>
	.zones {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	.zones ol {
		flex: 1 1 280px;
	}
	.phone {
		flex: 0 0 150px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		min-height: 260px;
		margin-inline: auto;
		padding: 8px;
		border: 1px solid var(--line-strong);
		border-radius: 28px;
		font: 400 13px/18px var(--font-text);
		text-align: center;
	}
	.phone span {
		padding: 10px;
		border-radius: var(--radius-inner);
		background: var(--surface-alt);
	}
	.phone .grow {
		flex: 1;
		display: grid;
		place-items: center;
		background: var(--accent-tint);
	}
	h3 {
		margin: 20px 0 8px;
		font: 500 15px/22px var(--font-text);
	}
</style>
