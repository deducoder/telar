<script module lang="ts">
	export const page = { title: 'Desktop screens', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 16 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
</script>

<FoundationPage lede="Cómo se arma una pantalla de escritorio: navegación a la izquierda, el contenido y, cuando algo se abre, su detalle a la derecha. Nada tapa al tablero sin oscurecerlo y nunca se corta una columna.">
	<section data-section="board">
		<h2>Board</h2>
		<ul class="rules">
			<li><b>Zonas.</b> Navegación lateral (Desktop, Side navigation), contenido y panel de detalle. Los tres son bloques en la página con 16 de margen y 24 entre ellos; ninguno flota sobre otro.</li>
			<li><b>Navegación.</b> Abierta (248) desde 1280; debajo empieza recogida (72). Se abre y se recoge con el botón de arriba, y se recuerda. Debajo de 1024 la reemplaza la barra de pestañas flotante; lo que en escritorio es una fila propia (Secciones) en el teléfono vive dentro de su lugar.</li>
			<li><b>Sin nada abierto.</b> Con la navegación abierta caben las tres columnas de tarjetas.</li>
		</ul>
	</section>

	<section data-section="panel">
		<h2>Detail in the side panel</h2>
		<ul class="rules">
			<li><b>El detalle, según el tamaño.</b> Tocar una tarjeta la marca con un contorno del acento y abre su detalle: en computadora, un panel a la derecha (400; 360 en una ventana de menos de 1280); en tableta, un <code>Dialog</code>, y en el teléfono, una <code>Sheet</code>.</li>
			<li><b>El panel y la navegación.</b> Abrir el panel recoge la navegación; cerrarlo la regresa como estaba.</li>
			<li><b>Las columnas.</b> Con el panel abierto, las columnas se angostan y siguen completas.</li>
		</ul>
	</section>

	<section data-section="narrow">
		<h2>Fewer than three columns</h2>
		<ul class="rules">
			<li><b>Columnas completas.</b> Un tablero muestra sus tres columnas cuando caben de al menos 280; se angostan, nunca se cortan ni se recorren de lado. Si no caben, el tablero pasa al control segmentado del teléfono con una sola columna.</li>
			<li><b>En una ventana de 1024.</b> Caben las tres columnas sin panel. Con el panel abierto solo cabe una: aparece el control segmentado.</li>
		</ul>
	</section>

	<section data-section="dialog">
		<h2>View mode and confirmation</h2>
		<ul class="rules">
			<li><b>Modo de vista.</b> En computadora, el producto puede poner junto a cerrar un botón (<code>open_in_full</code>) que cambia el panel por un diálogo centrado de 560 con velo; <code>close_fullscreen</code> lo regresa. Se recuerda para el siguiente. La tableta solo tiene el diálogo y el teléfono, solo la hoja.</li>
			<li><b>Un diálogo a la vez.</b> La confirmación es un <code>Dialog</code>. Sobre un panel o una hoja aparece encima. Si el detalle está en diálogo, la confirmación lo reemplaza bajo el mismo velo y Volver lo regresa como estaba. Nunca un diálogo sobre otro.</li>
		</ul>
	</section>

	<section data-section="tablet">
		<h2>Tablet</h2>
		<ul class="rules">
			<li><b>Una columna.</b> El tablero va en una columna con el control segmentado.</li>
			<li><b>El detalle, en un diálogo.</b> El detalle se abre en un <code>Dialog</code>. Qué lleva su pie, y si las decisiones se quedan fijas ahí, lo decide cada producto.</li>
		</ul>
	</section>
</FoundationPage>
