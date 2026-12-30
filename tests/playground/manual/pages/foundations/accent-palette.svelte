<script module lang="ts">
	export const page = { title: 'Accent palette', group: 'Foundations', family: 'Color', order: 4 };
</script>

<script lang="ts">
	import AccentCard from '../../color/AccentCard.svelte';
	import AccentTry from '../../color/AccentTry.svelte';
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
	import { accentRows, tokens } from '../../color/color';

	const rows = accentRows(tokens);
</script>

<FoundationPage lede="Nueve acentos que cualquier producto puede usar como accent. Cada uno trae su valor claro y su valor oscuro. Hover, presionado y tinte de selección no se guardan: salen del acento.">
	<section>
		<h2>Elegir un acento</h2>
		<p>Toca un color para verlo en un botón, un elemento elegido y un enlace. Solo cambia esta muestra.</p>
		<AccentTry {rows} />
	</section>

	<section>
		<h2>Palette · Selection tint · As text</h2>
		<p>El acento por defecto es Añil. Añil no pasa sobre Tinta, así que en oscuro es Añil claro (<code>--anil-claro</code>).</p>
		<p>Cada acento con su token, su valor claro y su valor oscuro, y el contraste del texto que va encima: Papel en claro, Tinta en oscuro.</p>
		<p>Lo elegido (pestaña actual, segmento, pastilla, insignia de acento) va en <code>--accent-tint</code>: <code>color-mix(in srgb, var(--accent) 12%, var(--surface))</code>, con texto <code>accent</code> 500.</p>
		<p>El acento también es texto: lo elegido, las insignias y el enlace en hover. Por eso se mide como texto sobre <code>surface</code> y <code>surface-alt</code> de cada tema.</p>
		<div class="grid">
			{#each rows as row (row.name)}
				<AccentCard {row} />
			{/each}
		</div>
		<See items={[{ what: 'Cuánto cambia el acento al señalarlo y al presionarlo', path: 'foundations/states', where: 'States' }]} />
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>El producto elige de la paleta</b><span>Un producto elige su acento de esta paleta (por defecto Añil). Si deja que sus clientes elijan, ofrece un subconjunto o la paleta completa, nunca un selector libre.</span></li>
			<li><b>Cómo se aplica</b><span>Se aplica con <code>data-accent</code> sobre <code>.telar</code>. Solo cambia <code>--accent</code>.</span></li>
			<li><b>Sólido solo para lo principal</b><span>El acento sólido se reserva para la acción más importante de la pantalla. Lo elegido usa el tinte, nunca el sólido.</span></li>
			<li><b>Marca o solo interfaz</b><span>Añil, Encino y Teja son marca. Jade, Cacao, Grana, Ciruela, Ámbar y Lana son solo de interfaz: no van en impresos ni redes.</span></li>
			<li><b>No se confunde con un estado</b><span>Ningún acento comparte valor con un estado. Ámbar queda cerca de Advertencia en tono; Advertencia siempre lleva su icono, un círculo con «!», y texto.</span></li>
			<li><b>Primero entra aquí</b><span>Un acento nuevo entra aquí primero, con sus dos valores y su contraste en los dos temas. No hay colores libres.</span></li>
			<li><b>Qué debe medir</b><span>Un acento entra a la paleta solo si su texto mide 4.5:1 o más en claro y en oscuro sobre <code>surface</code>, sobre <code>surface-alt</code> y sobre su propio tinte (<code>--accent-tint</code>, lo elegido en pill y segmento). Si un producto mide menos, revisa que use el valor de esta paleta.</span></li>
		</ol>
	</section>
</FoundationPage>
