<script lang="ts">
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let open = $state(true);
</script>

<!-- A sheet the page writes inside its form: its fields are fields of that form. -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<form id="page-form">
		<Sheet bind:open title="Item" closeLabel="Close">
			<input name="note" class="t-input" aria-label="Note" value="uno" />
		</Sheet>
	</form>
</div>
