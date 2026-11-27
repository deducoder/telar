<script module lang="ts">
	export const page = { title: 'Screens and order', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 13 };
</script>

<script lang="ts">
	import Article from '../../Article.svelte';
	import Device from '../../Device.svelte';
	import Modes from '../../Modes.svelte';

	const kinds = [
		{ key: 'screen', name: 'Screen', text: 'Un lugar. A él se vuelve y lo que guarda sigue ahí. Va en la tab bar o cuelga de un lugar con regresar.' },
		{ key: 'sheet', name: 'Sheet', text: 'Una tarea encima de un lugar. Termina y te deja donde estabas. Una sola acción principal; nunca otra hoja encima.' },
		{ key: 'dialog', name: 'Dialog', text: 'Una pregunta que hay que contestar antes de seguir, como confirmar algo que no se deshace.' }
	];
	const order = [
		{ key: 'work', rule: 'Order by work', text: 'Primero lo que espera una acción ahora, luego lo que se usa seguido, luego la configuración y, al final y plegado, lo que se consulta poco (04c Disclosure). Lo destructivo vive en el menú.' },
		{ key: 'object', rule: 'Group by object', text: 'Juntas las cosas que hablan del mismo objeto o cambian juntas. El título de la sección nombra el objeto. Más de siete, se parte o es su propia pantalla.' },
		{ key: 'declared', rule: 'Declared order', text: 'Cada lista dice su orden: tiempo, alfabético o el que eligió quien la administra. Nunca como salga.' },
		{ key: 'tabs', rule: 'Tabs', text: 'La tab bar lleva a los 3 a 5 lugares que se visitan cada semana (06 Navigation).' },
		{ key: 'hangs', rule: 'What configures a place', text: 'Lo que configura un lugar cuelga de él. Si una pestaña solo configura a otra, es una pantalla bajo esa otra, con su entrada donde se usa.' }
	];
</script>

<Article lede="Qué es cada pieza de un producto (pantalla, hoja o diálogo), dónde van sus avisos y en qué orden va lo que muestra una pantalla. Las reglas se probaron contra las pantallas de un producto real antes de decidirlas.">
	<section data-section="kinds">
		<h2>Screen, sheet or dialog</h2>
		<div class="scroll">
			<table>
				<tbody>
					{#each kinds as one (one.key)}
						<tr data-kind={one.key}><th>{one.name}</th><td>{one.text}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
		<ul class="rules">
			<li>Si al terminar regresas a donde estabas, es hoja. Si es un lugar al que se vuelve, es pantalla.</li>
			<li>Más de dos niveles de profundidad (una hoja que abre algo que abre algo más) ya es pantalla, con sus partes como hojas desde ella.</li>
			<li>La dirección no decide: una hoja también puede tener su propia dirección, para el botón de atrás y para compartir.</li>
			<li>Las pantallas de un mismo flujo (acceso, pasos, estados) comparten tres zonas fijas y tres líneas para el título: ver Screen flows.</li>
		</ul>
	</section>

	<section data-section="notices">
		<h2>Notices</h2>
		<p>Una pantalla de pestaña con sus controles fijos (selector y filtros) y un aviso que aparece cuando algo está en pausa. El aviso va debajo de los controles, encima del contenido, y su acción lleva al lugar donde se cambia.</p>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="notices" {mode} title="Pantalla de pestaña con un aviso" />{/snippet}
		</Modes>
		<ul class="rules">
			<li>Por alcance: lo que afecta a toda la pantalla va arriba del contenido; lo de una sección, al inicio de esa sección.</li>
			<li>Los controles fijos no se mueven. Lo que se usa a cada rato (el selector de estados, los filtros) va siempre bajo el título. Los avisos que aparecen y desaparecen van debajo de esos controles, nunca encima, para no empujarlos.</li>
			<li>El aviso no repite al control. Si un ajuste está en un estado que importa, un aviso lo dice y lleva la acción (Notice con acción, 07 Feedback); el control vive en la hoja de ajustes, no al lado del aviso.</li>
			<li>Un aviso nunca flota. El toast, arriba, solo cuenta el resultado de algo que hiciste; lo que cambia lo que ves (un total, un precio) es aviso, porque hay que poder releerlo.</li>
			<li>Un tema, un lugar: un mismo asunto (por ejemplo, los avisos en el teléfono) vive siempre en el mismo lugar y con la misma forma, sin importar su estado.</li>
		</ul>
	</section>

	<section data-section="order">
		<h2>Order and grouping</h2>
		<div class="scroll">
			<table>
				<thead><tr><th>Rule</th><th>What it says</th></tr></thead>
				<tbody>
					{#each order as one (one.key)}
						<tr data-order={one.key}><td>{one.rule}</td><td>{one.text}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section data-section="settings">
		<h2>Settings</h2>
		<p>Los ajustes de un lugar viven en su hoja de ajustes, que se abre con el botón a la derecha del título. Es la hoja de Sheets sin cambios: expandida si no cabe, cerrar a la izquierda, "Ajustes de …" con el lugar como subtítulo, secciones con su nombre afuera y Guardar en la cabecera.</p>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="settings" {mode} title="Hoja de ajustes sobre una pantalla de pestaña" />{/snippet}
		</Modes>
		<ul class="rules">
			<li>Cada ajuste vive donde cambia algo. Un ajuste que solo cambia cómo funciona un lugar vive en la hoja de ajustes de ese lugar, no en la pantalla ni en los ajustes generales. Los ajustes generales guardan solo lo que toca a todo el producto. Ningún ajuste está en dos lugares.</li>
			<li>Una sola medida de renglón dentro de un grupo, sea switch (Lists) o renglón que navega (Sheets): texto a 16 del borde, 12 arriba y abajo, 16 px. Así un ajuste con switch y uno que abre algo se leen con el mismo peso.</li>
			<li>Lo que tiene su propia lista abre como sección de la hoja (Sheets, Section), nunca como otra hoja.</li>
			<li>Botón de ajustes: una pantalla de pestaña con ajustes lleva un botón de icono (<code>tune</code>) a la derecha de su título, del mismo tipo que cerrar y regresar, siempre en ese lugar (Navigation, Header).</li>
			<li>Excepción: una hoja de ajustes hecha solo de switches no lleva Guardar. Cada switch aplica al tocar (Selection), la hoja cierra con X y una línea de ayuda lo dice ("Los cambios se aplican al tocar."). Si la hoja mezcla switches y campos, los switches siguen aplicando al tocar y Guardar guarda solo los campos (Sheets).</li>
		</ul>
	</section>
</Article>
