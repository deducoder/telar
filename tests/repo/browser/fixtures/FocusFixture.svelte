<script lang="ts">
	import ActionSheet from '../../../../components/ActionSheet/ActionSheet.svelte';
	import Dialog from '../../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// `loaded` mounts the sheet already open, as a page that loads with a layer on the screen does
	let { theme = 'light', loaded = '' }: { theme?: string; loaded?: string } = $props();
	let sheet = $state(loaded === 'sheet');
	let dialog = $state(false);
	let destructive = $state(false);
	let actions = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="open-sheet" onclick={() => (sheet = true)}>Sheet</button>
	<button type="button" id="open-dialog" onclick={() => (dialog = true)}>Dialog</button>
	<button type="button" id="open-destructive" onclick={() => (destructive = true)}>Destructive</button>
	<button type="button" id="open-actions" onclick={() => (actions = true)}>Actions</button>

	<Sheet bind:open={sheet} title="Title" closeLabel="Close"><p>Content</p></Sheet>
	<Dialog bind:open={dialog} title="Question" message="Sure?" confirmLabel="Yes" cancelLabel="No" />
	<Dialog bind:open={destructive} destructive title="Delete" message="Sure?" confirmLabel="Delete" cancelLabel="Cancel" />
	<ActionSheet bind:open={actions} title="Actions" closeLabel="Close" label="Actions" actions={[{ value: 'a', label: 'First' }]}>
		{#snippet trigger()}Open{/snippet}
	</ActionSheet>
</div>
