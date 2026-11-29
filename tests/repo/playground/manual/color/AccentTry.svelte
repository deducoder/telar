<script lang="ts">
	import { modes, palette, tokens, type AccentRow, type Mode } from './color';

	/** Tries an accent on a button, a chosen element and a link, in both modes. The choice lives in this sample: nothing else reads it and nothing saves it. */
	let { rows }: { rows: AccentRow[] } = $props();
	let chosen = $state(rows.find((row) => row.default)!.name);
	const row = $derived(rows.find((one) => one.name === chosen)!);
	const names = { light: 'Claro', dark: 'Oscuro' };
	/** What the Telar classes of a half read: every color of its mode, with the chosen accent and its tint. It is painted like the other
	    comparisons, not as an example in a theme of its own: those follow the theme of the page */
	const paint = (mode: Mode) =>
		Object.entries({ ...palette(tokens, mode), accent: row.value[mode], 'accent-tint': row.tint[mode] })
			// The palette also knows each accent as `accent:name`, which is not the name of a variable
			.filter(([name]) => !name.includes(':'))
			.map(([name, value]) => `--${name}:${value}`)
			.join(';');
	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
</script>

<div class="picker" role="group" aria-label="Acento">
	{#each rows as one (one.name)}
		<button type="button" class="pick" data-pick={one.name} aria-pressed={one.name === chosen} onclick={() => (chosen = one.name)}>
			<i style:background={one.value.light}><svg viewBox="0 -960 960 960" aria-hidden="true" style:fill={one.onAccent.light.background}><path d={CHECK} /></svg></i>
			<span>{one.label}</span>
		</button>
	{/each}
</div>

<div class="sample">
	{#each modes as mode (mode)}
		<div class="half" data-accent-sample={mode} style={paint(mode)}>
			<span class="mode">{names[mode]}</span>
			<button type="button" class="t-btn t-btn--primary">Guardar</button>
			<button type="button" class="t-pill" aria-pressed="true">Elegido</button>
			<button type="button" class="t-link">Un enlace</button>
			<code class="value">{row.value[mode]}</code>
		</div>
	{/each}
</div>

<style>
	.picker {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(64px, 1fr));
		gap: 8px;
		max-width: 620px;
		margin-bottom: 12px;
	}
	.pick {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		padding: 4px 0;
		border: 0;
		border-radius: 16px;
		background: none;
		color: var(--text);
		font: 400 13px/18px var(--font-text);
		cursor: pointer;
	}
	.pick:focus-visible {
		outline: 1.5px solid var(--line-strong);
		outline-offset: 2px;
	}
	.pick i {
		display: grid;
		place-items: center;
		width: 52px;
		height: 52px;
		border-radius: 999px;
		outline: 2.5px solid transparent;
		outline-offset: 3px;
	}
	.pick svg {
		width: 26px;
		height: 26px;
		visibility: hidden;
	}
	.pick[aria-pressed='true'] i {
		outline-color: var(--text);
	}
	.pick[aria-pressed='true'] svg {
		visibility: visible;
	}
	.sample {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		max-width: 620px;
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: 22px;
	}
	.half {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
		min-width: 0;
		padding: 12px 8px;
		background: var(--surface);
		color: var(--text);
	}
	.half .t-btn {
		max-width: 100%;
	}
	.mode {
		align-self: flex-start;
		font: 500 12px/16px var(--font-text);
	}
	.value {
		font: 400 13px/18px var(--font-mono);
	}
</style>
