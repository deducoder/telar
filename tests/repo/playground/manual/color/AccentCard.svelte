<script lang="ts">
	import Ratio from './Ratio.svelte';
	import { modes, palette, show, tokens, type AccentRow } from './color';

	/** One accent whole without touching anything: how it looks in both modes, its values, and its eight measures behind a tap. */
	let { row }: { row: AccentRow } = $props();
	const colors = { light: palette(tokens, 'light'), dark: palette(tokens, 'dark') };
	const names = { light: 'Claro', dark: 'Oscuro' };
	const measures = $derived([
		{ what: 'Texto encima (Papel · Tinta)', by: row.onAccent },
		{ what: 'Texto sobre su tinte', by: row.overTint },
		{ what: 'Como texto en surface', by: { light: row.asText.light.surface, dark: row.asText.dark.surface } },
		{ what: 'Como texto en surface-alt', by: { light: row.asText.light.surfaceAlt, dark: row.asText.dark.surfaceAlt } }
	]);
	const every = $derived(measures.flatMap((measure) => modes.map((mode) => measure.by[mode])));
	const passed = $derived(every.filter((one) => one.pass).length);
	const lowest = $derived(Math.min(...every.map((one) => one.ratio)));
</script>

<article class="card" data-accent={row.name}>
	<div class="strip" aria-hidden="true">
		{#each modes as mode (mode)}
			<div data-strip={mode} style:background={colors[mode].surface}>
				<span style:background={row.value[mode]} style:color={colors[mode]['on-accent']}>Guardar</span>
				<span class="chosen" style:background={row.tint[mode]} style:color={row.value[mode]}>Elegido</span>
			</div>
		{/each}
	</div>
	<div class="about">
		<div class="between">
			<b>{row.default ? `${row.label} (por defecto)` : row.label}</b>
			<small>{row.brand ? 'Marca' : 'Solo interfaz'}</small>
		</div>
		<span><code class="token">data-accent="{row.name}"</code> → <code class="token">--accent</code></span>
		<dl>
			{#each [{ title: 'Acento', token: '--accent', value: row.value }, { title: 'Tinte', token: '--accent-tint', value: row.tint }] as line (line.token)}
				<dt>{line.title}</dt>
				<dd>
					{#each modes as mode (mode)}
						<span class="tone" data-token={line.token} data-accent={row.name} data-mode={mode} data-value={line.value[mode]}><i style:background={line.value[mode]}></i><code>{line.value[mode]}</code></span>
					{/each}
				</dd>
			{/each}
		</dl>
		<details>
			<summary><span class="count" class:fail={passed < every.length}>{passed === every.length ? '✓' : '✕'} {passed} de {every.length}</span> <span>Medidas · la menor {show(lowest)}:1</span></summary>
			<div class="measures">
				<span></span>
				{#each modes as mode (mode)}<b>{names[mode]}</b>{/each}
				{#each measures as measure (measure.what)}
					<span>{measure.what}</span>
					{#each modes as mode (mode)}<Ratio measure={measure.by[mode]} {mode} />{/each}
				{/each}
			</div>
		</details>
	</div>
</article>

<style>
	.strip {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: 22px;
	}
	.strip > div {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 6px;
		padding: 10px 6px;
	}
	.strip span {
		display: inline-flex;
		align-items: center;
		min-height: 32px;
		padding: 0 12px;
		border-radius: 999px;
		font-size: 13px;
	}
	.chosen {
		font-weight: 500;
	}
	.between {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
	}
	.between b {
		font: 400 20px/26px var(--font-title);
	}
	.between small {
		padding: 2px 10px;
		border-radius: 999px;
		background: var(--surface-alt);
		white-space: nowrap;
	}
	dl {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr);
		align-items: center;
		gap: 6px 8px;
		margin: 0;
		font-size: 14px;
		line-height: 22px;
	}
	dt {
		color: var(--text-muted);
	}
	dd {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 14px;
		margin: 0;
	}
	.tone {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}
	.tone i {
		flex: none;
		width: 24px;
		height: 24px;
		border-radius: 999px;
		box-shadow: inset 0 0 0 1px var(--line-strong);
	}
	summary {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 8px;
		min-height: 44px;
		font-size: 14px;
		line-height: 20px;
		cursor: pointer;
	}
	.count {
		padding: 2px 9px;
		border: 1px solid currentColor;
		border-radius: 999px;
		color: var(--success);
		font-weight: 500;
		white-space: nowrap;
	}
	.count.fail {
		color: var(--danger);
	}
	.measures {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto;
		align-items: center;
		gap: 6px 8px;
		font-size: 13px;
		line-height: 18px;
	}
	.measures b {
		font-weight: 500;
		text-align: center;
	}
</style>
