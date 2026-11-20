<script lang="ts">
	import ActionSheet from '../../../../components/ActionSheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<ActionSheet
		bind:open
		title="Actions"
		closeLabel="Close"
		label="Actions"
		actions={[
			{ value: 'a', label: 'First' },
			{ value: 'b', label: 'Second' }
		]}
	>
		{#snippet trigger()}Open{/snippet}
	</ActionSheet>
</div>
