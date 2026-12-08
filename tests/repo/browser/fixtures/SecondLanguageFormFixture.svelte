<script lang="ts">
	import SecondLanguageList from '../../../../components/SecondLanguageList/SecondLanguageList.svelte';

	const source = [
		{ id: 'a', name: 'Chico' },
		{ id: 'b', name: 'Mediano' },
		{ id: 'c', name: 'Grande' }
	];
	let values = $state<Record<string, string>>({ a: 'Small' });
</script>

<div class="telar" data-theme="light" style="background:var(--surface);color:var(--text);padding:16px">
	<form id="form" method="post" action="/sizes" class="t-section" style="width:328px">
		<SecondLanguageList {source} bind:values label="Nombre en inglés" name="tamano_en" />
		<button id="send" class="t-btn t-btn--primary">Guardar</button>
	</form>
</div>
