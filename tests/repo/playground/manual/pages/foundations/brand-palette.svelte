<script module lang="ts">
	export const page = { title: 'Brand palette', group: 'Foundations', family: 'Color', order: 1 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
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
	// The pairs the rule allows: the four over Papel, and Papel over the other four
	const allowed = overprint(tokens).filter((pair) => pair.allowed);
	const groups = [
		{ title: 'Sobre Papel', pairs: names.flatMap((text) => allowed.filter((pair) => pair.ground === 'papel' && pair.text === text)), says: (pair: { text: string }) => label(pair.text) },
		{ title: 'Papel encima', pairs: names.flatMap((ground) => allowed.filter((pair) => pair.ground === ground && pair.text === 'papel')), says: (pair: { ground: string }) => `Sobre ${label(pair.ground)}` }
	];
	/** What is written over a brand color, which the rule says: Tinta over Papel, and Papel over any other. */
	const over = (ground: string) => (ground === 'papel' ? light.tinta : light.papel);
	const blocks = [
		{ name: 'teja', title: 'Diseñar' },
		{ name: 'encino', title: 'Construir' },
		{ name: 'anil', title: 'Sostener' }
	];
</script>

<FoundationPage lede="Cinco colores: Papel, Tinta, Añil, Teja y Encino. Son la marca, en pantalla y en impreso. Todo lo demás (grises, estados, tema oscuro, tintes) es de interfaz y vive en UI neutrals.">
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
		{#each groups as group (group.title)}
			<div class="group" data-group={group.title}>
				<p class="title">{group.title}</p>
				<div class="pairs">
					{#each group.pairs as pair (`${pair.text}-${pair.ground}`)}
						<div class="pair" data-ground={pair.ground} data-text={pair.text} style:background={light[pair.ground]} style:color={light[pair.text]}>
							<span class="word" data-part="word">Aa</span>
							<span class="said">{group.says(pair)}</span>
							<span class="ratio">{show(pair.ratio)} : 1</span>
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Cinco nombres, y no más</b><span>Solo estos cinco tienen nombre de marca. Un color nuevo de marca es una decisión de identidad, no de interfaz.</span></li>
			<li><b>Un acento por pieza</b><span>Papel ≈ 60 %, Tinta para leer, un solo acento por pieza. Teja y Encino no compiten con Añil en la misma composición.</span></li>
			<li><b>Impreso tal cual, en pantalla por roles</b><span>Impresos y redes usan estos cinco tal cual. En pantalla se usan a través de los roles del sistema (Color roles), nunca directo.</span></li>
		</ol>
	</section>
</FoundationPage>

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
	.group + .group {
		margin-top: 20px;
	}
	/* A label, not a heading: "En esta página" lists only the sections */
	.group .title {
		margin: 0 0 8px;
		font: 500 14px/20px var(--font-text);
		color: var(--text-muted);
	}
	/* Two to a row on a phone, and as many as fit beyond it, as the cards of Radius */
	.pairs {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(calc(50% - 6px), 200px), 1fr));
		gap: 12px;
	}
	/* The line of the theme on every card: Papel shows in light and Tinta in dark */
	.pair {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
		padding: 16px;
		border: 1px solid var(--line);
		border-radius: var(--radius-block);
	}
	.word {
		margin-bottom: 6px;
		font: 400 28px/36px var(--font-title);
	}
	.said {
		font: 500 15px/20px var(--font-text);
	}
	.ratio {
		font: 400 14px/20px var(--font-text);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		opacity: 0.8;
	}
</style>
