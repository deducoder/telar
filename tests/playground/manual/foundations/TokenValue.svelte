<script lang="ts">
	/** The value of a token as the canvas reads it. One too long to be read at a glance is opened by the person. */
	let { value }: { value: string } = $props();
</script>

{#snippet code()}<code class="value" data-value>{value}</code>{/snippet}

{#if value.length > 60}
	<details>
		<summary>Ver el valor completo</summary>
		{@render code()}
	</details>
{:else}
	{@render code()}
{/if}

<style>
	summary {
		display: flex;
		align-items: center;
		min-height: 44px;
		cursor: pointer;
		font: 400 14px/20px var(--font-text);
		color: var(--accent);
	}
	.value {
		overflow-wrap: anywhere;
	}
</style>
