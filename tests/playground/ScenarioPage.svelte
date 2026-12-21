<script lang="ts">
	import Shell from './Shell.svelte';

	/** A scenario that is reviewed on a real phone: what its `export const device` says, with the name of its file. */
	export interface Scenario {
		name: string;
		title: string;
		note: string;
		steps: string[];
	}

	let { name, scenario }: { name: string; scenario: Scenario | undefined } = $props();
</script>

{#if scenario}
	<Shell eyebrow="On the iPhone" title={scenario.title} back>
		{#snippet children(mode)}
			<p class="intro">Revisa en Safari del iPhone. En el navegador de escritorio no se ve igual.</p>
			<ol>
				{#each scenario.steps as step, i (i)}
					<li><b>{i + 1}</b><span>{step}</span></li>
				{/each}
			</ol>
			<a class="t-btn t-btn--primary t-btn--block" href="?fixture={name}&theme={mode}">Open scenario</a>
		{/snippet}
	</Shell>
{:else}
	<Shell eyebrow="On the iPhone" title="Not found" back>
		{#snippet children()}
			<p class="intro">No hay un escenario llamado {name}.</p>
		{/snippet}
	</Shell>
{/if}

<style>
	/* Only the arrangement of Telar pieces: the text and the numbered steps */
	.intro {
		margin: 0;
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
	ol {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
		font: 400 15px/22px var(--font-text);
	}
	li {
		display: flex;
		gap: 12px;
		align-items: flex-start;
	}
	b {
		flex: none;
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 999px;
		background: var(--surface-alt);
		font: 500 13px/18px var(--font-text);
	}
</style>
