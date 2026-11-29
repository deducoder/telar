<script module lang="ts">
	export const page = { title: 'Radius', group: 'Foundations', family: 'Forma y movimiento', order: 9 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import { nested, radii, tokens } from '../../foundations/foundations';

	// What each radius is for is the canvas'; the radii, their values and the nested ones are read from the tokens
	const rows: Record<string, { means: string; use: string; never: string }> = {
		'radius-pill': { means: 'Se toca, o es una barra de una sola altura.', use: 'Botones, botones de icono, pastillas, segmentos, switch, barra de pestañas, cabecera flotante, toast, riel de una barra de progreso.', never: 'Contenedores con texto largo.' },
		'radius-block': { means: 'Es un bloque que agrupa otras piezas: foto, texto, acciones.', use: 'Hojas (solo arriba), diálogos, tarjetas con foto, tarjetas de página.', never: 'Campos y filas: se verían inflados.' },
		'radius-inner': { means: 'Va dentro de un 28.', use: 'Foto o bloque dentro de una tarjeta de 28 con 6 de margen.', never: 'Nada que no esté anidado en un 28.' },
		'radius-card': { means: 'Es una pieza simple: una línea, o un grupo de líneas.', use: 'Campos, filas, grupos, mensajes en línea, menús.', never: 'Un bloque con foto o con varias piezas: eso es 28.' },
		'radius-photo': { means: 'Va dentro de otra pieza.', use: 'Fotos de fila, miniaturas, muestras de color, bloque de código.', never: 'Nada que se toque solo.' }
	};
	const bleed = { means: 'Llega a la orilla de la pantalla.', use: 'Bloques de color a todo el ancho.', never: 'Cualquier cosa con margen alrededor.' };
	// A piece inside another: the outside, the margin it leaves and what the canvas says of it
	const inside: { outer: string; margin: number; says: string }[] = [
		{ outer: 'radius-block', margin: 6, says: 'tarjeta con foto' },
		{ outer: 'radius-card', margin: 8, says: 'fila con miniatura' },
		{ outer: 'radius-block', margin: 16, says: 'no existe el que sale: se usa el más cercano hacia arriba' }
	];
	const scale = radii(tokens);
	const number = (name: string) => scale.find((one) => one.name === name)!.px;
</script>

<FoundationPage lede="La esquina dice para qué es la pieza: lo que se toca es una píldora, un bloque que agrupa piezas es 28 y una pieza simple es 16. La redondez no dice altura: eso lo dice Elevation. Son cinco radios, más el 0 de los bloques a todo el ancho, y no hay otros.">
	{#snippet card(name: string | undefined, radius: string, px: number, row: { means: string; use: string; never: string })}
		<article class="card" data-radius={name} data-bleed={name ? undefined : ''}>
			<div class="shape"><i style:border-radius={radius}></i><span data-value>{px}</span></div>
			<div class="about">
				<span class="token"><code>{name ? `--${name}` : '0'}</code></span>
				<p data-means><b>{row.means}</b></p>
				<p class="use yes" data-yes><span aria-hidden="true">✓</span><span><em>Úsalo en</em> {row.use}</span></p>
				<p class="use" data-no><span aria-hidden="true">✕</span><span><em>Nunca en</em> {row.never}</span></p>
			</div>
		</article>
	{/snippet}

	<section>
		<h2>Meaning</h2>
		<div class="grid">
			{#each scale as one (one.name)}
				{@render card(one.name, `var(--${one.name})`, one.px, rows[one.name])}
			{/each}
			{@render card(undefined, '0', 0, bleed)}
		</div>
	</section>

	<section>
		<h2>Nesting</h2>
		<p>Una pieza dentro de otra no repite el radio: radio de adentro = radio de afuera − margen. Así las dos curvas quedan paralelas. Si el resultado no está en la escala, se usa el valor más cercano hacia arriba. El checkbox, una pieza de 20 px, lleva 6.</p>
		<Modes name="nesting">
			{#snippet children()}
				{#each inside as one (one.outer + one.margin)}
					{@const inner = nested(tokens, one.outer, one.margin)}
					<div class="outer" data-outer={one.outer} style:border-radius="var(--{one.outer})" style:padding="{one.margin}px">
						<div class="inner" data-inner={inner.name} style:border-radius="var(--{inner.name})"></div>
					</div>
					<span class="sum">{number(one.outer)} − {one.margin} = {number(one.outer) - one.margin}{#if number(one.outer) - one.margin !== inner.px}: {one.says} ({inner.px}){:else}{' '}· {one.says}{/if}</span>
				{/each}
			{/snippet}
		</Modes>
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Elige por función</b><span>Un componente nuevo elige uno de los cinco por para qué es, no por cómo se ve ni por su altura. Un menú flota y es 16; una tarjeta con foto no flota y es 28.</span></li>
			<li><b>El foco sigue la forma</b><span>El anillo de foco sigue la forma de la pieza.</span></li>
			<li><b>La forma es de Telar</b><span>Ni un producto ni sus clientes cambian las esquinas: la forma es de Telar.</span></li>
		</ol>
	</section>
</FoundationPage>

<style>
	.shape {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16px;
		padding: 18px;
		border-radius: 22px;
		background: var(--surface-alt);
		font: 400 28px/32px var(--font-title);
	}
	.shape i {
		width: 112px;
		height: 64px;
		background: var(--accent);
	}
	.use {
		display: grid;
		grid-template-columns: 16px minmax(0, 1fr);
		gap: 8px;
		color: var(--text-muted);
	}
	.use em {
		display: block;
		font-style: normal;
		font-size: 13px;
		line-height: 18px;
	}
	.use.yes {
		color: var(--text);
	}
	.outer {
		background: var(--surface-alt);
		box-sizing: border-box;
	}
	.inner {
		height: 72px;
		background: var(--accent-tint);
		box-shadow: inset 0 0 0 1px var(--accent);
	}
	.sum {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
</style>
