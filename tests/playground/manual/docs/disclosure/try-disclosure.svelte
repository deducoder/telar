<script lang="ts">
	import Disclosure from '../../../../../components/Disclosure/Disclosure.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<Disclosure {...props}>
	{#if props.summary}
		<List label="Por dónde llegan">
			<Switch label="Correo" detail="Un resumen al día" checked />
			<Switch label="Teléfono" detail="Solo lo urgente" />
		</List>
	{:else}
		<List label="Solicitudes terminadas">
			<ListItem label="Solicitud 9MZ1" detail="09:12 · $78" href="#9mz1" />
			<ListItem label="Solicitud 2HQ8" detail="08:47 · $54" href="#2hq8" />
		</List>
	{/if}
</Disclosure>
