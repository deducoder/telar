<script lang="ts">
	import Ratio from './Ratio.svelte';
	import { modeNames, modes, roleContrast, tokens } from './color';

	/** The contrast a role reaches in each mode. */
	let { name }: { name: string } = $props();
</script>

<div class="badges">
	{#each modes as mode (mode)}
		<span>{modeNames[mode]} <Ratio measure={roleContrast(tokens, name, mode)!} {mode} /></span>
	{/each}
</div>

<style>
	.badges {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 12px;
		font-size: 13px;
		line-height: 22px;
	}
</style>
