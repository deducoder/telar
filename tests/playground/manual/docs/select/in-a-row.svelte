<script lang="ts">
	import Select from '../../../../../components/Select/Select.svelte';

	let size = $state<string | null>('medium');
	let summary = $state<string | null>('week');
</script>

<div class="t-group">
	<div class="t-line">
		<span>Tamaño del texto</span>
		<Select
			compact
			label="Tamaño del texto"
			options={[
				{ value: 'small', label: 'Chico' },
				{ value: 'medium', label: 'Mediano' },
				{ value: 'large', label: 'Grande' }
			]}
			bind:value={size}
		/>
	</div>
	<div class="t-line">
		<span>Resumen <small>Llega a tu correo.</small></span>
		<Select
			compact
			label="Resumen"
			options={[
				{ value: 'day', label: 'Cada día' },
				{ value: 'week', label: 'Cada semana' },
				{ value: 'month', label: 'Cada mes' },
				{ value: 'never', label: 'Nunca' }
			]}
			bind:value={summary}
		/>
	</div>
</div>
