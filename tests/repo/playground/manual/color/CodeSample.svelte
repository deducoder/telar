<script lang="ts">
	import { modes, palette, tokens } from './color';

	/** The same lines of code in each mode, painted with the roles of the code. */
	const names = { light: 'Claro', dark: 'Oscuro' };
</script>

<div class="codes">
	{#each modes as mode (mode)}
		{@const color = palette(tokens, mode)}
		<pre data-code={mode} style:background={color['surface-alt']} style:color={color['text-muted']}><small>{names[mode]}</small>
<code>&lt;<span style:color={color['code-tag']}>Button</span> <span style:color={color['code-attr']}>label</span>=<span style:color={color['code-string']}>"Guardar"</span> /&gt;
<span style:color={color['code-keyword']}>import</span> Button</code></pre>
	{/each}
</div>

<style>
	.codes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
		gap: 12px;
		margin-bottom: 12px;
	}
	pre {
		margin: 0;
		padding: 14px;
		overflow-x: auto;
		border: 1px solid var(--line);
		border-radius: 16px;
		font: 400 13px/22px var(--font-mono);
	}
</style>
