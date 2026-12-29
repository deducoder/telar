<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Checkbox from '../../../../../components/Checkbox/Checkbox.svelte';

	let invited = $state(false);
</script>

<div style="display:flex;flex-direction:column;gap:16px">
	<Checkbox label="Compartir con mi equipo" detail={invited ? 'Lo ve una persona.' : 'Primero invita a alguien.'} disabled={!invited} />
	<div><Button variant="secondary" small disabled={invited} onclick={() => (invited = true)}>Invitar a alguien</Button></div>
</div>
