<script lang="ts">
	import DatePicker from '../../../../../components/DatePicker/DatePicker.svelte';

	const limits = {
		min: '2027-03-10',
		max: '2027-03-20',
		help: 'Del 10 al 20 de marzo.',
		invalidText: (why: 'min' | 'max') => (why === 'min' ? 'Elige del 10 de marzo en adelante.' : 'Elige hasta el 20 de marzo.')
	};
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<DatePicker label="Visita" value="2027-03-16" {...limits} />
	<DatePicker label="Visita que ya venía fuera" value="2027-03-25" submitted {...limits} />
</div>
