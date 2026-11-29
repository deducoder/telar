<script module lang="ts">
	export const page = { title: 'Radius', group: 'Foundations', family: 'Forma y movimiento', order: 9 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import { nested, radii, tokens } from '../../foundations/foundations';

	// What each radius is for is the canvas'; the radii, their values and the nested ones are read from the tokens
	const tiles: Record<string, string> = {
		'radius-pill': 'Lo que se toca',
		'radius-block': 'Un bloque que agrupa otras piezas',
		'radius-inner': 'Dentro de un 28, con 6 de margen',
		'radius-card': 'Una pieza simple, de una línea o un grupo',
		'radius-photo': 'Lo que va dentro de una fila'
	};
	const rows: Record<string, { means: string; use: string; never: string }> = {
		'radius-pill': { means: 'Se toca, o es una barra de una sola altura.', use: 'Botones, pastillas, segmentos, barra de pestañas, cabecera flotante, toast, riel de una barra de progreso.', never: 'Contenedores con texto largo.' },
		'radius-block': { means: 'Es un bloque que agrupa otras piezas: foto, texto, acciones.', use: 'Hojas (solo arriba), diálogos, tarjetas con foto, tarjetas de página.', never: 'Campos y filas: se verían inflados.' },
		'radius-inner': { means: 'Va dentro de un 28.', use: 'Foto o bloque dentro de una tarjeta de 28 con 6 de margen.', never: 'Nada que no esté anidado en un 28.' },
		'radius-card': { means: 'Es una pieza simple: una línea, o un grupo de líneas.', use: 'Campos, filas, grupos, mensajes en línea, menús.', never: 'Un bloque con foto o con varias piezas: eso es 28.' },
		'radius-photo': { means: 'Va dentro de otra pieza.', use: 'Fotos de fila, miniaturas, muestras de color, bloque de código.', never: 'Nada que se toque solo.' }
	};
	// The canvas names the radius of each piece by its number; here by its token, and the number is read
	const byComponent: [string, string | undefined, string?][] = [
		['Botón, botón de icono, pastilla, segmento, switch', 'radius-pill'],
		['Barra de pestañas, cabecera flotante, toast', 'radius-pill'],
		['Hoja', 'radius-block', 'arriba, 0 abajo'],
		['Diálogo, tarjeta con foto, tarjeta de página', 'radius-block'],
		['Foto dentro de una tarjeta de 28', 'radius-inner'],
		['Campo, fila, grupo, menú, mensaje en línea', 'radius-card'],
		['Foto de fila, miniatura, muestra de color', 'radius-photo'],
		['Checkbox', undefined, '6 (pieza de 20 px)'],
		['Bloque de color a todo el ancho', undefined, '0']
	];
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
	<section>
		<h2>The five</h2>
		<Modes name="five">
			{#snippet children()}
				<div class="tiles">
					{#each scale as one (one.name)}
						<div class="tile" data-radius={one.name} style:border-radius="var(--{one.name})">
							<strong>{one.px} · {one.short}</strong>
							<span>{tiles[one.name]}</span>
						</div>
					{/each}
					<div class="tile" data-radius="bleed" style:border-radius="0">
						<strong>0 · bleed</strong>
						<span>Bloque a todo el ancho</span>
					</div>
				</div>
			{/snippet}
		</Modes>
	</section>

	<section>
		<h2>Meaning</h2>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Token</th><th>Value</th><th>Means</th><th>Use for</th><th>Never for</th></tr>
				</thead>
				<tbody>
					{#each scale as one (one.name)}
						<tr data-radius={one.name}>
							<td><code>--{one.name}</code></td>
							<td><span data-value>{one.px}</span></td>
							<td>{rows[one.name].means}</td>
							<td>{rows[one.name].use}</td>
							<td>{rows[one.name].never}</td>
						</tr>
					{/each}
					<tr>
						<td><code>0</code></td>
						<td>0</td>
						<td>Llega a la orilla de la pantalla.</td>
						<td>Bloques de color a todo el ancho.</td>
						<td>Cualquier cosa con margen alrededor.</td>
					</tr>
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>Nesting</h2>
		<p>Una pieza dentro de otra no repite el radio: radio de adentro = radio de afuera − margen. Así las dos curvas quedan paralelas.</p>
		<Modes name="nesting">
			{#snippet children()}
				{#each inside as one (one.outer + one.margin)}
					{@const inner = nested(tokens, one.outer, one.margin)}
					<div class="outer" data-outer={one.outer} style:border-radius="var(--{one.outer})" style:padding="{one.margin}px">
						<div class="inner" data-inner={inner.name} style:border-radius="var(--{inner.name})"></div>
					</div>
					<span class="sum">{number(one.outer)} − {one.margin} = {number(one.outer) - one.margin}{#if number(one.outer) - one.margin !== inner.px}: {one.says} ({inner.px}){:else} · {one.says}{/if}</span>
				{/each}
			{/snippet}
		</Modes>
	</section>

	<section>
		<h2>By component</h2>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Component</th><th>Radius</th></tr>
				</thead>
				<tbody>
					{#each byComponent as [component, name, note] (component)}
						<tr>
							<td>{component}</td>
							<td>{#if name}<code>--{name}</code> · {number(name)}{#if note}{' '}{note}{/if}{:else}{note}{/if}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Elige por función</b><span>Un componente nuevo elige uno de los cinco por para qué es, no por cómo se ve ni por su altura. Un menú flota y es 16; una tarjeta con foto no flota y es 28.</span></li>
			<li><b>Anidado: restar</b><span>Anidado: adentro = afuera − margen. Si el resultado no está en la escala, se usa el valor más cercano hacia arriba.</span></li>
			<li><b>El foco sigue la forma</b><span>El anillo de foco sigue la forma de la pieza.</span></li>
			<li><b>La forma es de Telar</b><span>Ni un producto ni sus clientes cambian las esquinas: la forma es de Telar.</span></li>
		</ol>
	</section>
</FoundationPage>

<style>
	.tiles {
		display: grid;
		gap: 12px;
	}
	.tile {
		display: grid;
		gap: 2px;
		padding: 16px 20px;
		min-height: 44px;
		background: var(--surface-alt);
		font: 400 14px/20px var(--font-text);
	}
	.tile strong {
		font-weight: 500;
	}
	.tile span {
		color: var(--text-muted);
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
