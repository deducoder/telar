<script module lang="ts">
	export const page = { title: 'Desktop screens', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 15 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Device from '../../Device.svelte';
	import Modes from '../../Modes.svelte';

	// The rules of the screens of each section
	const rules = {
		board: [
			{ rule: 'Zonas', text: 'Navegación lateral (Desktop, Side navigation), contenido y panel de detalle. Los tres son bloques en la página con 16 de margen y 24 entre ellos; ninguno flota sobre otro.' },
			{ rule: 'Navegación', text: 'Abierta (248) desde 1280; debajo empieza recogida (72). Se abre y se recoge con el botón de arriba, y se recuerda. Debajo de 1024 la reemplaza la barra de pestañas flotante; lo que en escritorio es una fila propia (Secciones) en el teléfono vive dentro de su lugar.' }
		],
		panel: [
			{ rule: 'Detalle', text: 'Tocar una tarjeta la marca con un contorno del acento y abre su detalle: panel a la derecha en escritorio (400; 360 en 1024), hoja en tablet y teléfono. Abrir el panel recoge la navegación; cerrarlo la regresa como estaba.' }
		],
		narrow: [
			{ rule: 'Columnas', text: 'Un tablero muestra sus tres columnas cuando caben de al menos 280; se angostan, nunca se cortan ni se recorren de lado. Si no caben, el tablero pasa al control segmentado del teléfono con una sola columna.' }
		],
		dialog: [
			{ rule: 'Modo de vista', text: 'En escritorio junto a cerrar, y en tablet en el lugar de la derecha de la hoja (Detail sheet), open_in_full cambia el panel o la hoja por un diálogo centrado de 560 con velo; close_fullscreen lo regresa. Se recuerda para el siguiente. El teléfono solo tiene la hoja.' },
			{ rule: 'Un diálogo a la vez', text: 'La confirmación es el diálogo de Surfaces. Sobre un panel o una hoja aparece encima. Si el detalle está en diálogo, la confirmación lo reemplaza bajo el mismo velo y Volver lo regresa como estaba. Nunca un diálogo sobre otro.' }
		]
	};
</script>

<!-- The rules of the screens that follow, in the order given -->
{#snippet over(list: { rule: string; text: string }[])}
	<ol class="rules">
		{#each list as one (one.rule)}<li><b>{one.rule}</b><span>{one.text}</span></li>{/each}
	</ol>
{/snippet}

<FoundationPage lede="Cómo se arma una pantalla de escritorio: navegación a la izquierda, el contenido y, cuando algo se abre, su detalle a la derecha. Nada tapa al tablero sin oscurecerlo y nunca se corta una columna. Pantallas a tamaño real (1440 × 900, 1024 × 768 y 768 × 1024) mostradas a escala.">
	<section data-section="board">
		<h2>Board</h2>
		<p>Navegación abierta y las tres columnas de tarjetas.</p>
		{@render over(rules.board)}
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualDesktop" screen="board" {mode} width={1440} height={900} title="Tablero a 1440" />{/snippet}
		</Modes>
	</section>

	<section data-section="panel">
		<h2>Detail in the side panel</h2>
		<p>Abrir el panel recogió la navegación; las columnas se angostaron y siguen completas.</p>
		{@render over(rules.panel)}
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualDesktop" screen="panel" {mode} width={1440} height={900} title="Panel a 1440" />{/snippet}
		</Modes>
	</section>

	<section data-section="narrow">
		<h2>Fewer than three columns</h2>
		<p>En 1024 caben las tres columnas sin panel. Con el panel abierto solo cabe una: aparece el control segmentado.</p>
		{@render over(rules.narrow)}
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualDesktop" screen="board" {mode} width={1024} height={768} title="Tablero a 1024" />{/snippet}
		</Modes>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualDesktop" screen="panel" {mode} width={1024} height={768} title="Panel a 1024" />{/snippet}
		</Modes>
	</section>

	<section data-section="dialog">
		<h2>View mode and confirmation</h2>
		<p>El detalle en el diálogo centrado de 560. Rechazar abre la confirmación, que reemplaza al diálogo bajo el mismo velo.</p>
		{@render over(rules.dialog)}
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualDesktop" screen="dialog" {mode} width={1440} height={900} title="Diálogo de vista" />{/snippet}
		</Modes>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualDesktop" screen="confirm" {mode} width={1440} height={900} title="Confirmación" />{/snippet}
		</Modes>
	</section>

	<section data-section="tablet">
		<h2>Tablet</h2>
		<p>Una columna con el control segmentado; el detalle sube en hoja: cerrar a la izquierda, modo de vista a la derecha y las decisiones al final del contenido.</p>
		<Modes>
			{#snippet children(mode)}<Device fixture="ManualDesktop" screen="tablet" {mode} width={768} height={1024} title="Tablet a 768" />{/snippet}
		</Modes>
	</section>
</FoundationPage>
