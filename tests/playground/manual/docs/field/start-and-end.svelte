<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';

	const PLACE =
		'M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 294q122-112 181-203.5T720-552q0-109-69.5-178.5T480-800q-101 0-170.5 69.5T240-552q0 71 59 162.5T480-186Zm0 106Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Zm0-480Z';
	const RENEW =
		'M480-160q-134 0-227-93t-93-227q0-134 93-227t227-93q69 0 132 28.5T720-690v-110h80v280H520v-80h168q-32-56-87.5-88T480-720q-100 0-170 70t-70 170q0 100 70 170t170 70q77 0 139-44t87-116h84q-28 106-114 173t-196 67Z';
	let turn = 27;
	let code = $state<string | null>('MURAL-27');
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<Field label="Dirección" icon={PLACE} placeholder="Calle y número" />
	<Field label="Celular" type="tel" prefix="+52" />
	<Field label="Peso" type="number" suffix="kg" decimals={1} />
	<Field label="Código para compartir" bind:value={code} action={{ icon: RENEW, label: 'Generar otro código', onclick: () => (code = `MURAL-${++turn}`) }} />
</div>
