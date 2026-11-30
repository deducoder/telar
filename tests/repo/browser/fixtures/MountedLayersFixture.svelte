<script lang="ts">
	import ActionSheet from '../../../../components/ActionSheet/ActionSheet.svelte';
	import Dialog from '../../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let sheet = $state(false);
	let dialog = $state(false);
	let actions = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="mount-sheet" onclick={() => (sheet = true)}>Sheet</button>
	<button type="button" id="mount-dialog" onclick={() => (dialog = true)}>Dialog</button>
	<button type="button" id="mount-actions" onclick={() => (actions = true)}>Actions</button>

	<!-- The page owns the layers: it mounts them already open and removes them when they close. -->
	{#if sheet}
		<Sheet open title="Title" closeLabel="Close" onclose={() => (sheet = false)}><p>Content</p></Sheet>
	{/if}
	{#if dialog}
		<Dialog open title="Question" message="Sure?" confirmLabel="Yes" cancelLabel="No" oncancel={() => (dialog = false)} />
	{/if}
	{#if actions}
		<ActionSheet open title="Actions" closeLabel="Close" label="Actions" actions={[{ value: 'a', label: 'First' }]} onclose={() => (actions = false)}>
			{#snippet trigger()}Open{/snippet}
		</ActionSheet>
	{/if}
</div>
