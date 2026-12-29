<script lang="ts">
	import Slider from '../../../../../components/Slider/Slider.svelte';

	const notices = [
		{ value: 5, label: '5 min' },
		{ value: 15, label: '15 min' },
		{ value: 30, label: '30 min' },
		{ value: 60, label: '1 h' },
		{ value: 1440, label: '1 día' }
	];
	let notice = $state(30);
	let size = $state('normal');
</script>

<div class="t-stack" style="gap:24px">
	<Slider label="Aviso antes" values={notices} marks={notices} bind:value={notice} />
	<Slider
		label="Tamaño del texto"
		values={[
			{ value: 'small', label: 'Chico' },
			{ value: 'normal', label: 'Normal' },
			{ value: 'large', label: 'Grande' },
			{ value: 'larger', label: 'Muy grande' }
		]}
		marks
		startText="Chico"
		endText="Muy grande"
		bind:value={size}
	/>
</div>
