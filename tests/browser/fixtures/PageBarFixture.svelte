<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import Toast from '../../../components/Toast/Toast.svelte';

	// A page centered in the window, with the pieces of Telar that are fixed to the screen
	let { theme = 'light', height = '3000px' }: { theme?: string; height?: string } = $props();
	let sheet = $state(false);
	let dialog = $state(false);
	const toast = { id: 1, tone: 'success' as const, text: 'Saved' };
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	<main id="page" style="max-width:400px;height:{height};margin:0 auto">
		<button type="button" id="open-sheet" onclick={() => (sheet = true)}>Sheet</button>
		<button type="button" id="open-dialog" onclick={() => (dialog = true)}>Dialog</button>
	</main>
	<div class="t-sumbar-wrap" id="summary"></div>
	<div class="t-screen" style="min-height:0"><div class="t-sumbar-wrap" id="screen-summary"></div></div>
	<div class="t-screen t-app" style="height:auto;padding:0"><div class="t-sumbar-wrap" id="app-summary"></div></div>
	<nav class="t-tabbar-wrap" id="tabs"></nav>
	<div class="t-actionbar"><button type="button" class="t-btn t-btn--primary t-btn--block" id="action">Save</button></div>
	<Toast {toast} />
	<Sheet bind:open={sheet} title="Title" closeLabel="Close"><p>Content</p><div class="t-actionbar" id="inside"></div></Sheet>
	<Dialog bind:open={dialog} title="Question" message="Are you sure?" confirmLabel="Yes" cancelLabel="No" />
</div>
