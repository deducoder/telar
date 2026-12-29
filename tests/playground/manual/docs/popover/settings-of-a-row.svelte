<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import Popover from '../../../../../components/Popover/Popover.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let mail = $state(true);
	let sms = $state(false);
	const chosen = $derived([mail && 'Por correo', sms && 'Por mensaje'].filter(Boolean).join(' y ') || 'Apagados');
</script>

<List label="Ajustes">
	<Popover label="Avisos" triggerClass="t-dl-row">
		{#snippet trigger()}Avisos<span class="v">{chosen}</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg>{/snippet}
		<Switch label="Correo" bind:checked={mail} />
		<Switch label="Mensaje" bind:checked={sms} />
	</Popover>
</List>
