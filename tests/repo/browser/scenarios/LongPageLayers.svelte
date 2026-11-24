<script lang="ts" module>
	export const device = 'Scroll the page until the Safari bars hide and show: the sheet, the dialog and the toast stay on the visible screen';
</script>

<script lang="ts">
	import Sheet from '../../../../components/Sheet.svelte';
	import Dialog from '../../../../components/Dialog.svelte';
	import Toast from '../../../../components/Toast.svelte';

	// A long page, scrolled down, with a sheet, a dialog over it and a toast.
	let { theme = 'light' }: { theme?: string } = $props();
	const toast = { id: 1, tone: 'ok' as const, text: 'Saved' };
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	<div style="height:4000px;padding:16px"><p>A long page</p></div>
	<Sheet open title="Title" closeLabel="Close">
		<p>Content</p>
	</Sheet>
	<Dialog open title="Sure?" message="This cannot be undone." confirmLabel="Yes" cancelLabel="No" />
	<Toast {toast} />
</div>
