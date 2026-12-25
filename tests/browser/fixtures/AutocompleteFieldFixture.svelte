<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';
	import Field from '../../../components/Field/Field.svelte';

	let { theme = 'light', submitted = 'false' }: { theme?: string; submitted?: string } = $props();
	const texts = $derived({ label: 'Ciudad', optional: 'opcional', help: 'La ciudad donde vives.', error: 'Elige la ciudad donde vives.', submitted: submitted === 'true' });
</script>

<!-- The same field, to be typed in and to find an option, side by side or one under the other on a phone -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:16px;align-items:start">
		<div id="field"><Field {...texts} value="Comitán" /></div>
		<div id="autocomplete"><Autocomplete {...texts} value="Comitán" options={[{ value: 'Comitán', label: 'Comitán' }]} emptyLabel={(text) => text} countLabel={String} clearLabel="Quitar la ciudad" /></div>
	</div>
</div>
