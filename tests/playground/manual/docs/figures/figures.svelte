<script lang="ts">
	import Figures from '../../../../../components/Figures/Figures.svelte';
	import OptionGroup from '../../../../../components/OptionGroup/OptionGroup.svelte';

	const all = [
		{ label: 'Visitas', value: '1,204', long: '$1,250,000.00', change: '35 más que ayer' },
		{ label: 'Registros', value: '86', long: '$96,320.50', change: '12 más que ayer' },
		{ label: 'Activos', value: '52', long: '$128,450.00', change: 'Igual que ayer' },
		{ label: 'Bajas', value: '3', long: '$4,800.00', change: '2 menos que ayer' }
	];

	let count = $state('3');
	let long = $state(false);
	let changed = $state(false);

	const items = $derived(all.slice(0, Number(count)).map((one) => ({ label: one.label, value: long ? one.long : one.value, change: changed ? one.change : undefined })));
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<Figures label="Cifras de hoy" {items} />
	<OptionGroup label="Cuántas cifras" bind:value={count} options={['1', '2', '3', '4'].map((value) => ({ value, label: value }))} />
	<div class="t-group">
		<label class="t-line"><span>Valores largos</span><input type="checkbox" class="t-switch" bind:checked={long} /></label>
		<label class="t-line"><span>Con cambio</span><input type="checkbox" class="t-switch" bind:checked={changed} /></label>
	</div>
</div>
