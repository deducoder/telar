<script module lang="ts">
	export const page = { title: 'Brand palette', group: 'Foundations', family: 'Color', order: 1 };
</script>

<script lang="ts">
	import ColorPage from '../../color/ColorPage.svelte';
	import { label, overprint, palette, show, tokens } from '../../color/color';

	// What each brand color says is the canvas', in Spanish; the value is read from the tokens
	const says: Record<string, string> = {
		papel: 'La base. Ocupa cerca del 60 % de cualquier pieza.',
		tinta: 'El texto y el fondo del tema oscuro.',
		anil: 'El acento por defecto. Si algo se puede tocar, es Añil.',
		teja: 'Calidez. Figura, bloque y texto rojizo.',
		encino: 'Raíz. Figura o bloque.'
	};
	const light = palette(tokens, 'light');
	const names = tokens.color.brand.map((color) => color.name);
	// The pairs the rule allows, by the ground they go on
	const allowed = overprint(tokens).filter((pair) => pair.allowed);
	const grounds = names.map((ground) => ({ ground, pairs: allowed.filter((pair) => pair.ground === ground) }));
	/** What is written over a brand color, which the rule says: Tinta over Papel, and Papel over any other. */
	const over = (ground: string) => (ground === 'papel' ? light.tinta : light.papel);
	const blocks = [
		{ name: 'teja', title: 'Diseñar' },
		{ name: 'encino', title: 'Construir' },
		{ name: 'anil', title: 'Sostener' }
	];
	const STAR = 'm233-80 65-281L80-550l288-25 112-265 112 265 288 25-218 189 65 281-247-149L233-80Z';
</script>

<ColorPage lede="Cinco colores: Papel, Tinta, Añil, Teja y Encino. Son la marca, en pantalla y en impreso. Todo lo demás (grises, estados, tema oscuro, tintes) es de interfaz y vive en UI neutrals.">
	<section>
		<h2>Palette</h2>
		<p>Los cinco son iguales en claro y en oscuro.</p>
		<div class="grid">
			{#each tokens.color.brand as color (color.name)}
				<article class="card" data-color={color.name}>
					<div class="tone solo" data-token="--{color.name}" data-mode="light" data-value={light[color.name]} style:background={light[color.name]} style:color={over(color.name)}>
						<span class="name">{label(color.name)}</span>
						<code>{light[color.name]}</code>
					</div>
					<div class="about">
						<code class="token">--{color.name}</code>
						<p>{says[color.name] ?? color.usage}</p>
					</div>
				</article>
			{/each}
		</div>
	</section>

	<section>
		<h2>Color blocks</h2>
		<p>El único uso donde Teja, Encino y Añil rellenan una superficie completa: bloques de contenido. Máximo dos por página. El bloque no cambia en oscuro. Lo que se escribe encima lo dice Overprint matrix.</p>
		<div class="grid">
			{#each blocks as block (block.name)}
				<div class="block" data-block={block.name} style:background={light[block.name]} style:color={over(block.name)}>
					<strong>{block.title}</strong>
					<span>{label(block.name)}</span>
				</div>
			{/each}
		</div>
	</section>

	<section>
		<h2>Overprint matrix</h2>
		<p>Sobre Papel se usan Tinta, Añil, Teja y Encino. Sobre Tinta, Añil, Teja y Encino se usa solo Papel. Vale para texto, iconos y figuras: no hay otras combinaciones. Los estados de la interfaz conservan sus reglas.</p>
		<div class="grid">
			{#each grounds as { ground, pairs } (ground)}
				<div class="ground" data-ground={ground} style:background={light[ground]} style:color={over(ground)}>
					<span class="on">Sobre {label(ground)}</span>
					{#each pairs as pair (pair.text)}
						<div class="pair" data-text={pair.text}>
							<span class="word" data-part="word" style:color={light[pair.text]}>Aa</span>
							<svg data-part="icon" viewBox="0 -960 960 960" aria-hidden="true" style:fill={light[pair.text]}><path d={STAR} /></svg>
							<i data-part="figure" aria-hidden="true" style:background={light[pair.text]}></i>
							<span>{label(pair.text)}</span>
							<span class="ratio">{show(pair.ratio)} : 1</span>
						</div>
					{/each}
				</div>
			{/each}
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
	.solo {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 8px;
		min-height: 84px;
		padding: 14px 16px;
		border: 1px solid var(--line);
		border-radius: 22px;
	}
	.name {
		font: 400 28px/32px var(--font-title);
	}
	.block {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 20px;
		border-radius: 16px;
	}
	.block strong {
		font: 400 26px/32px var(--font-title);
	}
	.ground {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
		padding: 10px 16px;
		border: 1px solid var(--line);
		border-radius: 22px;
	}
	.on {
		font-weight: 500;
		font-size: 14px;
		line-height: 20px;
	}
	.pair {
		display: grid;
		grid-template-columns: 40px 20px 16px minmax(0, 1fr) auto;
		align-items: center;
		gap: 8px;
		font-size: 14px;
		line-height: 20px;
	}
	.word {
		font: 400 22px/32px var(--font-title);
	}
	.pair svg {
		width: 20px;
		height: 20px;
	}
	.pair i {
		width: 16px;
		height: 16px;
		border-radius: 999px;
	}
	.ratio {
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
</style>
