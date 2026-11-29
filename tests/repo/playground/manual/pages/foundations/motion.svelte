<script module lang="ts">
	export const page = { title: 'Motion', group: 'Foundations', family: 'Forma y movimiento', order: 10 };
</script>

<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import Moves from '../../foundations/Moves.svelte';
	import TokenValue from '../../foundations/TokenValue.svelte';
	import { curves, durations, motionRows, reduced, tokens } from '../../foundations/foundations';

	const less = new MediaQuery('prefers-reduced-motion: reduce');
	const rule = reduced(tokens);
	// The principles are the canvas'; the curves, the durations and the limits are read from the tokens
	const principles: [string, string][] = [
		['Solo transform y opacidad', 'Lo que se mueve cambia transform, opacity o un recorte. Nunca se anima alto, ancho, padding, gap ni max-width: obligan a recalcular la pantalla en cada frame.'],
		['El texto no se escala', 'Lo que lleva texto no cambia de tamaño al animarse ni rebota: se descubre con un recorte, se desvanece o se desliza. La única excepción es el scale al presionar un botón, que regresa sin rebote.'],
		['Sin cruzar un borde que se mueve', 'Lo que se desvanece termina antes de que un borde que se mueve lo alcance, y lo que se descubre ya está ahí cuando el borde pasa. Todo arranca al mismo tiempo, sin esperas.'],
		['Lo que sube no deja hueco', 'Una superficie que puede pasarse de su lugar sigue por debajo de su borde con su mismo fondo. Nunca se ve un corte recto con el contenido de abajo.'],
		['Entra frenando, sale acelerando', 'Lo que llega usa --ease-out; lo que se va usa --ease-in y se va más rápido de lo que llegó. La hoja del teléfono, que recorre más, sale con --motion-exit y --ease-exit: arranca suave igual, pero termina a la mitad de velocidad.'],
		['Estirarse al viajar', 'Un indicador que viaja entre opciones mueve sus dos bordes por separado: el de adelante sale primero y el de atrás lo alcanza 60 ms después, cada uno con --spring.'],
		['Rebote solo con la mano', 'Lo que la persona mueve directamente llega con --spring: soltar una hoja, el pulgar del switch, los indicadores. Lo que aparece por su cuenta (toast, diálogo, menú) no rebota.'],
		['Anticipar es presionar', 'Al presionar, el botón se hunde y el pulgar del switch se estira hacia donde va. Nunca se toma impulso antes de actuar, porque hace esperar.'],
		['Nace de donde viene', 'El menú se descubre con --ease-out desde la esquina de su botón y su contorno sigue la forma mientras crece; se va con --ease-fold, desvaneciéndose y recogiéndose hacia el botón; la hoja sube desde abajo; el toast baja desde arriba; el diálogo crece al centro desde 96 %. La sombra llega cuando la forma está completa.'],
		['Se puede interrumpir', 'Lo que puede ir y volver usa transiciones, que se invierten desde donde van. Una hoja arrastrada sale desde donde la soltaste. Si la sueltas cerca, regresa con --motion-slide y --spring.']
	];
	const slide = durations(tokens).find((one) => one.name === 'motion-slide')!;
	// A curve and a duration are told next to their movement; the other tokens, on their cards
	const product = motionRows(tokens, 'product');
	const told = (name: string) => product.find((one) => one.token === `--${name}`)!;
	const curveRows = curves(tokens).map((one) => ({ ...told(one.name), name: one.name, curve: one.name, duration: 'motion-slide' }));
	const durationRows = durations(tokens).map((one) => ({ ...told(one.name), name: one.name, curve: 'ease-out', duration: one.name }));
	const moved = [...curveRows, ...durationRows].map((one) => one.token);
	const groups = [
		{ title: 'Product tokens', rows: product.filter((one) => !moved.includes(one.token)), lede: '' },
		{ title: 'Editorial tokens', rows: motionRows(tokens, 'editorial'), lede: 'Solo en páginas editoriales y sitios.' }
	];
</script>

<FoundationPage lede="El movimiento guía la mirada hacia la acción y mejora lo que ya está visible. Nunca agrega contenido ni se exhibe. En productos nada pasa de {tokens.motion.maxProduct.replace('ms', ' ms')}. Lo que llega frena, lo que se va acelera, y solo lo que mueve la mano rebota.">
	<section>
		<h2>Curves</h2>
		<p>Presiona Mover para comparar las cuatro curvas con la misma duración (<code>--motion-slide</code>, {slide.value}).</p>
		<Modes name="curves">
			{#snippet children()}
				<Moves rows={curveRows} />
			{/snippet}
		</Modes>
		<p class="status" data-reduced={less.current}>
			{#if less.current}
				Movimiento reducido activo: el desplazamiento es {rule.move}, toda duración es de {rule.ms} ms, no hay rebote y el cambio se ve como un desvanecimiento.
			{:else}
				Movimiento reducido inactivo.
			{/if}
		</p>
	</section>

	<section>
		<h2>Durations</h2>
		<p>Las cuatro duraciones con <code>--ease-out</code>: el estado de un control, el cambio pequeño, la salida de una hoja y el viaje largo.</p>
		<Modes name="durations">
			{#snippet children()}
				<Moves rows={durationRows} />
			{/snippet}
		</Modes>
	</section>

	<section>
		<h2>Principles</h2>
		<ol class="rules" data-principles>
			{#each principles as [name, says] (name)}
				<li><b>{name}</b><span>{says}</span></li>
			{/each}
		</ol>
	</section>

	{#each groups as group (group.title)}
		<section>
			<h2>{group.title}</h2>
			{#if group.lede}<p>{group.lede}</p>{/if}
			<ul class="tokens">
				{#each group.rows as row (row.token)}
					<li data-motion={row.token}>
						<code>{row.token}</code>
						<TokenValue value={row.value} />
						{#if row.usage}<span>{row.usage}</span>{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/each}

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Movimiento reducido</b><span>Con <code>prefers-reduced-motion</code> los desplazamientos pasan a {rule.move} y las duraciones a {rule.ms} ms; el rebote y el estiramiento desaparecen. Nada se anima en bucle.</span></li>
			<li><b>Solo con tokens</b><span>Toda transición usa uno de estos tokens; ninguna duración ni curva se escribe a mano.</span></li>
		</ol>
	</section>
</FoundationPage>

<style>
	.tokens {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		align-items: start;
		gap: 8px;
	}
	.tokens li {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
		padding: 12px 14px;
		border-radius: var(--radius-card);
		background: var(--surface-alt);
		font: 400 14px/20px var(--font-text);
	}
	.tokens span {
		color: var(--text-muted);
	}
	.status {
		margin: 0;
		color: var(--text-muted);
	}
</style>
