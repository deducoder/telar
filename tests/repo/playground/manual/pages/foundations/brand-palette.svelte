<script module lang="ts">
	export const page = { title: 'Brand palette', group: 'Foundations', family: 'Color', order: 1 };
</script>

<script lang="ts">
	import ColorPage from '../../color/ColorPage.svelte';
	import Tone from '../../color/Tone.svelte';
	import { label, measure, modes, overprint, palette, show, tokens, tone } from '../../color/color';

	// What each brand color says is the canvas', in Spanish; the value is read from the tokens
	const says: Record<string, string> = {
		papel: 'La base. Ocupa cerca del 60 % de cualquier pieza.',
		tinta: 'El texto y el fondo del tema oscuro. Encima solo Papel.',
		anil: 'El acento por defecto. Si algo se puede tocar, es Añil.',
		teja: 'Calidez. Figura, bloque y texto rojizo.',
		encino: 'Raíz. Figura o bloque, con Papel encima.'
	};
	const light = palette(tokens, 'light');
	const matrix = overprint(tokens);
	const names = tokens.color.brand.map((color) => color.name);
	const blocks = [
		{ name: 'teja', title: 'Diseñar', text: 'Título de 24 px o más, o texto de 15 px en Papel: los dos pasan sobre Teja.' },
		{ name: 'encino', title: 'Construir', text: 'Encino lleva Papel encima a cualquier tamaño.' },
		{ name: 'anil', title: 'Sostener', text: 'Añil lleva Papel encima a cualquier tamaño.' }
	];
</script>

<ColorPage lede="Cinco colores: Papel, Tinta, Añil, Teja y Encino. Son la marca, en pantalla y en impreso. Todo lo demás (grises, estados, tema oscuro, tintes) es de interfaz y vive en UI neutrals.">
	<section>
		<h2>Palette</h2>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Color</th><th>Token</th><th>Light</th><th>Dark</th><th>Use</th></tr>
				</thead>
				<tbody>
					{#each tokens.color.brand as color (color.name)}
						<tr data-color={color.name}>
							<td>{label(color.name)}</td>
							<td><code>--{color.name}</code></td>
							{#each modes as mode (mode)}
								<td><Tone token={color.name} {mode} tone={tone(tokens, color.name, mode)} /></td>
							{/each}
							<td>{says[color.name] ?? color.usage}{#if color.name === 'teja'} Papel encima {show(measure(light.papel, light.teja, tokens.accessibility.contrast.text).ratio)}:1.{/if}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>Color blocks</h2>
		<p>El único uso donde Teja, Encino y Añil rellenan una superficie completa: bloques de contenido con Papel encima. Máximo dos por página. El bloque no cambia en oscuro: lleva Papel encima en los dos temas.</p>
		<div class="blocks">
			{#each blocks as block (block.name)}
				<div class="block" data-block={block.name} style:background={light[block.name]} style:color={light.papel}>
					<strong>{block.title}</strong>
					<span>{block.text} ({show(measure(light.papel, light[block.name], 0).ratio)}:1)</span>
				</div>
			{/each}
		</div>
	</section>

	<section>
		<h2>Overprint matrix</h2>
		<p>Cada color de marca sobre cada otro, con su contraste. AA = texto de cualquier tamaño (4.5:1); 24 px+ = solo texto grande o iconos (3:1); No = nunca.</p>
		<div class="scroll">
			<table class="matrix">
				<thead>
					<tr><th>Text ↓ / Ground →</th>{#each names as ground (ground)}<th>{label(ground)}</th>{/each}</tr>
				</thead>
				<tbody>
					{#each names as text (text)}
						<tr>
							<th>{label(text)}</th>
							{#each names as ground (ground)}
								{@const cell = matrix.find((one) => one.text === text && one.ground === ground)}
								<td data-text={text} data-ground={ground} data-ratio={cell?.ratio} data-verdict={cell?.verdict}>{cell ? `${show(cell.ratio)} · ${cell.verdict}` : ''}</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Cinco nombres, y no más</b><span>Solo estos cinco tienen nombre de marca. Un color nuevo de marca es una decisión de identidad, no de interfaz.</span></li>
			<li><b>Un acento por pieza</b><span>Papel ≈ 60 %, Tinta para leer, un solo acento por pieza. Teja y Encino no compiten con Añil en la misma composición.</span></li>
			<li><b>Impreso tal cual, en pantalla por roles</b><span>Impresos y redes usan estos cinco tal cual. En pantalla se usan a través de los roles del sistema (Color roles), nunca directo.</span></li>
			<li><b>Teja no es error</b><span>Teja no es el color de error: el error es <code>danger</code>, un rojo propio.</span></li>
		</ol>
	</section>
</ColorPage>

<style>
	.blocks {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 12px;
	}
	.block {
		display: grid;
		gap: 8px;
		padding: 20px;
		border-radius: 12px;
	}
	.block strong {
		font: 400 24px/32px var(--font-title);
	}
	.matrix td {
		white-space: nowrap;
	}
</style>
