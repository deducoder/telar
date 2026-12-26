<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Progress from '../../../../../components/Progress/Progress.svelte';

	let value = $state<number>();
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<Progress label="Preparando tu archivo" {value} valueLabel={value === undefined ? undefined : `${value} %`} />
	<div>
		<Button small variant="tonal" onclick={() => (value = value === undefined ? 20 : undefined)}>{value === undefined ? 'Ya se sabe cuánto falta' : 'Ya no se sabe'}</Button>
	</div>
</div>
