<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Choice from '../../../../../components/Choice/Choice.svelte';

	let value = $state<string | null>(null);
</script>

<form style="display:flex;flex-direction:column;gap:24px" onsubmit={(event) => event.preventDefault()}>
	<Choice
		label="Tipo de cuenta"
		options={[
			{ value: 'persona', label: 'Persona' },
			{ value: 'empresa', label: 'Empresa' }
		]}
		error={value ? undefined : 'Elige un tipo de cuenta.'}
		bind:value
	/>
	<div><Button type="submit">Continuar</Button></div>
</form>
