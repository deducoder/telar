<script module lang="ts">
	export const page = { title: 'Screens and order', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 14 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
	import Device from '../../Device.svelte';
	import Modes from '../../Modes.svelte';

	const kinds = [
		{ key: 'page', name: 'Page', text: 'Un lugar principal de la app. Se llega a él desde la barra de pestañas en el teléfono o desde la navegación lateral en la computadora. A él se vuelve y lo que guarda sigue ahí.' },
		{ key: 'sheet', name: 'Sheet', text: 'Una tarea sobre el lugar donde estás: el lugar se sigue viendo detrás y, al cerrarla, sigues donde estabas. Una sola acción principal; nunca otra hoja encima.' },
		{ key: 'section', name: 'Section', text: 'Un paso dentro de la tarea de una hoja. Ocupa la misma hoja y su flecha regresa al paso anterior, sin cerrar la tarea.' },
		{ key: 'dialog', name: 'Dialog', text: 'Una pregunta que detiene todo y hay que contestar antes de seguir, como confirmar algo que no se deshace. En tableta y computadora, también una tarea corta con campos.' }
	];
	const order = [
		{ rule: 'Order by work', text: 'Primero lo que espera una acción ahora, luego lo que se usa seguido, luego la configuración y, al final y plegado, lo que se consulta poco (04c Disclosure). Lo destructivo vive en el menú.' },
		{ rule: 'Group by object', text: 'Juntas las cosas que hablan del mismo objeto o cambian juntas. El título de la sección nombra el objeto. Más de siete, se parte o es su propia pantalla.' },
		{ rule: 'Declared order', text: 'Cada lista dice su orden: tiempo, alfabético o el que eligió quien la administra. Nunca como salga.' },
		{ rule: 'Tabs', text: 'La tab bar lleva a los 3 a 5 lugares que se visitan cada semana (06 Navigation).' },
		{ rule: 'What configures a place', text: 'Lo que configura un lugar cuelga de él. Si una pestaña solo configura a otra, es una pantalla bajo esa otra, con su entrada donde se usa.' }
	];
</script>

<!-- A phone with what each piece covers of it: the whole screen, the part under a sheet or the middle under a dialog -->
{#snippet drawing(kind: string)}
	<svg class="mini" viewBox="0 0 120 90" aria-hidden="true">
		<!-- Under a sheet or a dialog, the rest of the phone is behind the veil -->
		<rect class={kind === 'page' ? 'surface' : 'veil'} x="38" y="6" width="44" height="78" rx="9" />
		{#if kind === 'page'}
			<rect class="title" x="45" y="16" width="22" height="5" rx="2.5" />
			<rect class="row" x="45" y="28" width="30" height="12" rx="4" />
			<rect class="row" x="45" y="44" width="30" height="12" rx="4" />
			<rect class="action" x="45" y="72" width="30" height="6" rx="3" />
		{:else if kind === 'sheet'}
			<path class="surface" d="M38 46a9 9 0 0 1 9-9h26a9 9 0 0 1 9 9v29a9 9 0 0 1-9 9H47a9 9 0 0 1-9-9z" />
			<rect class="title" x="45" y="47" width="22" height="5" rx="2.5" />
			<rect class="action" x="45" y="72" width="30" height="6" rx="3" />
		{:else if kind === 'section'}
			<!-- The same sheet, a step further in: its arrow back stands before its title -->
			<path class="surface" d="M38 46a9 9 0 0 1 9-9h26a9 9 0 0 1 9 9v29a9 9 0 0 1-9 9H47a9 9 0 0 1-9-9z" />
			<path class="back" d="M48 46l-3 3 3 3" />
			<rect class="title" x="52" y="47" width="18" height="5" rx="2.5" />
			<rect class="row" x="45" y="57" width="30" height="8" rx="3" />
			<rect class="action" x="45" y="72" width="30" height="6" rx="3" />
		{:else}
			<rect class="surface" x="43" y="29" width="34" height="32" rx="8" />
			<rect class="title" x="49" y="37" width="22" height="5" rx="2.5" />
			<rect class="action" x="49" y="49" width="22" height="6" rx="3" />
		{/if}
	</svg>
{/snippet}

<FoundationPage lede="Qué es cada pieza de un producto para quien lo usa (página, hoja, sección o diálogo), dónde van sus avisos y en qué orden va lo que muestra una pantalla. Las reglas se probaron contra las pantallas de un producto real antes de decidirlas.">
	<section data-section="kinds">
		<h2>Page, sheet, section or dialog</h2>
		<div class="grid">
			{#each kinds as one (one.key)}
				<article class="card" data-kind={one.key}>
					<div class="well">{@render drawing(one.key)}</div>
					<div class="about"><b class="name">{one.name}</b><p>{one.text}</p></div>
				</article>
			{/each}
		</div>
		<ol class="rules">
			<li><b>¿Regresas o vuelves?</b><span>Si al terminar regresas a donde estabas, es hoja. Si es un lugar principal al que se vuelve, es página.</span></li>
			<li><b>Una fila abre una hoja</b><span>Una fila nunca abre una página: abre una hoja. Lo que sigue dentro de ella son secciones, hasta tres niveles debajo de la hoja, con una confirmación encima si hace falta (Sheets, A row opens a sheet).</span></li>
			<li><b>La dirección no decide</b><span>La dirección no decide: una hoja también puede tener su propia dirección, para el botón de atrás y para compartir, y abrirse desde varios lugares sin dejar de ser hoja.</span></li>
			<li><b>Cambiar de pestaña</b><span>Cambiar de pestaña es un paso corto de lado: vas a otro lugar del mismo nivel, y la barra se queda donde está.</span></li>
			<li><b>Una tarea encima</b><span>Una tarea encima sube desde abajo: la hoja llega sobre el lugar, que se sigue viendo detrás, y al cerrarla baja por donde llegó.</span></li>
			<li><b>Un paso más adentro</b><span>Un paso más adentro de la tarea desliza desde la derecha, dentro de la misma hoja; al regresar, sale por la derecha.</span></li>
		</ol>
		<See items={[{ what: 'Las pantallas de un mismo flujo', path: 'foundations/screen-flows', where: 'Screen flows' }]} />
	</section>

	<section data-section="notices">
		<h2>Notices</h2>
		<p>Una pantalla de pestaña con sus controles fijos (selector y filtros) y un aviso que aparece cuando algo está en pausa.</p>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="notices" {mode} title="Pantalla de pestaña con un aviso" />{/snippet}
		</Modes>
		<ol class="rules">
			<li><b>Según su alcance</b><span>Por alcance: lo que afecta a toda la pantalla va arriba del contenido; lo de una sección, al inicio de esa sección.</span></li>
			<li><b>Los controles no se mueven</b><span>Los controles fijos no se mueven. Lo que se usa a cada rato (el selector de estados, los filtros) va siempre bajo el título. Los avisos que aparecen y desaparecen van debajo de esos controles, nunca encima, para no empujarlos.</span></li>
			<li><b>El aviso no repite</b><span>El aviso no repite al control. Si un ajuste está en un estado que importa, un aviso lo dice y lleva la acción que va al lugar donde se cambia (Notice con acción, 07 Feedback); el control vive en la hoja de ajustes, no al lado del aviso.</span></li>
			<li><b>Un aviso nunca flota</b><span>Un aviso nunca flota. El toast, arriba, solo cuenta el resultado de algo que hiciste; lo que cambia lo que ves (un total, un precio) es aviso, porque hay que poder releerlo.</span></li>
			<li><b>Un tema, un lugar</b><span>Un tema, un lugar: un mismo asunto (por ejemplo, los avisos en el teléfono) vive siempre en el mismo lugar y con la misma forma, sin importar su estado.</span></li>
		</ol>
	</section>

	<section data-section="order">
		<h2>Order and grouping</h2>
		<ol class="rules">
			{#each order as one (one.rule)}<li><b>{one.rule}</b><span>{one.text}</span></li>{/each}
		</ol>
	</section>

	<section data-section="settings">
		<h2>Settings</h2>
		<p>Los ajustes de un lugar viven en su hoja de ajustes, que se abre con un botón de icono (<code>tune</code>) a la derecha del título de la pantalla de pestaña, del mismo tipo que cerrar y regresar, siempre en ese lugar (Navigation, Header). Es la hoja de Sheets sin cambios: expandida si no cabe, cerrar a la izquierda, "Ajustes de …" con el lugar como subtítulo, secciones con su nombre afuera y Guardar en la cabecera.</p>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualScreen" screen="settings" {mode} title="Hoja de ajustes sobre una pantalla de pestaña" />{/snippet}
		</Modes>
		<ol class="rules">
			<li><b>Donde cambia algo</b><span>Cada ajuste vive donde cambia algo. Un ajuste que solo cambia cómo funciona un lugar vive en la hoja de ajustes de ese lugar, no en la pantalla ni en los ajustes generales. Los ajustes generales guardan solo lo que toca a todo el producto. Ningún ajuste está en dos lugares.</span></li>
			<li><b>Un solo renglón</b><span>Una sola medida de renglón dentro de un grupo, sea switch (Lists) o renglón que navega (Sheets): texto a 16 del borde, 12 arriba y abajo, 16 px. Así un ajuste con switch y uno que abre algo se leen con el mismo peso.</span></li>
			<li><b>Listas como sección</b><span>Lo que tiene su propia lista abre como sección de la hoja (Sheets, Section), nunca como otra hoja.</span></li>
			<li><b>Solo switches, sin Guardar</b><span>Excepción: una hoja de ajustes hecha solo de switches no lleva Guardar. Cada switch aplica al tocar (Selection), la hoja cierra con X y una línea de ayuda lo dice ("Los cambios se aplican al tocar."). Si la hoja mezcla switches y campos, los switches siguen aplicando al tocar y Guardar guarda solo los campos (Sheets).</span></li>
		</ol>
	</section>
</FoundationPage>

<style>
	.well {
		display: grid;
		justify-items: center;
		padding: 8px;
	}
	.mini {
		width: 140px;
		height: 105px;
	}
	.surface {
		fill: var(--surface);
		stroke: var(--line-strong);
	}
	.veil {
		fill: var(--veil);
	}
	.title {
		fill: var(--text);
	}
	.row {
		fill: var(--line);
	}
	.back {
		fill: none;
		stroke: var(--text);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.action {
		fill: var(--accent);
	}
	.name {
		font: 400 19px/26px var(--font-title);
	}
</style>
