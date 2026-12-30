<script module lang="ts">
	export const page = { title: 'Radius', group: 'Foundations', family: 'Forma y movimiento', order: 9 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
	import { nested, radii, tokens } from '../../foundations/foundations';

	// What each radius is for is the canvas'; the radii, their values and the nested ones are read from the tokens
	const means: Record<string, string> = {
		'radius-pill': 'Se toca, o es una barra de una sola altura.',
		'radius-block': 'Es un bloque que agrupa otras piezas: foto, texto, acciones.',
		'radius-inner': 'Va dentro de un 28.',
		'radius-card': 'Es una pieza simple: una línea, o un grupo de líneas.',
		'radius-photo': 'Va dentro de otra pieza.'
	};
	const bleed = 'Llega a la orilla de la pantalla.';
	// A piece inside another: the outside, the margin it leaves and what the canvas says of it
	const inside: { outer: string; margin: number; says: string }[] = [
		{ outer: 'radius-block', margin: 6, says: 'tarjeta con foto' },
		{ outer: 'radius-card', margin: 8, says: 'fila con miniatura' },
		{ outer: 'radius-block', margin: 16, says: '' }
	];
	const scale = radii(tokens);
	const number = (name: string) => scale.find((one) => one.name === name)!.px;
</script>

<FoundationPage lede="La esquina dice para qué es la pieza: lo que se toca es una píldora, un bloque que agrupa piezas es 28 y una pieza simple es 16. La redondez no dice altura: eso lo dice Elevation. Son cinco radios, más el 0 de los bloques a todo el ancho, y no hay otros.">
	<!-- A radius: its number, what it is for, and its corner at its real size in the gray of the figures of Motion -->
	{#snippet card(name: string, radius: string, px: number, text: string)}
		<article class="radius" data-radius={name}>
			<div class="top"><span class="number" data-value>{px}</span><i class="corner" data-corner style:border-top-left-radius={radius} aria-hidden="true"></i></div>
			<span class="means" data-means>{text}</span>
		</article>
	{/snippet}

	<section>
		<h2>Meaning</h2>
		<div class="radii">
			{#each scale as one (one.name)}
				{@render card(one.name, `var(--${one.name})`, one.px, means[one.name])}
			{/each}
			{@render card('bleed', '0', 0, bleed)}
		</div>
	</section>

	<section>
		<h2>Nesting</h2>
		<p>Una pieza dentro de otra no repite el radio: radio de adentro = radio de afuera − margen. Así las dos curvas quedan paralelas. Si el resultado no está en la escala, se usa el valor más cercano hacia arriba. El checkbox, una pieza de 20 px, lleva 6.</p>
		<div class="radii">
			{#each inside as one (one.outer + one.margin)}
				{@const inner = nested(tokens, one.outer, one.margin)}
				{@const left = number(one.outer) - one.margin}
				<!-- The piece outside and the one inside, gray as the figures of Motion, with the subtraction and what it gives -->
				<article class="radius" data-nest>
					<div class="outer" data-outer={one.outer} style:border-radius="var(--{one.outer})" style:padding="{one.margin}px" aria-hidden="true">
						<div class="inner" data-inner={inner.name} style:border-radius="var(--{inner.name})"></div>
					</div>
					<span class="number" data-sum>{number(one.outer)} − {one.margin}</span>
					<span class="means" data-result>{left === inner.px ? `${left} · ${one.says}` : `${left} no existe: se usa ${inner.px}`}</span>
				</article>
			{/each}
		</div>
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Elige por función</b><span>Un componente nuevo elige uno de los cinco por para qué es, no por cómo se ve ni por su altura. Un menú flota y es 16; una tarjeta con foto no flota y es 28.</span></li>
			<li><b>El foco sigue la forma</b><span>El anillo de foco sigue la forma de la pieza.</span></li>
			<li><b>La forma es de Telar</b><span>Ni un producto ni sus clientes cambian las esquinas: la forma es de Telar.</span></li>
		</ol>
	</section>
	<See items={[{ what: 'Cómo se ve cada estado de una pieza', path: 'foundations/states', where: 'States' }]} />
</FoundationPage>

<style>
	/* Two to a row on a phone, and as many as fit beyond it */
	.radii {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(calc(50% - 6px), 200px), 1fr));
		gap: 12px;
	}
	.radius {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
		padding: 16px;
		border-radius: var(--radius-block);
		background: var(--surface-alt);
	}
	.top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 8px;
	}
	.number {
		font: 400 28px/36px var(--font-title);
	}
	/* A square of 56 draws 28, 22, 16 and 8 as they are, and the pill as a quarter of a circle: gray, as the figures of Motion */
	.corner {
		flex: none;
		width: 56px;
		height: 56px;
		background: var(--line-strong);
	}
	.means {
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
	/* What stays outside in --line and the piece inside in --line-strong, as the figures of Motion */
	.outer {
		display: flex;
		box-sizing: border-box;
		height: 72px;
		margin-bottom: 8px;
		background: var(--line);
	}
	.inner {
		flex: 1;
		background: var(--line-strong);
	}
</style>
