<script lang="ts">
	import Avatar from '../../../../../components/Avatar/Avatar.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

{#if props.decorative}
	<div style="display:flex;align-items:center;justify-content:center;gap:12px">
		<Avatar {...props} />
		<span style="min-width:0;font:400 16px/24px var(--font-text)">{props.name}</span>
	</div>
{:else}
	<Avatar {...props} />
{/if}
