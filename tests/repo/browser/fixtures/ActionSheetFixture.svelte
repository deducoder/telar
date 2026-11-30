<script lang="ts">
	import ActionSheet from '../../../../components/ActionSheet/ActionSheet.svelte';

	/** `states` adds a destructive option and one that is off; `reopen` makes the product open the sheet again inside `onselect`. */
	let { theme = 'light', closed = false, states = false, reopen = false, reason = '' }: { theme?: string; closed?: boolean; states?: boolean; reopen?: boolean; reason?: string } = $props();
	let open = $state(!closed);
	let chosen = $state('');
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<ActionSheet
		bind:open
		title="Actions"
		closeLabel="Close"
		label="Actions"
		triggerClass="t-btn t-btn--secondary"
		actions={[
			{ value: 'a', label: 'First' },
			{ value: 'b', label: 'Second' },
			...(states ? [{ value: 'c', label: 'Third', off: true, reason: reason || undefined }, { value: 'd', label: 'Delete', danger: true }] : [])
		]}
		onselect={(value) => {
			chosen = value;
			if (reopen) open = true;
		}}
	>
		{#snippet trigger()}Open{/snippet}
	</ActionSheet>
	<button type="button" id="again" style="position:fixed;top:0;right:0" onclick={() => (open = true)}>Again</button>
	<p id="chosen">{chosen}</p>
</div>
