<script lang="ts">
	import ActionSheet from '../../../../components/ActionSheet/ActionSheet.svelte';
	import Dialog from '../../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../../components/Sheet/Sheet.svelte';
	import Toast from '../../../../components/Toast/Toast.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let sheet = $state(false);
	let dialog = $state(false);
	let actions = $state(false);
	let toast = $state<{ id: number; tone: 'ok'; text: string } | null>(null);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:3000px">
	<div style="position:fixed;top:0;left:0;right:0;z-index:0;display:flex;gap:4px;padding:4px;background:var(--surface-alt)">
		<button type="button" id="open-sheet" onclick={() => (sheet = true)}>Sheet</button>
		<button type="button" id="open-dialog" onclick={() => (dialog = true)}>Dialog</button>
		<button type="button" id="open-actions" onclick={() => (actions = true)}>Actions</button>
		<button type="button" id="hide-toast" onclick={() => (toast = null)}>Hide</button>
		<button type="button" id="show-toast" onclick={() => (toast = { id: Date.now(), tone: 'ok', text: 'Saved' })}>Toast</button>
	</div>

	<Sheet bind:open={sheet} title="Title" closeLabel="Close"><p>Content</p></Sheet>
	<Dialog
		bind:open={dialog}
		title="Question"
		message="Are you sure?"
		confirmLabel="Yes"
		cancelLabel="No"
	/>
	<ActionSheet
		bind:open={actions}
		title="Actions"
		closeLabel="Close"
		label="Actions"
		actions={[{ value: 'a', label: 'First' }]}
	>
		{#snippet trigger()}Open{/snippet}
	</ActionSheet>
	<Toast {toast} ondismiss={() => (toast = null)} />
</div>
