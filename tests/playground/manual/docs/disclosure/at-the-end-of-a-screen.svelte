<script lang="ts">
	import Disclosure from '../../../../../components/Disclosure/Disclosure.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<List title="Pendientes">
		<ListItem label="Solicitud 7F3K" detail="10:41 · $78" href="#7f3k" />
		<ListItem label="Solicitud 4QX2" detail="10:38 · $54" href="#4qx2" />
	</List>
	<Disclosure title="Terminadas hoy" count={4}>
		<List label="Solicitudes terminadas">
			<ListItem label="Solicitud 9MZ1" detail="09:12 · $78" href="#9mz1" />
			<ListItem label="Solicitud 2HQ8" detail="08:47 · $54" href="#2hq8" />
			<ListItem label="Solicitud 6TR3" detail="08:30 · $120" href="#6tr3" />
			<ListItem label="Solicitud 1KD5" detail="08:05 · $36" href="#1kd5" />
		</List>
	</Disclosure>
</div>
