<script lang="ts">
	import Choice from '../../../components/Choice/Choice.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const options = [{ value: 'person', label: 'Persona' }, { value: 'company', label: 'Empresa' }];
	let count = $state(0);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<form id="form" style="display:flex;flex-direction:column;gap:24px" onsubmit={(event) => event.preventDefault()}>
		<button type="button" id="before" class="t-btn t-btn--secondary">Antes</button>
		<div id="account"><Choice label="Tipo de cuenta" {options} error="Elige el tipo de cuenta." /></div>
		<button type="button" id="after" class="t-btn t-btn--secondary" onclick={() => (count += 1)}>Después</button>
	</form>
	<output id="count">{count}</output>
</div>
