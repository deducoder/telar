<script lang="ts">
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from '../fixtures/SheetTaskHead.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';

	// A page that does not reset `box-sizing`: padding and border add to the width of whatever has one.
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<div style="padding:16px"><input class="t-input" aria-label="On the page" /></div>
	<Sheet open label="Title">
		{#snippet header()}<SheetTaskHead title="Title" done="Save" form="task" />{/snippet}
		<form id="task">
		<input class="t-input" aria-label="Name" />
		<textarea class="t-input" aria-label="Notes"></textarea>
		</form>
	</Sheet>
	<Dialog open title="Sure?" message="This cannot be undone." confirmLabel="Yes" cancelLabel="No" />
</div>
