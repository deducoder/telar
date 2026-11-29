<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light', busy = false }: { theme?: string; busy?: boolean } = $props();
	let open = $state(true);
	const w = window as unknown as { __submitted: number; __closed: boolean };
	w.__submitted = 0;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Sheet bind:open title="Title" closeLabel="Close" doneLabel="Save" {busy} onsubmit={() => (w.__submitted += 1)}>
		<input id="name" class="t-input" type="text" name="name" aria-label="Name" />
	</Sheet>
</div>
