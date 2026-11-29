<script lang="ts">
	import Chip from './Chip.svelte';
	import Ratio from './Ratio.svelte';
	import { states } from './states';
	import { modes, palette, roleContrast, tokens, tone, type Mode } from './color';

	/** One role applied: a sample of what it paints in light and in dark, what it is for and its contrasts. */
	let { name, use }: { name: string; use: string } = $props();

	const colors = { light: palette(tokens, 'light'), dark: palette(tokens, 'dark') };
	const names = { light: 'Claro', dark: 'Oscuro' };

	/** The ground of a sample and the color of what is written on it: a surface paints the ground, and what reads on the accent goes over it. */
	const ground = (mode: Mode) => (name.startsWith('surface') ? colors[mode][name] : name === 'on-accent' ? colors[mode].accent : colors[mode].surface);
	const ink = (mode: Mode) => (name === 'on-accent' || name === 'text' || name === 'text-muted' ? colors[mode][name] : colors[mode].text);
	const halves = $derived({
		light: { background: ground('light'), color: ink('light'), tone: tone(tokens, name, 'light') },
		dark: { background: ground('dark'), color: ink('dark'), tone: tone(tokens, name, 'dark') }
	});
	// The first sentence says what the role is; the rest, in a softer voice, its detail
	const sentences = $derived(use.split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚÑ¿])/));
	/** A shadow or a translucent color is too long for half a card: it is written under the sample, in each mode. */
	const long = $derived(modes.some((mode) => tone(tokens, name, mode).value.length > 14));
	const pair = $derived(roleContrast(tokens, name, 'light'));
</script>

<article class="card" data-role={name}>
	<Chip token={name} {halves} valueless={long}>
		{#snippet sample(mode)}
			{@const value = tone(tokens, name, mode).value}
			{#if name === 'line' || name === 'line-strong'}
				<span class="outline" style:border-color={value}></span>
			{:else if name === 'accent'}
				<span class="solid" style:background={value} style:color={colors[mode]['on-accent']}>Guardar</span>
			{:else if name === 'elevation' || name === 'shadow-float'}
				<span class="raised" class:toast={name === 'shadow-float'} style:background={colors[mode]['surface-raised']} style:border-color={colors[mode].line} style:box-shadow={value}></span>
			{:else if name === 'elevation-filter'}
				<span class="raised" style:background={colors[mode]['surface-raised']} style:border-color={colors[mode].line} style:filter={value}></span>
			{:else if name === 'veil'}
				<span class="veiled">Aa<i style:background={value}></i></span>
			{:else if name === 'state-to'}
				<span class="dot" style:background={value}></span>
			{:else}
				<span class="letters">Aa</span>
			{/if}
		{/snippet}
	</Chip>
	<div class="about">
		<code class="token">--{name}</code>
		<p class="use">{sentences[0]}</p>
		{#if sentences.length > 1}<p class="more">{sentences.slice(1).join(' ')}</p>{/if}
		{#if long}
			<dl>
				{#each modes as mode (mode)}
					<dt>{names[mode]}</dt>
					<dd class="tone" data-token="--{name}" data-mode={mode} data-value={tone(tokens, name, mode).value}><code>{tone(tokens, name, mode).value}</code></dd>
				{/each}
			</dl>
		{/if}
		{#if pair}
			<div class="badges">
				{#each modes as mode (mode)}
					<span>{names[mode]} <Ratio measure={roleContrast(tokens, name, mode)!} {mode} /></span>
				{/each}
			</div>
			<small class="pairname">{pair.foregroundName} sobre {pair.backgroundName} · mínimo {pair.needed}:1</small>
		{/if}
	</div>
</article>

<style>
	.letters {
		font: 400 34px/40px var(--font-title);
	}
	.outline {
		width: 100%;
		height: 40px;
		border: 1.5px solid;
		border-radius: 999px;
	}
	.solid {
		display: inline-flex;
		align-items: center;
		min-height: 40px;
		padding: 0 18px;
		border-radius: 999px;
		font-size: 14px;
	}
	.raised {
		width: 76px;
		height: 44px;
		border: 1px solid;
		border-radius: 16px;
	}
	.toast {
		border-radius: 999px;
	}
	.veiled {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		height: 56px;
		font: 400 34px/40px var(--font-title);
	}
	.veiled i {
		position: absolute;
		inset: 0;
		border-radius: 12px;
	}
	.dot {
		width: 44px;
		height: 44px;
		border-radius: 999px;
	}
	.card :global(.about .more) {
		font-size: 14px;
		line-height: 20px;
		color: var(--text-muted);
	}
	dl {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr);
		gap: 4px 8px;
		margin: 0;
		font-size: 13px;
		line-height: 18px;
	}
	dt {
		color: var(--text-muted);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.badges {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 12px;
		font-size: 13px;
		line-height: 22px;
	}
	.pairname {
		color: var(--text-muted);
	}
</style>
